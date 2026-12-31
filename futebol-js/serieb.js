/* =====================================================================================================================
   serieb.js — A PENEIRA E A CARREIRA PROFISSIONAL NA SÉRIE B (módulo da cidade, como a varzea.js).
   - (8.0.58) A LICENÇA-MATERNIDADE da jogadora (familia.js, dados.metro.licenca e licencasHist) passa pelo lesaoNoDia como a lesão: os jogos
     do clube fecham sem ela, com o salário do jogo pago, e o "fora do jogo" diz "de licença-maternidade". metroApi.famaEvento: o casamento
     e o nascimento mexem na popularidade do clube atual.
   - (8.0.54, pedidos do Herick) SIMULAR A PARTIDA (o botão na tela de enfrentamento, com um anúncio opcional de 15 s; simularPartida:
     o placar pela força dos times, a posição na tabela da liga e a fase do jogador; os gols e as assistências dele pelos 5 últimos
     jogos; telaSimulacao: o relógio de 0 a 90 com os lances; o resultado segue como o de uma partida jogada, só sem evoluir as
     habilidades). O MERCADO DA JANELA (meio e fim da temporada: mercadoDaJanela, decidirSaidaJogador, prepararMercado,
     mensagemMercado, transferirJogador; salva pro.elencoMov[clube] e janela.merc): saem os menos usados (vendidos ou emprestados),
     chegam outros no lugar, às vezes um craque sai ou um reforço de peso chega, e o próprio jogador pode ser vendido ou emprestado
     pelo clube, com a repercussão em 5 cenas (transferencias.js) mexendo na popularidade e na confiança do técnico do clube novo.
     O elencoB passou a trocar os donos dos lugares pelo que está no save (movElenco/aplicarMov).
     OS EMOJIS SAÍRAM (pedido do Herick): as estrelas dos times, os títulos dos cartões (copas, artilharia, assistências, temporadas) e o
     empresário viraram ícones em pixel art (ICO, SVG na cor do texto); na mensagem dos hábitos, "sim" e "não".
   - (8.0.48, pedidos do Herick) O MENU DO CLUBE (metroApi.clubeDados: a agenda e, por competição, a classificação, o grupo ou os
     confrontos e os três primeiros em gols, assistências e nota; só leitura). AS COPAS ganharam estatística própria (C.est, no formato
     da liga; marcarCopa) e os números do jogador em cada uma. O PEDIDO DE EMPRÉSTIMO (saidaApi.pedirEmp; telaEmprestimo serve ao pedido
     e ao empréstimo forçado). A pergunta do aeroporto sobre a boa atuação comparava a nota com 70 (a nota vai de 0 a 10): corrigido.
   - (8.0.46, pedidos do Herick) A FAMA (fama: os seguidores em cima da popularidade; salva pro.fama = { seg, feitos }; herda parte ao
     trocar de clube; linha no pós-jogo dizendo se subiu ou caiu). PEDIR PARA SAIR DO CLUBE (saidaApi; salva pro.saida, pro.saidaConv,
     pro.saidaAte, pro.emprestado): o técnico oferece de 10 a 30% de aumento a quem é importante; quem pediu e falta a jogo ou a treino
     é chamado e emprestado; recusar a renovação baixa o salário, a confiança e tira a braçadeira; a despedida no estádio (saida.js)
     roda antes da apresentação no clube novo. A VIAGEM DO JOGO FORA (metroApi.viagemJogo, chamado pelo metropole.js): a chegada é a
     entrevista no aeroporto (outro estado ou país) ou na descida do ônibus no estádio (mesmo estado ou cidade: vooEntre), com as
     perguntas escolhidas pelo momento (aeroSits; salva imp().aeroV = as 10 últimas).
   - (8.0.39, pedido do Herick) O PULO PARA O DIA DO JOGO NA CIDADEZINHA (dados.puloB: info e fazer, usados pela cama do fase2.js; o
     que salva: pro.puloB = a conversa com o Herick já aconteceu). Ver "O PULO PARA O DIA DO JOGO NA CIDADEZINHA" no fim do arquivo.
   - (8.1.4, pedidos do Herick) O INTERVALO NO VESTIÁRIO: vestiarioIntervalo() roda o intervalo.js (28 cenários com efeito no 2º tempo) e
     cobrarIntervalo() acerta depois do jogo (a promessa, o bicho, a confiança e a vaga nova); (8.1.6) cobrarPenaltis() faz o mesmo com a disputa. A POSIÇÃO NA FORMAÇÃO: posicaoApi (o painel
     GERENCIAR TIME) e tickPosicao() (o técnico responde no dia seguinte; pro.posPed, pro.posResp, pro.lugar; posicaoTime.js).
   - (8.0.32, pedidos do Herick) A PARTIDA DO DIA: a abertura do livre.js no modo história (aberturaHistoria: o estádio, o vestiário
     com você, a torcida, a entrada, o hino e o extra, SEM o ônibus: você já chegou sozinho); a dificuldade pelas estrelas dos dois
     (difPorEstrelas); o livre.js baixa enquanto ele chega (prepararLeve, só os times); trocou o uniforme no enfrentamento: a partida é
     montada de novo logo (por trás da tela), não no "Jogar"; os pretos entre as telas mais curtos.
   - (9.2.0, pedido do Herick) A VOLTA do mata-mata mostra o placar da ida e o que o time precisa na tela do dia e no enfrentamento (linhaIda). O sorteio da
     saída entra no fim da abertura (sorteio: 'abertura'); nos jogos da seleção sem abertura, antes do apito. Campo neutro vai no cfg: sem mando.
   - (8.0.29) O MUNDO (mundo.js, pedido do Herick): MUg = o motor das ligas de fora (criado no fim do criar, com as peças daqui).
     · As temporadas têm T.pais e T.ano. Fora do Brasil a temporada vem do mundo (novaTemporadaPais: 1ª e 2ª divisão, a copa nacional
       'cn' e o calendário real; na Europa de agosto a maio, T.j1 = 1º de julho) e a virada é a de lá (virarPais: sobem e caem
       REGRAS_ACESSO do mundo.js, 8.1.14). No Brasil, a novaTemporada põe a Libertadores ou a Sul-Americana (adicionarCont) e a virada registra o
       resultado no mundo (as vagas do ano seguinte). As continentais ('lib', 'sul', 'cha', 'eur') fecham no fecharVaga pelo
       MUg.fecharCont (grupos, ida e volta no agregado, final); no mata-mata o motor joga a ida e a volta (placarIda, idaDoNosso)
       e os pênaltis quando o agregado empata. Saves de antes ganham T.pais e T.ano no garantirLiga (MUg.anoT).
     · janelaDe pelo país: na Europa a janela do meio é dezembro e a do fim é junho (as datas da janela não mudam: 1º de junho e
       1º de dezembro para todos). A próxima temporada de fora começa 360 dias depois do j1.
     · As PROPOSTAS: as da nossa liga (como antes) + o MESMO NÚMERO de outros países (MUg.escolherFora: pelo nível do clube, do
       desempenho e do empresário; um país diferente por proposta quando dá). O salário de clube de fora: MUg.salarioFora.
     · Trocar de PAÍS (trocarTimeNaTemporada): o resto da temporada daqui é simulado (sairDoPais) e entra a de lá com o que já
       passou simulado sem o jogador (temporadaAoChegar). lugarDe(k) = { pais, uf, cidade, neve }. A NEVE no jogo: só onde neva,
       no inverno de lá (climaDoJogo). Os nomes das ligas, das copas e das fases saem do mundo (nomeComp, nomeCopa, as tabelas).
   - (7.6.23) O SEU ALCIMAR como empresário (id 6, secreto: não aparece na lista dos empresários; o vizinho.js contrata pela conversa,
     com 100 corações depois da revelação). Não cobra mensalidade: fica com 10% das luvas de cada contrato que ele traz (a mensagem
     alcimarCom). É o melhor do jogo (4 times por janela, 90% de chance de clube maior, +60% no salário, contratos de 24 a 48 meses)
     e dá a opinião dele em cada proposta. Com a amizade abaixo de 50 ele larga o jogador (demitirAlcimar).
   - Registrado com FutebolJS.registrarFase({ id: 'serieb' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     A cidade (cidade.js) baixa em segundo plano e chama criar(api) (api = apiSerieB() da cidade). O quarto (fase2.js) também
     baixa este arquivo para a cena da CARTA (carta.mostrar) e para a aba "Brasileirão B" do app Carreira (dados).
   - O COMEÇO: depois do campeonato de várzea, o Rafa conta da peneira (varzea.js). A cena do PRESENTE (presente) volta para o
     aquecimento do começo do jogo: dois anos depois, 18 anos, de uniforme todo branco no campo de várzea padrão (com a Lúcia
     torcendo, se estiverem namorando). A PENEIRA é um 7 x 7 sem nome nem emblema: "Time 1" (branco, o jogador) x "Time 2" (cinza).
   - A NOTA DA PENEIRA (desempenhoPeneira): nota do motor + gols + assistências + resultado. Ela decide a FAIXA das 3 propostas
     (bom / médio / ruim). Tranquilo (espectro 'tranquilo' >= 25) facilita os bons; Problemático (<= -25) dificulta os bons, chama
     os médios e paga EXTRA_PROBLEMATICO a mais por jogo. SALARIOS: por jogo + por gol + por assistência (+ bônus de vitória e luvas).
   - OS 20 TIMES (TIMES_B): paródias dos times do Brasileirão B de 2026, com nome, cores e emblema (pixel art 32x32) próprios. A força
     sai dos 3 últimos anos (2023, 2024 e 2025: posição na tabela, gols feitos e sofridos, com o peso da divisão): ataque, defesa,
     estrelas, formação e estilo. POPULARIDADE de 15 a 100 (5 faixas: quanto mais, mais torcida no estádio do Brasileirão B, que cabe
     menos gente que o oficial); ela só muda pela API popularidade (o sistema que vai mexer nela ainda vai ser feito).
   - O EMPREGO: jogos na terça, quinta e sábado em horários variados. O ônibus do clube (com as cores e o emblema) passa no ponto
     da avenida 1h30 antes do jogo; quem não está lá perde o jogo. Nos outros dias, as MISSÕES do clube, uma depois da outra:
     treinar (academia ou CT do Seu Nonato), comer comida saudável (o wrap integral do seu Valdemar) e dormir cedo (até as 22h).
   - A CONFIANÇA DO TÉCNICO (0 a 100, começa em 20): +1 por hábito cumprido e −1 por hábito não cumprido; jogo bom (nota 7+; 6,5+ para quem entrou com menos de 45 minutos) +3,
     jogo ruim ou faltar −3. Abaixo de 50: começa no banco (assiste e entra no 2º tempo; mais confiança = entra mais cedo). Ao chegar
     em 50: a primeira chance de titular (nota 8+ mantém, senão volta para o banco). De 80 para cima: sempre titular.
   - A TEMPORADA: Brasileirão B de 38 rodadas (todos contra todos, ida e volta; vitória 3, empate 1, derrota 0), Copa Estadual (4 times)
     e Copa Regional (8 times), mata-mata em jogo único. Tudo fica em historia.cidade.pro.
   - (7.3.0) A SÉRIE A: 20 paródias dos clubes do Brasileirão A de 2026 (TIMES_A, escudos 32x32 em EMB_A), com a força tirada dos últimos
     10 anos (2016 a 2025: posição, gols e a tendência). O Brasileirão A é simulada junto (mesmas rodadas, gols, assistências e notas).
     No fim da temporada sobem os 4 primeiros da B (nivelados com 3 ou 2 estrelas na A) e caem os 4 últimos da A, e começa a próxima
     temporada (o time do jogador pode subir e cair). A Copa do Brasil (32 times: os 20 da A e os 12 mais fortes da B) entra no
     calendário; Estadual e Regional passam a misturar as duas séries. Nos jogos entre séries as estrelas da A valem o dobro na tela.
     A classificação (Brasileirão A, Brasileirão B, copas e artilharia) abre antes de cada jogo e no app Carreira do computador.
   (8.0.57, pedido do Herick) AS REDES (redesSociais.js): redes(c) põe o feed na fila de mensagens depois do jogo (redesDoJogo: 45% e sempre
     o que deu o que falar), da entrevista polêmica, da falta ao jogo e ao programa de TV; metroApi.redes e metroApi.evSit para os eventos de rua.
     A entrevista ganhou o contexto da semana (ctx57: faltouUlt, redesTom, pet, evSit) e o efeito de cada resposta (aplicarImprensa: IMP_FX).
   (8.1.2, pedidos do Herick) QUEM NAMORA COM ELE (api.parAtual) torce na peneira e vai para a cena da carta, seja quem for (FALA_TORCIDA);
     ctxSerieB: o que só a Série B dá para perguntar (o emprego de antes, o primeiro gol). Os acontecimentos da cidadezinha: vidaB.js.
   (8.1.1, pedidos do Herick) O BANCO: sem o botão de pular para a entrada, placar embaixo e câmera mais baixa (os rostos livres); às vezes
     o técnico nem coloca (esc.naoEntra: o jogo inteiro no banco, sem nota, hist.nj = 1, confiança -1). AS PROPOSTAS E OS EMPRESÁRIOS
     em carrossel (carrossel(): um cartão no meio, os vizinhos pequenos e escuros, o botão sempre no mesmo lugar). As estrelas sempre na
     horizontal (estrelasTxt). O TETO DOS SALÁRIOS: proposta até 2 mil por jogo (só os mais fortes do mundo chegam: fatorTopo), com
     empresário, renovação ou aumento até 3 mil (tetoSal). {cont} nas falas: a continental do país (contNome). Os troféus guardam o nome
     da copa do país daquela temporada. 4 e 5 gols: posts, manchetes, TV e a fala do técnico próprios. metroApi.jogoTardeHoje.
   - (8.1.11) metroApi.prisao(anos): o salto de 2 anos da prisão por pensão (pensaoMetro.js): fecha a temporada, troca para um clube fraco da Série B, popularidade a 10%.
   - (8.4.22) falas da Violeta, do Índigo e do Breno.
   ===================================================================================================================== */
(() => {
  'use strict';
  const DUR_JOGO = 360;                       // uma partida de 90' dura 6 minutos de verdade
  const DUR_PENEIRA = 300;
  const CONF0 = 20, POP0 = 15;
  // (8.0.17) o número favorito e o número do clube (ver numJ)
  const favJ = () => (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.numero) || 9;
  function sortearNumero(fav) { const L = []; for (let n = 12; n <= 40; n++) if (n !== fav) L.push(n); return L[Math.floor(Math.random() * L.length)]; }
  const novoNoClube = () => ({ numClube: sortearNumero(favJ()), numFav: false, cap100: false, capitao: false });
  const EXTRA_PROBLEMATICO = 20;
  const SALARIOS = {                          // por jogo, por gol, por assistência, bônus por vitória e as luvas (na assinatura)
    bom: { base: 250, gol: 10, ass: 5, vit: [25, 35], luvas: [450, 650] },
    medio: { base: 150, gol: 8, ass: 3, vit: [12, 20], luvas: [200, 320] },
    ruim: { base: 100, gol: 5, ass: 2, vit: [5, 10], luvas: [60, 140] },
  };
  const ANTES_ONIBUS = 1.5, VOLTA_DEPOIS = 2.2;   // o ônibus passa 1h30 antes do jogo; volta 2h12 depois do início
  const HORAS_JOGO = [16, 19, 21, 15.5, 20, 17, 21.5, 19.5];
  const r1 = (v) => Math.round(v * 10) / 10;
  const PREMIO_IND_B = 200;                                                  // cada prêmio individual do Brasileirão B que o jogador ganha
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const rndDe = (sem) => (typeof sorteador === 'function' ? sorteador(sem) : (() => { let a = sem >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })());
  const semDe = (txt) => (typeof sementeDe === 'function' ? sementeDe(txt) : [...String(txt)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261));
  const escH = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hAbs = (dia, h) => (dia - 1) * 24 + h;
  const semanaDe = (dia) => ((dia - 1) % 7 + 7) % 7;          // 0 = segunda ... 6 = domingo
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';

  // ============================================================================================ OS 20 TIMES (paródias)
  //   hist: [divisão, posição, gols feitos, gols sofridos, jogos] de 2023, 2024 e 2025 (Série C: só a 1ª fase; 'D' = subiu da D).
  //   uni: camisa, listra, gola, calção, meia, sola, goleiro. uf/regiao: para as copas (estadual e regional).
  const TIMES_B = [
    { k: 'fortalecer', nome: 'Fortalecer EC', sigla: 'FEC', uf: 'CE', reg: 'NE', tecnico: 'Professor Aderbal', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Toque de bola, pressão alta e muita gente no ataque.',
      uni: ['#1d4fa0', '#c8202e', '#f4f4f0', '#1d4fa0', '#c8202e', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1d4fa0', '#c8202e', '#f4f4f0', '#f4f4f0', '#1d4fa0', '#1c1c1f'],
      hist: [['A', 10, 45, 44, 38], ['A', 4, 53, 39, 38], ['A', 18, 44, 58, 38]] },
    { k: 'aurora', nome: 'Grêmio Nova Aurora', sigla: 'GNA', uf: 'SP', reg: 'SE', tecnico: 'Seu Nicanor', formacao: '4-4-2', tatica: 'contra', estilo: 'Defesa muito bem armada e contra-ataque rápido.',
      uni: ['#f2c230', '#f2c230', '#1c1c1f', '#1c1c1f', '#f2c230', '#1c1c1f', '#2a72d6'], uni2: ['#1c1c1f', '#f2c230', '#f2c230', '#1c1c1f', '#1c1c1f', '#f2c230', '#2a72d6'],
      hist: [['B', 5, 48, 30, 38], ['B', 5, 43, 31, 38], ['B', 7, 43, 32, 38]] },
    { k: 'carvoeiro', nome: 'Carvoeiro EC', sigla: 'CEC', uf: 'SC', reg: 'S', tecnico: 'Professor Ildefonso', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Compacto, troca passes e não se desespera.',
      uni: ['#f2c230', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#1f7a4d'], uni2: ['#f4f4f0', '#f2c230', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1f7a4d'],
      hist: [['B', 3, 45, 33, 38], ['A', 18, 42, 61, 38], ['B', 5, 47, 33, 38]] },
    { k: 'vovo', nome: 'Vovô Sporting Clube', sigla: 'VSC', uf: 'CE', reg: 'NE', tecnico: 'Mestre Raimundo', formacao: '4-3-3', tatica: 'falso9', estilo: 'Paciente com a bola; o centroavante volta para armar.',
      uni: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#c8352b'], uni2: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#c8352b'],
      hist: [['B', 11, 40, 45, 38], ['B', 4, 59, 41, 38], ['A', 17, 34, 40, 38]] },
    { k: 'esmeraldino', nome: 'Esmeraldino EC', sigla: 'EEC', uf: 'GO', reg: 'CO', tecnico: 'Dona Valquíria', formacao: '4-4-2', tatica: 'tikitaka', estilo: 'Equilibrado: defesa firme e laterais que apoiam.',
      uni: ['#1f7a3a', '#1f7a3a', '#f4f4f0', '#f4f4f0', '#1f7a3a', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#1f7a3a', '#1f7a3a', '#1f7a3a', '#f4f4f0', '#1f7a3a', '#1c1c1f'],
      hist: [['A', 18, 36, 53, 38], ['B', 6, 56, 32, 38], ['B', 6, 42, 37, 38]] },
    { k: 'juventa', nome: 'Juventa da Serra FC', sigla: 'JSF', uf: 'RS', reg: 'S', tecnico: 'Seu Gumercindo', formacao: '4-3-3', tatica: 'aerea', estilo: 'Forte na bola parada e no cruzamento; a defesa sofre.',
      uni: ['#1f7a3a', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#1f7a3a', '#1c1c1f'], uni2: ['#f4f4f0', '#1f7a3a', '#1f7a3a', '#f4f4f0', '#1f7a3a', '#1f7a3a', '#1c1c1f'],
      hist: [['B', 2, 42, 31, 38], ['A', 15, 48, 59, 38], ['A', 19, 35, 69, 38]] },
    { k: 'dourado', nome: 'Dourado do Pantanal EC', sigla: 'DPE', uf: 'MT', reg: 'CO', tecnico: 'Professor Lindomar', formacao: '5-3-2', tatica: 'retranca', estilo: 'Fecha a casinha atrás e aposta nos lançamentos.',
      uni: ['#127a3a', '#f2c230', '#f2c230', '#f4f4f0', '#127a3a', '#f2c230', '#1c1c1f'], uni2: ['#f2c230', '#127a3a', '#127a3a', '#127a3a', '#f2c230', '#127a3a', '#1c1c1f'],
      hist: [['A', 12, 40, 39, 38], ['A', 20, 29, 49, 38], ['B', 10, 43, 44, 38]] },
    { k: 'rubronegro', nome: 'Rubro-Negro da Ilha FC', sigla: 'RNI', uf: 'PE', reg: 'NE', tecnico: 'Seu Expedito', formacao: '4-3-3', tatica: 'contra', estilo: 'Ataque forte e rápido; a defesa às vezes fica exposta.',
      uni: ['#c8202e', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#c8202e', '#f2c230'], uni2: ['#f4f4f0', '#c8202e', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#c8202e', '#f2c230'],
      hist: [['B', 7, 59, 40, 38], ['B', 3, 57, 37, 38], ['A', 20, 28, 75, 38]] },
    { k: 'dragao', nome: 'Dragão do Cerrado AC', sigla: 'DCA', uf: 'GO', reg: 'CO', tecnico: 'Mister Telmo', formacao: '4-4-2', tatica: 'contra', estilo: 'Marca forte no meio e sai rápido nas costas da defesa.',
      uni: ['#c8202e', '#c8202e', '#1c1c1f', '#1c1c1f', '#c8202e', '#1c1c1f', '#f2c230'], uni2: ['#1c1c1f', '#c8202e', '#c8202e', '#1c1c1f', '#1c1c1f', '#c8202e', '#f2c230'],
      hist: [['B', 4, 56, 45, 38], ['A', 19, 29, 58, 38], ['B', 11, 39, 38, 38]] },
    { k: 'avante', nome: 'Avante Ilha FC', sigla: 'AIF', uf: 'SC', reg: 'S', tecnico: 'Seu Leopoldo', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Gosta de ficar com a bola e joga pelos lados.',
      uni: ['#1d5fb0', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#1d5fb0', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1d5fb0', '#1d5fb0', '#1d5fb0', '#f4f4f0', '#1d5fb0', '#f2c230'],
      hist: [['B', 13, 31, 48, 38], ['B', 10, 34, 32, 38], ['B', 9, 50, 40, 38]] },
    { k: 'regatas', nome: 'Regatas da Pajuçara', sigla: 'RDP', uf: 'AL', reg: 'NE', tecnico: 'Dona Socorro', formacao: '4-4-2', tatica: 'aerea', estilo: 'Cruzamento na área o tempo todo e zagueiros que sobem na bola parada.',
      uni: ['#c8202e', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#c8202e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#c8202e', '#c8202e', '#c8202e', '#f4f4f0', '#c8202e', '#1c1c1f'],
      hist: [['B', 9, 45, 39, 38], ['B', 16, 38, 45, 38], ['B', 8, 45, 40, 38]] },
    { k: 'coelhao', nome: 'Coelhão das Gerais', sigla: 'CDG', uf: 'MG', reg: 'SE', tecnico: 'Professor Juvenal', formacao: '4-3-3', tatica: 'falso9', estilo: 'Ataque criativo, mas leva gol com facilidade.',
      uni: ['#1f8a3a', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#1f8a3a', '#1c1c1f', '#f2c230'], uni2: ['#f4f4f0', '#1f8a3a', '#1f8a3a', '#f4f4f0', '#f4f4f0', '#1f8a3a', '#f2c230'],
      hist: [['A', 20, 42, 81, 38], ['B', 8, 50, 35, 38], ['B', 14, 41, 44, 38]] },
    { k: 'fantasma', nome: 'Fantasma dos Trilhos FC', sigla: 'FDT', uf: 'PR', reg: 'S', tecnico: 'Seu Wolney', formacao: '5-3-2', tatica: 'retranca', estilo: 'Fechadinho atrás: sofre poucos gols e faz poucos também.',
      uni: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#c8352b'], uni2: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#c8352b'],
      hist: [['C', 1, 19, 10, 19], ['B', 7, 34, 32, 38], ['B', 12, 40, 44, 38]] },
    { k: 'vilarubra', nome: 'Vila Rubra FC', sigla: 'VRF', uf: 'GO', reg: 'CO', tecnico: 'Mister Anselmo', formacao: '4-4-2', tatica: 'contra', estilo: 'Raçudo: marca em cima e vive de contra-ataque.',
      uni: ['#c8202e', '#c8202e', '#f4f4f0', '#f4f4f0', '#c8202e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#c8202e', '#c8202e', '#c8202e', '#f4f4f0', '#c8202e', '#1c1c1f'],
      hist: [['B', 8, 49, 30, 38], ['B', 9, 42, 54, 38], ['B', 13, 40, 44, 38]] },
    { k: 'timbu', nome: 'Timbu Alvirrubro SC', sigla: 'TAS', uf: 'PE', reg: 'NE', tecnico: 'Seu Severino', formacao: '4-2-3-1', tatica: 'retranca', estilo: 'Defesa organizadíssima: sofreu pouquíssimos gols na última campanha.',
      uni: ['#c8202e', '#f4f4f0', '#c8202e', '#f4f4f0', '#f4f4f0', '#c8202e', '#1c1c1f'], uni2: ['#f4f4f0', '#c8202e', '#c8202e', '#f4f4f0', '#c8202e', '#c8202e', '#1c1c1f'],
      hist: [['C', 10, 25, 24, 19], ['C', 9, 34, 25, 19], ['C', 3, 25, 7, 19]] },
    { k: 'delrei', nome: 'Atlético Del Rei', sigla: 'ADR', uf: 'MG', reg: 'SE', tecnico: 'Professor Otaviano', formacao: '4-3-3', tatica: 'aerea', estilo: 'Chega bastante na frente, mas a defesa é o ponto fraco.',
      uni: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#f2c230'],
      hist: [['D', 4, 0, 0, 0], ['C', 2, 39, 21, 19], ['B', 15, 43, 53, 38]] },
    { k: 'bernao', nome: 'São Bernão FC', sigla: 'SBN', uf: 'SP', reg: 'SE', tecnico: 'Dona Cleonice', formacao: '4-4-2', tatica: 'retranca', estilo: 'Compacto, sofre pouco e decide na bola parada.',
      uni: ['#f2c230', '#1c1c1f', '#f2c230', '#1c1c1f', '#1c1c1f', '#f2c230', '#2a72d6'], uni2: ['#1c1c1f', '#f2c230', '#1c1c1f', '#f2c230', '#1c1c1f', '#f2c230', '#2a72d6'],
      hist: [['C', 8, 20, 17, 19], ['C', 4, 29, 16, 19], ['C', 5, 19, 15, 19]] },
    { k: 'pinguela', nome: 'Pinguela Preta AA', sigla: 'PPA', uf: 'SP', reg: 'SE', tecnico: 'Seu Aristeu', formacao: '4-4-2', tatica: 'contra', estilo: 'Marca muito e ataca pouco: depende de um gol no contra-ataque.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#c8352b'], uni2: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#c8352b'],
      hist: [['B', 15, 24, 35, 38], ['B', 17, 37, 55, 38], ['C', 2, 20, 16, 19]] },
    { k: 'fogareu', nome: 'Fogaréu de Ribeirão FC', sigla: 'FRF', uf: 'SP', reg: 'SE', tecnico: 'Professor Nestor', formacao: '5-3-2', tatica: 'retranca', estilo: 'Joga recuado e tenta escapar com os pontas.',
      uni: ['#c8202e', '#f4f4f0', '#1c1c1f', '#f4f4f0', '#c8202e', '#1c1c1f', '#f2c230'], uni2: ['#f4f4f0', '#c8202e', '#c8202e', '#1c1c1f', '#f4f4f0', '#c8202e', '#f2c230'],
      hist: [['B', 12, 25, 42, 38], ['B', 14, 36, 51, 38], ['B', 16, 32, 52, 38]] },
    { k: 'tubarao', nome: 'Tubarão do Norte FC', sigla: 'TNF', uf: 'PR', reg: 'S', tecnico: 'Seu Edgar', formacao: '4-3-3', tatica: 'aerea', estilo: 'Aposta em cruzamentos para o centroavante grandão.',
      uni: ['#3a9ad8', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#3a9ad8', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#3a9ad8', '#3a9ad8', '#3a9ad8', '#f4f4f0', '#3a9ad8', '#1c1c1f'],
      hist: [['B', 19, 31, 58, 38], ['C', 7, 24, 21, 19], ['C', 4, 27, 19, 19]] },
  ];
  // ============================================================================================ (7.3.0) OS 20 TIMES DA SÉRIE A (paródias)
  //   hist: os últimos 10 anos (2016 a 2025), no mesmo formato do Brasileirão B: [divisão, posição, gols feitos, gols sofridos, jogos]
  //   (Séries C e D: só a posição). Fonte: as tabelas finais dos Brasileirões A e B de 2016 a 2025.
  const TIMES_A = [
    { k: 'urubu', nome: 'Urubu da Gávea FC', sigla: 'UGF', uf: 'RJ', reg: 'SE', tecnico: 'Mister Anacleto', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Elenco caro: troca passes no campo do rival e sufoca com pressão alta.',
      uni: ['#c8202e', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#c8202e', '#1c1c1f', '#2a72d6'], uni2: ['#f4f4f0', '#c8202e', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#c8202e', '#1c1c1f'],
      hist: [['A', 3, 52, 35, 38], ['A', 6, 49, 38, 38], ['A', 2, 59, 29, 38], ['A', 1, 86, 37, 38], ['A', 1, 68, 48, 38], ['A', 2, 69, 36, 38], ['A', 5, 60, 39, 38], ['A', 4, 56, 42, 38], ['A', 3, 61, 42, 38], ['A', 1, 78, 27, 38]] },
    { k: 'periquito', nome: 'Porco da Pompeia', sigla: 'PDP', uf: 'SP', reg: 'SE', tecnico: 'Mister Arnaldo', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Compacto e frio: defende bem, rouba no meio e mata na transição.',
      uni: ['#0b6b3a', '#0b6b3a', '#f4f4f0', '#f4f4f0', '#0b6b3a', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#0b6b3a', '#0b6b3a', '#0b6b3a', '#f4f4f0', '#0b6b3a', '#1c1c1f'],
      hist: [['A', 1, 62, 32, 38], ['A', 2, 61, 45, 38], ['A', 1, 64, 26, 38], ['A', 3, 61, 32, 38], ['A', 7, 51, 37, 38], ['A', 3, 58, 43, 38], ['A', 1, 66, 27, 38], ['A', 1, 64, 33, 38], ['A', 2, 60, 33, 38], ['A', 2, 66, 33, 38]] },
    { k: 'raposa', nome: 'Raposa Celeste EC', sigla: 'RCE', uf: 'MG', reg: 'SE', tecnico: 'Professor Tadeu', formacao: '4-4-2', tatica: 'contra', estilo: 'Defesa sólida e meio-campo paciente: decide nos detalhes.',
      uni: ['#1d4fb0', '#1d4fb0', '#f4f4f0', '#f4f4f0', '#1d4fb0', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1d4fb0', '#1d4fb0', '#1d4fb0', '#f4f4f0', '#1d4fb0', '#f2c230'],
      hist: [['A', 12, 48, 49, 38], ['A', 5, 47, 39, 38], ['A', 8, 34, 34, 38], ['A', 17, 27, 46, 38], ['B', 11, 39, 32, 38], ['B', 14, 42, 44, 38], ['B', 1, 57, 26, 38], ['A', 14, 35, 32, 38], ['A', 9, 43, 41, 38], ['A', 3, 55, 31, 38]] },
    { k: 'leaocaipira', nome: 'Leão Caipira FC', sigla: 'LCF', uf: 'SP', reg: 'SE', tecnico: 'Professor Belarmino', formacao: '4-3-3', tatica: 'aerea', estilo: 'Intenso: jogo direto, muita bola parada e força pelo alto.',
      uni: ['#f2c230', '#127a3a', '#127a3a', '#127a3a', '#f2c230', '#127a3a', '#1d4fa0'], uni2: ['#127a3a', '#f2c230', '#f2c230', '#f4f4f0', '#127a3a', '#f2c230', '#1d4fa0'],
      hist: [['D', 20, 0, 0, 0], ['D', 20, 0, 0, 0], ['D', 12, 0, 0, 0], ['D', 20, 0, 0, 0], ['D', 1, 0, 0, 0], ['C', 16, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 6, 42, 31, 38], ['B', 2, 42, 26, 38], ['A', 4, 63, 39, 38]] },
    { k: 'laranjeiras', nome: 'Tricolor das Laranjeiras FC', sigla: 'TDL', uf: 'RJ', reg: 'SE', tecnico: 'Dona Heloísa', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Toque curto e aproximação: o famoso jogo apoiado.',
      uni: ['#7a1f2b', '#0f6b3a', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#7a1f2b', '#1c1c1f'], uni2: ['#f4f4f0', '#7a1f2b', '#0f6b3a', '#7a1f2b', '#f4f4f0', '#0f6b3a', '#1c1c1f'],
      hist: [['A', 13, 45, 45, 38], ['A', 14, 50, 53, 38], ['A', 12, 32, 46, 38], ['A', 14, 38, 46, 38], ['A', 5, 55, 42, 38], ['A', 7, 38, 38, 38], ['A', 3, 63, 41, 38], ['A', 7, 51, 47, 38], ['A', 13, 33, 39, 38], ['A', 5, 50, 39, 38]] },
    { k: 'glorioso', nome: 'Glorioso da Estrela FR', sigla: 'GEF', uf: 'RJ', reg: 'SE', tecnico: 'Seu Artur', formacao: '4-3-3', tatica: 'contra', estilo: 'Vertical e rápido: rouba a bola e acelera pelas pontas.',
      uni: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#f2c230'],
      hist: [['A', 5, 43, 39, 38], ['A', 10, 45, 42, 38], ['A', 9, 38, 46, 38], ['A', 15, 31, 45, 38], ['A', 20, 32, 62, 38], ['B', 1, 56, 31, 38], ['A', 11, 41, 43, 38], ['A', 5, 58, 37, 38], ['A', 1, 59, 29, 38], ['A', 6, 58, 38, 38]] },
    { k: 'esquadrao', nome: 'Esquadrão da Boa Terra', sigla: 'EBT', uf: 'BA', reg: 'NE', tecnico: 'Mestre Caetano', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Gosta da bola: posse longa no campo de ataque.',
      uni: ['#f4f4f0', '#1f5bc4', '#c8202e', '#1f5bc4', '#f4f4f0', '#c8202e', '#1c1c1f'], uni2: ['#1f5bc4', '#c8202e', '#f4f4f0', '#1f5bc4', '#1f5bc4', '#f4f4f0', '#1c1c1f'],
      hist: [['B', 4, 57, 34, 38], ['A', 12, 50, 48, 38], ['A', 11, 39, 41, 38], ['A', 11, 44, 43, 38], ['A', 14, 48, 59, 38], ['A', 18, 42, 51, 38], ['B', 3, 43, 29, 38], ['A', 16, 50, 53, 38], ['A', 8, 49, 49, 38], ['A', 7, 50, 47, 38]] },
    { k: 'morumbi', nome: 'Tricolor do Morumbi', sigla: 'TDM', uf: 'SP', reg: 'SE', tecnico: 'Seu Hernani', formacao: '3-5-2', tatica: 'falso9', estilo: 'Meio-campo cheio e um 9 que volta para armar.',
      uni: ['#f4f4f0', '#c8202e', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#c8202e', '#1d4fa0'], uni2: ['#c8202e', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#c8202e', '#f4f4f0', '#1d4fa0'],
      hist: [['A', 10, 44, 36, 38], ['A', 13, 48, 49, 38], ['A', 5, 46, 34, 38], ['A', 6, 39, 30, 38], ['A', 4, 59, 41, 38], ['A', 13, 31, 39, 38], ['A', 9, 55, 42, 38], ['A', 11, 40, 38, 38], ['A', 6, 53, 43, 38], ['A', 8, 43, 47, 38]] },
    { k: 'imortal', nome: 'Imortal Tricolor FBPA', sigla: 'ITG', uf: 'RS', reg: 'S', tecnico: 'Mister Osório', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Raça e transição rápida: cresce nos jogos grandes.',
      uni: ['#2a7fd6', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#f4f4f0', '#2a7fd6', '#f2c230'], uni2: ['#f4f4f0', '#2a7fd6', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#2a7fd6', '#f2c230'],
      hist: [['A', 9, 41, 44, 38], ['A', 4, 55, 36, 38], ['A', 4, 48, 27, 38], ['A', 4, 64, 39, 38], ['A', 6, 53, 40, 38], ['A', 17, 44, 51, 38], ['B', 2, 50, 26, 38], ['A', 2, 63, 56, 38], ['A', 14, 44, 50, 38], ['A', 9, 47, 50, 38]] },
    { k: 'touro', nome: 'Touro de Bragança EC', sigla: 'TBR', uf: 'SP', reg: 'SE', tecnico: 'Professor Hans', formacao: '4-3-3', tatica: 'contra', estilo: 'Pressão alta e jogo vertical, sem medo de ninguém.',
      uni: ['#f4f4f0', '#d01c2a', '#d01c2a', '#d01c2a', '#f4f4f0', '#d01c2a', '#1c1c1f'], uni2: ['#d01c2a', '#f4f4f0', '#f4f4f0', '#d01c2a', '#d01c2a', '#f4f4f0', '#1c1c1f'],
      hist: [['B', 19, 30, 54, 38], ['C', 8, 0, 0, 0], ['C', 3, 0, 0, 0], ['B', 1, 64, 27, 38], ['A', 10, 50, 40, 38], ['A', 6, 55, 46, 38], ['A', 14, 49, 59, 38], ['A', 6, 49, 35, 38], ['A', 16, 44, 48, 38], ['A', 10, 45, 57, 38]] },
    { k: 'galo', nome: 'Galo Alvinegro de Minas', sigla: 'GAM', uf: 'MG', reg: 'SE', tecnico: 'Seu Juscelino', formacao: '4-4-2', tatica: 'aerea', estilo: 'Muita força pelo alto e um centroavante matador.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#f2c230'], uni2: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'],
      hist: [['A', 4, 61, 53, 38], ['A', 9, 52, 49, 38], ['A', 6, 56, 43, 38], ['A', 13, 45, 49, 38], ['A', 3, 64, 45, 38], ['A', 1, 67, 34, 38], ['A', 7, 45, 37, 38], ['A', 3, 52, 32, 38], ['A', 12, 47, 54, 38], ['A', 11, 43, 44, 38]] },
    { k: 'peixe', nome: 'Peixe da Vila FC', sigla: 'PVF', uf: 'SP', reg: 'SE', tecnico: 'Seu Afonso', formacao: '4-3-3', tatica: 'falso9', estilo: 'Ataque leve e driblador; a defesa sofre.',
      uni: ['#f4f4f0', '#f4f4f0', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1d4fa0'], uni2: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1d4fa0'],
      hist: [['A', 2, 59, 35, 38], ['A', 3, 42, 32, 38], ['A', 10, 46, 40, 38], ['A', 2, 60, 33, 38], ['A', 8, 52, 51, 38], ['A', 10, 35, 40, 38], ['A', 12, 44, 41, 38], ['A', 17, 39, 64, 38], ['B', 1, 57, 32, 38], ['A', 12, 45, 50, 38]] },
    { k: 'timao', nome: 'Timão do Povo SC', sigla: 'TPS', uf: 'SP', reg: 'SE', tecnico: 'Seu Brandão', formacao: '4-4-2', tatica: 'retranca', estilo: 'Muita marcação e jogo de raça: vence apertado.',
      uni: ['#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#c8352b'], uni2: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#c8352b'],
      hist: [['A', 7, 48, 42, 38], ['A', 1, 50, 30, 38], ['A', 13, 34, 35, 38], ['A', 8, 42, 34, 38], ['A', 12, 45, 45, 38], ['A', 5, 40, 36, 38], ['A', 4, 44, 36, 38], ['A', 13, 47, 48, 38], ['A', 7, 54, 45, 38], ['A', 13, 42, 47, 38]] },
    { k: 'colina', nome: 'Gigante da Colina CR', sigla: 'GCR', uf: 'RJ', reg: 'SE', tecnico: 'Professor Fernão', formacao: '4-2-3-1', tatica: 'aerea', estilo: 'Faz muitos gols, mas leva muitos também.',
      uni: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#2a72d6'], uni2: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#2a72d6'],
      hist: [['B', 3, 54, 41, 38], ['A', 7, 40, 47, 38], ['A', 16, 41, 48, 38], ['A', 12, 39, 45, 38], ['A', 17, 37, 56, 38], ['B', 10, 43, 52, 38], ['B', 4, 48, 36, 38], ['A', 15, 41, 51, 38], ['A', 10, 43, 56, 38], ['A', 14, 55, 60, 38]] },
    { k: 'leaodabarra', nome: 'Leão da Barra EC', sigla: 'LDB', uf: 'BA', reg: 'NE', tecnico: 'Mestre Gilberto', formacao: '5-3-2', tatica: 'retranca', estilo: 'Fecha atrás e luta por cada bola.',
      uni: ['#c8202e', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#c8202e', '#f2c230'], uni2: ['#f4f4f0', '#c8202e', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#c8202e', '#f2c230'],
      hist: [['A', 16, 51, 53, 38], ['A', 16, 50, 58, 38], ['A', 19, 36, 63, 38], ['B', 12, 42, 48, 38], ['B', 14, 45, 45, 38], ['B', 18, 31, 32, 38], ['C', 2, 0, 0, 0], ['B', 1, 50, 31, 38], ['A', 11, 45, 52, 38], ['A', 15, 35, 52, 38]] },
    { k: 'saci', nome: 'Saci Colorado SC', sigla: 'SCS', uf: 'RS', reg: 'S', tecnico: 'Professor Abelardo', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Equilibrado, mas oscila: alterna grandes jogos e tropeços.',
      uni: ['#d0181f', '#d0181f', '#f4f4f0', '#f4f4f0', '#d0181f', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d0181f', '#d0181f', '#d0181f', '#f4f4f0', '#d0181f', '#1c1c1f'],
      hist: [['A', 17, 35, 41, 38], ['B', 2, 54, 26, 38], ['A', 3, 51, 29, 38], ['A', 7, 44, 39, 38], ['A', 2, 61, 35, 38], ['A', 12, 44, 42, 38], ['A', 2, 58, 31, 38], ['A', 9, 46, 45, 38], ['A', 5, 53, 36, 38], ['A', 16, 44, 57, 38]] },
    { k: 'coxa', nome: 'Coxa do Alto da Glória', sigla: 'CAG', uf: 'PR', reg: 'S', tecnico: 'Seu Moacir', formacao: '4-4-2', tatica: 'retranca', estilo: 'Defesa forte: subiu sofrendo pouquíssimos gols.',
      uni: ['#f4f4f0', '#0a6b34', '#0a6b34', '#1c1c1f', '#f4f4f0', '#0a6b34', '#f2c230'], uni2: ['#0a6b34', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#0a6b34', '#f4f4f0', '#f2c230'],
      hist: [['A', 15, 41, 42, 38], ['A', 17, 42, 51, 38], ['B', 10, 40, 44, 38], ['B', 3, 48, 34, 38], ['A', 19, 31, 54, 38], ['B', 3, 49, 35, 38], ['A', 15, 39, 60, 38], ['A', 19, 41, 73, 38], ['B', 12, 41, 44, 38], ['B', 1, 39, 23, 38]] },
    { k: 'furacao', nome: 'Furacão da Baixada', sigla: 'FDB', uf: 'PR', reg: 'S', tecnico: 'Mister Augusto', formacao: '4-3-3', tatica: 'contra', estilo: 'Intenso e vertical, joga com o estádio fervendo.',
      uni: ['#c8202e', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#c8202e', '#1c1c1f', '#f4f4f0'], uni2: ['#f4f4f0', '#c8202e', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#c8202e', '#1c1c1f'],
      hist: [['A', 6, 38, 32, 38], ['A', 11, 45, 43, 38], ['A', 7, 54, 37, 38], ['A', 5, 51, 32, 38], ['A', 9, 38, 36, 38], ['A', 14, 41, 45, 38], ['A', 6, 48, 48, 38], ['A', 8, 51, 43, 38], ['A', 17, 40, 46, 38], ['B', 2, 53, 43, 38]] },
    { k: 'verdaooeste', nome: 'Verdão do Oeste AF', sigla: 'VDO', uf: 'SC', reg: 'S', tecnico: 'Seu Ivanor', formacao: '4-4-2', tatica: 'contra', estilo: 'Unido e aguerrido: compete com o coração.',
      uni: ['#0e7a3e', '#0e7a3e', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      hist: [['A', 11, 49, 56, 38], ['A', 8, 47, 49, 38], ['A', 14, 34, 50, 38], ['A', 19, 31, 52, 38], ['B', 1, 42, 21, 38], ['A', 20, 27, 67, 38], ['B', 14, 37, 39, 38], ['B', 16, 38, 43, 38], ['B', 15, 34, 45, 38], ['B', 3, 52, 35, 38]] },
    { k: 'leaoazul', nome: 'Leão Azul da Amazônia', sigla: 'LAA', uf: 'PA', reg: 'N', tecnico: 'Professor Sabino', formacao: '4-3-3', tatica: 'aerea', estilo: 'Torcida gigante empurra; aposta no cruzamento.',
      uni: ['#14234a', '#14234a', '#f4f4f0', '#14234a', '#14234a', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#14234a', '#14234a', '#f4f4f0', '#f4f4f0', '#14234a', '#f2c230'],
      hist: [['C', 10, 0, 0, 0], ['C', 9, 0, 0, 0], ['C', 11, 0, 0, 0], ['C', 9, 0, 0, 0], ['C', 3, 0, 0, 0], ['B', 17, 31, 42, 38], ['C', 10, 0, 0, 0], ['C', 6, 0, 0, 0], ['C', 3, 0, 0, 0], ['B', 4, 51, 39, 38]] },
  ];
  const IDX = {}; TIMES_B.forEach((t, i) => { IDX[t.k] = i; });
  const NOME_REG = { NE: 'Nordeste', SE: 'Sudeste', S: 'Sul', CO: 'Centro-Oeste', N: 'Norte' };
  const NOME_TATICA = { tikitaka: 'Toque de bola', falso9: 'Falso 9', retranca: 'Retranca', contra: 'Contra-ataque', aerea: 'Bola aérea' };

  // ---- (7.4.4) O NIVELAMENTO ENTRE OS CAMPEONATOS (habilidade de 0 a 100 = setor × 10). As estrelas são relativas ao campeonato
  //   (um 5 estrelas da várzea é mais fraco que um 5 estrelas do Brasileirão B, que é mais fraco que um do Brasileirão A), mas a habilidade não:
  //   várzea 30–60 (varzea.js) · times pequenos do interior 46–53 · Brasileirão B 50–70 · Brasileirão A 65–85 · (7.5.2) Espanha e Inglaterra
  //   64–100 (os mais fracos no nível de um time forte do Brasileirão B; os gigantes perto de 100: ver nivelarEuropa).
  const FAIXA = { B: [5.0, 7.0], A: [6.5, 8.4] }, BASE_B0 = [5.1, 1.8];
  // ---- A FORÇA PELOS 3 ANOS: posição na escada das divisões (A 1–20, B 21–40, C 41–60, D 61+), gols por jogo com o peso da
  //   divisão (gol no Brasileirão A vale mais; sofrer na Série C pesa mais). Pesos dos anos: 2023 = 0,2 · 2024 = 0,3 · 2025 = 0,5.
  //   ov (0 a 1) = 0,5 × posição + 0,25 × ataque + 0,25 × defesa, normalizados entre os 20.
  (function calcularForca() {
    const W = [0.2, 0.3, 0.5], AJ = { A: [1.2, 0.85], B: [1, 1], C: [0.82, 1.2] }, OFF = { A: 0, B: 20, C: 40, D: 60 };
    const raw = TIMES_B.map((t) => {
      let r = 0, a = 0, d = 0, wa = 0;
      t.hist.forEach(([div, p, gf, ga, n], i) => {
        r += W[i] * (1 - (OFF[div] + p - 1) / 79);
        if (n) { const [fa, fd] = AJ[div]; a += W[i] * gf / n * fa; d += W[i] * ga / n * fd; wa += W[i]; }
      });
      return { r, a: a / wa, d: d / wa };
    });
    const norm = (k, inv) => { const v = raw.map((x) => x[k]), lo = Math.min(...v), hi = Math.max(...v); return v.map((x) => (inv ? hi - x : x - lo) / (hi - lo)); };
    const R = norm('r'), A = norm('a'), D = norm('d', true);
    TIMES_B.forEach((t, i) => {
      t.ov = 0.5 * R[i] + 0.25 * A[i] + 0.25 * D[i]; t.atk = A[i]; t.def = D[i]; t.rank = R[i];
      t.gpj = r1(raw[i].a * 100) / 100; t.gsj = r1(raw[i].d * 100) / 100;
      const base = BASE_B0[0] + t.ov * BASE_B0[1], fx = (v) => r1(clampN(v, FAIXA.B[0], FAIXA.B[1]));   // (7.4.4) Brasileirão B: habilidade de 50 a 70
      t.setores = { gk: fx(base + (D[i] - 0.5) * 0.9), def: fx(base + (D[i] - 0.5) * 1.1), mid: fx(base + (R[i] - 0.5) * 0.6), fwd: fx(base + (A[i] - 0.5) * 1.1) };
      t.estrelas = t.ov >= 0.75 ? 5 : t.ov >= 0.55 ? 4 : t.ov >= 0.42 ? 3 : t.ov >= 0.2 ? 2 : 1;
    });
    const ord = TIMES_B.map((t, i) => i).sort((a, b) => TIMES_B[b].ov - TIMES_B[a].ov);
    ord.forEach((ti, pos) => { TIMES_B[ti].forcaPos = pos + 1; TIMES_B[ti].faixa = pos < 7 ? 'bom' : pos < 14 ? 'medio' : 'ruim'; });
  })();
  const timesDaFaixa = (f) => TIMES_B.filter((t) => t.faixa === f);
  TIMES_B.forEach((t) => { t.div0 = 'B'; });

  // ============================================================================================ (7.6.21) OS 4 TIMES RESERVAS (a "Série C")
  //   Não existe uma Série C jogável: no fim de cada temporada os 4 últimos do Brasileirão B CAEM e os 4 que estavam "na C" voltam no
  //   lugar deles. No 1º ano os que voltam são estes 4 (paródias de clubes da Série C de 2026); depois, os que caíram no ano anterior.
  //   Ou seja, sempre voltam os 4 que estão lá, e quem cai muda. O time do jogador que cai para a C tem o contrato cancelado e recebe
  //   propostas de outros clubes (serieb: fluxoRebaixado). A força: a do meio para baixo do Brasileirão B (quem volta da C não é saco de
  //   pancada: briga para ficar, e assim quem cai muda de um ano para o outro).
  const TIMES_C = [
    { k: 'papao', nome: 'Papão do Norte SC', sigla: 'PNS', uf: 'PA', reg: 'N', tecnico: 'Seu Raimundo', formacao: '4-3-3', tatica: 'contra', estilo: 'Torcida enorme e time raçudo: aperta no começo e vive de contra-ataque.',
      uni: ['#4aa8e0', '#f4f4f0', '#14285a', '#14285a', '#4aa8e0', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#4aa8e0', '#4aa8e0', '#4aa8e0', '#f4f4f0', '#4aa8e0', '#1c1c1f'],
      hist: [['B', 12, 38, 44, 38], ['B', 17, 33, 49, 38], ['C', 6, 24, 21, 19]], forca: { ov: 0.42, atk: 0.6, def: 0.4, rank: 0.45 } },
    { k: 'onca', nome: 'Onça do Rio Negro AC', sigla: 'ORN', uf: 'AM', reg: 'N', tecnico: 'Professor Adalberto', formacao: '4-4-2', tatica: 'retranca', estilo: 'Forte em casa, no calor: fecha o meio e espera o erro do rival.',
      uni: ['#f2b81a', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f2b81a', '#1c1c1f', '#2a7a3a'], uni2: ['#1c1c1f', '#f2b81a', '#f2b81a', '#1c1c1f', '#1c1c1f', '#f2b81a', '#2a7a3a'],
      hist: [['C', 3, 27, 18, 19], ['B', 18, 31, 52, 38], ['C', 8, 21, 22, 19]], forca: { ov: 0.36, atk: 0.35, def: 0.6, rank: 0.35 } },
    { k: 'locomotiva', nome: 'Locomotiva Grená AE', sigla: 'LGA', uf: 'SP', reg: 'SE', tecnico: 'Dona Iracema', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Toca a bola com paciência; a defesa é baixa e sofre no jogo aéreo.',
      uni: ['#7a1f2b', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#7a1f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#7a1f2b', '#7a1f2b', '#7a1f2b', '#f4f4f0', '#7a1f2b', '#1c1c1f'],
      hist: [['C', 9, 22, 20, 19], ['C', 4, 26, 17, 19], ['B', 19, 30, 55, 38]], forca: { ov: 0.3, atk: 0.5, def: 0.3, rank: 0.3 } },
    { k: 'quadricolor', nome: 'Quadricolor do Vale FC', sigla: 'QVF', uf: 'SC', reg: 'S', tecnico: 'Mister Guido', formacao: '4-4-2', tatica: 'aerea', estilo: 'Cruzamento e bola parada: o zagueirão é o artilheiro do time.',
      uni: ['#1f8a3a', '#f2c230', '#e0262e', '#f4f4f0', '#1f8a3a', '#f2c230', '#1c1c1f'], uni2: ['#f4f4f0', '#1f8a3a', '#e0262e', '#1f8a3a', '#f4f4f0', '#1f8a3a', '#1c1c1f'],
      hist: [['B', 16, 36, 47, 38], ['C', 11, 19, 24, 19], ['C', 7, 23, 22, 19]], forca: { ov: 0.26, atk: 0.45, def: 0.45, rank: 0.25 } },
  ];
  TIMES_C.forEach((t, i) => {                                           // a força: na régua do Brasileirão B, abaixo dos mais fracos
    const F = t.forca, base = BASE_B0[0] + F.ov * BASE_B0[1], fx = (v) => r1(clampN(v, FAIXA.B[0], FAIXA.B[1]));
    Object.assign(t, { div0: 'C', ov: F.ov, atk: F.atk, def: F.def, rank: F.rank, faixa: 'ruim', forcaPos: 21 + i, estrelas: F.ov >= 0.42 ? 3 : 2 });
    t.setores = { gk: fx(base + (F.def - 0.5) * 0.9), def: fx(base + (F.def - 0.5) * 1.1), mid: fx(base + (F.rank - 0.5) * 0.6), fwd: fx(base + (F.atk - 0.5) * 1.1) };
  });

  // ---- (7.3.0) A FORÇA DA SÉRIE A PELOS ÚLTIMOS 10 ANOS. O padrão que aparece nas tabelas de 2016 a 2025:
  //   · a posição na escada das divisões (A 1–20, B 21–40, C 41–60, D 61–80) é o que mais pesa, com os anos recentes valendo mais
  //     (pesos de 2016 a 2025: 3, 4, 5, 6, 8, 9, 11, 13, 17 e 24%): quem foi campeão há 8 anos e caiu depois não é favorito hoje;
  //   · gols feitos e sofridos por jogo, com o peso da divisão (fazer gol na A vale mais; sofrer na B/C pesa mais);
  //   · a TENDÊNCIA (média dos 3 últimos anos menos a dos 7 anteriores): quem vem subindo forte (o Leão Caipira saiu da Série D
  //     para o 4º lugar da A) ganha um empurrão, quem vem caindo perde.
  //   ov = 0,45 × posição + 0,2 × ataque + 0,2 × defesa + 0,15 × tendência (tudo normalizado entre os 20).
  //   A escala de habilidade do Brasileirão A fica ACIMA da da B: setores de 6,6 a 8,4 (Brasileirão B: 5,1 a 6,9) — (7.4.4) antes 8,0–9,4 e 6,05–7,8.
  const BASE_A = [6.6, 1.75], BASE_B = BASE_B0;
  const estrelasA = (ov) => (ov >= 0.85 ? 5 : ov >= 0.6 ? 4 : ov >= 0.42 ? 3 : ov >= 0.2 ? 2 : 1);
  (function calcularForcaA() {
    const W = [0.03, 0.04, 0.05, 0.06, 0.08, 0.09, 0.11, 0.13, 0.17, 0.24], OFF = { A: 0, B: 20, C: 40, D: 60 }, AJ = { A: [1.2, 0.85], B: [1, 1], C: [0.82, 1.2], D: [0.7, 1.3] };
    const raw = TIMES_A.map((t) => {
      let r = 0, a = 0, d = 0, wa = 0; const esc = [];
      t.hist.forEach(([div, p, gf, ga, n], i) => {
        const e = 1 - (OFF[div] + p - 1) / 79; esc.push(e); r += W[i] * e;
        if (n) { const [fa, fd] = AJ[div]; a += W[i] * gf / n * fa; d += W[i] * ga / n * fd; wa += W[i]; }
      });
      const tend = esc.slice(-3).reduce((s, x) => s + x, 0) / 3 - esc.slice(0, 7).reduce((s, x) => s + x, 0) / 7;
      return { r, a: a / wa, d: d / wa, tend };
    });
    const norm = (k, inv) => { const v = raw.map((x) => x[k]), lo = Math.min(...v), hi = Math.max(...v); return v.map((x) => (inv ? hi - x : x - lo) / (hi - lo)); };
    const R = norm('r'), A = norm('a'), D = norm('d', true), TD = norm('tend');
    const ov0 = TIMES_A.map((t, i) => 0.45 * R[i] + 0.2 * A[i] + 0.2 * D[i] + 0.15 * TD[i]), lo = Math.min(...ov0), hi = Math.max(...ov0);
    TIMES_A.forEach((t, i) => {
      t.div0 = 'A'; t.ov = (ov0[i] - lo) / (hi - lo); t.atk = A[i]; t.def = D[i]; t.rank = R[i]; t.tend = TD[i];
      t.gpj = r1(raw[i].a * 100) / 100; t.gsj = r1(raw[i].d * 100) / 100;
      const base = BASE_A[0] + t.ov * BASE_A[1], fx = (v) => r1(clampN(v, FAIXA.A[0], FAIXA.A[1]));   // (7.4.4) Brasileirão A: habilidade de 65 a 85
      t.setores = { gk: fx(base + (D[i] - 0.5) * 0.7), def: fx(base + (D[i] - 0.5) * 0.9), mid: fx(base + (R[i] - 0.5) * 0.5), fwd: fx(base + (A[i] - 0.5) * 0.9) };
      t.estrelas = estrelasA(t.ov); t.faixa = 'A';
    });
  })();
  // ============================================================================================ (7.5.2) AS LIGAS DA EUROPA
  //   20 paródias da 1ª divisão da Espanha (TIMES_ES) e 20 da Inglaterra (TIMES_EN), temporada 2026-27, com nome, cores, escudo
  //   (pixel art 32x32 em EMB_EU), uniforme (uniformes.js) e estádio (estadiosA.js) próprios.
  //   hist: as 10 últimas temporadas (2016-17 a 2025-26), no mesmo formato do Brasileirão A: [divisão, posição, gols feitos, gols sofridos,
  //   jogos]. 'A' = 1ª divisão (38 jogos) · 'B' = 2ª divisão (Espanha: 22 times e 42 jogos; Inglaterra: 24 times e 46 jogos) ·
  //   'C' e 'D' = 3ª e 4ª divisões (só a posição). Fonte: as tabelas finais de cada temporada (La Liga, Segunda, Premier League e
  //   Championship); 3ª e 4ª divisões aproximadas.
  const TIMES_ES = [
    { k: 'blaugrana', nome: 'Culé Condal FC', sigla: 'CCF', tecnico: 'Herr Wilhelm', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Posse de bola sufocante, linha alta e pontas abertos: o toque de bola da casa.',
      uni: ['#a50044', '#004d98', '#edbb00', '#004d98', '#004d98', '#edbb00', '#1fb38a'], uni2: ['#edbb00', '#a50044', '#a50044', '#edbb00', '#edbb00', '#a50044', '#1c1c1f'],
      hist: [['A', 2, 116, 37, 38], ['A', 1, 99, 29, 38], ['A', 1, 90, 36, 38], ['A', 2, 86, 38, 38], ['A', 3, 85, 38, 38], ['A', 2, 68, 38, 38], ['A', 1, 70, 20, 38], ['A', 2, 79, 44, 38], ['A', 1, 102, 39, 38], ['A', 1, 95, 36, 38]] },
    { k: 'merengue', nome: 'Merengue Real CF', sigla: 'MRC', tecnico: 'Don Ramiro', formacao: '4-3-3', tatica: 'contra', estilo: 'Estrelas caríssimas: contra-ataque fulminante e cresce nos jogos grandes.',
      uni: ['#f4f4f0', '#c9a227', '#c9a227', '#f4f4f0', '#f4f4f0', '#1c2a4a', '#2a72d6'], uni2: ['#1c2a4a', '#c9a227', '#c9a227', '#1c2a4a', '#1c2a4a', '#c9a227', '#f2c230'],
      hist: [['A', 1, 106, 41, 38], ['A', 3, 94, 44, 38], ['A', 3, 63, 46, 38], ['A', 1, 70, 25, 38], ['A', 2, 67, 28, 38], ['A', 1, 80, 31, 38], ['A', 2, 75, 36, 38], ['A', 1, 87, 26, 38], ['A', 2, 78, 38, 38], ['A', 2, 77, 35, 38]] },
    { k: 'colchonero', nome: 'Colchonero del Manzanares', sigla: 'CDM', tecnico: 'Míster Ezequiel', formacao: '4-4-2', tatica: 'retranca', estilo: 'Bloco baixo, entrega total e bola parada: sofre muito pouco.',
      uni: ['#c8202e', '#f4f4f0', '#1d2f6f', '#1d2f6f', '#c8202e', '#f4f4f0', '#f2c230'], uni2: ['#1d2f6f', '#c8202e', '#c8202e', '#1d2f6f', '#1d2f6f', '#c8202e', '#1fb38a'],
      hist: [['A', 3, 70, 27, 38], ['A', 2, 58, 22, 38], ['A', 2, 55, 29, 38], ['A', 3, 51, 27, 38], ['A', 1, 67, 25, 38], ['A', 3, 65, 43, 38], ['A', 3, 70, 33, 38], ['A', 4, 70, 43, 38], ['A', 3, 68, 30, 38], ['A', 4, 62, 44, 38]] },
    { k: 'submarino', nome: 'Submarino Amarillo CF', sigla: 'SAC', tecnico: 'Míster Vicente', formacao: '4-4-2', tatica: 'tikitaka', estilo: 'Equilibrado e veloz: troca passes e acelera pelos lados.',
      uni: ['#ffe02a', '#1d4fa0', '#1d4fa0', '#1d4fa0', '#ffe02a', '#1d4fa0', '#c8202e'], uni2: ['#1d4fa0', '#ffe02a', '#ffe02a', '#1d4fa0', '#1d4fa0', '#ffe02a', '#1c1c1f'],
      hist: [['A', 5, 56, 33, 38], ['A', 5, 57, 50, 38], ['A', 14, 49, 52, 38], ['A', 5, 63, 49, 38], ['A', 7, 60, 44, 38], ['A', 7, 63, 37, 38], ['A', 5, 59, 40, 38], ['A', 8, 65, 65, 38], ['A', 5, 71, 51, 38], ['A', 3, 72, 46, 38]] },
    { k: 'verdiblanco', nome: 'Verdiblanco de Heliópolis', sigla: 'VDH', tecnico: 'Don Rafael', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Técnico e ofensivo: muita posse e jogadas pelo meio.',
      uni: ['#0b8f3c', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#0b8f3c', '#f4f4f0', '#1c1c1f'], uni2: ['#f2c230', '#0b8f3c', '#0b8f3c', '#0b8f3c', '#f2c230', '#0b8f3c', '#1c1c1f'],
      hist: [['A', 15, 41, 64, 38], ['A', 6, 60, 61, 38], ['A', 10, 44, 52, 38], ['A', 15, 48, 60, 38], ['A', 6, 50, 50, 38], ['A', 5, 62, 40, 38], ['A', 6, 46, 41, 38], ['A', 7, 48, 45, 38], ['A', 6, 57, 50, 38], ['A', 5, 59, 48, 38]] },
    { k: 'leones', nome: 'Leones de la Ría', sigla: 'LDR', tecnico: 'Don Koldo', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Só jogadores da terra: intensidade, pressão e jogo pelos lados.',
      uni: ['#d01c2a', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#d01c2a', '#2a72d6'], uni2: ['#14713d', '#f4f4f0', '#f4f4f0', '#14713d', '#14713d', '#f4f4f0', '#f2c230'],
      hist: [['A', 7, 53, 43, 38], ['A', 16, 41, 49, 38], ['A', 8, 41, 45, 38], ['A', 11, 41, 38, 38], ['A', 10, 46, 42, 38], ['A', 8, 43, 36, 38], ['A', 8, 47, 43, 38], ['A', 5, 61, 37, 38], ['A', 4, 54, 29, 38], ['A', 12, 43, 58, 38]] },
    { k: 'txuriurdin', nome: 'Txuri-Urdin Donostiarra', sigla: 'TUD', tecnico: 'Don Iñaki', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Feito na base: passe curto, paciência e aproximação.',
      uni: ['#1d5fb0', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#1d5fb0', '#f4f4f0', '#f2c230'], uni2: ['#1c1c1f', '#e8742a', '#e8742a', '#1c1c1f', '#1c1c1f', '#e8742a', '#2a72d6'],
      hist: [['A', 6, 59, 53, 38], ['A', 12, 66, 59, 38], ['A', 9, 45, 46, 38], ['A', 6, 56, 48, 38], ['A', 5, 59, 38, 38], ['A', 6, 40, 37, 38], ['A', 4, 51, 35, 38], ['A', 6, 51, 39, 38], ['A', 11, 35, 46, 38], ['A', 10, 59, 61, 38]] },
    { k: 'celeste', nome: 'Celeste Olívico FC', sigla: 'COF', tecnico: 'Don Xurxo', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Ofensivo, cheio de garotos da base e muito toque de bola.',
      uni: ['#8ac6ea', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#8ac6ea', '#f4f4f0', '#1c1c1f'], uni2: ['#1c2a4a', '#8ac6ea', '#8ac6ea', '#1c2a4a', '#1c2a4a', '#8ac6ea', '#f2c230'],
      hist: [['A', 13, 53, 69, 38], ['A', 13, 59, 60, 38], ['A', 17, 53, 62, 38], ['A', 17, 37, 49, 38], ['A', 8, 55, 57, 38], ['A', 11, 43, 43, 38], ['A', 13, 43, 53, 38], ['A', 13, 46, 57, 38], ['A', 7, 59, 57, 38], ['A', 6, 53, 48, 38]] },
    { k: 'nervion', nome: 'Rojiblanco de Nervión', sigla: 'RDN', tecnico: 'Don Gonzalo', formacao: '4-3-3', tatica: 'contra', estilo: 'Raçudo em casa, mas vive uma fase de reconstrução.',
      uni: ['#f4f4f0', '#d01c2a', '#d01c2a', '#f4f4f0', '#f4f4f0', '#d01c2a', '#1c1c1f'], uni2: ['#d01c2a', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#d01c2a', '#f4f4f0', '#2a72d6'],
      hist: [['A', 4, 69, 49, 38], ['A', 7, 49, 58, 38], ['A', 6, 62, 47, 38], ['A', 4, 54, 34, 38], ['A', 4, 53, 33, 38], ['A', 4, 53, 30, 38], ['A', 12, 47, 54, 38], ['A', 14, 48, 54, 38], ['A', 17, 42, 55, 38], ['A', 13, 46, 60, 38]] },
    { k: 'murcielago', nome: 'Murciélago del Turia', sigla: 'MDT', tecnico: 'Don Paco', formacao: '4-4-2', tatica: 'contra', estilo: 'Linhas compactas e contra-ataque pelos lados.',
      uni: ['#f4f4f0', '#1c1c1f', '#e8742a', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#2a72d6'], uni2: ['#1c1c1f', '#e8742a', '#e8742a', '#1c1c1f', '#1c1c1f', '#e8742a', '#2a72d6'],
      hist: [['A', 12, 56, 65, 38], ['A', 4, 65, 38, 38], ['A', 4, 51, 35, 38], ['A', 9, 46, 53, 38], ['A', 13, 50, 53, 38], ['A', 9, 48, 53, 38], ['A', 16, 42, 45, 38], ['A', 9, 40, 45, 38], ['A', 12, 44, 54, 38], ['A', 9, 46, 55, 38]] },
    { k: 'azulon', nome: 'Azulón del Sur', sigla: 'ADS', tecnico: 'Míster Ramón', formacao: '4-4-2', tatica: 'retranca', estilo: 'Duro e chato de enfrentar: bloco baixo, faltas táticas e bola longa.',
      uni: ['#1d4fa0', '#1d4fa0', '#f4f4f0', '#1d4fa0', '#1d4fa0', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1d4fa0', '#1d4fa0', '#f4f4f0', '#f4f4f0', '#1d4fa0', '#1c1c1f'],
      hist: [['B', 3, 55, 43, 42], ['A', 8, 42, 33, 38], ['A', 5, 48, 35, 38], ['A', 8, 43, 37, 38], ['A', 15, 28, 43, 38], ['A', 15, 33, 41, 38], ['A', 15, 34, 45, 38], ['A', 12, 42, 54, 38], ['A', 13, 34, 39, 38], ['A', 7, 32, 38, 38]] },
    { k: 'franjirrojo', nome: 'Franjirrojo de Vallecas', sigla: 'FDV', tecnico: 'Don Fermín', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Time de bairro: pressão alta e intensidade do começo ao fim.',
      uni: ['#f4f4f0', '#d01c2a', '#d01c2a', '#f4f4f0', '#f4f4f0', '#d01c2a', '#1c1c1f'], uni2: ['#1c1c1f', '#d01c2a', '#d01c2a', '#1c1c1f', '#1c1c1f', '#d01c2a', '#f2c230'],
      hist: [['B', 12, 44, 44, 42], ['B', 1, 67, 48, 42], ['A', 20, 41, 70, 38], ['B', 7, 60, 50, 42], ['B', 6, 52, 40, 42], ['A', 12, 39, 50, 38], ['A', 11, 45, 53, 38], ['A', 17, 29, 48, 38], ['A', 8, 41, 45, 38], ['A', 8, 41, 44, 38]] },
    { k: 'perico', nome: 'Periquitos del Llobregat', sigla: 'PDL', tecnico: 'Don Quique', formacao: '4-4-2', tatica: 'retranca', estilo: 'Defende em bloco e aposta na bola parada.',
      uni: ['#1859b8', '#f4f4f0', '#1859b8', '#1859b8', '#1859b8', '#f4f4f0', '#f2c230'], uni2: ['#1c1c1f', '#1859b8', '#1859b8', '#1c1c1f', '#1c1c1f', '#1859b8', '#f2c230'],
      hist: [['A', 8, 49, 50, 38], ['A', 11, 36, 42, 38], ['A', 7, 48, 50, 38], ['A', 20, 27, 58, 38], ['B', 1, 71, 28, 42], ['A', 14, 40, 53, 38], ['A', 19, 52, 69, 38], ['B', 4, 59, 40, 42], ['A', 14, 40, 51, 38], ['A', 11, 43, 55, 38]] },
    { k: 'babazorro', nome: 'Babazorros de Vitoria', sigla: 'BDV', tecnico: 'Don Ariel', formacao: '4-4-2', tatica: 'retranca', estilo: 'Sofre pouco e vive do erro do rival.',
      uni: ['#1a3f99', '#f4f4f0', '#f4f4f0', '#1a3f99', '#1a3f99', '#f4f4f0', '#f2c230'], uni2: ['#1c1c1f', '#1a3f99', '#1a3f99', '#1c1c1f', '#1c1c1f', '#1a3f99', '#f2c230'],
      hist: [['A', 9, 41, 43, 38], ['A', 14, 40, 50, 38], ['A', 11, 39, 50, 38], ['A', 16, 34, 59, 38], ['A', 16, 36, 57, 38], ['A', 20, 31, 65, 38], ['B', 4, 47, 33, 42], ['A', 10, 36, 46, 38], ['A', 15, 38, 48, 38], ['A', 14, 44, 56, 38]] },
    { k: 'franjiverde', nome: 'Franjiverde Ilicitano', sigla: 'FIL', tecnico: 'Doña Mercedes', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Corajoso com a bola: sai jogando desde o goleiro.',
      uni: ['#f4f4f0', '#0f8a3c', '#0f8a3c', '#1c1c1f', '#f4f4f0', '#0f8a3c', '#f2c230'], uni2: ['#0f8a3c', '#f4f4f0', '#f4f4f0', '#0f8a3c', '#0f8a3c', '#f4f4f0', '#f2c230'],
      hist: [['B', 21, 49, 63, 42], ['C', 4, 0, 0, 0], ['B', 11, 49, 52, 42], ['B', 6, 52, 44, 42], ['A', 17, 34, 55, 38], ['A', 13, 40, 52, 38], ['A', 20, 30, 67, 38], ['B', 11, 43, 46, 42], ['B', 2, 59, 34, 42], ['A', 15, 49, 57, 38]] },
    { k: 'granota', nome: 'Granota UD', sigla: 'GUD', tecnico: 'Don Emilio', formacao: '4-4-2', tatica: 'contra', estilo: 'Transição rápida e muita correria; a defesa sofre.',
      uni: ['#1d3f8f', '#a3123a', '#a3123a', '#1d3f8f', '#1d3f8f', '#a3123a', '#f2c230'], uni2: ['#f4f4f0', '#a3123a', '#1d3f8f', '#f4f4f0', '#f4f4f0', '#1d3f8f', '#1c1c1f'],
      hist: [['B', 1, 57, 32, 42], ['A', 15, 44, 58, 38], ['A', 15, 59, 66, 38], ['A', 12, 47, 53, 38], ['A', 14, 46, 57, 38], ['A', 19, 51, 76, 38], ['B', 3, 46, 30, 42], ['B', 8, 49, 45, 42], ['B', 1, 69, 42, 42], ['A', 16, 47, 61, 38]] },
    { k: 'rojillo', nome: 'Rojillos de Pamplona', sigla: 'RPA', tecnico: 'Míster Luca', formacao: '4-4-2', tatica: 'aerea', estilo: 'Forte pelo alto e muito competitivo em casa.',
      uni: ['#c41a2a', '#1c2a4a', '#1c2a4a', '#1c2a4a', '#1c2a4a', '#c41a2a', '#f2c230'], uni2: ['#f4f4f0', '#c41a2a', '#c41a2a', '#f4f4f0', '#f4f4f0', '#c41a2a', '#1c1c1f'],
      hist: [['A', 19, 40, 94, 38], ['B', 8, 44, 34, 42], ['B', 1, 59, 35, 42], ['A', 10, 46, 54, 38], ['A', 11, 37, 48, 38], ['A', 10, 37, 51, 38], ['A', 7, 37, 42, 38], ['A', 11, 45, 56, 38], ['A', 9, 48, 52, 38], ['A', 17, 44, 50, 38]] },
    { k: 'racinguista', nome: 'Racinguistas de la Bahía', sigla: 'RDB', tecnico: 'Don Germán', formacao: '4-3-3', tatica: 'falso9', estilo: 'Campeão da segunda divisão: ataque fortíssimo e defesa vazada.',
      uni: ['#f4f4f0', '#0f8a3c', '#0f8a3c', '#1c1c1f', '#1c1c1f', '#0f8a3c', '#f2c230'], uni2: ['#0f8a3c', '#1c1c1f', '#1c1c1f', '#0f8a3c', '#0f8a3c', '#1c1c1f', '#f2c230'],
      hist: [['C', 3, 0, 0, 0], ['C', 7, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 22, 39, 56, 42], ['C', 5, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 12, 39, 40, 42], ['B', 7, 63, 55, 42], ['B', 5, 65, 51, 42], ['B', 1, 90, 61, 42]] },
    { k: 'branquiazul', nome: 'Branquiazul Coruñés', sigla: 'BCO', tecnico: 'Don Xosé', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Gigante de volta à elite: meio-campo criativo e torcida apaixonada.',
      uni: ['#1f6fd0', '#f4f4f0', '#f4f4f0', '#1f6fd0', '#1f6fd0', '#f4f4f0', '#f2c230'], uni2: ['#8a1f3a', '#f4f4f0', '#f4f4f0', '#8a1f3a', '#8a1f3a', '#f4f4f0', '#1c1c1f'],
      hist: [['A', 16, 43, 61, 38], ['A', 18, 38, 76, 38], ['B', 6, 50, 32, 42], ['B', 19, 43, 60, 42], ['C', 5, 0, 0, 0], ['C', 2, 0, 0, 0], ['C', 2, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 15, 56, 54, 42], ['B', 2, 65, 44, 42]] },
    { k: 'boquerones', nome: 'Boquerones de la Costa', sigla: 'BQC', tecnico: 'Don Andrés', formacao: '4-4-2', tatica: 'contra', estilo: 'Recém-promovido: compacto e perigoso no contra-ataque.',
      uni: ['#4aa0e8', '#f4f4f0', '#f4f4f0', '#1a3f99', '#1a3f99', '#f4f4f0', '#f2c230'], uni2: ['#1c1c1f', '#4aa0e8', '#4aa0e8', '#1c1c1f', '#1c1c1f', '#4aa0e8', '#f2c230'],
      hist: [['A', 11, 49, 55, 38], ['A', 20, 24, 61, 38], ['B', 3, 51, 31, 42], ['B', 14, 35, 33, 42], ['B', 12, 37, 47, 42], ['B', 18, 36, 57, 42], ['B', 20, 37, 44, 42], ['C', 3, 0, 0, 0], ['B', 16, 42, 46, 42], ['B', 4, 75, 52, 42]] },
  ];
  const TIMES_EN = [
    { k: 'gunners', nome: 'Highbury Gunners FC', sigla: 'HGF', tecnico: 'Gaffer Miguel', formacao: '4-3-3', tatica: 'aerea', estilo: 'Defesa de aço e a bola parada mais perigosa da liga.',
      uni: ['#e0161e', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#e0161e', '#f4f4f0', '#1fb38a'], uni2: ['#1c1c1f', '#e0161e', '#e0161e', '#1c1c1f', '#1c1c1f', '#e0161e', '#f2c230'],
      hist: [['A', 5, 77, 44, 38], ['A', 6, 74, 51, 38], ['A', 5, 73, 51, 38], ['A', 8, 56, 48, 38], ['A', 8, 55, 39, 38], ['A', 5, 61, 48, 38], ['A', 2, 88, 43, 38], ['A', 2, 91, 29, 38], ['A', 2, 69, 34, 38], ['A', 1, 71, 27, 38]] },
    { k: 'citizens', nome: 'Mancunian Sky FC', sigla: 'MSF', tecnico: 'Míster Guillermo', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Máquina de posse: roda a bola até achar o espaço.',
      uni: ['#6cabdd', '#1c2c5b', '#1c2c5b', '#f4f4f0', '#6cabdd', '#1c2c5b', '#f2c230'], uni2: ['#1c2c5b', '#6cabdd', '#6cabdd', '#1c2c5b', '#1c2c5b', '#6cabdd', '#1fb38a'],
      hist: [['A', 3, 80, 39, 38], ['A', 1, 106, 27, 38], ['A', 1, 95, 23, 38], ['A', 2, 102, 35, 38], ['A', 1, 83, 32, 38], ['A', 1, 99, 26, 38], ['A', 1, 94, 33, 38], ['A', 1, 96, 34, 38], ['A', 3, 72, 44, 38], ['A', 2, 77, 35, 38]] },
    { k: 'reddevils', nome: 'Trafford Red Devils', sigla: 'TRD', tecnico: 'Gaffer Michael', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Gigante em reconstrução: transição rápida e muita velocidade.',
      uni: ['#da1a2a', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#da1a2a', '#2a72d6'], uni2: ['#f4f4f0', '#da1a2a', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#da1a2a', '#1c1c1f'],
      hist: [['A', 6, 54, 29, 38], ['A', 2, 68, 28, 38], ['A', 6, 65, 54, 38], ['A', 3, 66, 36, 38], ['A', 2, 73, 44, 38], ['A', 6, 57, 57, 38], ['A', 3, 58, 43, 38], ['A', 8, 57, 58, 38], ['A', 15, 44, 54, 38], ['A', 3, 69, 50, 38]] },
    { k: 'villans', nome: 'Claret Villans FC', sigla: 'CVF', tecnico: 'Don Ernesto', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Muito bem treinado: linha alta e saída de bola caprichada.',
      uni: ['#670e36', '#95bfe5', '#95bfe5', '#f4f4f0', '#95bfe5', '#670e36', '#f2c230'], uni2: ['#f4f4f0', '#670e36', '#670e36', '#670e36', '#f4f4f0', '#670e36', '#1c1c1f'],
      hist: [['B', 13, 47, 48, 46], ['B', 4, 72, 42, 46], ['B', 5, 82, 61, 46], ['A', 17, 41, 67, 38], ['A', 11, 55, 46, 38], ['A', 14, 52, 54, 38], ['A', 7, 51, 46, 38], ['A', 4, 76, 61, 38], ['A', 6, 58, 51, 38], ['A', 4, 56, 49, 38]] },
    { k: 'merseyreds', nome: 'Merseyside Reds', sigla: 'MSR', tecnico: 'Mijnheer Dirk', formacao: '4-3-3', tatica: 'contra', estilo: 'Pressão intensa e ataque vertical, mas oscila na defesa.',
      uni: ['#c8102e', '#f4f4f0', '#f4f4f0', '#c8102e', '#c8102e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#c8102e', '#c8102e', '#f4f4f0', '#f4f4f0', '#c8102e', '#1c1c1f'],
      hist: [['A', 4, 78, 42, 38], ['A', 4, 84, 38, 38], ['A', 2, 89, 22, 38], ['A', 1, 85, 33, 38], ['A', 3, 68, 42, 38], ['A', 2, 94, 26, 38], ['A', 5, 75, 47, 38], ['A', 3, 86, 41, 38], ['A', 1, 86, 41, 38], ['A', 5, 63, 53, 38]] },
    { k: 'cherries', nome: 'Coastal Cherries AFC', sigla: 'CCA', tecnico: 'Señor Aitor', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Pressão alta incansável e jogo vertical.',
      uni: ['#da291c', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#da291c', '#2a72d6'], uni2: ['#f4f4f0', '#da291c', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#da291c', '#1c1c1f'],
      hist: [['A', 9, 55, 67, 38], ['A', 12, 45, 61, 38], ['A', 14, 56, 70, 38], ['A', 18, 40, 65, 38], ['B', 6, 73, 46, 46], ['B', 2, 74, 39, 46], ['A', 15, 37, 71, 38], ['A', 12, 54, 67, 38], ['A', 9, 58, 46, 38], ['A', 6, 58, 54, 38]] },
    { k: 'blackcats', nome: 'Wearside Black Cats', sigla: 'WBC', tecnico: 'Monsieur Didier', formacao: '4-3-3', tatica: 'retranca', estilo: 'Promovido que surpreendeu: defesa organizada e muita entrega.',
      uni: ['#eb172b', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#eb172b', '#f4f4f0', '#2a72d6'], uni2: ['#1c2a4a', '#eb172b', '#eb172b', '#1c2a4a', '#1c2a4a', '#eb172b', '#f2c230'],
      hist: [['A', 20, 29, 69, 38], ['B', 24, 52, 80, 46], ['C', 5, 0, 0, 0], ['C', 8, 0, 0, 0], ['C', 4, 0, 0, 0], ['C', 5, 0, 0, 0], ['B', 6, 68, 55, 46], ['B', 16, 52, 54, 46], ['B', 4, 58, 44, 46], ['A', 7, 42, 48, 38]] },
    { k: 'seagulls', nome: 'Downs Seagulls FC', sigla: 'DSG', tecnico: 'Herr Lukas', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Saída de bola ousada e muito jogo apoiado.',
      uni: ['#0057b8', '#f4f4f0', '#f4f4f0', '#0057b8', '#f4f4f0', '#0057b8', '#f2c230'], uni2: ['#f2c230', '#0057b8', '#0057b8', '#f2c230', '#f2c230', '#0057b8', '#1c1c1f'],
      hist: [['B', 2, 74, 40, 46], ['A', 15, 34, 54, 38], ['A', 17, 35, 60, 38], ['A', 15, 39, 54, 38], ['A', 16, 40, 46, 38], ['A', 9, 42, 44, 38], ['A', 6, 72, 53, 38], ['A', 11, 55, 62, 38], ['A', 8, 66, 59, 38], ['A', 8, 52, 46, 38]] },
    { k: 'bees', nome: 'Griffin Bees FC', sigla: 'GBF', tecnico: 'Mr. Nigel', formacao: '4-3-3', tatica: 'aerea', estilo: 'Forte na bola parada e nos laterais longos na área.',
      uni: ['#e30613', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#e30613', '#f2c230'], uni2: ['#f2c230', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f2c230', '#1c1c1f', '#2a72d6'],
      hist: [['B', 10, 75, 65, 46], ['B', 9, 62, 52, 46], ['B', 11, 73, 59, 46], ['B', 3, 80, 38, 46], ['B', 3, 79, 42, 46], ['A', 13, 48, 56, 38], ['A', 9, 58, 46, 38], ['A', 16, 56, 65, 38], ['A', 10, 66, 57, 38], ['A', 9, 55, 52, 38]] },
    { k: 'kingsroad', nome: 'Kingsroad Blues FC', sigla: 'KRB', tecnico: 'Señor Bruno', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Elenco jovem e caríssimo: muita posse e laterais por dentro.',
      uni: ['#034694', '#f4f4f0', '#f4f4f0', '#034694', '#f4f4f0', '#034694', '#f2c230'], uni2: ['#efe6cf', '#034694', '#034694', '#efe6cf', '#efe6cf', '#034694', '#1c1c1f'],
      hist: [['A', 1, 85, 33, 38], ['A', 5, 62, 38, 38], ['A', 3, 63, 39, 38], ['A', 4, 69, 54, 38], ['A', 4, 58, 36, 38], ['A', 3, 76, 33, 38], ['A', 12, 38, 47, 38], ['A', 6, 77, 63, 38], ['A', 4, 64, 43, 38], ['A', 10, 58, 52, 38]] },
    { k: 'cottagers', nome: 'Thames Cottagers', sigla: 'TCO', tecnico: 'Senhor Rui', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Técnico e paciente: roda a bola pelo meio.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#2a72d6'], uni2: ['#c8202e', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#c8202e', '#1c1c1f', '#f2c230'],
      hist: [['B', 6, 85, 57, 46], ['B', 3, 79, 46, 46], ['A', 19, 34, 81, 38], ['B', 4, 64, 48, 46], ['A', 18, 27, 53, 38], ['B', 1, 106, 43, 46], ['A', 10, 55, 53, 38], ['A', 13, 55, 61, 38], ['A', 11, 54, 54, 38], ['A', 11, 47, 51, 38]] },
    { k: 'magpies', nome: 'Tyneside Magpies', sigla: 'TMG', tecnico: 'Mr. Gordon', formacao: '4-3-3', tatica: 'contra', estilo: 'Intensidade física, pressão alta e muita corrida.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#2a72d6'], uni2: ['#1f7a6a', '#f4f4f0', '#f4f4f0', '#1f7a6a', '#1f7a6a', '#f4f4f0', '#f2c230'],
      hist: [['B', 1, 85, 40, 46], ['A', 10, 39, 47, 38], ['A', 13, 42, 48, 38], ['A', 13, 38, 58, 38], ['A', 12, 46, 62, 38], ['A', 11, 44, 62, 38], ['A', 4, 68, 33, 38], ['A', 7, 85, 62, 38], ['A', 5, 68, 47, 38], ['A', 12, 53, 55, 38]] },
    { k: 'toffees', nome: 'Toffee Blues FC', sigla: 'TBF', tecnico: 'Mr. Angus', formacao: '4-2-3-1', tatica: 'retranca', estilo: 'Muita marcação, jogo físico e cruzamentos.',
      uni: ['#003399', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#003399', '#f2c230'], uni2: ['#f29a1e', '#1c2a4a', '#1c2a4a', '#1c2a4a', '#f29a1e', '#1c2a4a', '#2a72d6'],
      hist: [['A', 7, 62, 44, 38], ['A', 8, 44, 58, 38], ['A', 8, 54, 46, 38], ['A', 12, 44, 56, 38], ['A', 10, 47, 48, 38], ['A', 16, 43, 66, 38], ['A', 17, 34, 57, 38], ['A', 15, 40, 51, 38], ['A', 13, 42, 44, 38], ['A', 13, 47, 50, 38]] },
    { k: 'peacocks', nome: 'Elland Peacocks', sigla: 'ELP', tecnico: 'Herr Matthias', formacao: '4-3-3', tatica: 'contra', estilo: 'Pressão o tempo todo e muita intensidade em casa.',
      uni: ['#f4f4f0', '#1d428a', '#ffcd00', '#f4f4f0', '#f4f4f0', '#1d428a', '#1c1c1f'], uni2: ['#1d428a', '#ffcd00', '#ffcd00', '#1d428a', '#1d428a', '#ffcd00', '#1fb38a'],
      hist: [['B', 7, 61, 47, 46], ['B', 13, 59, 64, 46], ['B', 3, 73, 50, 46], ['B', 1, 77, 35, 46], ['A', 9, 62, 54, 38], ['A', 17, 42, 79, 38], ['A', 19, 48, 78, 38], ['B', 3, 81, 43, 46], ['B', 1, 95, 30, 46], ['A', 14, 49, 56, 38]] },
    { k: 'eagles', nome: 'Glasshouse Eagles', sigla: 'GHE', tecnico: 'Herr Stefan', formacao: '3-5-2', tatica: 'contra', estilo: 'Três zagueiros e alas velozes: perigoso no contra-ataque.',
      uni: ['#1b458f', '#c4122e', '#c4122e', '#1b458f', '#1b458f', '#c4122e', '#f2c230'], uni2: ['#f4f4f0', '#c4122e', '#1b458f', '#f4f4f0', '#f4f4f0', '#1b458f', '#1c1c1f'],
      hist: [['A', 14, 50, 63, 38], ['A', 11, 45, 55, 38], ['A', 12, 51, 53, 38], ['A', 14, 31, 50, 38], ['A', 14, 41, 66, 38], ['A', 12, 50, 46, 38], ['A', 11, 40, 49, 38], ['A', 10, 57, 58, 38], ['A', 12, 51, 51, 38], ['A', 15, 41, 51, 38]] },
    { k: 'sherwood', nome: 'Sherwood Reds', sigla: 'SWR', tecnico: 'Mister Vítor', formacao: '4-2-3-1', tatica: 'retranca', estilo: 'Bloco baixo e contra-ataque mortal.',
      uni: ['#dd0000', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#dd0000', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#dd0000', '#dd0000', '#1c1c1f', '#f4f4f0', '#dd0000', '#1c1c1f'],
      hist: [['B', 21, 62, 72, 46], ['B', 17, 51, 65, 46], ['B', 9, 61, 54, 46], ['B', 7, 58, 50, 46], ['B', 17, 37, 45, 46], ['B', 4, 73, 40, 46], ['A', 16, 38, 68, 38], ['A', 17, 49, 67, 38], ['A', 7, 58, 46, 38], ['A', 16, 48, 51, 38]] },
    { k: 'lilywhites', nome: 'Lilywhite Cockerels', sigla: 'LWC', tecnico: 'Mr. Harold', formacao: '4-3-3', tatica: 'contra', estilo: 'Ataque veloz pelos lados, mas a defesa vive em crise.',
      uni: ['#f4f4f0', '#132257', '#132257', '#132257', '#f4f4f0', '#132257', '#f2c230'], uni2: ['#132257', '#f4f4f0', '#f4f4f0', '#132257', '#132257', '#f4f4f0', '#1fb38a'],
      hist: [['A', 2, 86, 26, 38], ['A', 3, 74, 36, 38], ['A', 4, 67, 39, 38], ['A', 6, 61, 47, 38], ['A', 7, 68, 45, 38], ['A', 4, 69, 40, 38], ['A', 8, 70, 63, 38], ['A', 5, 74, 61, 38], ['A', 17, 64, 65, 38], ['A', 17, 48, 57, 38]] },
    { k: 'skyblues', nome: 'Godiva Sky Blues', sigla: 'GSB', tecnico: 'Ms. Victoria', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Campeão da segunda divisão: o ataque que mais marcou.',
      uni: ['#59a9e0', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#59a9e0', '#f4f4f0', '#1c1c1f'], uni2: ['#1c2a4a', '#59a9e0', '#59a9e0', '#1c2a4a', '#1c2a4a', '#59a9e0', '#f2c230'],
      hist: [['C', 23, 0, 0, 0], ['D', 6, 0, 0, 0], ['C', 8, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 16, 49, 61, 46], ['B', 12, 60, 59, 46], ['B', 5, 58, 46, 46], ['B', 9, 70, 59, 46], ['B', 5, 64, 58, 46], ['B', 1, 97, 45, 46]] },
    { k: 'tractors', nome: 'Suffolk Tractor Boys', sigla: 'STB', tecnico: 'Mr. Kevin', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'De volta à elite: troca passes e ataca com muita gente.',
      uni: ['#1a5dbf', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#1a5dbf', '#f4f4f0', '#f2c230'], uni2: ['#c8202e', '#f4f4f0', '#f4f4f0', '#c8202e', '#c8202e', '#f4f4f0', '#1c1c1f'],
      hist: [['B', 16, 48, 58, 46], ['B', 12, 57, 60, 46], ['B', 24, 36, 77, 46], ['C', 11, 0, 0, 0], ['C', 9, 0, 0, 0], ['C', 11, 0, 0, 0], ['C', 2, 0, 0, 0], ['B', 2, 92, 57, 46], ['A', 19, 36, 82, 38], ['B', 2, 80, 47, 46]] },
    { k: 'tigers', nome: 'Humber Tigers AFC', sigla: 'HTA', tecnico: 'Mr. Goran', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Promovido ofensivo, mas com a defesa frágil.',
      uni: ['#f5a12d', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f5a12d', '#1c1c1f', '#2a72d6'], uni2: ['#f4f4f0', '#1c1c1f', '#f5a12d', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f'],
      hist: [['A', 18, 37, 80, 38], ['B', 18, 70, 70, 46], ['B', 13, 66, 68, 46], ['B', 24, 57, 87, 46], ['C', 1, 0, 0, 0], ['B', 19, 41, 54, 46], ['B', 15, 51, 61, 46], ['B', 7, 68, 60, 46], ['B', 21, 44, 54, 46], ['B', 6, 70, 66, 46]] },
  ];
  // ---- 18 paródias da 1ª divisão da França (TIMES_FR), 18 da Alemanha (TIMES_DE) e 20 da Itália (TIMES_IT), temporada 2026-27.
  //   Mesmo formato da Espanha e da Inglaterra. br: o escudo (pixel art 32x32 montada por gerarBrasao, mais abaixo):
  //   f = forma, p = desenho do fundo, c = [cor 1, cor 2, cor do aro], s = o símbolo do meio, l = as letras.
  //   2ª divisão: França 20 times (18 desde 2024-25), Alemanha 18, Itália 20 (22 até 2017-18). Fonte: as tabelas finais de cada
  //   temporada (Ligue 1/2, Bundesliga/2. Bundesliga, Serie A/B, RSSSF); 3ª e 4ª divisões aproximadas.
  const TIMES_FR = [
    { k: 'capitale', nome: 'Paris Tour Eiffelle FC', sigla: 'PTE', tecnico: 'Míster Lucho', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Constelação de craques: pressão alta e troca de passes em velocidade.',
      uni: ['#0b2a5b', '#da291c', '#f4f4f0', '#0b2a5b', '#0b2a5b', '#da291c', '#1fb38a'], uni2: ['#f4f4f0', '#0b2a5b', '#da291c', '#f4f4f0', '#f4f4f0', '#0b2a5b', '#f2c230'],
      br: { f: 'redondo', p: 'vfaixa', c: ['#0b2a5b', '#da291c', '#f4f4f0'], s: 'torre', l: 'PTE' },
      hist: [['A', 2, 83, 27, 38], ['A', 1, 108, 29, 38], ['A', 1, 105, 35, 38], ['A', 1, 75, 24, 27], ['A', 2, 86, 28, 38], ['A', 1, 90, 36, 38], ['A', 1, 89, 40, 38], ['A', 1, 81, 33, 34], ['A', 1, 92, 35, 34], ['A', 1, 74, 29, 34]] },
    { k: 'vieuxport', nome: 'Olympique du Vieux-Port', sigla: 'OVP', tecnico: 'Signore Roberto', formacao: '4-3-3', tatica: 'contra', estilo: 'Intenso e vertical, joga com o estádio fervendo.',
      uni: ['#f4f4f0', '#4fb3e8', '#4fb3e8', '#f4f4f0', '#f4f4f0', '#1c2a4a', '#1c1c1f'], uni2: ['#4fb3e8', '#f4f4f0', '#f4f4f0', '#4fb3e8', '#4fb3e8', '#1c2a4a', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#4fb3e8', '#4fb3e8'], s: 'estrela', l: 'OVP', sc: '#4fb3e8' },
      hist: [['A', 5, 57, 41, 38], ['A', 4, 80, 47, 38], ['A', 5, 60, 52, 38], ['A', 2, 41, 29, 28], ['A', 5, 54, 47, 38], ['A', 2, 63, 38, 38], ['A', 3, 67, 40, 38], ['A', 8, 52, 41, 34], ['A', 2, 74, 47, 34], ['A', 5, 63, 45, 34]] },
    { k: 'gones', nome: 'Olympique des Gones', sigla: 'OGO', tecnico: 'Monsieur Paulo', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Ofensivo, cheio de garotos da base e muito toque de bola.',
      uni: ['#f4f4f0', '#1d4fa0', '#c8202e', '#f4f4f0', '#f4f4f0', '#1d4fa0', '#f2c230'], uni2: ['#1c2a4a', '#c8202e', '#c8202e', '#1c2a4a', '#1c2a4a', '#c8202e', '#1fb38a'],
      br: { f: 'redondo', p: 'faixa', c: ['#f4f4f0', '#c8202e', '#1d4fa0'], s: 'leao', l: 'OGO', sc: '#1d4fa0' },
      hist: [['A', 4, 77, 48, 38], ['A', 3, 87, 43, 38], ['A', 3, 70, 47, 38], ['A', 7, 42, 27, 28], ['A', 4, 81, 43, 38], ['A', 8, 66, 51, 38], ['A', 7, 65, 47, 38], ['A', 6, 49, 55, 34], ['A', 6, 65, 46, 34], ['A', 4, 53, 40, 34]] },
    { k: 'rocher', nome: 'AS Rocher Princier', sigla: 'ARP', tecnico: 'Herr Adi', formacao: '4-4-2', tatica: 'contra', estilo: 'Elenco jovem e caríssimo: muita posse e laterais por dentro.',
      uni: ['#d4111e', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#d4111e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d4111e', '#d4111e', '#d4111e', '#f4f4f0', '#d4111e', '#f2c230'],
      br: { f: 'escudo', p: 'diagonal', c: ['#d4111e', '#f4f4f0', '#c9a227'], s: 'coroa', l: 'ARP', sc: '#c9a227' },
      hist: [['A', 1, 107, 31, 38], ['A', 2, 85, 45, 38], ['A', 17, 38, 57, 38], ['A', 9, 44, 44, 28], ['A', 3, 76, 42, 38], ['A', 3, 65, 40, 38], ['A', 6, 70, 58, 38], ['A', 2, 68, 42, 34], ['A', 3, 63, 41, 34], ['A', 7, 60, 54, 34]] },
    { k: 'dogues', nome: 'Dogues des Flandres', sigla: 'DDF', tecnico: 'Monsieur Bruno', formacao: '4-2-3-1', tatica: 'falso9', estilo: 'Compacto e frio: defende bem, rouba no meio e mata na transição.',
      uni: ['#d01f2f', '#1c2a4a', '#1c2a4a', '#1c2a4a', '#d01f2f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#d01f2f', '#1c2a4a', '#f4f4f0', '#f4f4f0', '#d01f2f', '#1fb38a'],
      br: { f: 'quadrado', p: 'liso', c: ['#d01f2f', '#1c2a4a', '#1c2a4a'], s: 'cao', l: 'DDF', sc: '#f4f4f0' },
      hist: [['A', 11, 40, 47, 38], ['A', 17, 41, 67, 38], ['A', 2, 68, 33, 38], ['A', 4, 35, 27, 28], ['A', 1, 64, 23, 38], ['A', 10, 48, 48, 38], ['A', 5, 65, 44, 38], ['A', 4, 52, 34, 34], ['A', 5, 52, 36, 34], ['A', 3, 52, 37, 34]] },
    { k: 'sangetor', nome: 'Sang et Or Artésien', sigla: 'SOA', tecnico: 'Monsieur Pierre', formacao: '3-5-2', tatica: 'contra', estilo: 'Torcida de mineiros que não para de cantar: pressão alta e alas voando.',
      uni: ['#f6d100', '#d71920', '#d71920', '#1c1c1f', '#f6d100', '#d71920', '#2a72d6'], uni2: ['#1c1c1f', '#f6d100', '#f6d100', '#1c1c1f', '#1c1c1f', '#f6d100', '#f4f4f0'],
      br: { f: 'escudo', p: 'metade', c: ['#d71920', '#f6d100', '#1c1c1f'], s: 'picareta', l: 'SOA', sc: '#1c1c1f' },
      hist: [['B', 4, 59, 40, 38], ['B', 14, 48, 49, 38], ['B', 5, 49, 28, 38], ['B', 2, 39, 24, 28], ['A', 7, 55, 54, 38], ['A', 7, 62, 48, 38], ['A', 2, 68, 29, 38], ['A', 7, 45, 37, 34], ['A', 8, 42, 39, 34], ['A', 2, 66, 35, 34]] },
    { k: 'breton', nome: 'Stade Rouge Breton', sigla: 'SRB', tecnico: 'Monsieur Habib', formacao: '4-4-2', tatica: 'contra', estilo: 'Transição rápida e muita correria; a defesa sofre.',
      uni: ['#e2001a', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1c1c1f', '#e2001a', '#f4f4f0', '#f4f4f0', '#e2001a', '#1fb38a'],
      br: { f: 'escudo', p: 'aros', c: ['#e2001a', '#1c1c1f', '#1c1c1f'], s: 'arminho', l: 'SRB', sc: '#f4f4f0' },
      hist: [['A', 9, 36, 42, 38], ['A', 5, 50, 44, 38], ['A', 10, 55, 52, 38], ['A', 3, 38, 24, 28], ['A', 6, 52, 40, 38], ['A', 4, 82, 40, 38], ['A', 4, 69, 39, 38], ['A', 10, 53, 46, 34], ['A', 12, 51, 50, 34], ['A', 6, 59, 50, 34]] },
    { k: 'aiglons', nome: 'Aiglons de la Baie', sigla: 'ADB', tecnico: 'Monsieur Franck', formacao: '4-3-3', tatica: 'retranca', estilo: 'Equilibrado, mas oscila: alterna grandes jogos e tropeços.',
      uni: ['#c8102e', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#c8102e', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#c8102e', '#2a72d6'],
      br: { f: 'oval', p: 'listras', c: ['#c8102e', '#1c1c1f', '#c9a227'], s: 'aguia', l: 'ADB', sc: '#c9a227' },
      hist: [['A', 3, 63, 36, 38], ['A', 8, 53, 52, 38], ['A', 7, 30, 35, 38], ['A', 5, 41, 38, 28], ['A', 9, 50, 53, 38], ['A', 5, 52, 36, 38], ['A', 9, 48, 37, 38], ['A', 5, 40, 29, 34], ['A', 4, 66, 41, 34], ['A', 16, 37, 60, 34]] },
    { k: 'alsacien', nome: 'Racing Alsacien', sigla: 'RAL', tecnico: 'Mister Liam', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Elenco jovem e ousado: saída de bola caprichada e muita velocidade.',
      uni: ['#1d5fbf', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#1d5fbf', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1d5fbf', '#1d5fbf', '#1d5fbf', '#f4f4f0', '#1d5fbf', '#1c1c1f'],
      br: { f: 'escudo', p: 'faixa', c: ['#1d5fbf', '#f4f4f0', '#f4f4f0'], s: 'cegonha', l: 'RAL', sc: '#f4f4f0' },
      hist: [['B', 1, 63, 47, 38], ['A', 15, 44, 67, 38], ['A', 11, 58, 48, 38], ['A', 10, 32, 32, 27], ['A', 15, 49, 58, 38], ['A', 6, 60, 43, 38], ['A', 15, 51, 59, 38], ['A', 13, 38, 50, 34], ['A', 7, 56, 44, 34], ['A', 8, 58, 47, 34]] },
    { k: 'violets', nome: 'Violets de la Garonne', sigla: 'VGA', tecnico: 'Monsieur Carles', formacao: '3-5-2', tatica: 'contra', estilo: 'Três zagueiros e alas velozes: perigoso no contra-ataque.',
      uni: ['#5b2a86', '#f4f4f0', '#f4f4f0', '#5b2a86', '#5b2a86', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#5b2a86', '#5b2a86', '#f4f4f0', '#f4f4f0', '#5b2a86', '#1fb38a'],
      br: { f: 'losango', p: 'liso', c: ['#5b2a86', '#f4f4f0', '#f4f4f0'], s: 'cruz', l: 'VGA', sc: '#f4f4f0' },
      hist: [['A', 13, 37, 41, 38], ['A', 18, 38, 54, 38], ['A', 16, 35, 57, 38], ['A', 20, 22, 58, 28], ['B', 3, 71, 42, 38], ['B', 1, 82, 33, 38], ['A', 13, 51, 57, 38], ['A', 11, 42, 46, 34], ['A', 10, 44, 43, 34], ['A', 9, 47, 46, 34]] },
    { k: 'merlus', nome: 'Merlus du Morbihan', sigla: 'MMO', tecnico: 'Madame Corinne', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Campeão da segunda divisão: o ataque que mais marcou.',
      uni: ['#f47a20', '#1c1c1f', '#1c1c1f', '#f47a20', '#f47a20', '#1c1c1f', '#2a72d6'], uni2: ['#1c1c1f', '#f47a20', '#f47a20', '#1c1c1f', '#1c1c1f', '#f47a20', '#f4f4f0'],
      br: { f: 'escudo', p: 'liso', c: ['#f47a20', '#1c1c1f', '#1c1c1f'], s: 'peixe', l: 'MMO', sc: '#1c1c1f' },
      hist: [['A', 18, 44, 70, 38], ['B', 7, 61, 46, 38], ['B', 6, 51, 41, 38], ['B', 1, 45, 25, 28], ['A', 16, 50, 68, 38], ['A', 16, 35, 63, 38], ['A', 10, 52, 53, 38], ['A', 17, 43, 66, 34], ['B', 1, 68, 31, 34], ['A', 10, 48, 51, 34]] },
    { k: 'lumiere', nome: 'Paris Lumière FC', sigla: 'PLU', tecnico: 'Monsieur Stéphane', formacao: '4-4-2', tatica: 'retranca', estilo: 'Promovido que surpreendeu: defesa organizada e muita entrega.',
      uni: ['#16274d', '#7fb8e6', '#7fb8e6', '#16274d', '#16274d', '#7fb8e6', '#f2c230'], uni2: ['#f4f4f0', '#16274d', '#16274d', '#f4f4f0', '#f4f4f0', '#16274d', '#1fb38a'],
      br: { f: 'redondo', p: 'aros', c: ['#16274d', '#7fb8e6', '#7fb8e6'], s: 'barco', l: 'PLU', sc: '#f4f4f0' },
      hist: [['C', 3, 30, 18, 34], ['B', 8, 46, 36, 38], ['B', 4, 36, 22, 38], ['B', 17, 22, 40, 28], ['B', 5, 53, 37, 38], ['B', 4, 54, 35, 38], ['B', 7, 45, 43, 38], ['B', 5, 49, 42, 38], ['B', 2, 55, 33, 34], ['A', 11, 47, 50, 34]] },
    { k: 'finistere', nome: 'Pirates du Finistère', sigla: 'PFI', tecnico: 'Monsieur Éric', formacao: '4-3-3', tatica: 'aerea', estilo: 'Intenso: jogo direto, muita bola parada e força pelo alto.',
      uni: ['#e2001a', '#f4f4f0', '#f4f4f0', '#e2001a', '#e2001a', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#e2001a', '#e2001a', '#f4f4f0', '#f4f4f0', '#e2001a', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#e2001a', '#f4f4f0', '#f4f4f0'], s: 'ancora', l: 'PFI', sc: '#f4f4f0' },
      hist: [['B', 5, 58, 44, 38], ['B', 5, 58, 43, 38], ['B', 2, 64, 35, 38], ['A', 14, 34, 37, 28], ['A', 17, 50, 66, 38], ['A', 11, 49, 57, 38], ['A', 14, 44, 54, 38], ['A', 3, 53, 34, 34], ['A', 9, 52, 59, 34], ['A', 12, 43, 55, 34]] },
    { k: 'scoistes', nome: 'Scoistes de l\'Anjou', sigla: 'SAN', tecnico: 'Monsieur Alexandre', formacao: '5-3-2', tatica: 'retranca', estilo: 'Fechadinho atrás: sofre poucos gols e faz poucos também.',
      uni: ['#1c1c1f', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#2a72d6'],
      br: { f: 'escudo', p: 'listras', c: ['#1c1c1f', '#f4f4f0', '#1c1c1f'], s: 'castelo', l: 'SAN', sc: '#c9a227' },
      hist: [['A', 12, 40, 49, 38], ['A', 14, 42, 52, 38], ['A', 13, 44, 49, 38], ['A', 11, 28, 33, 28], ['A', 13, 40, 58, 38], ['A', 14, 44, 55, 38], ['A', 20, 33, 81, 38], ['B', 2, 56, 42, 38], ['A', 14, 32, 53, 34], ['A', 13, 29, 48, 34]] },
    { k: 'cielmarine', nome: 'Ciel et Marine du Havre', sigla: 'CMH', tecnico: 'Monsieur Didier', formacao: '5-3-2', tatica: 'retranca', estilo: 'Duro e chato de enfrentar: bloco baixo, faltas táticas e bola longa.',
      uni: ['#7fc4ea', '#1c2a4a', '#1c2a4a', '#1c2a4a', '#7fc4ea', '#1c2a4a', '#f2c230'], uni2: ['#f4f4f0', '#1c2a4a', '#7fc4ea', '#f4f4f0', '#f4f4f0', '#1c2a4a', '#1fb38a'],
      br: { f: 'escudo', p: 'metade', c: ['#7fc4ea', '#1c2a4a', '#1c2a4a'], s: 'ancora', l: 'CMH', sc: '#f4f4f0' },
      hist: [['B', 8, 39, 31, 38], ['B', 4, 53, 34, 38], ['B', 7, 45, 40, 38], ['B', 6, 38, 25, 28], ['B', 12, 38, 48, 38], ['B', 8, 38, 41, 38], ['B', 1, 46, 19, 38], ['A', 15, 34, 45, 34], ['A', 15, 40, 71, 34], ['A', 14, 32, 44, 34]] },
    { k: 'abbaye', nome: 'AJ Abbaye Bourguignonne', sigla: 'AAB', tecnico: 'Monsieur Christophe', formacao: '4-4-2', tatica: 'aerea', estilo: 'Defende em bloco e aposta na bola parada.',
      uni: ['#f4f4f0', '#1d4fa0', '#1d4fa0', '#f4f4f0', '#f4f4f0', '#1d4fa0', '#1c1c1f'], uni2: ['#1d4fa0', '#f4f4f0', '#f4f4f0', '#1d4fa0', '#1d4fa0', '#f4f4f0', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#1d4fa0', '#1d4fa0'], s: 'torre', l: 'AAB', sc: '#1d4fa0' },
      hist: [['B', 17, 28, 40, 38], ['B', 11, 51, 55, 38], ['B', 15, 34, 36, 38], ['B', 11, 31, 30, 28], ['B', 6, 64, 43, 38], ['B', 3, 61, 39, 38], ['A', 17, 35, 63, 38], ['B', 1, 72, 36, 38], ['A', 11, 48, 51, 34], ['A', 15, 34, 44, 34]] },
    { k: 'champenois', nome: 'Champenois de Troyes', sigla: 'CTR', tecnico: 'Monsieur Gaël', formacao: '4-3-3', tatica: 'contra', estilo: 'Campeão da segunda divisão: ataque fortíssimo e defesa vazada.',
      uni: ['#1a4a9e', '#f4f4f0', '#f4f4f0', '#1a4a9e', '#1a4a9e', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1a4a9e', '#1a4a9e', '#f4f4f0', '#f4f4f0', '#1a4a9e', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#1a4a9e', '#f4f4f0', '#c9a227'], s: 'galo', l: 'CTR', sc: '#f4f4f0' },
      hist: [['B', 3, 59, 43, 38], ['A', 19, 32, 59, 38], ['B', 3, 51, 28, 38], ['B', 4, 34, 25, 28], ['B', 1, 60, 36, 38], ['A', 15, 37, 53, 38], ['A', 19, 45, 81, 38], ['B', 17, 42, 50, 38], ['B', 10, 36, 34, 34], ['B', 1, 60, 33, 34]] },
    { k: 'vingtquatre', nome: 'Vingt-Quatre Heures FC', sigla: 'VQH', tecnico: 'Monsieur Patrice', formacao: '4-4-2', tatica: 'contra', estilo: 'Recém-promovido: compacto e perigoso no contra-ataque.',
      uni: ['#d01c2a', '#f2c230', '#f2c230', '#1c1c1f', '#d01c2a', '#f2c230', '#2a72d6'], uni2: ['#f4f4f0', '#d01c2a', '#d01c2a', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d01c2a', '#f2c230', '#1c1c1f'], s: 'raio', l: 'VQH', sc: '#f2c230' },
      hist: [['D', 3, 0, 0, 0], ['D', 1, 0, 0, 0], ['C', 3, 38, 29, 34], ['B', 19, 30, 45, 28], ['C', 6, 0, 0, 0], ['C', 12, 0, 0, 0], ['C', 9, 0, 0, 0], ['C', 3, 0, 0, 0], ['C', 2, 0, 0, 0], ['B', 2, 50, 31, 34]] },
  ];
  const TIMES_DE = [
    { k: 'isar', nome: 'Rot-Weiß Isarstadt', sigla: 'RWI', tecnico: 'Herr Vinzenz', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'O rolo compressor: domina a bola, empilha gols e quase nunca perde em casa.',
      uni: ['#dc052d', '#f4f4f0', '#f4f4f0', '#dc052d', '#dc052d', '#f4f4f0', '#1fb38a'], uni2: ['#f4f4f0', '#dc052d', '#0b2a5b', '#f4f4f0', '#f4f4f0', '#dc052d', '#f2c230'],
      br: { f: 'redondo', p: 'losangos', c: ['#1e64c8', '#f4f4f0', '#dc052d'], s: 'nenhum', l: 'RWI', sc: '#dc052d' },
      hist: [['A', 1, 89, 22, 34], ['A', 1, 92, 28, 34], ['A', 1, 88, 32, 34], ['A', 1, 100, 32, 34], ['A', 1, 99, 44, 34], ['A', 1, 97, 37, 34], ['A', 1, 92, 38, 34], ['A', 3, 94, 45, 34], ['A', 1, 99, 32, 34], ['A', 1, 122, 36, 34]] },
    { k: 'ruhrgelb', nome: 'Ballspiel Schwarzgelb Ruhr', sigla: 'BSR', tecnico: 'Herr Nikolaus', formacao: '3-5-2', tatica: 'contra', estilo: 'Muralha amarela atrás do gol: pressão alta e contra-ataque fulminante.',
      uni: ['#fde100', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#fde100', '#1c1c1f', '#2a72d6'], uni2: ['#1c1c1f', '#fde100', '#fde100', '#1c1c1f', '#1c1c1f', '#fde100', '#f4f4f0'],
      br: { f: 'redondo', p: 'liso', c: ['#fde100', '#1c1c1f', '#1c1c1f'], s: 'nenhum', l: 'BSR', grande: true },
      hist: [['A', 3, 72, 40, 34], ['A', 4, 64, 47, 34], ['A', 2, 81, 44, 34], ['A', 2, 84, 41, 34], ['A', 3, 75, 46, 34], ['A', 2, 85, 52, 34], ['A', 2, 83, 44, 34], ['A', 5, 68, 43, 34], ['A', 4, 71, 51, 34], ['A', 2, 70, 34, 34]] },
    { k: 'messebullen', nome: 'Messestadt Bullen', sigla: 'MBU', tecnico: 'Herr Ole', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Pressão alta incansável e jogo vertical.',
      uni: ['#f4f4f0', '#dd0741', '#dd0741', '#f4f4f0', '#f4f4f0', '#0c2043', '#f2c230'], uni2: ['#0c2043', '#dd0741', '#dd0741', '#0c2043', '#0c2043', '#dd0741', '#1fb38a'],
      br: { f: 'oval', p: 'liso', c: ['#f4f4f0', '#dd0741', '#0c2043'], s: 'touro', l: 'MBU', sc: '#dd0741' },
      hist: [['A', 2, 66, 39, 34], ['A', 6, 57, 53, 34], ['A', 3, 63, 29, 34], ['A', 3, 81, 37, 34], ['A', 2, 60, 32, 34], ['A', 4, 72, 37, 34], ['A', 3, 64, 41, 34], ['A', 4, 77, 39, 34], ['A', 7, 53, 48, 34], ['A', 3, 66, 47, 34]] },
    { k: 'brustring', nome: 'Schwaben Brustring', sigla: 'SBR', tecnico: 'Herr Sebastian', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Muito bem treinado: linha alta e saída de bola caprichada.',
      uni: ['#f4f4f0', '#e32219', '#e32219', '#f4f4f0', '#f4f4f0', '#e32219', '#1c1c1f'], uni2: ['#e32219', '#f4f4f0', '#f4f4f0', '#e32219', '#e32219', '#f4f4f0', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#f2c230', '#1c1c1f', '#e32219'], s: 'chifres', l: 'SBR', sc: '#1c1c1f' },
      hist: [['B', 1, 63, 37, 34], ['A', 7, 36, 36, 34], ['A', 16, 32, 70, 34], ['B', 2, 62, 41, 34], ['A', 9, 56, 55, 34], ['A', 15, 41, 59, 34], ['A', 16, 45, 57, 34], ['A', 2, 78, 39, 34], ['A', 9, 64, 53, 34], ['A', 4, 71, 49, 34]] },
    { k: 'kraichgau', nome: 'TSG Kraichgau Dorf', sigla: 'TKD', tecnico: 'Herr Christian', formacao: '3-5-2', tatica: 'contra', estilo: 'Ataque forte e rápido; a defesa às vezes fica exposta.',
      uni: ['#1961b5', '#f4f4f0', '#f4f4f0', '#1961b5', '#1961b5', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1961b5', '#1961b5', '#f4f4f0', '#f4f4f0', '#1961b5', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#1961b5', '#f4f4f0', '#f4f4f0'], s: 'folha', l: 'TKD', sc: '#f4f4f0' },
      hist: [['A', 4, 64, 37, 34], ['A', 3, 66, 48, 34], ['A', 9, 70, 52, 34], ['A', 6, 53, 53, 34], ['A', 11, 52, 54, 34], ['A', 9, 58, 60, 34], ['A', 12, 48, 57, 34], ['A', 7, 66, 66, 34], ['A', 15, 46, 68, 34], ['A', 5, 65, 52, 34]] },
    { k: 'werkself', nome: 'Werkself vom Rhein', sigla: 'WVR', tecnico: 'Herr Kasper', formacao: '3-5-2', tatica: 'tikitaka', estilo: 'Técnico e ofensivo: muita posse e jogadas pelo meio.',
      uni: ['#e32221', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#e32221', '#1c1c1f', '#f2c230'], uni2: ['#f4f4f0', '#e32221', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#e32221', '#2a72d6'],
      br: { f: 'redondo', p: 'liso', c: ['#e32221', '#1c1c1f', '#1c1c1f'], s: 'leao', l: 'WVR', sc: '#1c1c1f' },
      hist: [['A', 12, 53, 55, 34], ['A', 5, 58, 44, 34], ['A', 4, 69, 52, 34], ['A', 5, 61, 44, 34], ['A', 6, 53, 39, 34], ['A', 3, 80, 47, 34], ['A', 6, 57, 49, 34], ['A', 1, 89, 24, 34], ['A', 2, 72, 43, 34], ['A', 6, 68, 47, 34]] },
    { k: 'breisgau', nome: 'SC Breisgau Schwarzwald', sigla: 'BSW', tecnico: 'Herr Julian', formacao: '4-4-2', tatica: 'contra', estilo: 'Unido e aguerrido: compete com o coração.',
      uni: ['#e2001a', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#e2001a', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#e2001a', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#e2001a', '#1fb38a'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#e2001a', '#1c1c1f'], s: 'pinheiro', l: 'BSW', sc: '#e2001a' },
      hist: [['A', 7, 42, 60, 34], ['A', 15, 32, 56, 34], ['A', 13, 46, 61, 34], ['A', 8, 48, 47, 34], ['A', 10, 52, 52, 34], ['A', 6, 58, 46, 34], ['A', 5, 51, 44, 34], ['A', 10, 45, 58, 34], ['A', 5, 49, 53, 34], ['A', 7, 51, 57, 34]] },
    { k: 'adlermain', nome: 'Adler vom Main', sigla: 'ADM', tecnico: 'Herr Dino', formacao: '3-5-2', tatica: 'contra', estilo: 'Raça e transição rápida: cresce nos jogos grandes.',
      uni: ['#1c1c1f', '#e1000f', '#e1000f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#e1000f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#e1000f', '#2a72d6'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#1c1c1f', '#e1000f'], s: 'aguia', l: 'ADM', sc: '#1c1c1f' },
      hist: [['A', 11, 36, 43, 34], ['A', 8, 45, 45, 34], ['A', 7, 60, 48, 34], ['A', 9, 59, 60, 34], ['A', 5, 69, 53, 34], ['A', 11, 45, 49, 34], ['A', 7, 58, 52, 34], ['A', 6, 51, 50, 34], ['A', 3, 68, 46, 34], ['A', 8, 61, 65, 34]] },
    { k: 'fugger', nome: 'FC Fuggerstadt', sigla: 'FFS', tecnico: 'Herr Manuel', formacao: '5-3-2', tatica: 'retranca', estilo: 'Muita marcação, jogo físico e cruzamentos.',
      uni: ['#ba3733', '#f4f4f0', '#46714d', '#f4f4f0', '#ba3733', '#46714d', '#f2c230'], uni2: ['#f4f4f0', '#ba3733', '#46714d', '#ba3733', '#f4f4f0', '#46714d', '#1c1c1f'],
      br: { f: 'escudo', p: 'metade', c: ['#ba3733', '#f4f4f0', '#46714d'], s: 'pinha', l: 'FFS', sc: '#46714d' },
      hist: [['A', 13, 35, 51, 34], ['A', 12, 43, 46, 34], ['A', 15, 51, 71, 34], ['A', 15, 45, 63, 34], ['A', 13, 36, 54, 34], ['A', 14, 39, 56, 34], ['A', 15, 42, 63, 34], ['A', 11, 50, 60, 34], ['A', 12, 35, 51, 34], ['A', 9, 45, 61, 34]] },
    { k: 'karneval', nome: 'Karneval Nullfünf', sigla: 'KNF', tecnico: 'Herr Urs', formacao: '3-5-2', tatica: 'contra', estilo: 'Pressão o tempo todo e muita intensidade em casa.',
      uni: ['#c3141e', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#c3141e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#c3141e', '#c3141e', '#c3141e', '#f4f4f0', '#c3141e', '#f2c230'],
      br: { f: 'redondo', p: 'liso', c: ['#c3141e', '#f4f4f0', '#f4f4f0'], s: 'roda', l: 'KNF', sc: '#f4f4f0' },
      hist: [['A', 15, 44, 55, 34], ['A', 14, 38, 52, 34], ['A', 12, 46, 57, 34], ['A', 13, 44, 65, 34], ['A', 12, 39, 56, 34], ['A', 8, 50, 45, 34], ['A', 9, 54, 55, 34], ['A', 13, 39, 51, 34], ['A', 6, 55, 43, 34], ['A', 10, 44, 53, 34]] },
    { k: 'eiserne', nome: 'Eiserne von Köpenick', sigla: 'EVK', tecnico: 'Herr Steffen', formacao: '5-3-2', tatica: 'retranca', estilo: 'Bloco baixo e contra-ataque mortal.',
      uni: ['#d4011d', '#f4f4f0', '#f4f4f0', '#d4011d', '#d4011d', '#f4f4f0', '#fbd800'], uni2: ['#f4f4f0', '#d4011d', '#d4011d', '#f4f4f0', '#f4f4f0', '#d4011d', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#d4011d', '#f2c230', '#f2c230'], s: 'martelo', l: 'EVK', sc: '#f2c230' },
      hist: [['B', 4, 51, 39, 34], ['B', 8, 54, 46, 34], ['B', 3, 54, 33, 34], ['A', 11, 41, 58, 34], ['A', 7, 50, 43, 34], ['A', 5, 50, 44, 34], ['A', 4, 51, 38, 34], ['A', 15, 33, 58, 34], ['A', 13, 35, 51, 34], ['A', 11, 44, 58, 34]] },
    { k: 'fohlen', nome: 'Fohlen vom Niederrhein', sigla: 'FVN', tecnico: 'Herr Gerardo', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Gosta de ficar com a bola e joga pelos lados.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#00a650', '#f2c230'], uni2: ['#1c1c1f', '#00a650', '#00a650', '#1c1c1f', '#1c1c1f', '#00a650', '#2a72d6'],
      br: { f: 'losango', p: 'liso', c: ['#f4f4f0', '#1c1c1f', '#00a650'], s: 'cavalo', l: 'FVN', sc: '#1c1c1f' },
      hist: [['A', 9, 45, 49, 34], ['A', 9, 47, 52, 34], ['A', 5, 55, 42, 34], ['A', 4, 66, 40, 34], ['A', 8, 64, 56, 34], ['A', 10, 54, 61, 34], ['A', 10, 52, 55, 34], ['A', 14, 56, 67, 34], ['A', 10, 55, 57, 34], ['A', 12, 42, 53, 34]] },
    { k: 'rothosen', nome: 'Rothosen Hanseaten', sigla: 'RHA', tecnico: 'Herr Merlin', formacao: '4-3-3', tatica: 'contra', estilo: 'Gigante de volta à elite: meio-campo criativo e torcida apaixonada.',
      uni: ['#f4f4f0', '#0a3f86', '#0a3f86', '#d6001c', '#0a3f86', '#d6001c', '#1c1c1f'], uni2: ['#0a3f86', '#f4f4f0', '#f4f4f0', '#0a3f86', '#0a3f86', '#f4f4f0', '#f2c230'],
      br: { f: 'losango', p: 'quartos', c: ['#1c1c1f', '#f4f4f0', '#0a3f86'], s: 'estrela', l: 'RHA', sc: '#0a3f86' },
      hist: [['A', 14, 33, 61, 34], ['A', 17, 29, 53, 34], ['B', 4, 45, 42, 34], ['B', 4, 62, 46, 34], ['B', 4, 71, 44, 34], ['B', 3, 67, 35, 34], ['B', 3, 70, 45, 34], ['B', 4, 64, 44, 34], ['B', 2, 78, 44, 34], ['A', 13, 40, 54, 34]] },
    { k: 'geissbock', nome: 'Geißbock Domstadt', sigla: 'GDS', tecnico: 'Herr Lukas', formacao: '4-4-2', tatica: 'aerea', estilo: 'Torcida gigante empurra; aposta no cruzamento.',
      uni: ['#f4f4f0', '#ed1c24', '#ed1c24', '#f4f4f0', '#f4f4f0', '#ed1c24', '#1c1c1f'], uni2: ['#ed1c24', '#f4f4f0', '#f4f4f0', '#ed1c24', '#ed1c24', '#f4f4f0', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#ed1c24', '#ed1c24'], s: 'cabra', l: 'GDS', sc: '#ed1c24' },
      hist: [['A', 5, 51, 42, 34], ['A', 18, 35, 70, 34], ['B', 1, 84, 47, 34], ['A', 14, 51, 69, 34], ['A', 16, 34, 60, 34], ['A', 7, 52, 49, 34], ['A', 11, 49, 54, 34], ['A', 17, 28, 60, 34], ['B', 1, 53, 38, 34], ['A', 14, 49, 63, 34]] },
    { k: 'weser', nome: 'Grün-Weiß an der Weser', sigla: 'GWW', tecnico: 'Herr Horst', formacao: '4-3-3', tatica: 'contra', estilo: 'Ataque criativo, mas leva gol com facilidade.',
      uni: ['#1d9053', '#f4f4f0', '#f4f4f0', '#1d9053', '#1d9053', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1d9053', '#1d9053', '#f4f4f0', '#f4f4f0', '#1d9053', '#1c1c1f'],
      br: { f: 'losango', p: 'liso', c: ['#1d9053', '#f4f4f0', '#f4f4f0'], s: 'letraW', l: 'GWW', sc: '#f4f4f0' },
      hist: [['A', 8, 61, 64, 34], ['A', 11, 37, 40, 34], ['A', 8, 58, 49, 34], ['A', 16, 42, 69, 34], ['A', 17, 36, 57, 34], ['B', 2, 65, 43, 34], ['A', 13, 51, 64, 34], ['A', 9, 48, 54, 34], ['A', 8, 54, 57, 34], ['A', 15, 37, 60, 34]] },
    { k: 'knappen', nome: 'Knappen Königsblau', sigla: 'KKB', tecnico: 'Herr Miron', formacao: '4-4-2', tatica: 'aerea', estilo: 'Gigante de volta à elite: estádio lotado, muita luta e bola na área.',
      uni: ['#004d9d', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#004d9d', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#004d9d', '#004d9d', '#004d9d', '#f4f4f0', '#004d9d', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#004d9d', '#f4f4f0', '#f4f4f0'], s: 'picareta', l: 'KKB', sc: '#f4f4f0' },
      hist: [['A', 10, 45, 40, 34], ['A', 2, 53, 37, 34], ['A', 14, 37, 55, 34], ['A', 12, 38, 58, 34], ['A', 18, 25, 86, 34], ['B', 1, 72, 44, 34], ['A', 17, 35, 71, 34], ['B', 10, 53, 60, 34], ['B', 14, 52, 62, 34], ['B', 1, 50, 31, 34]] },
    { k: 'saarwunder', nome: 'SV Saarwunder', sigla: 'SSW', tecnico: 'Frau Inka', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'O conto de fadas da aldeia: subiu tocando a bola e sem medo de ninguém.',
      uni: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#2a72d6'],
      br: { f: 'escudo', p: 'aros', c: ['#1c1c1f', '#f4f4f0', '#1c1c1f'], s: 'estrela', l: 'SSW', sc: '#f2c230' },
      hist: [['D', 1, 0, 0, 0], ['D', 3, 0, 0, 0], ['D', 2, 0, 0, 0], ['D', 3, 0, 0, 0], ['D', 2, 0, 0, 0], ['D', 1, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 11, 49, 63, 34], ['B', 3, 64, 37, 34], ['B', 2, 64, 39, 34]] },
    { k: 'paderquell', nome: 'SC Paderquellen', sigla: 'SCQ', tecnico: 'Herr Ralf', formacao: '4-3-3', tatica: 'contra', estilo: 'Pressão alta e jogo vertical, sem medo de ninguém.',
      uni: ['#1c3e8a', '#1c1c1f', '#1c1c1f', '#1c3e8a', '#1c3e8a', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1c3e8a', '#1c3e8a', '#f4f4f0', '#f4f4f0', '#1c3e8a', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#1c3e8a', '#1c1c1f', '#f4f4f0'], s: 'ondas', l: 'SCQ', sc: '#f4f4f0' },
      hist: [['C', 18, 0, 0, 0], ['C', 2, 0, 0, 0], ['B', 2, 76, 50, 34], ['A', 18, 37, 74, 34], ['B', 9, 53, 45, 34], ['B', 7, 56, 44, 34], ['B', 6, 68, 44, 34], ['B', 7, 54, 54, 34], ['B', 4, 56, 46, 34], ['B', 3, 59, 45, 34]] },
  ];
  const TIMES_IT = [
    { k: 'biscione', nome: 'Biscione Nerazzurro', sigla: 'BNZ', tecnico: 'Mister Cristoforo', formacao: '3-5-2', tatica: 'contra', estilo: 'Três zagueiros de ferro, alas incansáveis e um ataque matador.',
      uni: ['#0068a8', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#0068a8', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#0068a8', '#1fb38a'],
      br: { f: 'redondo', p: 'listras', c: ['#0068a8', '#1c1c1f', '#c9a227'], s: 'serpente', l: 'BNZ', sc: '#c9a227' },
      hist: [['A', 7, 72, 49, 38], ['A', 4, 66, 30, 38], ['A', 4, 57, 33, 38], ['A', 2, 81, 36, 38], ['A', 1, 89, 35, 38], ['A', 2, 84, 32, 38], ['A', 3, 71, 42, 38], ['A', 1, 89, 22, 38], ['A', 2, 79, 35, 38], ['A', 1, 89, 35, 38]] },
    { k: 'vesuvio', nome: 'Partenopei del Vesuvio', sigla: 'PVE', tecnico: 'Mister Tonino', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'O estádio-vulcão empurra: muita posse e ataque pelos lados.',
      uni: ['#12a0d7', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#12a0d7', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#12a0d7', '#12a0d7', '#12a0d7', '#f4f4f0', '#12a0d7', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#12a0d7', '#f4f4f0', '#f4f4f0'], s: 'vulcao', l: 'PVE', sc: '#f4f4f0' },
      hist: [['A', 3, 94, 39, 38], ['A', 2, 77, 29, 38], ['A', 2, 74, 36, 38], ['A', 7, 61, 50, 38], ['A', 5, 86, 41, 38], ['A', 3, 74, 31, 38], ['A', 1, 77, 28, 38], ['A', 10, 55, 48, 38], ['A', 1, 59, 27, 38], ['A', 2, 58, 36, 38]] },
    { k: 'lupa', nome: 'Lupi Giallorossi', sigla: 'LGR', tecnico: 'Mister Giampi', formacao: '3-5-2', tatica: 'retranca', estilo: 'Defesa organizadíssima: sofreu pouquíssimos gols na última campanha.',
      uni: ['#8e1f2f', '#f0bc42', '#f0bc42', '#f4f4f0', '#1c1c1f', '#f0bc42', '#1fb38a'], uni2: ['#f4f4f0', '#8e1f2f', '#f0bc42', '#f4f4f0', '#f4f4f0', '#8e1f2f', '#2a72d6'],
      br: { f: 'redondo', p: 'metade', c: ['#8e1f2f', '#f0bc42', '#f0bc42'], s: 'lobo', l: 'LGR', sc: '#f0bc42' },
      hist: [['A', 2, 90, 38, 38], ['A', 3, 61, 28, 38], ['A', 6, 66, 48, 38], ['A', 5, 77, 51, 38], ['A', 7, 68, 58, 38], ['A', 6, 59, 43, 38], ['A', 6, 50, 38, 38], ['A', 6, 65, 46, 38], ['A', 5, 56, 35, 38], ['A', 3, 59, 31, 38]] },
    { k: 'lariani', nome: 'Lariani del Lago', sigla: 'LDL', tecnico: 'Mister Cesco', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Projeto milionário à beira do lago: toque de bola refinado e muita técnica.',
      uni: ['#1a4f9c', '#f4f4f0', '#f4f4f0', '#1a4f9c', '#1a4f9c', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1a4f9c', '#1a4f9c', '#f4f4f0', '#f4f4f0', '#1a4f9c', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#1a4f9c', '#f4f4f0', '#f4f4f0'], s: 'cruz', l: 'LDL', sc: '#f4f4f0' },
      hist: [['C', 13, 0, 0, 0], ['D', 2, 0, 0, 0], ['D', 1, 0, 0, 0], ['C', 13, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 13, 49, 54, 38], ['B', 13, 47, 48, 38], ['B', 2, 58, 40, 38], ['A', 10, 49, 52, 38], ['A', 4, 65, 29, 38]] },
    { k: 'diavolo', nome: 'Diavoli Rossoneri', sigla: 'DRN', tecnico: 'Mister Massimo', formacao: '3-5-2', tatica: 'contra', estilo: 'Gigante tradicional: defesa sólida e um ataque que decide nos detalhes.',
      uni: ['#fb090b', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#fb090b', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#fb090b', '#1fb38a'],
      br: { f: 'oval', p: 'listras', c: ['#fb090b', '#1c1c1f', '#f4f4f0'], s: 'diabo', l: 'DRN', sc: '#f4f4f0' },
      hist: [['A', 6, 57, 45, 38], ['A', 6, 56, 42, 38], ['A', 5, 55, 36, 38], ['A', 6, 63, 46, 38], ['A', 2, 74, 41, 38], ['A', 1, 69, 31, 38], ['A', 4, 64, 43, 38], ['A', 2, 76, 49, 38], ['A', 8, 61, 43, 38], ['A', 5, 53, 35, 38]] },
    { k: 'signora', nome: 'Vecchia Signora Torinese', sigla: 'VST', tecnico: 'Mister Luciano', formacao: '4-3-3', tatica: 'retranca', estilo: 'Sofre pouco e vive do erro do rival.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#1c1c1f', '#f2c230', '#f2c230', '#1c1c1f', '#1c1c1f', '#f2c230', '#2a72d6'],
      br: { f: 'oval', p: 'listras', c: ['#f4f4f0', '#1c1c1f', '#1c1c1f'], s: 'letraJ', l: 'VST', sc: '#c9a227' },
      hist: [['A', 1, 77, 27, 38], ['A', 1, 86, 24, 38], ['A', 1, 70, 30, 38], ['A', 1, 76, 43, 38], ['A', 4, 77, 38, 38], ['A', 4, 57, 37, 38], ['A', 7, 56, 33, 38], ['A', 3, 54, 31, 38], ['A', 4, 58, 35, 38], ['A', 6, 61, 34, 38]] },
    { k: 'dea', nome: 'Dea Orobica', sigla: 'DOR', tecnico: 'Mister Raffaele', formacao: '3-5-2', tatica: 'contra', estilo: 'Pressão homem a homem no campo todo e alas que chegam como atacantes.',
      uni: ['#1e71b8', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1e71b8', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1e71b8', '#1fb38a'],
      br: { f: 'redondo', p: 'listras', c: ['#1e71b8', '#1c1c1f', '#f4f4f0'], s: 'deusa', l: 'DOR', sc: '#f4f4f0' },
      hist: [['A', 4, 62, 41, 38], ['A', 7, 57, 39, 38], ['A', 3, 77, 46, 38], ['A', 3, 98, 48, 38], ['A', 3, 90, 47, 38], ['A', 8, 65, 48, 38], ['A', 5, 66, 48, 38], ['A', 4, 72, 42, 38], ['A', 3, 78, 37, 38], ['A', 7, 51, 36, 38]] },
    { k: 'felsina', nome: 'Felsinei Rossoblù', sigla: 'FRB', tecnico: 'Mister Vincenzo', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Toque de bola, pressão alta e muita gente no ataque.',
      uni: ['#a21c26', '#1a2f62', '#1a2f62', '#f4f4f0', '#1a2f62', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#a21c26', '#1a2f62', '#f4f4f0', '#f4f4f0', '#a21c26', '#1fb38a'],
      br: { f: 'escudo', p: 'listras', c: ['#a21c26', '#1a2f62', '#f4f4f0'], s: 'torre', l: 'FRB', sc: '#f4f4f0' },
      hist: [['A', 15, 40, 58, 38], ['A', 15, 40, 52, 38], ['A', 10, 48, 56, 38], ['A', 12, 52, 65, 38], ['A', 12, 51, 65, 38], ['A', 13, 44, 55, 38], ['A', 9, 53, 49, 38], ['A', 5, 54, 32, 38], ['A', 9, 57, 47, 38], ['A', 8, 49, 46, 38]] },
    { k: 'aquile', nome: 'Aquile Biancocelesti', sigla: 'ABC', tecnico: 'Mister Maurizio', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Técnico e paciente: roda a bola pelo meio.',
      uni: ['#87d8f7', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#87d8f7', '#1c2a4a', '#f2c230'], uni2: ['#1c2a4a', '#87d8f7', '#87d8f7', '#1c2a4a', '#1c2a4a', '#87d8f7', '#1fb38a'],
      br: { f: 'escudo', p: 'liso', c: ['#87d8f7', '#f4f4f0', '#f4f4f0'], s: 'aguia', l: 'ABC', sc: '#f4f4f0' },
      hist: [['A', 5, 74, 51, 38], ['A', 5, 89, 49, 38], ['A', 8, 56, 46, 38], ['A', 4, 79, 42, 38], ['A', 6, 61, 55, 38], ['A', 5, 77, 58, 38], ['A', 2, 60, 30, 38], ['A', 7, 49, 39, 38], ['A', 7, 61, 49, 38], ['A', 9, 41, 40, 38]] },
    { k: 'zebrette', nome: 'Zebrette Friulane', sigla: 'ZFR', tecnico: 'Mister Kosta', formacao: '3-5-2', tatica: 'aerea', estilo: 'Muita força pelo alto e um centroavante matador.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#f2c230'], uni2: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#2a72d6'],
      br: { f: 'escudo', p: 'listras', c: ['#f4f4f0', '#1c1c1f', '#1c1c1f'], s: 'zebra', l: 'ZFR', sc: '#1c1c1f' },
      hist: [['A', 13, 47, 56, 38], ['A', 14, 48, 63, 38], ['A', 12, 39, 53, 38], ['A', 13, 37, 51, 38], ['A', 14, 42, 58, 38], ['A', 12, 61, 58, 38], ['A', 12, 47, 48, 38], ['A', 15, 37, 53, 38], ['A', 12, 41, 56, 38], ['A', 10, 45, 48, 38]] },
    { k: 'neroverdi', nome: 'Neroverdi Emiliani', sigla: 'NVE', tecnico: 'Mister Fabio', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'De volta à elite: troca passes e ataca com muita gente.',
      uni: ['#00a752', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#00a752', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#00a752', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#00a752', '#2a72d6'],
      br: { f: 'redondo', p: 'listras', c: ['#00a752', '#1c1c1f', '#f4f4f0'], s: 'galo', l: 'NVE', sc: '#f4f4f0' },
      hist: [['A', 12, 58, 63, 38], ['A', 11, 29, 59, 38], ['A', 11, 53, 60, 38], ['A', 8, 69, 63, 38], ['A', 8, 64, 56, 38], ['A', 11, 64, 66, 38], ['A', 13, 47, 61, 38], ['A', 19, 43, 75, 38], ['B', 1, 78, 38, 38], ['A', 11, 46, 50, 38]] },
    { k: 'granata', nome: 'Granata del Toro', sigla: 'GDT', tecnico: 'Mister Marco', formacao: '3-5-2', tatica: 'retranca', estilo: 'Muita marcação e jogo de raça: vence apertado.',
      uni: ['#8a1e03', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#8a1e03', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#8a1e03', '#8a1e03', '#8a1e03', '#f4f4f0', '#8a1e03', '#1c1c1f'],
      br: { f: 'oval', p: 'liso', c: ['#8a1e03', '#f2c230', '#f2c230'], s: 'touro', l: 'GDT', sc: '#f2c230' },
      hist: [['A', 9, 71, 66, 38], ['A', 9, 54, 46, 38], ['A', 7, 52, 37, 38], ['A', 16, 46, 68, 38], ['A', 17, 50, 69, 38], ['A', 10, 46, 41, 38], ['A', 10, 42, 41, 38], ['A', 9, 36, 36, 38], ['A', 11, 39, 45, 38], ['A', 12, 44, 63, 38]] },
    { k: 'crociati', nome: 'Crociati Ducali', sigla: 'CDU', tecnico: 'Mister Carlos', formacao: '5-3-2', tatica: 'retranca', estilo: 'Fecha atrás e luta por cada bola.',
      uni: ['#f4f4f0', '#1c1c1f', '#f2c230', '#f4f4f0', '#f4f4f0', '#1c2a4a', '#2a72d6'], uni2: ['#f2c230', '#1a3a8a', '#1a3a8a', '#1a3a8a', '#f2c230', '#1a3a8a', '#1c1c1f'],
      br: { f: 'escudo', p: 'cruz', c: ['#f4f4f0', '#1c1c1f', '#f2c230'], s: 'coroa', l: 'CDU', sc: '#f2c230' },
      hist: [['C', 2, 0, 0, 0], ['B', 2, 57, 37, 42], ['A', 14, 41, 61, 38], ['A', 11, 56, 57, 38], ['A', 20, 39, 83, 38], ['B', 12, 48, 43, 38], ['B', 4, 48, 39, 38], ['B', 1, 66, 35, 38], ['A', 16, 44, 58, 38], ['A', 13, 28, 46, 38]] },
    { k: 'isolani', nome: 'Isolani Rossoblù', sigla: 'IRB', tecnico: 'Mister Fabio Isola', formacao: '4-4-2', tatica: 'aerea', estilo: 'Forte pelo alto e muito competitivo em casa.',
      uni: ['#c8102e', '#0b2a5b', '#0b2a5b', '#0b2a5b', '#0b2a5b', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#c8102e', '#0b2a5b', '#f4f4f0', '#f4f4f0', '#c8102e', '#1fb38a'],
      br: { f: 'redondo', p: 'metade', c: ['#c8102e', '#0b2a5b', '#f4f4f0'], s: 'ilha', l: 'IRB', sc: '#f4f4f0' },
      hist: [['A', 11, 55, 76, 38], ['A', 16, 33, 61, 38], ['A', 15, 36, 54, 38], ['A', 14, 52, 56, 38], ['A', 16, 43, 59, 38], ['A', 18, 34, 68, 38], ['B', 5, 50, 34, 38], ['A', 16, 42, 68, 38], ['A', 15, 40, 56, 38], ['A', 14, 40, 53, 38]] },
    { k: 'giglio', nome: 'Viola del Giglio', sigla: 'VGI', tecnico: 'Mister Paolo', formacao: '3-5-2', tatica: 'contra', estilo: 'Equilibrado: defesa firme e laterais que apoiam.',
      uni: ['#5b2b82', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#5b2b82', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#5b2b82', '#5b2b82', '#5b2b82', '#f4f4f0', '#5b2b82', '#1c1c1f'],
      br: { f: 'oval', p: 'liso', c: ['#5b2b82', '#c8202e', '#f4f4f0'], s: 'lis', l: 'VGI', sc: '#c8202e' },
      hist: [['A', 8, 63, 57, 38], ['A', 8, 54, 46, 38], ['A', 16, 47, 45, 38], ['A', 10, 51, 48, 38], ['A', 13, 47, 59, 38], ['A', 7, 59, 51, 38], ['A', 8, 53, 43, 38], ['A', 8, 61, 46, 38], ['A', 6, 60, 41, 38], ['A', 15, 41, 50, 38]] },
    { k: 'grifone', nome: 'Grifone del Porto', sigla: 'GDP', tecnico: 'Mister Daniele', formacao: '3-5-2', tatica: 'contra', estilo: 'Raçudo em casa, mas vive uma fase de reconstrução.',
      uni: ['#1c2a5c', '#a6192e', '#a6192e', '#1c2a5c', '#1c2a5c', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#a6192e', '#1c2a5c', '#f4f4f0', '#f4f4f0', '#a6192e', '#1fb38a'],
      br: { f: 'escudo', p: 'metade', c: ['#a6192e', '#1c2a5c', '#f2c230'], s: 'grifo', l: 'GDP', sc: '#f2c230' },
      hist: [['A', 16, 38, 64, 38], ['A', 12, 33, 43, 38], ['A', 17, 39, 57, 38], ['A', 17, 47, 73, 38], ['A', 11, 47, 58, 38], ['A', 19, 27, 60, 38], ['B', 2, 53, 28, 38], ['A', 11, 45, 45, 38], ['A', 13, 37, 49, 38], ['A', 16, 41, 51, 38]] },
    { k: 'salento', nome: 'Salentini Giallorossi', sigla: 'SGR', tecnico: 'Mister Eusebio', formacao: '4-3-3', tatica: 'contra', estilo: 'Linhas compactas e contra-ataque pelos lados.',
      uni: ['#f6d100', '#d71920', '#d71920', '#1c2a4a', '#d71920', '#1c2a4a', '#2a72d6'], uni2: ['#f4f4f0', '#d71920', '#f6d100', '#f4f4f0', '#f4f4f0', '#d71920', '#1c1c1f'],
      br: { f: 'oval', p: 'listras', c: ['#f6d100', '#d71920', '#1c2a4a'], s: 'lobo', l: 'SGR', sc: '#1c2a4a' },
      hist: [['C', 2, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 2, 66, 45, 36], ['A', 18, 52, 85, 38], ['B', 4, 68, 47, 38], ['B', 1, 59, 31, 38], ['A', 16, 33, 46, 38], ['A', 14, 32, 54, 38], ['A', 17, 27, 58, 38], ['A', 17, 28, 50, 38]] },
    { k: 'laguna', nome: 'Lagunari Arancioneroverdi', sigla: 'LAV', tecnico: 'Mister Giovanni', formacao: '3-5-2', tatica: 'tikitaka', estilo: 'Campeão da segunda divisão: o ataque que mais marcou.',
      uni: ['#1c1c1f', '#f47a20', '#1f8a4c', '#1c1c1f', '#1c1c1f', '#f47a20', '#f2c230'], uni2: ['#f4f4f0', '#f47a20', '#1f8a4c', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#2a72d6'],
      br: { f: 'escudo', p: 'liso', c: ['#1c1c1f', '#f47a20', '#1f8a4c'], s: 'leaoalado', l: 'LAV', sc: '#f2c230' },
      hist: [['C', 1, 0, 0, 0], ['B', 5, 56, 42, 42], ['B', 15, 35, 46, 36], ['B', 11, 37, 40, 38], ['B', 5, 53, 39, 38], ['A', 20, 34, 69, 38], ['B', 8, 51, 50, 38], ['B', 3, 69, 46, 38], ['A', 19, 32, 56, 38], ['B', 1, 77, 31, 38]] },
    { k: 'ciociari', nome: 'Canarini Ciociari', sigla: 'CCI', tecnico: 'Mister Massimiliano', formacao: '4-3-3', tatica: 'contra', estilo: 'Ataque veloz pelos lados, mas a defesa vive em crise.',
      uni: ['#f6d100', '#1d4fa0', '#1d4fa0', '#1d4fa0', '#f6d100', '#1d4fa0', '#1c1c1f'], uni2: ['#1d4fa0', '#f6d100', '#f6d100', '#1d4fa0', '#1d4fa0', '#f6d100', '#f4f4f0'],
      br: { f: 'redondo', p: 'liso', c: ['#f6d100', '#1d4fa0', '#1d4fa0'], s: 'passaro', l: 'CCI', sc: '#1d4fa0' },
      hist: [['B', 3, 57, 42, 42], ['B', 3, 65, 47, 42], ['A', 19, 29, 69, 38], ['B', 8, 41, 38, 38], ['B', 10, 38, 42, 38], ['B', 9, 58, 45, 38], ['B', 1, 63, 26, 38], ['A', 18, 44, 69, 38], ['B', 15, 37, 50, 38], ['B', 2, 76, 34, 38]] },
    { k: 'brianza', nome: 'Brianzoli Biancorossi', sigla: 'BBR', tecnico: 'Mister Paolo Brio', formacao: '3-5-2', tatica: 'retranca', estilo: 'Defesa forte: subiu sofrendo pouquíssimos gols.',
      uni: ['#d71920', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#d71920', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d71920', '#d71920', '#d71920', '#f4f4f0', '#d71920', '#f2c230'],
      br: { f: 'redondo', p: 'faixa', c: ['#d71920', '#f4f4f0', '#f4f4f0'], s: 'coroa', l: 'BBR', sc: '#f2c230' },
      hist: [['D', 1, 0, 0, 0], ['C', 11, 0, 0, 0], ['C', 5, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 3, 51, 33, 38], ['B', 4, 60, 38, 38], ['A', 11, 48, 52, 38], ['A', 12, 39, 51, 38], ['A', 20, 28, 69, 38], ['B', 3, 61, 32, 38]] },
  ];
  // ---- 30 paródias da 1ª divisão da Argentina (TIMES_AR), 16 do Chile (TIMES_CL), 16 da Bolívia (TIMES_BO) e 20 da Colômbia (TIMES_CO).
  //   hist: as 6 últimas temporadas (2021 a 2026), no mesmo formato das outras ligas. Argentina: a tabela anual (Apertura + Clausura);
  //   Chile e Bolívia: a tabela do campeonato (Bolívia 2022: a acumulada; 2024: o Clausura); Colômbia: Apertura + Finalización somados.
  //   2026 de Chile, Colômbia e Bolívia: a tabela até a rodada mais recente. Segunda e terceira divisões aproximadas.
  const TIMES_AR = [
    { k: 'xeneize', nome: 'Xeneizes de La Ribera', sigla: 'XLR', tecnico: 'Profe Rodolfo', formacao: '4-4-2', tatica: 'contra', estilo: 'O estádio treme: garra, pressão e um camisa 10 que decide.',
      uni: ['#103f91', '#f2c230', '#f2c230', '#103f91', '#103f91', '#f2c230', '#2bb673'], uni2: ['#f2c230', '#103f91', '#103f91', '#f2c230', '#f2c230', '#103f91', '#1c1c1f'],
      br: { f: 'oval', p: 'liso', c: ['#103f91', '#f2c230', '#f2c230'], s: 'estrela', l: 'XLR', sc: '#f2c230' },
      hist: [['A', 4, 35, 19, 25], ['A', 1, 34, 28, 27], ['A', 7, 33, 24, 27], ['A', 6, 30, 23, 27], ['A', 2, 52, 23, 32], ['A', 1, 46, 23, 32]] },
    { k: 'bandaroja', nome: 'Banda Roja de Núñez', sigla: 'BRN', tecnico: 'Profe Marcelo', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Toque de bola elegante e ataque pelos lados: futebol de escola.',
      uni: ['#f4f4f0', '#d41f2b', '#d41f2b', '#1c1c1f', '#f4f4f0', '#d41f2b', '#f2c230'], uni2: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#d41f2b', '#f4f4f0', '#2a72d6'],
      br: { f: 'escudo', p: 'faixa', c: ['#f4f4f0', '#d41f2b', '#d41f2b'], s: 'estrela', l: 'BRN' },
      hist: [['A', 1, 53, 19, 25], ['A', 3, 43, 22, 27], ['A', 1, 50, 20, 27], ['A', 5, 38, 21, 27], ['A', 4, 41, 24, 32], ['A', 7, 43, 26, 32]] },
    { k: 'academia', nome: 'Academia de Avellaneda', sigla: 'AAV', tecnico: 'Don Gustavo', formacao: '4-4-2', tatica: 'contra', estilo: 'Raça e transição rápida: cresce nos jogos grandes.',
      uni: ['#6cb4e4', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#f4f4f0', '#6cb4e4', '#f2c230'], uni2: ['#1c1c1f', '#6cb4e4', '#6cb4e4', '#1c1c1f', '#1c1c1f', '#6cb4e4', '#d41f2b'],
      br: { f: 'escudo', p: 'listras', c: ['#6cb4e4', '#f4f4f0', '#1c2a4a'], s: 'sol', l: 'AAV', sc: '#1c2a4a' },
      hist: [['A', 15, 24, 23, 25], ['A', 2, 41, 24, 27], ['A', 12, 36, 35, 27], ['A', 3, 42, 30, 27], ['A', 5, 42, 29, 32], ['A', 23, 33, 39, 32]] },
    { k: 'rojo', nome: 'Diablos Rojos de Avellaneda', sigla: 'DRA', tecnico: 'Profe Julio', formacao: '4-2-3-1', tatica: 'pressao', estilo: 'Gigante em reconstrução: transição rápida e muita velocidade.',
      uni: ['#d0101e', '#d0101e', '#f4f4f0', '#0b2a5b', '#d0101e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d0101e', '#d0101e', '#f4f4f0', '#f4f4f0', '#d0101e', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d0101e', '#f4f4f0', '#f4f4f0'], s: 'diabo', l: 'DRA', sc: '#f4f4f0' },
      hist: [['A', 9, 27, 24, 25], ['A', 14, 31, 31, 27], ['A', 24, 23, 32, 27], ['A', 7, 25, 17, 27], ['A', 11, 37, 25, 32], ['A', 13, 39, 36, 32]] },
    { k: 'cuervo', nome: 'Cuervos de Boedo', sigla: 'CBO', tecnico: 'Don Rubén', formacao: '4-4-2', tatica: 'retranca', estilo: 'Fechadinho atrás: sofre poucos gols e faz poucos também.',
      uni: ['#1b3a8a', '#c8202e', '#f4f4f0', '#1b3a8a', '#1b3a8a', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1b3a8a', '#c8202e', '#f4f4f0', '#f4f4f0', '#1b3a8a', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#1b3a8a', '#c8202e', '#f4f4f0'], s: 'passaro', l: 'CBO', sc: '#f4f4f0' },
      hist: [['A', 21, 23, 33, 25], ['A', 6, 33, 23, 27], ['A', 3, 23, 13, 27], ['A', 24, 20, 26, 27], ['A', 7, 27, 21, 32], ['A', 18, 23, 30, 32]] },
    { k: 'pincha', nome: 'Pincharratas Platenses', sigla: 'PPL', tecnico: 'Profe Eduardo', formacao: '4-4-2', tatica: 'aerea', estilo: 'Muita garra, jogo brigado e catimba do começo ao fim.',
      uni: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#d41f2b', '#f4f4f0', '#2a72d6'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'torre', l: 'PPL', sc: '#1c1c1f' },
      hist: [['A', 6, 43, 31, 25], ['A', 18, 28, 40, 27], ['A', 5, 35, 24, 27], ['A', 12, 36, 34, 27], ['A', 15, 35, 37, 32], ['A', 11, 40, 29, 32]] },
    { k: 'lobotripero', nome: 'Lobo Tripero Platense', sigla: 'LTP', tecnico: 'Don Fernando', formacao: '4-4-2', tatica: 'contra', estilo: 'Unido e aguerrido: compete com o coração.',
      uni: ['#f4f4f0', '#0c2557', '#0c2557', '#f4f4f0', '#f4f4f0', '#0c2557', '#2bb673'], uni2: ['#0c2557', '#f4f4f0', '#f4f4f0', '#0c2557', '#0c2557', '#f4f4f0', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#0c2557', '#0c2557'], s: 'lobo', l: 'LTP', sc: '#0c2557' },
      hist: [['A', 11, 27, 28, 25], ['A', 9, 26, 18, 27], ['A', 22, 24, 38, 27], ['A', 19, 21, 23, 27], ['A', 19, 23, 34, 32], ['A', 5, 44, 39, 32]] },
    { k: 'fortin', nome: 'Fortín de Liniers', sigla: 'FDL', tecnico: 'Profe Guillermo', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Muito bem treinado: linha alta e saída de bola caprichada.',
      uni: ['#f4f4f0', '#1d4fa0', '#1d4fa0', '#f4f4f0', '#f4f4f0', '#1d4fa0', '#1c1c1f'], uni2: ['#1d4fa0', '#f4f4f0', '#f4f4f0', '#1d4fa0', '#1d4fa0', '#f4f4f0', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#1d4fa0', '#1d4fa0'], s: 'torre', l: 'FDL', sc: '#1d4fa0' },
      hist: [['A', 5, 34, 21, 25], ['A', 26, 30, 33, 27], ['A', 25, 24, 27, 27], ['A', 1, 38, 16, 27], ['A', 16, 26, 34, 32], ['A', 6, 43, 29, 32]] },
    { k: 'globo', nome: 'Globo de Parque Patricios', sigla: 'GPP', tecnico: 'Don Frank', formacao: '4-4-2', tatica: 'retranca', estilo: 'Sofre pouco e vive do erro do rival.',
      uni: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'], uni2: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#2a72d6'],
      br: { f: 'redondo', p: 'liso', c: ['#f4f4f0', '#d41f2b', '#d41f2b'], s: 'passaro', l: 'GPP', sc: '#d41f2b' },
      hist: [['A', 8, 28, 25, 25], ['A', 4, 35, 21, 27], ['A', 26, 18, 29, 27], ['A', 4, 28, 18, 27], ['A', 12, 29, 27, 32], ['A', 15, 31, 29, 32]] },
    { k: 'canalla', nome: 'Canallas del Arroyito', sigla: 'CAR', tecnico: 'Profe Ariel', formacao: '4-3-3', tatica: 'contra', estilo: 'Campeão recente: elenco experiente e frio nos mata-matas.',
      uni: ['#123b8c', '#f2c230', '#f2c230', '#123b8c', '#123b8c', '#f2c230', '#1c1c1f'], uni2: ['#f2c230', '#123b8c', '#123b8c', '#f2c230', '#f2c230', '#123b8c', '#2bb673'],
      br: { f: 'escudo', p: 'listras', c: ['#123b8c', '#f2c230', '#f2c230'], s: 'estrela', l: 'CAR', sc: '#f2c230' },
      hist: [['A', 16, 39, 41, 25], ['A', 20, 24, 28, 27], ['A', 8, 36, 29, 27], ['A', 20, 27, 30, 27], ['A', 1, 40, 16, 32], ['A', 2, 46, 28, 32]] },
    { k: 'leproso', nome: 'Leprosos del Parque', sigla: 'LPQ', tecnico: 'Don Ricardo', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Feito na base: passe curto, paciência e aproximação.',
      uni: ['#d41f2b', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#d41f2b', '#2bb673'], uni2: ['#f4f4f0', '#d41f2b', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#f2c230'],
      br: { f: 'escudo', p: 'metade', c: ['#d41f2b', '#1c1c1f', '#1c1c1f'], l: 'LPQ', sc: '#f4f4f0' },
      hist: [['A', 19, 24, 32, 25], ['A', 11, 26, 22, 27], ['A', 14, 24, 24, 27], ['A', 25, 22, 35, 27], ['A', 27, 25, 38, 32], ['A', 22, 31, 40, 32]] },
    { k: 'bicho', nome: 'Bichos Colorados de La Paternal', sigla: 'BCP', tecnico: 'Profe Néstor', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Ofensivo, cheio de garotos da base e muito toque de bola.',
      uni: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#d41f2b', '#f4f4f0', '#2bb673'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#d41f2b', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], l: 'BCP', sc: '#f4f4f0' },
      hist: [['A', 14, 26, 25, 25], ['A', 8, 33, 24, 27], ['A', 10, 31, 22, 27], ['A', 23, 22, 28, 27], ['A', 3, 42, 22, 32], ['A', 3, 37, 27, 32]] },
    { k: 'granate', nome: 'Granates del Sur', sigla: 'GSU', tecnico: 'Don Mauricio', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Vertical e rápido: rouba a bola e acelera pelas pontas.',
      uni: ['#7a1530', '#7a1530', '#f4f4f0', '#7a1530', '#7a1530', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#7a1530', '#7a1530', '#f4f4f0', '#f4f4f0', '#7a1530', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#7a1530', '#f4f4f0', '#f4f4f0'], l: 'GSU', sc: '#f4f4f0' },
      hist: [['A', 10, 44, 43, 25], ['A', 27, 22, 40, 27], ['A', 4, 38, 27, 27], ['A', 14, 28, 31, 27], ['A', 8, 33, 24, 32], ['A', 9, 37, 27, 32]] },
    { k: 'albiazul', nome: 'Albiazules de Barrio Jardín', sigla: 'ABJ', tecnico: 'Profe Alexis', formacao: '4-3-3', tatica: 'pressao', estilo: 'Pressão alta e jogo vertical, sem medo de ninguém.',
      uni: ['#0c2557', '#f4f4f0', '#f4f4f0', '#0c2557', '#0c2557', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#0c2557', '#0c2557', '#f4f4f0', '#f4f4f0', '#0c2557', '#d41f2b'],
      br: { f: 'escudo', p: 'listras', c: ['#0c2557', '#f4f4f0', '#f4f4f0'], s: 'castelo', l: 'ABJ', sc: '#f4f4f0' },
      hist: [['A', 3, 38, 28, 25], ['A', 13, 28, 26, 27], ['A', 2, 42, 23, 27], ['A', 2, 34, 27, 27], ['A', 24, 20, 27, 32], ['A', 21, 34, 36, 32]] },
    { k: 'pirata', nome: 'Piratas de Alberdi', sigla: 'PAL', tecnico: 'Don Osvaldo', formacao: '4-4-2', tatica: 'aerea', estilo: 'Torcida gigante empurra; aposta no cruzamento.',
      uni: ['#5fb0e5', '#5fb0e5', '#f4f4f0', '#f4f4f0', '#5fb0e5', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#5fb0e5', '#5fb0e5', '#5fb0e5', '#f4f4f0', '#5fb0e5', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#5fb0e5', '#f4f4f0', '#f4f4f0'], s: 'barco', l: 'PAL', sc: '#f4f4f0' },
      hist: [['B', 4, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 13, 20, 26, 27], ['A', 16, 33, 32, 27], ['A', 20, 26, 34, 32], ['A', 10, 34, 28, 32]] },
    { k: 'gloria', nome: 'La Gloria de Alta Córdoba', sigla: 'GAC', tecnico: 'Profe Diego', formacao: '4-4-2', tatica: 'contra', estilo: 'Raçudo em casa, mas vive uma fase de reconstrução.',
      uni: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#d41f2b', '#f4f4f0', '#2bb673'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'estrela', l: 'GAC', sc: '#f4f4f0' },
      hist: [['B', 6, 0, 0, 0], ['B', 2, 0, 0, 0], ['A', 18, 24, 35, 27], ['A', 13, 32, 31, 27], ['A', 26, 25, 37, 32], ['A', 8, 43, 32, 32]] },
    { k: 'halcon', nome: 'Halcones de Varela', sigla: 'HVA', tecnico: 'Don Sebastián', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Gosta de ficar com a bola e joga pelos lados.',
      uni: ['#f2d200', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f2d200', '#0e7a3e', '#1c1c1f'], uni2: ['#0e7a3e', '#f2d200', '#f2d200', '#0e7a3e', '#0e7a3e', '#f2d200', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#f2d200', '#0e7a3e', '#0e7a3e'], s: 'aguia', l: 'HVA', sc: '#0e7a3e' },
      hist: [['A', 2, 43, 24, 25], ['A', 12, 29, 27, 27], ['A', 6, 36, 23, 27], ['A', 21, 27, 33, 27], ['A', 18, 32, 41, 32], ['A', 14, 39, 36, 32]] },
    { k: 'taladro', nome: 'Taladros del Sur', sigla: 'TSU', tecnico: 'Profe Pedro', formacao: '4-4-2', tatica: 'retranca', estilo: 'Fecha atrás e luta por cada bola.',
      uni: ['#0e7a3e', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#0e7a3e', '#f4f4f0', '#f4f4f0'], s: 'martelo', l: 'TSU', sc: '#f4f4f0' },
      hist: [['A', 20, 20, 25, 25], ['A', 24, 23, 29, 27], ['A', 21, 21, 32, 27], ['A', 27, 22, 36, 27], ['A', 21, 29, 40, 32], ['A', 25, 35, 44, 32]] },
    { k: 'matador', nome: 'Matadores de Victoria', sigla: 'MDV', tecnico: 'Don Hernán', formacao: '4-3-3', tatica: 'contra', estilo: 'Linhas compactas e contra-ataque pelos lados.',
      uni: ['#123b8c', '#d41f2b', '#d41f2b', '#123b8c', '#123b8c', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#123b8c', '#d41f2b', '#f4f4f0', '#f4f4f0', '#123b8c', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#123b8c', '#d41f2b', '#d41f2b'], l: 'MDV', sc: '#f4f4f0' },
      hist: [['B', 1, 0, 0, 0], ['A', 7, 41, 32, 27], ['A', 16, 27, 29, 27], ['A', 18, 27, 30, 27], ['A', 9, 32, 25, 32], ['A', 20, 34, 31, 32]] },
    { k: 'calamar', nome: 'Calamares de Vicente López', sigla: 'CVL', tecnico: 'Profe Walter', formacao: '4-4-2', tatica: 'retranca', estilo: 'Duro e chato de enfrentar: bloco baixo, faltas táticas e bola longa.',
      uni: ['#f4f4f0', '#5a3a22', '#5a3a22', '#1c1c1f', '#f4f4f0', '#5a3a22', '#2bb673'], uni2: ['#5a3a22', '#f4f4f0', '#f4f4f0', '#5a3a22', '#5a3a22', '#f4f4f0', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#5a3a22', '#5a3a22'], s: 'peixe', l: 'CVL', sc: '#5a3a22' },
      hist: [['A', 18, 36, 36, 25], ['A', 19, 23, 25, 27], ['A', 17, 26, 29, 27], ['A', 10, 20, 18, 27], ['A', 22, 25, 36, 32], ['A', 24, 28, 35, 32]] },
    { k: 'tatengue', nome: 'Tatengues de Santa Fe', sigla: 'TSF', tecnico: 'Don Leonardo', formacao: '4-4-2', tatica: 'contra', estilo: 'Faz muitos gols, mas leva muitos também.',
      uni: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#d41f2b', '#f4f4f0', '#2a72d6'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#d41f2b', '#f4f4f0', '#1c1c1f'], s: 'castelo', l: 'TSF', sc: '#f4f4f0' },
      hist: [['A', 12, 32, 32, 25], ['A', 22, 28, 36, 27], ['A', 20, 19, 25, 27], ['A', 9, 27, 26, 27], ['A', 17, 31, 30, 32], ['A', 16, 48, 44, 32]] },
    { k: 'verdejunin', nome: 'Verdes de Junín', sigla: 'VJU', tecnico: 'Profe Israel', formacao: '4-4-2', tatica: 'retranca', estilo: 'Time do interior: muita vontade e pouca técnica.',
      uni: ['#0e7a3e', '#0e7a3e', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#0e7a3e', '#f4f4f0', '#f4f4f0'], s: 'folha', l: 'VJU', sc: '#f4f4f0' },
      hist: [['A', 24, 23, 33, 25], ['A', 21, 27, 32, 27], ['A', 19, 23, 26, 27], ['A', 26, 18, 28, 27], ['A', 23, 24, 36, 32], ['A', 19, 36, 44, 32]] },
    { k: 'ferroviario', nome: 'Ferroviarios de Santiago', sigla: 'FSA', tecnico: 'Don Omar', formacao: '4-4-2', tatica: 'aerea', estilo: 'Muita marcação, jogo físico e cruzamentos.',
      uni: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#d41f2b'],
      br: { f: 'escudo', p: 'listras', c: ['#1c1c1f', '#f4f4f0', '#f4f4f0'], s: 'roda', l: 'FSA', sc: '#f2c230' },
      hist: [['A', 22, 30, 36, 25], ['A', 16, 34, 37, 27], ['A', 23, 20, 30, 27], ['A', 22, 29, 36, 27], ['A', 14, 38, 33, 32], ['A', 27, 23, 47, 32]] },
    { k: 'decano', nome: 'Decanos del Jardín', sigla: 'DJA', tecnico: 'Profe Lucas', formacao: '4-4-2', tatica: 'aerea', estilo: 'Forte pelo alto e muito competitivo em casa.',
      uni: ['#6cb4e4', '#f4f4f0', '#f4f4f0', '#0c2557', '#0c2557', '#f4f4f0', '#f2c230'], uni2: ['#0c2557', '#6cb4e4', '#6cb4e4', '#0c2557', '#0c2557', '#f4f4f0', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#6cb4e4', '#f4f4f0', '#0c2557'], s: 'folha', l: 'DJA', sc: '#0c2557' },
      hist: [['A', 25, 22, 46, 25], ['A', 5, 32, 22, 27], ['A', 11, 25, 27, 27], ['A', 8, 28, 27, 27], ['A', 25, 34, 43, 32], ['A', 26, 31, 37, 32]] },
    { k: 'guapo', nome: 'Guapos de Barracas', sigla: 'GBA', tecnico: 'Don Rubén', formacao: '4-4-2', tatica: 'retranca', estilo: 'Duro e chato de enfrentar: bloco baixo, faltas táticas e bola longa.',
      uni: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#d41f2b', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'aros', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'estrela', l: 'GBA', sc: '#1c1c1f' },
      hist: [['B', 3, 0, 0, 0], ['A', 17, 31, 37, 27], ['A', 15, 25, 30, 27], ['A', 28, 15, 33, 27], ['A', 10, 39, 35, 32], ['A', 12, 32, 28, 32]] },
    { k: 'lepra', nome: 'Lepra Mendocina', sigla: 'LMZ', tecnico: 'Profe Alfredo', formacao: '4-3-3', tatica: 'contra', estilo: 'Faz muitos gols, mas leva muitos também.',
      uni: ['#1d3fa0', '#1d3fa0', '#f4f4f0', '#1d3fa0', '#1d3fa0', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1d3fa0', '#1d3fa0', '#f4f4f0', '#f4f4f0', '#1d3fa0', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#1d3fa0', '#f4f4f0', '#f4f4f0'], s: 'pinheiro', l: 'LMZ', sc: '#f4f4f0' },
      hist: [['B', 12, 0, 0, 0], ['B', 9, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 11, 23, 25, 27], ['A', 13, 34, 34, 32], ['A', 4, 50, 39, 32]] },
    { k: 'malevo', nome: 'Malevos del Bajo Flores', sigla: 'MBF', tecnico: 'Don Cristian', formacao: '5-3-2', tatica: 'retranca', estilo: 'Duro e chato de enfrentar: bloco baixo, faltas táticas e bola longa.',
      uni: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#2bb673'],
      br: { f: 'escudo', p: 'liso', c: ['#1c1c1f', '#f4f4f0', '#f4f4f0'], l: 'MBF', sc: '#f4f4f0' },
      hist: [['B', 20, 0, 0, 0], ['B', 14, 0, 0, 0], ['B', 2, 0, 0, 0], ['A', 17, 26, 27, 27], ['A', 6, 32, 19, 32], ['A', 28, 16, 31, 32]] },
    { k: 'marplatense', nome: 'Tiburones Marplatenses', sigla: 'TMA', tecnico: 'Doña Mabel', formacao: '4-4-2', tatica: 'contra', estilo: 'Promovido: muita vontade, mas o elenco é curto.',
      uni: ['#f2d200', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f2d200', '#0e7a3e', '#1c1c1f'], uni2: ['#0e7a3e', '#f2d200', '#f2d200', '#0e7a3e', '#0e7a3e', '#f2d200', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#f2d200', '#0e7a3e', '#0e7a3e'], s: 'peixe', l: 'TMA', sc: '#0e7a3e' },
      hist: [['A', 13, 29, 39, 25], ['A', 28, 16, 48, 27], ['B', 5, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 28, 31, 46, 32], ['A', 29, 22, 45, 32]] },
    { k: 'blanquinegro', nome: 'Lobos Blanquinegros de Cuyo', sigla: 'LBC', tecnico: 'Profe Ernesto', formacao: '4-4-2', tatica: 'retranca', estilo: 'Recém-promovido: compacto e perigoso no contra-ataque.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#2bb673'], uni2: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#f2c230'],
      br: { f: 'escudo', p: 'listras', c: ['#f4f4f0', '#1c1c1f', '#1c1c1f'], s: 'lobo', l: 'LBC', sc: '#1c1c1f' },
      hist: [['B', 14, 0, 0, 0], ['B', 10, 0, 0, 0], ['B', 7, 0, 0, 0], ['B', 4, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 17, 32, 39, 32]] },
    { k: 'imperio', nome: 'Celestes del Imperio', sigla: 'CDI', tecnico: 'Don Iván', formacao: '4-4-2', tatica: 'retranca', estilo: 'Promovido: muita vontade, mas o elenco é curto.',
      uni: ['#6cb4e4', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#6cb4e4', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#6cb4e4', '#6cb4e4', '#6cb4e4', '#f4f4f0', '#6cb4e4', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#6cb4e4', '#f4f4f0', '#f4f4f0'], s: 'coroa', l: 'CDI', sc: '#1c1c1f' },
      hist: [['B', 24, 0, 0, 0], ['B', 18, 0, 0, 0], ['B', 12, 0, 0, 0], ['B', 8, 0, 0, 0], ['B', 2, 0, 0, 0], ['A', 30, 15, 47, 32]] },
  ];
  const TIMES_CL = [
    { k: 'albomacul', nome: 'Albos de Macul', sigla: 'AMC', tecnico: 'Profe Fernando', formacao: '4-3-3', tatica: 'pressao', estilo: 'Torcida gigante empurra; aposta no cruzamento.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#f2c230'], uni2: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#2bb673'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#1c1c1f', '#1c1c1f'], s: 'estrela', l: 'AMC', sc: '#1c1c1f' },
      hist: [['A', 2, 49, 26, 32], ['A', 1, 54, 17, 30], ['A', 3, 45, 29, 30], ['A', 1, 49, 21, 30], ['A', 8, 46, 36, 30], ['A', 1, 50, 27, 24]] },
    { k: 'bulla', nome: 'Bulla Azul Universitaria', sigla: 'BAU', tecnico: 'Don Gustavo', formacao: '4-3-3', tatica: 'contra', estilo: 'Raça e transição rápida: cresce nos jogos grandes.',
      uni: ['#1d3fa0', '#d41f2b', '#f4f4f0', '#f4f4f0', '#1d3fa0', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1d3fa0', '#d41f2b', '#1d3fa0', '#f4f4f0', '#1d3fa0', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#1d3fa0', '#d41f2b', '#f4f4f0'], s: 'passaro', l: 'BAU', sc: '#f4f4f0' },
      hist: [['A', 11, 34, 37, 32], ['A', 13, 35, 50, 30], ['A', 9, 40, 42, 30], ['A', 2, 53, 24, 30], ['A', 4, 58, 32, 30], ['A', 3, 35, 19, 23]] },
    { k: 'cruzado', nome: 'Cruzados de San Carlos', sigla: 'CSC', tecnico: 'Profe Tiago', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Toque de bola elegante e ataque pelos lados: futebol de escola.',
      uni: ['#f4f4f0', '#1d3fa0', '#1d3fa0', '#1d3fa0', '#f4f4f0', '#d41f2b', '#1c1c1f'], uni2: ['#1d3fa0', '#f4f4f0', '#f4f4f0', '#1d3fa0', '#1d3fa0', '#f4f4f0', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#1d3fa0', '#1d3fa0'], s: 'cruz', l: 'CSC', sc: '#1d3fa0' },
      hist: [['A', 1, 65, 34, 32], ['A', 6, 41, 38, 30], ['A', 7, 48, 43, 30], ['A', 5, 44, 34, 30], ['A', 2, 44, 26, 30], ['A', 2, 50, 33, 23]] },
    { k: 'ruletero', nome: 'Ruleteros de Viña', sigla: 'RVI', tecnico: 'Don Javier', formacao: '4-4-2', tatica: 'contra', estilo: 'Equilibrado, mas oscila: alterna grandes jogos e tropeços.',
      uni: ['#0c2557', '#f2c230', '#f2c230', '#0c2557', '#0c2557', '#f2c230', '#1c1c1f'], uni2: ['#f2c230', '#0c2557', '#0c2557', '#f2c230', '#f2c230', '#0c2557', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#0c2557', '#f2c230', '#f2c230'], s: 'roda', l: 'RVI', sc: '#f2c230' },
      hist: [['A', 12, 29, 35, 32], ['A', 9, 40, 27, 30], ['A', 6, 42, 39, 30], ['A', 7, 47, 41, 30], ['A', 14, 27, 44, 30], ['A', 4, 40, 27, 24]] },
    { k: 'baisano', nome: 'Baisanos de La Cisterna', sigla: 'BLC', tecnico: 'Profe Pablo', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Unido e aguerrido: compete com o coração.',
      uni: ['#f4f4f0', '#0e7a3e', '#d41f2b', '#1c1c1f', '#f4f4f0', '#0e7a3e', '#1c1c1f'], uni2: ['#0e7a3e', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#0e7a3e', '#f4f4f0', '#f2c230'],
      br: { f: 'escudo', p: 'vfaixa', c: ['#f4f4f0', '#0e7a3e', '#d41f2b'], s: 'estrela', l: 'BLC', sc: '#d41f2b' },
      hist: [['A', 8, 48, 50, 32], ['A', 4, 45, 35, 30], ['A', 4, 46, 40, 30], ['A', 4, 46, 33, 30], ['A', 6, 42, 31, 30], ['A', 5, 36, 33, 23]] },
    { k: 'acerero', nome: 'Acereros de Talcahuano', sigla: 'ATA', tecnico: 'Don Igor', formacao: '4-4-2', tatica: 'contra', estilo: 'Faz muitos gols, mas leva muitos também.',
      uni: ['#1d3fa0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1d3fa0', '#1c1c1f', '#f2c230'], uni2: ['#f4f4f0', '#1d3fa0', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#1d3fa0', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#1d3fa0', '#1c1c1f', '#1c1c1f'], s: 'martelo', l: 'ATA', sc: '#f4f4f0' },
      hist: [['A', 15, 36, 41, 32], ['A', 12, 32, 46, 30], ['A', 1, 48, 30, 30], ['A', 11, 28, 44, 30], ['A', 9, 43, 42, 30], ['A', 6, 34, 39, 24]] },
    { k: 'tomatero', nome: 'Tomateros de Limache', sigla: 'TLI', tecnico: 'Profe Víctor', formacao: '4-4-2', tatica: 'contra', estilo: 'Ataque forte e rápido; a defesa às vezes fica exposta.',
      uni: ['#d41f2b', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#d41f2b', '#0e7a3e', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#d41f2b', '#0e7a3e', '#0e7a3e'], s: 'folha', l: 'TLI', sc: '#f4f4f0' },
      hist: [['C', 6, 0, 0, 0], ['C', 4, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 7, 0, 0, 0], ['A', 11, 36, 43, 30], ['A', 7, 43, 35, 23]] },
    { k: 'bucanero', nome: 'Bucaneros de Coquimbo', sigla: 'BCQ', tecnico: 'Don Esteban', formacao: '4-3-3', tatica: 'contra', estilo: 'Campeão recente: elenco experiente e frio nos mata-matas.',
      uni: ['#f2c230', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f2c230', '#1c1c1f', '#2bb673'], uni2: ['#1c1c1f', '#f2c230', '#f2c230', '#1c1c1f', '#1c1c1f', '#f2c230', '#d41f2b'],
      br: { f: 'escudo', p: 'liso', c: ['#f2c230', '#1c1c1f', '#1c1c1f'], s: 'barco', l: 'BCQ', sc: '#1c1c1f' },
      hist: [['B', 1, 0, 0, 0], ['A', 14, 32, 52, 30], ['A', 5, 43, 42, 30], ['A', 8, 37, 34, 30], ['A', 1, 49, 17, 30], ['A', 8, 36, 34, 24]] },
    { k: 'lila', nome: 'Lilas de Concepción', sigla: 'LCO', tecnico: 'Profe Patricio', formacao: '4-4-2', tatica: 'retranca', estilo: 'Promovido: muita vontade, mas o elenco é curto.',
      uni: ['#6a2c91', '#6a2c91', '#f4f4f0', '#f4f4f0', '#6a2c91', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#6a2c91', '#6a2c91', '#6a2c91', '#f4f4f0', '#6a2c91', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#6a2c91', '#f4f4f0', '#f4f4f0'], s: 'leao', l: 'LCO', sc: '#f4f4f0' },
      hist: [['C', 5, 0, 0, 0], ['C', 3, 0, 0, 0], ['C', 4, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 6, 0, 0, 0], ['A', 9, 26, 27, 24]] },
    { k: 'chillanejo', nome: 'Diablos Chillanejos', sigla: 'DCH', tecnico: 'Doña Isabel', formacao: '4-4-2', tatica: 'retranca', estilo: 'Fecha atrás e luta por cada bola.',
      uni: ['#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#d41f2b', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'diabo', l: 'DCH', sc: '#f4f4f0' },
      hist: [['A', 7, 49, 37, 32], ['A', 2, 46, 32, 30], ['A', 12, 33, 39, 30], ['A', 9, 40, 34, 30], ['A', 10, 31, 40, 30], ['A', 10, 28, 31, 23]] },
    { k: 'papayero', nome: 'Papayeros del Elqui', sigla: 'PEL', tecnico: 'Don Mario', formacao: '4-4-2', tatica: 'aerea', estilo: 'Ataque criativo, mas leva gol com facilidade.',
      uni: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#0c2557', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'faixa', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'torre', l: 'PEL', sc: '#f4f4f0' },
      hist: [['A', 10, 40, 42, 32], ['A', 15, 28, 56, 30], ['B', 7, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 13, 32, 52, 30], ['A', 11, 36, 41, 24]] },
    { k: 'italico', nome: 'Itálicos de La Florida', sigla: 'ILF', tecnico: 'Profe Juan', formacao: '4-4-2', tatica: 'tikitaka', estilo: 'Técnico e paciente: roda a bola pelo meio.',
      uni: ['#0e7a3e', '#0e7a3e', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#0e7a3e', '#d41f2b'],
      br: { f: 'escudo', p: 'vfaixa', c: ['#0e7a3e', '#f4f4f0', '#d41f2b'], s: 'estrela', l: 'ILF', sc: '#f4f4f0' },
      hist: [['A', 3, 39, 31, 32], ['A', 7, 44, 42, 30], ['A', 13, 36, 43, 30], ['A', 10, 36, 39, 30], ['A', 5, 51, 43, 30], ['A', 12, 26, 31, 23]] },
    { k: 'rancagua', nome: 'Celestes de Rancagua', sigla: 'CRA', tecnico: 'Don Francisco', formacao: '4-3-3', tatica: 'contra', estilo: 'Vertical e rápido: rouba a bola e acelera pelas pontas.',
      uni: ['#6cb4e4', '#6cb4e4', '#f4f4f0', '#f4f4f0', '#6cb4e4', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#6cb4e4', '#6cb4e4', '#6cb4e4', '#f4f4f0', '#6cb4e4', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#6cb4e4', '#f4f4f0', '#f4f4f0'], s: 'leao', l: 'CRA', sc: '#f4f4f0' },
      hist: [['A', 13, 31, 41, 32], ['A', 8, 31, 31, 30], ['A', 11, 37, 39, 30], ['A', 14, 34, 53, 30], ['A', 3, 43, 34, 30], ['A', 13, 28, 38, 24]] },
    { k: 'minero', nome: 'Mineros del Salvador', sigla: 'MSV', tecnico: 'Profe Emiliano', formacao: '4-4-2', tatica: 'contra', estilo: 'Altitude, frio e pressão: em casa é quase imbatível.',
      uni: ['#f4f4f0', '#f07a1a', '#f07a1a', '#0e7a3e', '#f4f4f0', '#f07a1a', '#1c1c1f'], uni2: ['#f07a1a', '#f4f4f0', '#f4f4f0', '#f07a1a', '#f07a1a', '#f4f4f0', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#f07a1a', '#0e7a3e'], s: 'picareta', l: 'MSV', sc: '#f07a1a' },
      hist: [['A', 9, 40, 39, 32], ['A', 5, 44, 39, 30], ['A', 2, 56, 39, 30], ['A', 12, 42, 48, 29], ['A', 7, 38, 38, 30], ['A', 14, 35, 45, 24]] },
    { k: 'campanil', nome: 'Campanil del Bío-Bío', sigla: 'CBB', tecnico: 'Don Ronald', formacao: '4-4-2', tatica: 'retranca', estilo: 'Recém-promovido: compacto e perigoso no contra-ataque.',
      uni: ['#f2d200', '#1d3fa0', '#1d3fa0', '#1d3fa0', '#f2d200', '#1d3fa0', '#1c1c1f'], uni2: ['#1d3fa0', '#f2d200', '#f2d200', '#1d3fa0', '#1d3fa0', '#f2d200', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#f2d200', '#1d3fa0', '#1d3fa0'], s: 'torre', l: 'CBB', sc: '#1d3fa0' },
      hist: [['B', 14, 0, 0, 0], ['B', 6, 0, 0, 0], ['B', 13, 0, 0, 0], ['B', 9, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 15, 18, 40, 24]] },
    { k: 'cementero', nome: 'Cementeros de La Calera', sigla: 'CLC', tecnico: 'Profe Martín', formacao: '4-4-2', tatica: 'retranca', estilo: 'Fechadinho atrás: sofre poucos gols e faz poucos também.',
      uni: ['#d41f2b', '#d41f2b', '#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'martelo', l: 'CLC', sc: '#f4f4f0' },
      hist: [['A', 4, 41, 40, 32], ['A', 10, 36, 40, 30], ['A', 8, 42, 41, 30], ['A', 13, 26, 40, 29], ['A', 12, 28, 39, 30], ['A', 16, 20, 41, 24]] },
  ];
  const TIMES_BO = [
    { k: 'siemprelisto', nome: 'Siempre Listos de El Alto', sigla: 'SLA', tecnico: 'Profe Óscar', formacao: '4-3-3', tatica: 'pressao', estilo: 'Na altitude, ninguém aguenta: corre o jogo todo e chuta de longe.',
      uni: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#d41f2b', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'faixa', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'montanha', l: 'SLA', sc: '#f4f4f0' },
      hist: [['A', 2, 66, 31, 30], ['A', 3, 76, 44, 40], ['A', 3, 54, 36, 32], ['A', 5, 48, 37, 30], ['A', 1, 91, 34, 30], ['A', 1, 47, 13, 20]] },
    { k: 'celestepaz', nome: 'Academia Celeste Paceña', sigla: 'ACP', tecnico: 'Don Flavio', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Altitude, frio e pressão: em casa é quase imbatível.',
      uni: ['#5fb0e5', '#5fb0e5', '#f4f4f0', '#f4f4f0', '#5fb0e5', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#5fb0e5', '#5fb0e5', '#5fb0e5', '#f4f4f0', '#5fb0e5', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#5fb0e5', '#f4f4f0', '#f4f4f0'], s: 'estrela', l: 'ACP', sc: '#f4f4f0' },
      hist: [['A', 4, 63, 29, 30], ['A', 1, 94, 34, 40], ['A', 2, 84, 42, 32], ['A', 1, 76, 25, 30], ['A', 2, 82, 32, 30], ['A', 2, 54, 22, 20]] },
    { k: 'atigrado', nome: 'Atigrados de Achumani', sigla: 'ATG', tecnico: 'Profe Pablo', formacao: '4-4-2', tatica: 'contra', estilo: 'Muita garra, jogo brigado e catimba do começo ao fim.',
      uni: ['#f2c230', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f2c230', '#1c1c1f', '#2bb673'], uni2: ['#1c1c1f', '#f2c230', '#f2c230', '#1c1c1f', '#1c1c1f', '#f2c230', '#d41f2b'],
      br: { f: 'escudo', p: 'listras', c: ['#f2c230', '#1c1c1f', '#1c1c1f'], s: 'cao', l: 'ATG', sc: '#1c1c1f' },
      hist: [['A', 3, 57, 24, 30], ['A', 2, 79, 36, 40], ['A', 1, 65, 34, 32], ['A', 2, 62, 34, 30], ['A', 3, 77, 47, 30], ['A', 3, 39, 22, 20]] },
    { k: 'cerrorico', nome: 'Lilas del Cerro Rico', sigla: 'LCR', tecnico: 'Don Wilson', formacao: '4-4-2', tatica: 'contra', estilo: 'Forte na altitude de casa, mas sofre longe dela.',
      uni: ['#6a2c91', '#6a2c91', '#f4f4f0', '#f4f4f0', '#6a2c91', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#6a2c91', '#6a2c91', '#6a2c91', '#f4f4f0', '#6a2c91', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#6a2c91', '#f4f4f0', '#f4f4f0'], s: 'montanha', l: 'LCR', sc: '#f4f4f0' },
      hist: [['A', 15, 30, 63, 30], ['B', 6, 0, 0, 0], ['B', 5, 0, 0, 0], ['B', 3, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 4, 27, 14, 20]] },
    { k: 'refinero', nome: 'Refineros Verdolagas', sigla: 'RVE', tecnico: 'Profe Erwin', formacao: '4-3-3', tatica: 'contra', estilo: 'Ataque leve e driblador; a defesa sofre.',
      uni: ['#0e7a3e', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      br: { f: 'escudo', p: 'vfaixa', c: ['#0e7a3e', '#f4f4f0', '#f4f4f0'], s: 'roda', l: 'RVE', sc: '#f4f4f0' },
      hist: [['A', 6, 46, 29, 30], ['A', 5, 58, 48, 40], ['A', 9, 44, 42, 32], ['A', 11, 44, 58, 30], ['A', 12, 45, 58, 30], ['A', 5, 36, 27, 20]] },
    { k: 'amanecer', nome: 'Amanecer Celeste del Valle', sigla: 'AMV', tecnico: 'Don Julio', formacao: '4-4-2', tatica: 'contra', estilo: 'Equilibrado, mas oscila: alterna grandes jogos e tropeços.',
      uni: ['#6cb4e4', '#f4f4f0', '#f4f4f0', '#6cb4e4', '#6cb4e4', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#6cb4e4', '#6cb4e4', '#f4f4f0', '#f4f4f0', '#6cb4e4', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#6cb4e4', '#f4f4f0', '#f4f4f0'], s: 'sol', l: 'AMV', sc: '#f4f4f0' },
      hist: [['A', 12, 40, 51, 30], ['A', 11, 40, 56, 40], ['A', 5, 45, 31, 32], ['A', 4, 49, 40, 30], ['A', 10, 53, 63, 30], ['A', 6, 31, 27, 20]] },
    { k: 'canero', nome: 'Cañeros de Montero', sigla: 'CMO', tecnico: 'Profe Marcos', formacao: '4-4-2', tatica: 'aerea', estilo: 'Faz muitos gols, mas leva muitos também.',
      uni: ['#d41f2b', '#d41f2b', '#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'folha', l: 'CMO', sc: '#f4f4f0' },
      hist: [['A', 8, 47, 47, 30], ['A', 6, 52, 54, 40], ['A', 13, 34, 49, 32], ['A', 14, 36, 53, 30], ['A', 8, 58, 63, 30], ['A', 7, 32, 39, 20]] },
    { k: 'florecido', nome: 'Florecidos de Santa Cruz', sigla: 'FSC', tecnico: 'Don Mauricio', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Ataque leve e driblador; a defesa sofre.',
      uni: ['#5fb0e5', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#5fb0e5', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#5fb0e5', '#5fb0e5', '#5fb0e5', '#f4f4f0', '#5fb0e5', '#f2c230'],
      br: { f: 'redondo', p: 'liso', c: ['#5fb0e5', '#f4f4f0', '#f4f4f0'], s: 'folha', l: 'FSC', sc: '#f4f4f0' },
      hist: [['A', 14, 34, 56, 30], ['A', 8, 54, 65, 40], ['A', 14, 37, 56, 32], ['A', 7, 36, 43, 30], ['A', 5, 53, 56, 30], ['A', 8, 30, 22, 20]] },
    { k: 'banense', nome: 'Banenses de la Villa Imperial', sigla: 'BVI', tecnico: 'Profe Ricardo', formacao: '4-4-2', tatica: 'contra', estilo: 'Forte na altitude de casa, mas sofre longe dela.',
      uni: ['#1d3fa0', '#d41f2b', '#d41f2b', '#f4f4f0', '#1d3fa0', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#1d3fa0', '#1d3fa0', '#1d3fa0', '#f4f4f0', '#1d3fa0', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#1d3fa0', '#d41f2b', '#d41f2b'], s: 'coroa', l: 'BVI', sc: '#f2c230' },
      hist: [['A', 10, 45, 46, 30], ['A', 4, 75, 64, 40], ['A', 4, 72, 46, 32], ['A', 6, 52, 47, 30], ['A', 7, 51, 41, 30], ['A', 9, 30, 28, 20]] },
    { k: 'petrolero', nome: 'Petroleros de Sucre', sigla: 'PSU', tecnico: 'Don Eduardo', formacao: '4-4-2', tatica: 'retranca', estilo: 'Sofre pouco e vive do erro do rival.',
      uni: ['#f2d200', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f2d200', '#0e7a3e', '#1c1c1f'], uni2: ['#0e7a3e', '#f2d200', '#f2d200', '#0e7a3e', '#0e7a3e', '#f2d200', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#f2d200', '#0e7a3e', '#0e7a3e'], s: 'torre', l: 'PSU', sc: '#0e7a3e' },
      hist: [['A', 1, 59, 33, 30], ['A', 10, 51, 59, 40], ['A', 11, 33, 45, 32], ['A', 10, 48, 58, 30], ['A', 6, 56, 57, 30], ['A', 10, 27, 35, 20]] },
    { k: 'carnavalero', nome: 'Carnavaleros de Oruro', sigla: 'COR', tecnico: 'Profe Hugo', formacao: '4-4-2', tatica: 'contra', estilo: 'Faz muitos gols, mas leva muitos também.',
      uni: ['#1d3fa0', '#f2c230', '#f2c230', '#1d3fa0', '#1d3fa0', '#f2c230', '#1c1c1f'], uni2: ['#f2c230', '#1d3fa0', '#1d3fa0', '#f2c230', '#f2c230', '#1d3fa0', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#1d3fa0', '#f2c230', '#f2c230'], s: 'diabo', l: 'COR', sc: '#f2c230' },
      hist: [['B', 8, 0, 0, 0], ['B', 5, 0, 0, 0], ['B', 4, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 13, 60, 66, 30], ['A', 11, 32, 50, 20]] },
    { k: 'balompie', nome: 'Academia del Balompié Andino', sigla: 'ABA', tecnico: 'Don Ramiro', formacao: '4-4-2', tatica: 'aerea', estilo: 'Ataque criativo, mas leva gol com facilidade.',
      uni: ['#0c2557', '#f2c230', '#f2c230', '#0c2557', '#0c2557', '#f2c230', '#1c1c1f'], uni2: ['#f4f4f0', '#0c2557', '#0c2557', '#f4f4f0', '#f4f4f0', '#0c2557', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#0c2557', '#f2c230', '#f2c230'], s: 'lhama', l: 'ABA', sc: '#f2c230' },
      hist: [['B', 10, 0, 0, 0], ['B', 7, 0, 0, 0], ['B', 5, 0, 0, 0], ['B', 2, 0, 0, 0], ['A', 15, 33, 64, 30], ['A', 12, 31, 45, 20]] },
    { k: 'chapare', nome: 'Santos del Chapare', sigla: 'SCH', tecnico: 'Profe Álvaro', formacao: '4-4-2', tatica: 'retranca', estilo: 'Time do interior: muita vontade e pouca técnica.',
      uni: ['#0e7a3e', '#f2d200', '#f2d200', '#0e7a3e', '#0e7a3e', '#f2d200', '#1c1c1f'], uni2: ['#f2d200', '#0e7a3e', '#0e7a3e', '#f2d200', '#f2d200', '#0e7a3e', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#0e7a3e', '#f2d200', '#f2d200'], s: 'folha', l: 'SCH', sc: '#f2d200' },
      hist: [['B', 6, 0, 0, 0], ['B', 4, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 13, 40, 58, 30], ['A', 4, 62, 54, 30], ['A', 13, 21, 40, 20]] },
    { k: 'vinteno', nome: 'Universitarios del Valle Alto', sigla: 'UVA', tecnico: 'Don Néstor', formacao: '4-4-2', tatica: 'retranca', estilo: 'Fecha atrás e luta por cada bola.',
      uni: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'vfaixa', c: ['#d41f2b', '#f4f4f0', '#1c1c1f'], s: 'estrela', l: 'UVA', sc: '#f4f4f0' },
      hist: [['B', 3, 0, 0, 0], ['A', 15, 41, 63, 40], ['A', 10, 30, 28, 32], ['A', 12, 36, 47, 30], ['A', 14, 32, 60, 30], ['A', 14, 26, 39, 20]] },
    { k: 'chapaco', nome: 'Chapacos Reales de Tarija', sigla: 'CRT', tecnico: 'Doña Lucía', formacao: '4-4-2', tatica: 'retranca', estilo: 'Promovido: muita vontade, mas o elenco é curto.',
      uni: ['#7a1530', '#f2c230', '#f2c230', '#7a1530', '#7a1530', '#f2c230', '#1c1c1f'], uni2: ['#f2c230', '#7a1530', '#7a1530', '#f2c230', '#f2c230', '#7a1530', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#7a1530', '#f2c230', '#f2c230'], s: 'coroa', l: 'CRT', sc: '#f2c230' },
      hist: [['A', 13, 28, 45, 30], ['A', 13, 39, 59, 40], ['A', 6, 36, 34, 32], ['A', 9, 41, 41, 30], ['A', 11, 40, 53, 30], ['A', 15, 15, 39, 20]] },
    { k: 'coronel', nome: 'Coroneles de San José', sigla: 'CSJ', tecnico: 'Profe Daniel', formacao: '4-4-2', tatica: 'contra', estilo: 'Raçudo em casa, mas vive uma fase de reconstrução.',
      uni: ['#0e7a3e', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#0e7a3e', '#f4f4f0', '#f4f4f0'], s: 'estrela', l: 'CSJ', sc: '#f4f4f0' },
      hist: [['B', 9, 0, 0, 0], ['B', 6, 0, 0, 0], ['B', 2, 0, 0, 0], ['A', 3, 62, 40, 30], ['A', 9, 46, 50, 30], ['A', 16, 21, 37, 20]] },
  ];
  const TIMES_CO = [
    { k: 'verdolaga', nome: 'Verdolagas de Antioquia', sigla: 'VAN', tecnico: 'Profe Javier', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Campeão recente: elenco experiente e frio nos mata-matas.',
      uni: ['#0e7a3e', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#0e7a3e', '#f4f4f0', '#f4f4f0'], s: 'estrela', l: 'VAN', sc: '#f4f4f0' },
      hist: [['A', 1, 69, 28, 38], ['A', 3, 57, 40, 40], ['A', 3, 59, 35, 40], ['A', 10, 48, 40, 38], ['A', 2, 75, 45, 40], ['A', 1, 35, 15, 19]] },
    { k: 'currambero', nome: 'Curramberos del Caribe', sigla: 'CCB', tecnico: 'Don Alfredo', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Toque curto, drible e cadência caribenha.',
      uni: ['#d41f2b', '#f4f4f0', '#1d3fa0', '#1d3fa0', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#1d3fa0', '#f4f4f0', '#f4f4f0', '#1d3fa0', '#1d3fa0', '#f4f4f0', '#f2c230'],
      br: { f: 'escudo', p: 'listras', c: ['#d41f2b', '#f4f4f0', '#1d3fa0'], s: 'estrela', l: 'CCB', sc: '#1d3fa0' },
      hist: [['A', 4, 46, 34, 38], ['A', 5, 54, 40, 40], ['A', 7, 46, 34, 40], ['A', 7, 50, 37, 38], ['A', 4, 61, 41, 40], ['A', 2, 31, 24, 19]] },
    { k: 'volcanico', nome: 'Volcánicos del Galeras', sigla: 'VGL', tecnico: 'Profe Diego', formacao: '4-4-2', tatica: 'contra', estilo: 'Altitude, frio e pressão: em casa é quase imbatível.',
      uni: ['#d41f2b', '#f2c230', '#f2c230', '#1d3fa0', '#d41f2b', '#f2c230', '#1c1c1f'], uni2: ['#f2c230', '#d41f2b', '#1d3fa0', '#f2c230', '#f2c230', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d41f2b', '#f2c230', '#1d3fa0'], s: 'vulcao', l: 'VGL', sc: '#f2c230' },
      hist: [['A', 15, 32, 48, 38], ['A', 14, 40, 43, 40], ['A', 9, 38, 41, 40], ['A', 13, 40, 39, 38], ['A', 13, 46, 48, 40], ['A', 3, 29, 25, 19]] },
    { k: 'escarlata', nome: 'Diablos Escarlata del Valle', sigla: 'DEV', tecnico: 'Don Jorge', formacao: '4-4-2', tatica: 'contra', estilo: 'Torcida gigante empurra; aposta no cruzamento.',
      uni: ['#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#d41f2b', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'diabo', l: 'DEV', sc: '#f4f4f0' },
      hist: [['A', 6, 44, 31, 38], ['A', 13, 41, 36, 40], ['A', 2, 67, 42, 40], ['A', 5, 49, 32, 38], ['A', 5, 52, 31, 40], ['A', 4, 25, 15, 19]] },
    { k: 'blancoblanco', nome: 'Blanco Blanco de Manizales', sigla: 'BBM', tecnico: 'Profe Hernán', formacao: '4-2-3-1', tatica: 'contra', estilo: 'Linhas compactas e contra-ataque pelos lados.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#f2c230'], uni2: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#2bb673'],
      br: { f: 'escudo', p: 'liso', c: ['#f4f4f0', '#1c1c1f', '#1c1c1f'], s: 'estrela', l: 'BBM', sc: '#1c1c1f' },
      hist: [['A', 16, 38, 53, 38], ['A', 11, 39, 36, 40], ['A', 16, 38, 46, 40], ['A', 8, 37, 35, 38], ['A', 9, 47, 46, 40], ['A', 5, 31, 22, 19]] },
    { k: 'musical', nome: 'Vinotinto y Oro de Ibagué', sigla: 'VOI', tecnico: 'Don Lucas', formacao: '4-3-3', tatica: 'pressao', estilo: 'Compacto e frio: defende bem, rouba no meio e mata na transição.',
      uni: ['#7a1530', '#f2c230', '#f2c230', '#7a1530', '#7a1530', '#f2c230', '#1c1c1f'], uni2: ['#f2c230', '#7a1530', '#7a1530', '#f2c230', '#f2c230', '#7a1530', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#7a1530', '#f2c230', '#f2c230'], s: 'estrela', l: 'VOI', sc: '#f2c230' },
      hist: [['A', 3, 47, 27, 38], ['A', 4, 52, 36, 40], ['A', 6, 46, 43, 40], ['A', 1, 56, 30, 38], ['A', 1, 59, 36, 40], ['A', 6, 27, 17, 19]] },
    { k: 'cardenal', nome: 'Cardenales de la Capital', sigla: 'CDC', tecnico: 'Profe Pablo', formacao: '4-4-2', tatica: 'retranca', estilo: 'Sofre pouco e vive do erro do rival.',
      uni: ['#d41f2b', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#d41f2b', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d41f2b', '#f4f4f0', '#f4f4f0'], s: 'leao', l: 'CDC', sc: '#f4f4f0' },
      hist: [['A', 7, 46, 36, 38], ['A', 6, 54, 52, 40], ['A', 12, 50, 54, 40], ['A', 2, 48, 24, 38], ['A', 8, 49, 40, 40], ['A', 7, 29, 22, 19]] },
    { k: 'interbog', nome: 'Internacionales de Bogotá', sigla: 'INB', tecnico: 'Don Alexis', formacao: '4-4-2', tatica: 'contra', estilo: 'Raçudo em casa, mas vive uma fase de reconstrução.',
      uni: ['#0e7a3e', '#f2c230', '#f2c230', '#0e7a3e', '#0e7a3e', '#f2c230', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#0e7a3e', '#f2c230', '#f2c230'], l: 'INB', sc: '#f2c230' },
      hist: [['A', 8, 41, 39, 38], ['A', 8, 49, 43, 40], ['A', 10, 39, 37, 40], ['A', 11, 42, 40, 38], ['A', 20, 27, 64, 40], ['A', 8, 26, 26, 19]] },
    { k: 'azucarero', nome: 'Azucareros Verdiblancos', sigla: 'AVB', tecnico: 'Profe Rafael', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Gigante em reconstrução: transição rápida e muita velocidade.',
      uni: ['#0e7a3e', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#0e7a3e', '#f4f4f0', '#f4f4f0'], s: 'folha', l: 'AVB', sc: '#f4f4f0' },
      hist: [['A', 5, 46, 35, 38], ['A', 19, 36, 59, 40], ['A', 11, 45, 51, 40], ['A', 15, 39, 52, 38], ['A', 15, 36, 45, 40], ['A', 9, 20, 16, 19]] },
    { k: 'embajador', nome: 'Embajadores Azules', sigla: 'EAZ', tecnico: 'Don Hernán', formacao: '4-2-3-1', tatica: 'tikitaka', estilo: 'Gigante tradicional: defesa sólida e um ataque que decide nos detalhes.',
      uni: ['#1d3fa0', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#1d3fa0', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#1d3fa0', '#1d3fa0', '#1d3fa0', '#f4f4f0', '#1d3fa0', '#f2c230'],
      br: { f: 'escudo', p: 'liso', c: ['#1d3fa0', '#f4f4f0', '#f4f4f0'], s: 'estrela', l: 'EAZ', sc: '#f4f4f0' },
      hist: [['A', 2, 61, 41, 38], ['A', 1, 52, 30, 40], ['A', 5, 51, 38, 40], ['A', 3, 55, 33, 38], ['A', 7, 53, 43, 40], ['A', 10, 31, 23, 19]] },
    { k: 'poderoso', nome: 'Poderosos de la Montaña', sigla: 'PDM', tecnico: 'Profe Alejandro', formacao: '4-3-3', tatica: 'contra', estilo: 'Meio-campo de toque e um centroavante artilheiro.',
      uni: ['#d41f2b', '#1d3fa0', '#1d3fa0', '#1d3fa0', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#1d3fa0', '#d41f2b', '#d41f2b', '#1d3fa0', '#1d3fa0', '#f4f4f0', '#1c1c1f'],
      br: { f: 'escudo', p: 'metade', c: ['#d41f2b', '#1d3fa0', '#f4f4f0'], s: 'montanha', l: 'PDM', sc: '#f4f4f0' },
      hist: [['A', 9, 31, 30, 38], ['A', 2, 55, 44, 40], ['A', 4, 59, 39, 40], ['A', 9, 45, 46, 38], ['A', 3, 65, 39, 40], ['A', 11, 26, 24, 19]] },
    { k: 'aguiladorada', nome: 'Águilas de Oro del Oriente', sigla: 'AOO', tecnico: 'Don Ever', formacao: '4-4-2', tatica: 'contra', estilo: 'Equilibrado, mas oscila: alterna grandes jogos e tropeços.',
      uni: ['#f2c230', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f2c230', '#1c1c1f', '#2bb673'], uni2: ['#1c1c1f', '#f2c230', '#f2c230', '#1c1c1f', '#1c1c1f', '#f2c230', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#f2c230', '#1c1c1f', '#1c1c1f'], s: 'aguia', l: 'AOO', sc: '#1c1c1f' },
      hist: [['A', 14, 37, 49, 38], ['A', 9, 40, 41, 40], ['A', 1, 67, 33, 40], ['A', 14, 38, 46, 38], ['A', 12, 46, 46, 40], ['A', 12, 20, 25, 19]] },
    { k: 'leopardo', nome: 'Leopardos de la Ciudad Bonita', sigla: 'LCB', tecnico: 'Profe Leonel', formacao: '4-4-2', tatica: 'retranca', estilo: 'Defende em bloco e aposta na bola parada.',
      uni: ['#f2c230', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f2c230', '#0e7a3e', '#1c1c1f'], uni2: ['#0e7a3e', '#f2c230', '#f2c230', '#0e7a3e', '#0e7a3e', '#f2c230', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#f2c230', '#0e7a3e', '#0e7a3e'], s: 'leao', l: 'LCB', sc: '#0e7a3e' },
      hist: [['A', 11, 46, 45, 38], ['A', 7, 53, 50, 40], ['A', 14, 35, 43, 40], ['A', 4, 45, 27, 38], ['A', 6, 55, 40, 40], ['A', 13, 26, 20, 19]] },
    { k: 'llanero', nome: 'Llaneros del Meta', sigla: 'LLM', tecnico: 'Don Arturo', formacao: '4-4-2', tatica: 'contra', estilo: 'Promovido: muita vontade, mas o elenco é curto.',
      uni: ['#d41f2b', '#f4f4f0', '#0e7a3e', '#0e7a3e', '#d41f2b', '#f4f4f0', '#1c1c1f'], uni2: ['#f4f4f0', '#d41f2b', '#d41f2b', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#d41f2b', '#0e7a3e', '#0e7a3e'], s: 'cavalo', l: 'LLM', sc: '#f4f4f0' },
      hist: [['B', 8, 0, 0, 0], ['B', 5, 0, 0, 0], ['B', 6, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 16, 37, 53, 40], ['A', 14, 17, 20, 19]] },
    { k: 'sabana', nome: 'Amigos de la Sabana', sigla: 'ASB', tecnico: 'Profe Sebastián', formacao: '4-3-3', tatica: 'tikitaka', estilo: 'Jovem e veloz: vive de lançamentos para os pontas.',
      uni: ['#0e7a3e', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#0e7a3e', '#1c1c1f', '#f2c230'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#0e7a3e', '#1c1c1f', '#1c1c1f'], s: 'torre', l: 'ASB', sc: '#f4f4f0' },
      hist: [['B', 5, 0, 0, 0], ['B', 3, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 12, 41, 40, 38], ['A', 11, 40, 44, 40], ['A', 15, 22, 27, 19]] },
    { k: 'felino', nome: 'Felinos del Sinú', sigla: 'FSI', tecnico: 'Don Ramón', formacao: '4-4-2', tatica: 'retranca', estilo: 'Time do interior: muita vontade e pouca técnica.',
      uni: ['#0e7a3e', '#f2c230', '#f2c230', '#f4f4f0', '#0e7a3e', '#f2c230', '#1c1c1f'], uni2: ['#f4f4f0', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f4f4f0', '#0e7a3e', '#1c1c1f'],
      br: { f: 'escudo', p: 'liso', c: ['#0e7a3e', '#f2c230', '#f2c230'], s: 'cao', l: 'FSI', sc: '#f2c230' },
      hist: [['A', 10, 44, 47, 38], ['A', 15, 40, 49, 40], ['A', 20, 23, 47, 40], ['A', 16, 26, 44, 38], ['B', 2, 0, 0, 0], ['A', 16, 20, 33, 19]] },
    { k: 'vallenato', nome: 'Vallenatos del Cesar', sigla: 'VDC', tecnico: 'Profe Elkin', formacao: '4-4-2', tatica: 'contra', estilo: 'Ataque leve e driblador; a defesa sofre.',
      uni: ['#f2c230', '#0e7a3e', '#0e7a3e', '#0e7a3e', '#f2c230', '#0e7a3e', '#1c1c1f'], uni2: ['#0e7a3e', '#f2c230', '#f2c230', '#0e7a3e', '#0e7a3e', '#f2c230', '#1c1c1f'],
      br: { f: 'redondo', p: 'liso', c: ['#f2c230', '#0e7a3e', '#0e7a3e'], s: 'sol', l: 'VDC', sc: '#0e7a3e' },
      hist: [['A', 17, 37, 57, 38], ['A', 16, 46, 52, 40], ['A', 8, 45, 46, 40], ['A', 18, 32, 54, 38], ['A', 10, 47, 43, 40], ['A', 17, 13, 27, 19]] },
    { k: 'ajedrezado', nome: 'Ajedrezados de Tunja', sigla: 'ATU', tecnico: 'Don Gonzalo', formacao: '4-4-2', tatica: 'retranca', estilo: 'Duro e chato de enfrentar: bloco baixo, faltas táticas e bola longa.',
      uni: ['#f4f4f0', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#1c1c1f', '#f2c230'], uni2: ['#1c1c1f', '#f4f4f0', '#f4f4f0', '#1c1c1f', '#1c1c1f', '#f4f4f0', '#2bb673'],
      br: { f: 'escudo', p: 'losangos', c: ['#f4f4f0', '#1c1c1f', '#1c1c1f'], s: 'torre', l: 'ATU', sc: '#f2c230' },
      hist: [['A', 20, 17, 20, 18], ['B', 2, 0, 0, 0], ['A', 13, 39, 44, 40], ['A', 19, 35, 69, 38], ['A', 18, 28, 60, 40], ['A', 18, 15, 32, 19]] },
    { k: 'motilon', nome: 'Motilones de la Frontera', sigla: 'MFR', tecnico: 'Profe Nelson', formacao: '4-4-2', tatica: 'retranca', estilo: 'Raçudo em casa, mas vive uma fase de reconstrução.',
      uni: ['#d41f2b', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#d41f2b', '#1c1c1f', '#f2c230'], uni2: ['#f4f4f0', '#d41f2b', '#1c1c1f', '#f4f4f0', '#f4f4f0', '#d41f2b', '#1c1c1f'],
      br: { f: 'escudo', p: 'metade', c: ['#d41f2b', '#1c1c1f', '#1c1c1f'], l: 'MFR', sc: '#f4f4f0' },
      hist: [['B', 4, 0, 0, 0], ['C', 1, 0, 0, 0], ['B', 10, 0, 0, 0], ['B', 3, 0, 0, 0], ['B', 1, 0, 0, 0], ['A', 19, 22, 35, 19]] },
    { k: 'matecana', nome: 'Matecañas del Eje', sigla: 'MEJ', tecnico: 'Doña Marta', formacao: '4-4-2', tatica: 'contra', estilo: 'Ataque criativo, mas leva gol com facilidade.',
      uni: ['#f2c230', '#d41f2b', '#d41f2b', '#d41f2b', '#f2c230', '#d41f2b', '#1c1c1f'], uni2: ['#d41f2b', '#f2c230', '#f2c230', '#d41f2b', '#d41f2b', '#f2c230', '#1c1c1f'],
      br: { f: 'escudo', p: 'listras', c: ['#f2c230', '#d41f2b', '#d41f2b'], s: 'leao', l: 'MEJ', sc: '#d41f2b' },
      hist: [['A', 12, 40, 45, 38], ['A', 12, 47, 47, 40], ['A', 15, 43, 53, 40], ['A', 6, 47, 36, 38], ['A', 14, 41, 57, 40], ['A', 20, 15, 32, 19]] },
  ];
  // ---- O NIVELAMENTO DA EUROPA: a mesma conta do Brasileirão A (posição na escada das divisões com os anos recentes pesando mais, gols
  //   feitos e sofridos por jogo com o peso da divisão e a tendência), numa escala própria de cada liga. Os mais fracos ficam no
  //   nível de um time forte do Brasileirão B ou de um médio do Brasileirão A (habilidade ~66–70) e os melhores chegam a 97–100.
  //   (a 2ª divisão da Espanha tem 22 times e a da Inglaterra 24: os degraus da 3ª e da 4ª começam depois deles)
  const LIGAS_EU = {
    ES: { times: TIMES_ES, base: [6.75, 2.85], faixa: [6.4, 10], off: { A: 0, B: 20, C: 42, D: 62 }, nome: 'Espanha' },
    EN: { times: TIMES_EN, base: [6.85, 2.75], faixa: [6.5, 10], off: { A: 0, B: 20, C: 44, D: 68 }, nome: 'Inglaterra' },
    // França, Alemanha e Itália: a mesma conta. O topo de cada uma chega perto dos gigantes de Espanha e Inglaterra; o fundo da
    //   França fica um pouco abaixo (liga mais desigual: um gigante e um pelotão mais fraco)
    FR: { times: TIMES_FR, base: [6.55, 2.95], faixa: [6.3, 10], off: { A: 0, B: 20, C: 40, D: 58 }, nome: 'França' },
    DE: { times: TIMES_DE, base: [6.7, 2.85], faixa: [6.4, 10], off: { A: 0, B: 18, C: 36, D: 56 }, nome: 'Alemanha' },
    IT: { times: TIMES_IT, base: [6.72, 2.8], faixa: [6.4, 10], off: { A: 0, B: 20, C: 42, D: 62 }, nome: 'Itália' },
  };
  // ---- A AMÉRICA DO SUL: a mesma conta, numa escala abaixo da do Brasileirão A (as Libertadores recentes ficaram todas no Brasil).
  //   Os gigantes da Argentina chegam no nível de um 4 estrelas do Brasileirão A (habilidade ~77); Colômbia e Chile ficam um degrau
  //   abaixo e a Bolívia mais abaixo ainda (o topo dela no nível do topo do Brasileirão B). sp: a diferença entre os setores, igual à do Brasileirão A.
  const LIGAS_SA = {
    AR: { times: TIMES_AR, base: [6.15, 1.45], faixa: [5.7, 7.85], off: { A: 0, B: 30, C: 66, D: 86 }, sp: [0.7, 0.9, 0.5, 0.9], nome: 'Argentina' },
    CO: { times: TIMES_CO, base: [5.85, 1.3], faixa: [5.4, 7.45], off: { A: 0, B: 20, C: 36, D: 52 }, sp: [0.7, 0.9, 0.5, 0.9], nome: 'Colômbia' },
    CL: { times: TIMES_CL, base: [5.8, 1.3], faixa: [5.4, 7.4], off: { A: 0, B: 16, C: 32, D: 48 }, sp: [0.7, 0.9, 0.5, 0.9], nome: 'Chile' },
    BO: { times: TIMES_BO, base: [5.45, 1.2], faixa: [5.0, 7.0], off: { A: 0, B: 16, C: 32, D: 48 }, sp: [0.7, 0.9, 0.5, 0.9], nome: 'Bolívia' },
  };
  function nivelarEuropa(L, div0) {
    const LT = L.times, W0 = [0.03, 0.04, 0.05, 0.06, 0.08, 0.09, 0.11, 0.13, 0.17, 0.24], OFF = L.off, FUNDO = OFF.D + 19, SP = L.sp || [0.8, 1.0, 0.6, 1.0];
    const AJ = { A: [1.2, 0.85], B: [1, 1], C: [0.82, 1.2], D: [0.7, 1.3] };
    const raw = LT.map((t) => {
      let r = 0, a = 0, d = 0, wa = 0; const esc = [], W = W0.slice(-t.hist.length);   // menos temporadas: os pesos dos anos mais recentes
      t.hist.forEach(([div, p, gf, ga, n], i) => {
        const e = 1 - (OFF[div] + p - 1) / FUNDO; esc.push(e); r += W[i] * e;
        if (n) { const [fa, fd] = AJ[div]; a += W[i] * gf / n * fa; d += W[i] * ga / n * fd; wa += W[i]; }
      });
      const ant = esc.slice(0, esc.length - 3), tend = esc.slice(-3).reduce((s, x) => s + x, 0) / 3 - ant.reduce((s, x) => s + x, 0) / ant.length;
      return { r, a: a / wa, d: d / wa, tend };
    });
    const norm = (k, inv) => { const v = raw.map((x) => x[k]), lo = Math.min(...v), hi = Math.max(...v); return v.map((x) => (inv ? hi - x : x - lo) / (hi - lo)); };
    const R = norm('r'), A = norm('a'), D = norm('d', true), TD = norm('tend');
    const ov0 = LT.map((t, i) => 0.45 * R[i] + 0.2 * A[i] + 0.2 * D[i] + 0.15 * TD[i]), lo = Math.min(...ov0), hi = Math.max(...ov0);
    LT.forEach((t, i) => {
      t.div0 = div0; t.pais = div0; t.ov = (ov0[i] - lo) / (hi - lo); t.atk = A[i]; t.def = D[i]; t.rank = R[i]; t.tend = TD[i];
      t.gpj = r1(raw[i].a * 100) / 100; t.gsj = r1(raw[i].d * 100) / 100;
      // a curva sobe mais rápido no alto: a elite (os 2 ou 3 gigantes) se descola do pelotão do meio
      const base = L.base[0] + Math.pow(t.ov, 1.25) * L.base[1], fx = (v) => r1(clampN(v, L.faixa[0], L.faixa[1]));
      t.setores = { gk: fx(base + (D[i] - 0.5) * SP[0]), def: fx(base + (D[i] - 0.5) * SP[1]), mid: fx(base + (R[i] - 0.5) * SP[2]), fwd: fx(base + (A[i] - 0.5) * SP[3]) };
      t.estrelas = estrelasA(t.ov); t.faixa = div0;
    });
  }
  nivelarEuropa(LIGAS_EU.ES, 'ES'); nivelarEuropa(LIGAS_EU.EN, 'EN'); nivelarEuropa(LIGAS_EU.FR, 'FR'); nivelarEuropa(LIGAS_EU.DE, 'DE'); nivelarEuropa(LIGAS_EU.IT, 'IT');
  for (const p of ['AR', 'CO', 'CL', 'BO']) nivelarEuropa(LIGAS_SA[p], p);
  // ============================================================================================ (8.1.14, pedido do Herick) O PADRÃO 2027
  //   As listas acima dão a força de cada clube em 2026. Aqui elas passam pela virada do ano: quem subiu e quem caiu de verdade muda de lista.
  //   · BRASIL: Glorioso, Saci, Leão Azul e Verdão do Oeste caíram; Aurora, Juventa, Vila Rubra e Fortalecer subiram. Avante, Tubarão, Coelhão
  //     e Pinguela caíram para a Série C (são os 4 reservas de agora); subiram da C a Locomotiva e os três novos do ligasB.js. O Papão, a Onça
  //     e o Quadricolor continuam existindo (os saves de antes e o Editar usam), fora das ligas.
  //   · FORA: LIGAS_B[p] é a 2ª divisão e LIGAS_C[p] os 4 reservas da 3ª (ligasB.js, com quem caiu da 1ª no fim do ano); TIMES_FORA são os
  //     convidados das continentais (Portugal, Uruguai...).
  //   · O NÍVEL: quem sobe e quem cai é nivelado como na virada de uma temporada (virarTemporada); os outros andam um pouco conforme o lugar
  //     em que terminaram em 2026.
  const LB = (typeof window !== 'undefined' && window.LigasB) || null, LIGAS_B = {}, LIGAS_C = {}, TIMES_FORA = [], TIMES_R = [], ESC_B = {}, NIVEL_26 = {};   // NIVEL_26: a força do Brasil em 2026 (para os saves que começaram antes)
  const PAIS_LISTA = { ES: TIMES_ES, EN: TIMES_EN, IT: TIMES_IT, DE: TIMES_DE, FR: TIMES_FR, AR: TIMES_AR, CO: TIMES_CO, CL: TIMES_CL, BO: TIMES_BO };
  const FINAL_26 = {                                                     // como terminaram o Brasileirão A e o Brasileirão B de 2026
    A: ['urubu', 'periquito', 'raposa', 'laranjeiras', 'esquadrao', 'furacao', 'peixe', 'touro', 'colina', 'galo', 'morumbi', 'timao', 'coxa', 'leaodabarra', 'imortal', 'leaocaipira', 'glorioso', 'saci', 'leaoazul', 'verdaooeste'],
    B: ['aurora', 'juventa', 'vilarubra', 'fortalecer', 'carvoeiro', 'regatas', 'rubronegro', 'dragao', 'fantasma', 'esmeraldino', 'bernao', 'fogareu', 'dourado', 'delrei', 'timbu', 'vovo', 'avante', 'tubarao', 'coelhao', 'pinguela'],
  };
  const CAIRAM_27 = { AR: ['marplatense', 'imperio'], CO: ['felino', 'ajedrezado'], CL: ['campanil', 'cementero'], BO: ['coronel'] };   // da 1ª para a 2ª
  const medSet = (s) => (s.gk + s.def + s.mid + s.fwd) / 4, SET4 = ['gk', 'def', 'mid', 'fwd'];
  // as estrelas de uma lista já em ordem de força, na proporção do Brasileirão B: 1 de 5, 6 de 4, 7 de 3, 4 de 2 e 2 de 1 a cada 20
  const estrelasB = (pos, n) => { let ac = 0; const C = [1, 6, 7, 4, 2]; for (let i = 0; i < 5; i++) { ac += C[i] * n / 20; if (pos < ac - 1e-9) return 5 - i; } return 1; };
  if (LB) (function padrao2027() {
    const de = {}; for (const t of TIMES_A.concat(TIMES_B, TIMES_C)) { de[t.k] = t; NIVEL_26[t.k] = Object.assign({}, t.setores); }
    const nivelar = (t, alvo, div) => { const m = medSet(t.setores); for (const x of SET4) t.setores[x] = r1(clampN(alvo + t.setores[x] - m, FAIXA[div][0], FAIXA[div][1])); };
    for (const d of ['A', 'B']) {                                        // o ano que passou: acima do esperado sobe um pouco, abaixo desce
      const F = FINAL_26[d], pelaForca = F.slice().sort((a, b) => medSet(de[b].setores) - medSet(de[a].setores));
      F.forEach((k, pos) => { const v = clampN((pelaForca.indexOf(k) - pos) * 0.04, -0.35, 0.35); for (const x of SET4) de[k].setores[x] = r1(clampN(de[k].setores[x] + v, FAIXA[d][0], FAIXA[d][1])); });
    }
    const caem = FINAL_26.A.slice(-4), sobem = FINAL_26.B.slice(0, 4), caemC = FINAL_26.B.slice(-4), novos = (LB.LISTAS.BR && LB.LISTAS.BR.B) || [];
    caem.forEach((k, i) => nivelar(de[k], BASE_B[0] + (0.95 - i * 0.05) * BASE_B[1], 'B'));
    sobem.forEach((k, i) => { nivelar(de[k], BASE_A[0] + (i < 2 ? 0.5 : 0.3) * BASE_A[1], 'A'); });
    caemC.forEach((k, i) => nivelar(de[k], BASE_B[0] + (0.36 - i * 0.03) * BASE_B[1], 'B'));
    for (const t of novos) { const r = rndDe(semDe('b27|' + t.k)), b = BASE_B[0] + t.f / 100 * 0.75 * BASE_B[1]; t.setores = {}; for (const x of SET4) t.setores[x] = r1(clampN(b + (r() - 0.5) * 0.6, FAIXA.B[0], FAIXA.B[1])); de[t.k] = t; t.ov = t.f / 100; t.atk = r1(r() * 10) / 10; t.def = r1(r() * 10) / 10; t.rank = 0.4; }
    const A = FINAL_26.A.slice(0, 16).concat(sobem), B = FINAL_26.B.slice(4, 16).concat(caem, ['locomotiva'], novos.map((t) => t.k)), usados = new Set(A.concat(B, caemC));
    for (const k in de) if (!usados.has(k)) { de[k].div0 = 'R'; de[k].faixa = 'medio'; TIMES_R.push(de[k]); }
    TIMES_A.splice(0, TIMES_A.length, ...A.map((k) => de[k])); TIMES_B.splice(0, TIMES_B.length, ...B.map((k) => de[k])); TIMES_C.splice(0, TIMES_C.length, ...caemC.map((k) => de[k]));
    TIMES_A.slice().sort((a, b) => medSet(b.setores) - medSet(a.setores)).forEach((t, pos) => { let ac = 0; const C = [2, 7, 6, 3, 2]; t.estrelas = 1; for (let i = 0; i < 5; i++) { ac += C[i]; if (pos < ac) { t.estrelas = 5 - i; break; } } t.div0 = 'A'; t.faixa = 'A'; });
    TIMES_B.slice().sort((a, b) => medSet(b.setores) - medSet(a.setores)).forEach((t, pos) => { t.estrelas = estrelasB(pos, 20); t.div0 = 'B'; t.forcaPos = pos + 1; t.faixa = pos < 7 ? 'bom' : pos < 14 ? 'medio' : 'ruim'; });
    TIMES_C.forEach((t, i) => { t.div0 = 'C'; t.faixa = 'ruim'; t.forcaPos = 21 + i; t.estrelas = 2; });
    // ---- os outros países: a 1ª com quem subiu, a 2ª inteira e os reservas, na régua do time mais fraco da 1ª
    const jeito = { retranca: [0.12, 0.18, 0, -0.2], pressao: [0, 0, 0.1, 0.05], tikitaka: [0, -0.1, 0.18, 0], contra: [0, 0, -0.05, 0.1], aerea: [0, 0.1, -0.12, 0.05], falso9: [0, -0.15, 0.1, 0.12] };
    const porNivel = (t, base) => { const r = rndDe(semDe('b27|' + t.k)), J = jeito[t.tatica] || [0, 0, 0, 0]; t.setores = {}; SET4.forEach((x, i) => { t.setores[x] = r1(clampN(base + J[i] + (r() - 0.5) * 0.34, 4.5, 9.5)); }); t.ov = t.f / 100; t.atk = clampN(0.5 + J[3] + (r() - 0.5) * 0.6, 0, 1); t.def = clampN(0.5 + J[1] + (r() - 0.5) * 0.6, 0, 1); t.rank = t.f / 100; };
    for (const p in PAIS_LISTA) {
      const T1 = PAIS_LISTA[p], L = LB.LISTAS[p]; if (!L) continue; const minA = Math.min(...T1.map((t) => medSet(t.setores))), sai = CAIRAM_27[p] || [];
      for (const t of L.A || []) { porNivel(t, minA + t.f / 100 * 0.6); Object.assign(t, { div0: p, pais: p, faixa: p, estrelas: t.f >= 50 ? 2 : 1 }); }
      const caiu = T1.filter((t) => sai.includes(t.k)); T1.splice(0, T1.length, ...T1.filter((t) => !sai.includes(t.k)), ...(L.A || []));
      for (const t of L.B) porNivel(t, minA - 0.95 + t.f / 100 * 1.25);
      for (const t of L.C) porNivel(t, minA - 1.0 + t.f / 100 * 0.9);
      LIGAS_B[p] = caiu.concat(L.B); LIGAS_C[p] = L.C.slice(); ESC_B[p] = [minA - 0.95, 1.25];
      LIGAS_B[p].slice().sort((a, b) => medSet(b.setores) - medSet(a.setores)).forEach((t, pos) => Object.assign(t, { estrelas: estrelasB(pos, LIGAS_B[p].length), div0: p + '2', pais: p, faixa: p }));
      for (const t of LIGAS_C[p]) Object.assign(t, { estrelas: 2, div0: p + '3', pais: p, faixa: p });
    }
    for (const t of LB.FORA) { const sul = LB.SUL.includes(t.pais); porNivel(t, (sul ? 4.55 : 4.9) + t.f / 100 * (sul ? 2.9 : 3.8)); Object.assign(t, { estrelas: t.f >= 84 ? 4 : t.f >= 70 ? 3 : t.f >= 20 ? 2 : 1, div0: 'FORA', faixa: t.pais, convidado: true }); TIMES_FORA.push(t); }
  })();
  const TIMES_B_C = Object.values(LIGAS_B).concat(Object.values(LIGAS_C), [TIMES_FORA, TIMES_R]).reduce((a, l) => a.concat(l), []);   // (8.1.14) todos os que não estão numa lista de 1ª divisão nem nas do Brasil
  // o nível de fábrica de cada time (para voltar a ele numa temporada nova)
  for (const t of TIMES_B.concat(TIMES_C, TIMES_A, TIMES_ES, TIMES_EN, TIMES_FR, TIMES_DE, TIMES_IT, TIMES_AR, TIMES_CL, TIMES_BO, TIMES_CO, TIMES_B_C)) { t.setores0 = Object.assign({}, t.setores); t.estrelas0 = t.estrelas; }

  // ============================================================================================ OS EMBLEMAS (pixel art 32x32)
  const EMB_B = {
    // (8.1.14) os três que subiram da Série C para o Brasileirão B de 2027 (o Dogão, a Cobra Coral e o Leão da Laranja)
    dogao: { pal: ['#1a1208', '#f7f7f4', '#d01c2a', '#1c1c1f', '#3a3a40', '#d2d2ce', '#f2c230'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abccccaacccccdddddaaddddba...|...abcccaeeaccaaaaddaeeadddba...|...abcccaeeeaaffffaaeeeadddba...|...abcccaeeaffbbbbffaeeadddba...|...abccccaafbbbbbbbbfaaddddba...|...abcccccabaabbbbaabadddddba...|...abcccccabbgabbagbbadddddba...|...abcccccabbbbbbbbbbadddddba...|...abccccabbbbaaaabbbbaddddba...|...abccccabbbbbaabbbbbaddddba...|...abccccafbbaccccabbfaddddba...|...abccccafbbabccbabbfaddddba...|...abcccccafbbaaaabbfadddddba...|....abcccccaffffffffadddddba....|....abcccccaccgccgccadddddba....|....abcccccaccccccccadddddba....|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..abbbbbbbaabbbaabbaabbbbbbbba..|..abbbbbbbabababbbabbbbbbbbbba..|aaabbbbbbbabababbbabbbbbbbbbbaaa|afabbbbbbbabababbbabbbbbbbbbbafa|.aabbbbbbbaabbbaabbaabbbbbbbbaa.|afaffffffffffffffffffffffffffafa|aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa|.........aabbcccdddbbaa.........|...........aabbbbbbaa...........|.............aaaaaa.............|................................' },
    cobracoral: { pal: ['#1a1208', '#f2c230', '#f7f7f4', '#d01c2a', '#1c1c1f', '#0e0e10'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abccccccccaaaaacccccccccba...|...abcccccccadddddaccccccccba...|...abccccccaddcadddacccccccba...|...abccccccaddaadddacccccccba...|...abccaaccaddddddaccccccccba...|...abccabaaaddddaacccccccccba...|...abcccabbacccacccccccccccba...|...abccccaacaeeeaccccccccccba...|...abccccccccacccaaaaccccccba...|...abcccaaaaaaaddddddaaccccba...|...abeeaddcecddddaacecdaeeeba...|...abeeaddcecddddddcecddaeeba...|...abeeeaacecddaaddcecddaeeba...|....abdaddaaaaaaaaaaaaddadba....|....abdaddcecddddddcecdaddba....|....abddaaaaaaaaaaaaaaadddba....|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aeeeeeeeebbeebbeebeeeeeeeeea..|..aeeeeeeebeeebeeebebeeeeeeeea..|aaaeeeeeeebeeebeeebbbeeeeeeeeaaa|afaeeeeeeebeeebeeebebeeeeeeeeafa|.aaeeeeeeeebbeebbebebeeeeeeeeaa.|afaffffffffffffffffffffffffffafa|aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa|.........aabbddddddbbaa.........|...........aabbbbbbaa...........|.............aaaaaa.............|................................' },
    leaolimeira: { pal: ['#1a1208', '#f07a1a', '#f7f7f4', '#1c1c1f', '#2a9a50', '#b4530c', '#f2c230', '#0e0e10'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcdddcccdddaeeaddcccdddba...|...abcdddcccdaaaeeeadcccdddba...|...abcdddccaabbbaeaaacccdddba...|...abcdddcabbffbbbffbbacdddba...|...abcdddabbfaaaaaafbbacdddba...|...abcddabbfaggggggafbbadddba...|...abcddabfaggggggggafbadddba...|...abcddabfagaaggaagafbadddba...|...abcddabfaggaggaggafbadddba...|...abcddabfaggggggggafbadddba...|...abcddabbfaggaaggafbbadddba...|...abcdddabfagcaacgafbacdddba...|...abcdddabbfaccccafbbacdddba...|....abdddcabbfaaaafbbaccddba....|....abdddccaabbffbbaacccddba....|....abdddcccdaaaaaaddcccddba....|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..adddddddcdddcddddcddddddddda..|..adddddddcdddcdddcdcdddddddda..|aaadddddddcdddcdddcccddddddddaaa|ahadddddddcdddcdddcdcddddddddaha|.aadddddddcccdcccdcdcddddddddaa.|ahahhhhhhhhhhhhhhhhhhhhhhhhhhaha|aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa|.........aabbddcccdbbaa.........|...........aabbbbbbaa...........|.............aaaaaa.............|................................' },
    fortalecer: { pal: ['#1a1208', '#f4f4f0', '#d75e69', '#e2d4b4', '#f7f7f4', '#5c80bb', '#1d4fa0', '#c8202e', '#153a76', '#b0a080', '#f2c230', '#5a3a22', '#567bb8', '#123163', '#19448a', '#b5b5b2'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcccccadaeadaeadafffffgba...|...abchhhhadaaadaaadagggggiba...|...abchhhhadddddddddagggggiba...|...abchhhhadjdddddjdagggggiba...|...abchhhhadddaaadddagggggiba...|...abchhhhadddakadddagggggiba...|...abchhhhadjdaaadjdagggggiba...|...abchhhhadddddddddagggggiba...|...abchhhhaddaaaaaddagggggiba...|...abchhhhadallllladagggggiba...|...abchhhhhbbbbbbbbbbgggggiba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ammmmmmmbbbmbbbmmbbmmmmmmmma..|aaagggggggbgggbgggbggggggggggaaa|anagggggggbbggbbggbggggggggggana|anagggggggbgggbgggbggggggggggana|.aaooooooobooobbboobbooooooooaa.|anaaaaaaaaaaaaaaaaaaaaaaaaaaaana|ana.abbhhhhbbbbbbbbbbggggbba.ana|aaa.aabbhhhbbbbbbbbbbgggbbaa.aaa|.....aabhhhbbbbbbbbbbgggbaa.....|......abbbhbbbbkkbbbbgbbba......|......aaabbbbbbkkbbbbbbaaa......|........aabbbppbbppbbbaa........|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    aurora: { pal: ['#1a1208', '#1c1c1f', '#f6d36a', '#f2c230', '#b39024', '#ffd860', '#f29a1e', '#ff9a2a', '#fff6e0', '#5c5c5e', '#151517', '#f5d164', '#96781e', '#d0a729'],
      px: '................................|...aaaaaaa...aaaaaa...aaaaaaa...|...abbbbba...abbbba...abbbbba...|...abccdba...abcdba...abccdba...|...abcddbaaaaabddbaaaaabddeba...|...abcddbbbbbbbddbbbbbbbddeba...|...abcddddcccddddddcccddddeba...|...abcdddddfddddddddfdddddeba...|...abcdfdddaaddddddaadddfdeba...|...abcdfddaggahhhhaggaddfdeba...|...abcdfddagagaaaagagaddfdeba...|...abcdfddaggggggggggaddfdeba...|...abcdfddagagiggigagaddfdeba...|...abcdfddaggaaggaaggaddfdeba...|...abjbbbbaggggggggggabbbbkba...|...abjbbbbbagiiaaiigabbbbbkba...|...abjbbbbbagiiiiiigabbbbbkba...|...abjbbbbbbaagiigaabbbbbbkba...|...abbbbbbbbbbaaaabbbbbbbbbba...|...aabbbbbbbbbbbbbbbbbbbbbbaa...|....abbbbbbbbbbbbbbbbbbbbbba....|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllllbblbllbllblllllllla..|aaadddddddbdddbbdbdbdbdddddddaaa|amadddddddbdbdbbbbdbbbdddddddama|amadddddddbdbdbdbbdbdbdddddddama|.aannnnnnnnbbnbnnbnbnbnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama.........aaabbaaa.........ama|aaa...........aaaa...........aaa|...............aa...............|................................' },
    carvoeiro: { pal: ['#1a1208', '#1c1c1f', '#f6d36a', '#f7f7f4', '#9aa1ab', '#f2c230', '#f4f4f0', '#b39024', '#8a5a2b', '#2a2a30', '#55555c', '#5c6670', '#3a4048', '#555557', '#111113', '#18181b', '#b5b5b2'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcdddaeeeeaaaaeeeeadddfba...|...abcggaeaffaeeeeaffaeagghba...|...abcggaaffffaiiaffffaagghba...|...abcggggffffaiiaffffgggghba...|...abcggggffffaiiaffffgggghba...|...abcggggaaaaaaaaaaaagggghba...|...abcgggajkjjkjjkjjkjaggghba...|...abcgggaaaaaaaaaaaaaaggghba...|...abcgggallllllllllllaggghba...|...abcgggalmllllllllmlaggghba...|...abcggggaaaaaaaaaaaagggghba...|...abcggggfaeaggggaeafgggghba...|...abcggggffafggggfaffgggghba...|...abcggggffffggggffffgggghba...|...abcggggffffggggffffgggghba...|...abbggggffffggggffffggggbba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..annnnnnnnffnfffnnffnnnnnnnna..|aaabbbbbbbfbbbfbbbfbbbbbbbbbbaaa|aoabbbbbbbfbbbffbbfbbbbbbbbbbaoa|aoabbbbbbbfbbbfbbbfbbbbbbbbbbaoa|.aappppppppffpfffppffppppppppaa.|aoaaaaaaaaaaaaaaaaaaaaaaaaaaaaoa|aoa.....aabbbhqggqhbbbaa.....aoa|aaa......aaabbbbbbbbaaa......aaa|...........aaaaaaaaaa...........|...............aa...............|................................' },
    vovo: { pal: ['#1a1208', '#1c1c1f', '#5c5c5e', '#f4f4f0', '#3a3a40', '#e8b48a', '#cfe8f4', '#c8906a', '#151517', '#f7f7f4', '#979795', '#d2d2ce', '#b5b5b2'],
      px: '................................|..............aaaa..............|..........aaaaabbaaaaa..........|........aaabbbbbbbbbbaaa........|.......aabbbaaaaaaacbbbaa.......|......aabbdaeeeeeeeaabbbaa......|.....aabbdaeeeeeeeeeeabbbaa.....|....aabbddaaaaaaaaaaaabdbbaa....|...aabbdddaffffffffffabddbbaa...|...abbbddafaaaffaaaffabdddbba...|..aabbbddafagaaaagaffabddddbaa..|..abbbbddafaaaffaaaffabddddbba..|..abcbbdddaffffhffffabbddddiba..|..abcbbdddadddddddddabbddddiba..|.aabbbbddddaddaadddabbbddddbbaa.|.abbbbbddddbafffffabbbbddddbbba.|.abbbbbddddbbaaaaadbbbbddddbbba.|.aabbbbddddbbbbddddbbbbddddbbaa.|..abcbbddddbbbbddddbbbbddddiba..|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjbjbjjbbjjbbjjjjjjjja..|aaadddddddbdbdbdddbddddddddddaaa|akadddddddbdbddbddbddddddddddaka|akadddddddbdbdddbdbddddddddddaka|.aallllllllbllbblllbbllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aabbdbbbbddddbbbbbaa...aka|aaa....aabbbiibdddmibbbaa....aaa|........aaabbbbbbbbbbaaa........|..........aaaaabbaaaaa..........|..............aaaa..............|................................' },
    esmeraldino: { pal: ['#1a1208', '#f4f4f0', '#5e9f71', '#1f7a3a', '#9df0b8', '#ffffff', '#175a2b', '#3cc46a', '#2a9a50', '#f7f7f4', '#979795', '#d2d2ce', '#155a2a', '#10431f'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcccccccaaaaaaaaccccccdba...|...abcdddddaeefeefeeadddddgba...|...abcddddaeefeeeefeeaddddgba...|...abcdddaaaaaaaaaaaaaadddgba...|...abcdddahhihhhhhhihhadddgba...|...abcddddahhihhhhihhaddddgba...|...abcdddddahhihhihhadddddgba...|...abcddddddahhiihhaddddddgba...|...abcdddddddahhhhadddddddgba...|...abcddddddddahhaddddddddgba...|...abcdddddddddaadddddddddgba...|...abcddddddddddddddddddddgba...|...abcddddddddddddddddddddgba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjdddjdddjjddjjjjjjjja..|aaabbbbbbbdbbbdbbbdbbbbbbbbbbaaa|akabbbbbbbddbbddbbdbbbbbbbbbbaka|akabbbbbbbdbbbdbbbdbbbbbbbbbbaka|.aallllllldddldddllddllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka..aabmmmmmmmmmmmmmmmmbaa..aka|aaa...abbbmmmmmmmmmmmmbbba...aaa|......aaabbmmmmbbmmmmbbaaa......|........aabbbnnbbnnbbbaa........|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    juventa: { pal: ['#1a1208', '#1f7a3a', '#f7f7f4', '#f4f4f0', '#8a5a2b', '#e4ece4', '#4caf50', '#7a3a9a', '#b07ad0', '#ecf1ec', '#a9afa9', '#b5b5b2', '#579b6b', '#134c24', '#1b6932'],
      px: '................................|............aaaaaaaa............|...........aabbbbbbaa...........|.........aaabbcaaabbaaa.........|........aabbbddaeafbbbaa........|.......aabbdaaaaeaaagbbaa.......|......aabbdahhahhahhadbbaa......|....aaabbdahihahihahiafbbaaa....|...aabbbddahhhahhhahhaffbbbaa...|..aabbfddddaahhahhahaffdddbbaa..|..abbfddddfahihahihaffddddfbba..|..abjddddffahhhahhhafddddffkba..|..abcdddffffaahhahafddddfffkba..|..abcddffffddahihafddddfffflba..|..abcdffffdddahhhaddddffffdlba..|..abcffffddddfaaaddddffffddlba..|..abjfffddddffffddddffffdddlba..|..abjffddddffffddddffffddddkba..|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ammmmmmmmmdmmddmdddmmmmmmmma..|aaabbbbbbbbbdbdbbbdbbbbbbbbbbaaa|anabbbbbbbbbdbbdbbddbbbbbbbbbana|anabbbbbbbdbdbbbdbdbbbbbbbbbbana|.aaoooooooodooddoodooooooooooaa.|anaaaaaaaaaaaaaaaaaaaaaaaaaaaana|ana...aabbdffffddddfffbbaa...ana|aaa....aabbfffddddfffbbaa....aaa|........aabbbddddffbbbaa........|.........aaabbllkkbbaaa.........|...........aabbbbbbaa...........|............aaaaaaaa............|................................' },
    dourado: { pal: ['#1a1208', '#f2c230', '#549f71', '#127a3a', '#0d5a2b', '#d99a1a', '#ffffff', '#69a3cc', '#2f7fb8', '#235e88', '#8fd0f0', '#f5d164', '#96781e', '#d0a729'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcccccccccccccccccccccdba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|...abcdddddddaaaadddddddddeba...|...abcdddddaabbbbaadddddddeba...|...abcdddaabbbfbbbbaaddaadeba...|...abcddabbbbbbbbbbbbaabbaeba...|...abcdabagbbbfbbbfbbbbbadeba...|...abcdabaabbbbbbbbbbbbbbaeba...|...abcddabbbbbfbbbfbbaabbaeba...|...abcdddaabbbbbbbbaaddaadeba...|...abhiiiiiaaaaaaaaiiiiiiijba...|...abkiikkiikkiikkiikkiikkjba...|...abhiiiiiiiiiiiiiiiiiiiijba...|...abhkkiikkiikkiikkiikkiikba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..alllllllddllddlldddlllllllla..|aaabbbbbbbdbdbdbdbdbbbbbbbbbbaaa|amabbbbbbbdbdbddbbddbbbbbbbbbama|amabbbbbbbdbdbdbbbdbbbbbbbbbbama|.aannnnnnnddnndnnndddnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbiiiiiiiiiibbaaa...ama|aaa.....aabbbjjiijjbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    rubronegro: { pal: ['#1a1208', '#f2c230', '#d75e69', '#c8202e', '#941822', '#5c5c5e', '#1c1c1f', '#e8402e', '#151517', '#ffffff', '#f5d164', '#96781e', '#d0a729'],
      px: '................................|...aaaaaaa...aaaaaa...aaaaaaa...|...abbbbba...abbbba...abbbbba...|...abccdba...abcdba...abccdba...|...abcddbaaaaabddbaaaaabddeba...|...abcddbbbbbbbaabbbbbbbddeba...|...abfggggahahhhhhhahaggggiba...|...abfgggahhhhaaaahhhhagggiba...|...abfgggahhabbbbbbahhagggiba...|...abfgggahababbbbabahagggiba...|...abcdddahabbbbbbbbahadddeba...|...abcdddahabbbaabbbahadddeba...|...abcdddahhabbbbbbahhadddeba...|...abcddddahhabjjbahhaddddeba...|...abfgggggahhaaaahhagggggiba...|...abfggggagahhhhhhagaggggiba...|...abfgggggggaaaaaagggggggiba...|...abfggggggggggggggggggggiba...|...abbddddddddddddddddddddbba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkggkkgkkgkgggkkkkkkka..|aaabbbbbbbgbgbggbgbbgbbbbbbbbaaa|alabbbbbbbggbbggggbbgbbbbbbbbala|alabbbbbbbgbgbgbggbbgbbbbbbbbala|.aammmmmmmgmgmgmmgmgggmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala......aaabbddddbbaaa......ala|aaa........aabbbbbbaa........aaa|............aaabbaaa............|..............aaaa..............|...............aa...............|................................' },
    dragao: { pal: ['#1a1208', '#c8202e', '#5c5c5e', '#66666a', '#2a2a30', '#1c1c1f', '#1f1f24', '#e8402e', '#f2c230', '#d65862', '#f4f4f0', '#7c141d', '#ac1c28', '#151517'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcccccccccccddddddddddeba...|...abaffffffffffaaeeeeeeeagba...|...abahafffffffahhaeeeeeahaba...|...abahhaffffffahihaeeeahhaba...|...abahhhafffaahhhhaaeahhhaba...|...abcahhhaaahhhhhhhhahhhagba...|...abcfahhhhhhhhhhhhhhhhaegba...|...abcffaahhhhhhhhhhhhaaeegba...|...abcffffaahhhaahhhaaeeeegba...|...abcffffffahafeahaeeeeeegba...|...abcffffffaaffeeaaeeeeeegba...|...abcffffffffffeeeeeeeeeegba...|...abcffffffffffeeeeeeeeeegba...|...abcffffffffffeeeeeeeeeegba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjkkjjjkkjjkjjjjjjjjja..|aaabbbbbbbkbkbkbbbkbkbbbbbbbbaaa|alabbbbbbbkbkbkbbbkkkbbbbbbbbala|alabbbbbbbkbkbkbbbkbkbbbbbbbbala|.aammmmmmmkkmmmkkmkmkmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...abbbffffffeeeeeebbba...ala|aaa...aaabbfffffeeeeebbaaa...aaa|........aabbbnnfeggbbbaa........|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    avante: { pal: ['#1a1208', '#1d5fb0', '#f7f7f4', '#f4f4f0', '#8c9199', '#c8352b', '#b5b5b2', '#dbe9f6', '#5c8cc6', '#154682', '#8fd0f0', '#979795', '#d2d2ce'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcccccccccccccccccccccdba...|...abcdddaeddddfffddddaeddgba...|...abcdddaeddffdddffddaeddgba...|...abcdddaedfdddddddfdaeddgba...|...abcdddaedddddddddddaeddgba...|...abcdddaefdddddddddfaeddgba...|...abhdddafddddhddddhdaedhgba...|...abcdddaedddhddddhddaehdgba...|...abffffaefffffffffffaffffba...|...abaaaaaaaaaaaaaaaaaaaaaaba...|...abibbbaebbbbbbbbbbbaebbjba...|...abibbbbbbbbbbbbbbbbbbbbjba...|...abkbbkkbbkkbbkkbbkkbbkkjba...|...abibbbbbbbbbbbbbbbbbbbbjba...|...abikkbbkkbbkkbbkkbbkkbbkba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..accccccccbccbbbcbbbcccccccca..|aaadddddddbdbddbddbddddddddddaaa|aladddddddbbbddbddbbdddddddddala|aladddddddbdbddbddbddddddddddala|.aammmmmmmbmbmbbbmbmmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbbbbbbbbbbbbbaaa...ala|aaa.....aabbbjjbbjjbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    regatas: { pal: ['#1a1208', '#c8202e', '#d75e69', '#e04a3a', '#f4f4f0', '#f7f7f4', '#b8261f', '#ffffff', '#f2c230', '#d99a1a', '#b5b5b2', '#8a5a2b', '#979795', '#d2d2ce', '#941822'],
      px: '................................|..............aaaa..............|..........aaaaabbaaaaa..........|........aaabbbbbbbbbbaaa........|.......aabbbcdbdedffbbbaa.......|......aabbbbdgdgdgdeeebbaa......|.....aabbbbahhhhhhhaeeebbaa.....|....aabbbbahhhhhhhhhaeeebbaa....|...aabbbbbahhaahhhhhaiieebbaa...|...abbbbbbahhhhhhhhhaiijeebba...|..aabbbbbbahhhhhhhhaadaeeeebaa..|..abbbbbbbbahhhhhhhadgaeeeebba..|..abcbbbbbbbaahhhhaeaaeeeeekba..|..abcbbbbbbbbbaaaaeeeeeeeeekba..|.aabbbbbbbbbllbbeeeeeeeeeeeebaa.|.abbbbbbbbllbbbbeeeeeeeeeeeebba.|.abbbbbbllbbbbbbeeeeeeeeeeeebba.|.aabbbllbbbbbbbbeeeeeeeeeeeebaa.|..abcbbbbbbbbbbbeeeeeeeeeeekba..|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..afffffffbbffbbffbbfffffffffa..|aaaeeeeeeebebebebebebeeeeeeeeaaa|amaeeeeeeebbeebebebbeeeeeeeeeama|amaeeeeeeebebebebebeeeeeeeeeeama|.aannnnnnnbnbnbbnnbnnnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aabbbbbbbbeeeeeebbaa...ama|aaa....aabbboobbeekkbbbaa....aaa|........aaabbbbbbbbbbaaa........|..........aaaaabbaaaaa..........|..............aaaa..............|................................' },
    coelhao: { pal: ['#1a1208', '#1c1c1f', '#57986a', '#5eab71', '#1f8a3a', '#167030', '#f4f4f0', '#17662b', '#f0a0b0', '#105324', '#e07a90', '#ffffff', '#555557', '#111113', '#18181b'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcdddddcaaccdaaddccccceba...|...abdeeeefagafeagaefffffehba...|...abdeeeffagiaeagiaffffeehba...|...abdeefffagiaeagiafffeeehba...|...abdeffffaggaaggafffeeeehba...|...abdffffaggggggggafeeeeejba...|...abcffffagaaggaagaeeeeefjba...|...abcfffeaggggggggaeeeeffjba...|...abcffeeagggkggggaeeefffjba...|...abcfeeeeagallagaeeeffffjba...|...abceeeeefaaaaaaeeefffffhba...|...abdeeeefffffeeeeefffffehba...|...abdeeefffffeeeeefffffeehba...|...abdeefffffeeeeefffffeeehba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ammmmmmmmggmggmmmggmmmmmmmma..|aaabbbbbbbgbbbgbgbgbbbbbbbbbbaaa|anabbbbbbbgbbbgbgbgbgbbbbbbbbana|anabbbbbbbgbbbgbgbgbgbbbbbbbbana|.aaooooooooggoggoooggooooooooaa.|anaaaaaaaaaaaaaaaaaaaaaaaaaaaana|ana...abbbfffffeeeeeffbbba...ana|aaa...aaabbfffeeeeeffbbaaa...aaa|........aabbbhheehjbbbaa........|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    fantasma: { pal: ['#1a1208', '#f4f4f0', '#5c5c5e', '#8c9199', '#1c1c1f', '#151517', '#9aa1ab', '#8a5a2b', '#66666a', '#2a2a30', '#1f1f24', '#f7f7f4', '#979795', '#d2d2ce'],
      px: '................................|................................|.....aaaaaaaaaaaaaaaaaaaaaa.....|....aabbbbbbbbbbbbbbbbbbbbaa....|...aabbccccccddddddccccccbbaa...|..aabbeeeeeedbbbbbbdeeeeeebbaa..|..abbeeeeeedbbbbbbbbdeeeeeebba..|..abceeeeeedbddbbddbdeeeeeefba..|..abceeeeeedbddbbddbdeeeeeefba..|..abceeeeeedbbbbbbbbdeeeeeefba..|..abceeeeeedbbbddbbbdeeeeeefba..|..abceeeeeedbbbbbbbbdeeeeeefba..|..abceeeeeedbdbbdbbdbdeeeeefba..|..abceeeeeeddeddeddeddeeeeefba..|..abceeeeeeeeeeeeeeeeeeeeeefba..|..abggggggggggggggggggggggggba..|..abceheeheeheeheeheeheeheehba..|..abijjjjjjjjjjjjjjjjjjjjjjkba..|..abijjjjjjjjjjjjjjjjjjjjjjkba..|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllleeeleelleeelllllllla..|aaabbbbbbbebbbebebbebbbbbbbbbaaa|amabbbbbbbeebbebebbebbbbbbbbbama|amabbbbbbbebbbebebbebbbbbbbbbama|.aannnnnnnennneennnennnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|amaabbjjjjjjjjjjjjjjjjjjjjbbaama|aaaaabbkkkkkkkkkkkkkkkkkkbbaaaaa|....aabbbbbbbbbbbbbbbbbbbbaa....|.....aaaaaaaaaaaaaaaaaaaaaa.....|................................|................................' },
    vilarubra: { pal: ['#1a1208', '#f4f4f0', '#d8d0c8', '#7a1018', '#c8202e', '#f7f7f4', '#979795', '#d2d2ce'],
      px: '................................|................................|...............aa...............|..............aaaa..............|.............aabbaa.............|............aabbbbaa............|...........aabbbcbbaa...........|..........aabbbcdebbaa..........|.........aabbebcdeebbaa.........|........aabbeebcdeebbbaa........|.......aabbeebcdeebcdbbaa.......|......aabbdeebcdeebcdebbaa......|.....aabbcdeebcdeebcdeebbaa.....|....aabbcdeebcdeebcdeeeebbaa....|...aabbbcdeebcdeebcdeeeeebbaa...|..aabbebcdeebcdeebcdeeeeeebbaa..|..aabbeeeeeeeeeeeeeeeeeeeebbaa..|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..afffffffefefeeffeeeffffffffa..|aaabbbbbbbebebebebebbbbbbbbbbaaa|agabbbbbbbebebeebbeebbbbbbbbbaga|agabbbbbbbebebebebebbbbbbbbbbaga|.aahhhhhhhhehhehehehhhhhhhhhhaa.|agaaaaaaaaaaaaaaaaaaaaaaaaaaaaga|aga.......aabbeeeebbaa.......aga|aaa........aabbeebbaa........aaa|............aabbbbaa............|.............aabbaa.............|..............aaaa..............|...............aa...............|................................|................................' },
    timbu: { pal: ['#1a1208', '#c8202e', '#d75e69', '#f7f7f4', '#f4f4f0', '#3a64b8', '#9ec7e8', '#b9b4ac', '#b5b5b2', '#e07a90', '#979795', '#d2d2ce', '#941822'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abccddddcccaaaddcaacaadeba...|...abcbeeeebbafgfaeahhahhaiba...|...abcbeeeebbbafaeeahahahaiba...|...abcbeeeebaaafaaaahhhhhaiba...|...abcbeeeebafffffabahjhaeiba...|...abcbeeeebaaafaaabbaaaeeiba...|...abcbeeeebbbafaeebbbbeeeiba...|...abcbeeaabbbafaeebaabeeeiba...|...abcbeeafabbafaeeafabeeeiba...|...abcbeeeafaaafaaafabbeeeiba...|...abcbeeeeafffffffabbbeeeiba...|...abcbeeeebaaaaaaabbbbeeeiba...|...abcbeeeebbbbeeeebbbbeeeiba...|...abcbeeeebbbbeeeebbbbeeeiba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..adddddddbbbddbdddbbdddddddda..|aaaeeeeeeeebeebebebeeeeeeeeeeaaa|akaeeeeeeeebeebbbeebeeeeeeeeeaka|akaeeeeeeeebeebebeeebeeeeeeeeaka|.aallllllllbllblblbblllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...abbbebbbbeeeebbbbbba...aka|aaa...aaabbbbbbeeeebbbbaaa...aaa|........aabbbmmeeiibbbaa........|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    delrei: { pal: ['#1a1208', '#1c1c1f', '#f7f7f4', '#f4f4f0', '#5c5c5e', '#151517', '#f2c230', '#c8202e', '#3a64b8', '#d99a1a', '#555557', '#111113', '#18181b'],
      px: '................................|...aaaaaaa...aaaaaa...aaaaaaa...|...abbbbba...abbbba...abbbbba...|...abccdba...abcbba...abeebba...|...abcddbaaaaabdbbaaaaabbbfba...|...abcddbbbbbbbdbbbbbbbbbbfba...|...abcddadcccaddbbaeeebabbfba...|...abcddagadagadbagabagabbfba...|...abcddaggagggaagggaggabbfba...|...abcddaggggggggggggggabbfba...|...abcddaghgggiggiggghgabbfba...|...abcddaggggggggggggggabbfba...|...abcddaaaaaaaaaaaaaaaabbfba...|...abcddajjjjjjjjjjjjjjabbfba...|...abcddaaaaaaaaaaaaaaaabbfba...|...abcddddddddddbbbbbbbbbbfba...|...abcddddddddddbbbbbbbbbbfba...|...abcddddddddddbbbbbbbbbbfba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkkdkkddkkddkkkkkkkkka..|aaabbbbbbbdbdbdbdbdbdbbbbbbbbaaa|alabbbbbbbdddbdbdbddbbbbbbbbbala|alabbbbbbbdbdbdbdbdbdbbbbbbbbala|.aammmmmmmdmdmddmmdmdmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala.....aabbbdddbbbbbbaa.....ala|aaa......aaabbddbbbbaaa......aaa|...........aabbbbbbaa...........|............aaabbaaa............|..............aaaa..............|...............aa...............|................................' },
    bernao: { pal: ['#1a1208', '#1c1c1f', '#f6d36a', '#f2c230', '#8a4a1a', '#b39024', '#f4f4f0', '#d8d0c8', '#e07a90', '#a86a2a', '#5c5c5e', '#151517', '#f5d164', '#96781e', '#d0a729'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abccccccaaaccccaaacccccdba...|...abcddddaeeeaaaaeeeaddddfba...|...abcddddaeeggggggeeaddddfba...|...abcddddaegaggggageaddddfba...|...abcdddddagggaagggadddddfba...|...abcdddddagggaagggadddddfba...|...abcdddddagghgghggadddddfba...|...abcddddddaggiiggaddddddfba...|...abcdddddddaaaaaadddddddfba...|...abcddddddddajjaddddddddfba...|...abcddddddddajjaddddddddfba...|...abcdddddddddaadddddddddfba...|...abkbbbbbbbbbbbbbbbbbbbblba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ammmmmmmmbbmbbmmbmmbmmmmmmma..|aaadddddddbdddbdbdbbdbdddddddaaa|anaddddddddbddbbddbbbbdddddddana|anadddddddddbdbdbdbdbbdddddddana|.aaooooooobboobboobooboooooooaa.|anaaaaaaaaaaaaaaaaaaaaaaaaaaaana|ana..aabbbbbbbbbbbbbbbbbbaa..ana|aaa...abbbbbbbbbbbbbbbbbba...aaa|......aaabbbbbbbbbbbbbbaaa......|........aabbbllbbllbbbaa........|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    pinguela: { pal: ['#1a1208', '#1c1c1f', '#5c5c5e', '#f7f7f4', '#f4f4f0', '#6a4428', '#e8b48a', '#8a5a2b', '#151517', '#979795', '#d2d2ce', '#b5b5b2'],
      px: '................................|..............aaaa..............|..........aaaaabbaaaaa..........|........aaabbbbbbbbbbaaa........|.......aabbbccaaaadcbbbaa.......|......aabbebbaffffabbbbbaa......|.....aabbeebafaggafabbbbbaa.....|....aabbeeebafgaagfabbbebbaa....|...aabbeeeebbaggggabbbbeebbaa...|...abbbeeeebbbaggaebbbbeeebba...|..aabbbeeeebbaffffabbbbeeeebaa..|..abbbbeeeebafaffafabbbeeeebba..|..abcbbeehhhhhhhhhhhhhheeeeiba..|..abchhhhaaaaaaaaaaaaaahhhhiba..|.aabhaaaaeebfbbefeebfbbaaaahbaa.|.abbabbefeebfbbefeebfbbefeeabba.|.abbfbbefeebfbbefeebfbbefeebbba.|.aabfbbefeebbbbeeeebbbbefeebbaa.|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..adddddddbbddbbdddbddddddddda..|aaaeeeeeeebebebebebebeeeeeeeeaaa|ajaeeeeeeebbeebbeebbbeeeeeeeeaja|ajaeeeeeeebeeebeeebebeeeeeeeeaja|.aakkkkkkkbkkkbkkkbkbkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja..aabbeebbbbeeeebbbbbbaa..aja|aaa...aabbebbbbeeeebbbbbaa...aaa|.......aabbbiibeeelibbbaa.......|........aaabbbbbbbbbbaaa........|..........aaaaabbaaaaa..........|..............aaaa..............|................................' },
    fogareu: { pal: ['#1a1208', '#1c1c1f', '#d75e69', '#8c9199', '#24242a', '#c8202e', '#f2c230', '#941822', '#ffe066', '#f7f7f4', '#f4f4f0', '#5a5a60', '#b5b5b2', '#ffffff', '#5c5c5e', '#151517', '#979795', '#d2d2ce'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abccccdeedccccdeedcccccfba...|...abcfffdeeeddddeeedfffgfhba...|...abcfffdeeeeeeeeeedffgighba...|...abcfffdedgdeedgdedfgiiigba...|...abcfffdeeddeeddeedffgighba...|...abcfffdeeeeeeeeeedffgfghba...|...abjkkkkdeeellleedkkkkkkmba...|...abjkkkkkdeenneedkkkkkkkmba...|...abjkkkkkkddddddkkkkkkkkmba...|...abobbbbbbbbbbbbbbbbbbbbpba...|...abobbbbbbbbbbbbbbbbbbbbpba...|...abobbbbbbbbbbbbbbbbbbbbpba...|...abobbbbbbbbbbbbbbbbbbbbpba...|...abobbbbbbbbbbbbbbbbbbbbpba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjfffjffjjfffjjjjjjjja..|aaakkkkkkkfkkkfkfkfkkkkkkkkkkaaa|aqakkkkkkkffkkffkkffkkkkkkkkkaqa|aqakkkkkkkfkkkfkfkfkkkkkkkkkkaqa|.aarrrrrrrfrrrfrfrfrrrrrrrrrraa.|aqaaaaaaaaaaaaaaaaaaaaaaaaaaaaqa|aqa...abbbbbbbbbbbbbbbbbba...aqa|aaa...aaabbbbbbbbbbbbbbaaa...aaa|........aabbbppbbppbbbaa........|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    tubarao: { pal: ['#1a1208', '#f4f4f0', '#71b6e3', '#3a9ad8', '#8c9aa8', '#2b72a0', '#ffffff', '#e8eef2', '#1d5fb0', '#5c8cc6', '#154682', '#f7f7f4', '#979795', '#d2d2ce'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcccccccccacccccccccccdba...|...abcdddddddaeaddddddddddfba...|...abcddddddaeeaddddddddddfba...|...abcdddddaeeeaaaadddddddfba...|...abcddaaaeeeeeeeeaaaddddfba...|...abcdaeeeeeeeeeeeeeeaaddfba...|...abcaeaeeeeeeeeeeeeeeeaafba...|...abcaeeeeeeeeeeeeeeeeeeafba...|...abcdagagaghhhhhhhhhhaadfba...|...abcddaaaaaaaaaaaaaaadddfba...|...abcddddddddddddddddddddfba...|...abggiiggiiggiiggiiggiiggba...|...abjiiiiiiiiiiiiiiiiiiiikba...|...abjiggiiggiiggiiggiiggikba...|...abjiiiiiiiiiiiiiiiiiiiikba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllliiililliliiillllllla..|aaabbbbbbbbibbiibibibbbbbbbbbaaa|amabbbbbbbbibbiiiibiibbbbbbbbama|amabbbbbbbbibbibiibibbbbbbbbbama|.aannnnnnnninninnininnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbiiiiiiiiiibbaaa...ama|aaa.....aabbbkkiikkbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
  };
  // (7.3.0) os escudos do Brasileirão A (pixel art 32x32, mesmo padrão: contorno, faixa com a sigla e a ponta)
  const EMB_A = {
    urubu: { pal: ['#1a1208', '#f4f4f0', '#d65862', '#c8202e', '#9c1924', '#505051', '#151517', '#101012', '#55555c', '#d8d0c8', '#f2c230', '#d8636d', '#74131b', '#a01a25'],
      px: '................................|................................|....aaaaaaaaaaaaaaaaaaaaaaaa....|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcccccccaaaaaaaacccccccba...|...abcddddaabbbbbbbbaaddddeba...|...abfgggabbbbbbbbbbbbaggghba...|...abfggabbbbbbiibbbbbbagghba...|...abcdabbbbbbiiijbbbbbbadeba...|...abcdabbgbbbikijjbbgbbadeba...|...abfgabgggbbgiibjbgggbaghba...|...abfgabggggggggggggggbaghba...|...abcdabbggggggggggggbbadeba...|...abcdabbbggggggggggbbbadeba...|...abfggabbbbggggggbbbbagghba...|...abfgggabbbbgbbgbbbbaggghba...|...abcddddaabbbbbbbbaaddddeba...|...abcddddddaaaaaaaaddddddeba...|...abfgggggggggggggggggggghba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..alllllllblbllbblbbblllllllla..|aaadddddddbdbdbdddbddddddddddaaa|amadddddddbdbdbdbdbbdddddddddama|amadddddddbdbdbdbdbddddddddddama|.aannnnnnnbbbnnbbnbnnnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbggggggggggbbaaa...ama|aaa.....aabbbddggddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    // (7.4.10) o Porco da Pompeia: a cabeça de porco (verde, nas cores do clube) no lugar do periquito
    periquito: { pal: ['#1a1208', '#f4f4f0', '#48906b', '#0b6b3a', '#3cc46a', '#09532d', '#151517', '#f2c230', '#1f8a3a', '#f7f7f4', '#8e8e8b', '#c3c3c0', '#084b29'],
      px: '..............aaaa..............|...........aaabbbbaaa...........|.........aabbbccccbbbaa.........|........abbcccddddcccbba........|.......abccdaaaaaaaadccba.......|......abcdaabbbbbbbbaadcba......|.....abcdabeebbbbbbeebadcba.....|....abcdabeeiebbbbeieebadcba....|....abcabbeeeeeeeeeeeebbafba....|...abcdabeeeeeeeeeeeeeebadcba...|...abcdabeeegeeeeeegeeebadfba...|...abcdabeeeiiiiiiiieeebadfba...|...abcdabeeeiigiigiieeebadfba...|...abcdabeeeiiiiiiiieeebadfba...|...abcddabeeeeeeeeeeeebaddfba...|...abcdddabeeeeeeeeeebadddfba...|...abcddddaabeeeeeebaaddddfba...|...abcddddddaaaaaaaaddddddfba...|...abcddddddddddddddddddddfba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjddjjddjjddjjjjjjjjja..|aaabbbbbbbdbdbdbdbdbdbbbbbbbbaaa|akabbbbbbbddbbdbdbddbbbbbbbbbaka|akabbbbbbbdbbbdbdbdbbbbbbbbbbaka|.aallllllldlllddlldllllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbddddddddddbbaaa...aka|aaa.....aabbbmmddmmbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    raposa: { pal: ['#1a1208', '#f4f4f0', '#567bc4', '#1d4fb0', '#f0a0b0', '#173e89', '#151517', '#f7f7f4', '#8e8e8b', '#c3c3c0', '#14377b'],
      px: '..............aaaa..............|...........aaabbbbaaa...........|.........aabbbccccbbbaa.........|........abbcccddddcccbba........|.......abccddddddddddccba.......|......abcaddddddddddddacbb......|.....abbbbaddddddddddababbb.....|....abcbabbaddddddddabbadbba....|....abcdabebaddddddabebadfba....|...abcddabeebaaaaaabeebaddcba...|...abcddabbbbbbbbbbbbbbaddfba...|...abcdddabbbbbbbbbbbbadddfba...|...abcdddabbggbbbbggbbadddfba...|...abcddddabbbbbbbbbbaddddfba...|...abcdddddabbbbbbbbadddddfba...|...abcddbdddabbbbbbaddddbdfba...|...abcdbbbdddabggbaddddbbbfba...|...abcddbdddddabbaddddddbdfba...|...abcdddddddddaadddddddddfba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ahhhhhhhddhhhddhdddhhhhhhhha..|aaabbbbbbbdbdbdbbbdbbbbbbbbbbaaa|aiabbbbbbbddbbdbbbddbbbbbbbbbaia|aiabbbbbbbdbdbdbbbdbbbbbbbbbbaia|.aajjjjjjjdjdjjddjdddjjjjjjjjaa.|aiaaaaaaaaaaaaaaaaaaaaaaaaaaaaia|aia...aaabbddddddddddbbaaa...aia|aaa.....aabbbkkddkkbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    leaocaipira: { pal: ['#1a1208', '#127a3a', '#f5d164', '#f2c230', '#bd9725', '#f29a1e', '#d99a1a', '#ffe066', '#151517', '#5a3a22', '#59a275', '#0a4722', '#0e622e'],
      px: '................................|....aaaaa....aaaaaa....aaaaa....|...abbbbba..abbbbbba..abbbbba...|...abcccba..abccccba..abcccba...|...abcdebaaaabcddebaaaabcdeba...|...abcddcbbbbadaadabbbbcddeba...|...abcdddccaafaffafaaccdddeba...|...abcddddafaffffffafaddddeba...|...abcddddaaffggggffaaddddeba...|...abcdddafffggggggfffadddeba...|...abcddddaffgghhggffaddddeba...|...abcdddaffggiggiggffadddeba...|...abcddddaffggggggffaddddeba...|...abbbbbbfffggjjggfffbbbbbba...|...abbbbbbbbffggggffbbbbbbbba...|...abbbbbbbfbffffffbfbbbbbbba...|...abbbbbbbbbfbffbfbbbbbbbbba...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abbbbbbbbbbbbbbbbbbbbbbbba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkdkkkkddkdddkkkkkkkka..|aaabbbbbbbdbbbdbbbdbbbbbbbbbbaaa|alabbbbbbbdbbbdbbbddbbbbbbbbbala|alabbbbbbbdbbbdbbbdbbbbbbbbbbala|.aammmmmmmdddmmddmdmmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbddddddddddbbaaa...ala|aaa.....aabbbbbddbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    laranjeiras: { pal: ['#1a1208', '#f4f4f0', '#9b5760', '#4b906b', '#7a1f2b', '#5f1822', '#0f6b3a', '#0c532d', '#2a9a50', '#f29a1e', '#ffd27a', '#a2626b', '#471219', '#621922'],
      px: '................................|................................|....aaaaaaaaaaaaaaaaaaaaaaaa....|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcccbdddbcccbdddbcccbddba...|...abcefbdghbcaabdghbcefbdhba...|...abcefbdghbaiibdghbcefbdhba...|...abcefbdghbiiiiaahbcefbdhba...|...abcefbdgabbibbbbabcefbdhba...|...abcefbdabbjjjjjbbbaefbdhba...|...abcefbabbjjjjjjjbbaefbdhba...|...abcefbabjjjkjjjjjbaefbdhba...|...abcefbabjjjjjjjjjbbafbdhba...|...abcefbabjjjjjjjjjbaefbdhba...|...abcefbabbjjjjjjjbbbafbdhba...|...abcefbdabbjjjjjbbbaefbdhba...|...abcefbdgabbbbbbbabcefbdhba...|...abcefbdghbaaabaahbcefbdhba...|...abcefbdghbcefbdghbcefbdhba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..alllllllbbblbbllblllllllllla..|aaaeeeeeeeebeebebebeeeeeeeeeeaaa|amaeeeeeeeebeebebebeeeeeeeeeeama|amaeeeeeeeebeebebebeeeeeeeeeeama|.aannnnnnnnbnnbbnnbbbnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbggggggggggbbaaa...ama|aaa.....aabbbeeggeebbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    glorioso: { pal: ['#1a1208', '#f4f4f0', '#505051', '#151517', '#101012', '#8c9199', '#f7f7f4', '#8e8e8b', '#c3c3c0', '#0f0f10'],
      px: '................................|................................|......aaaaaaaaaaaaaaaaaaaa......|.....abbbbbbbbbbbbbbbbbbbba.....|....abccccccccccccccccccccba....|...abcddddddddddddddddddddcba...|...abcddddddddddddddddddddeba...|...abcddddddddddddbdddddddeba...|...abcdddddddddddbbbddddddeba...|...abcdddddddddddbbbddddddeba...|...abcddffdddddbbbbbbbbdddeba...|...abcdddfffffddbbbbbbbdddeba...|...abcddffdddddddbbbbbddddeba...|...abcdddffffdddbbbbbbddddeba...|...abcddddddddddbbbdbbbdddeba...|...abcdddddddddbbdddddbdddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aggggggggddgdddgdddgggggggga..|aaabbbbbbbdbbbdbbbdbbbbbbbbbbaaa|ahabbbbbbbdbdbddbbddbbbbbbbbbaha|ahabbbbbbbdbdbdbbbdbbbbbbbbbbaha|.aaiiiiiiiiddidddidiiiiiiiiiiaa.|ahaaaaaaaaaaaaaaaaaaaaaaaaaaaaha|aha...aaabbddddddddddbbaaa...aha|aaa.....aabbbjjddjjbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    esquadrao: { pal: ['#1a1208', '#f4f4f0', '#5784d3', '#1f5bc4', '#184799', '#c8202e', '#55595f', '#d65862', '#9aa1ab', '#9c1924', '#2a2a30', '#628cd6', '#123572', '#19499d'],
      px: '................................|................................|....aaaaaaaaaaaaaaaaaaaaaaaa....|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abccccccccccccccccccccccba...|...abcdddddddddaddddddddddeba...|...abcddddddddabadddddddddeba...|...abcddddddddabfaddddddddeba...|...abcdddddddabbbaddddddddeba...|...abcddddddabbbbbadddddddeba...|...abcdddddabbbbbbbaddddddeba...|...abcdddaaaaaaagaaaaaadddeba...|...abcddaggggggggggggggaddeba...|...abhffagiiiiiiiiiiiigaffjba...|...abbbbbbgiikiikiikigbbbbbba...|...abbbbbbbgiiiiiiiigbbbbbbba...|...abhhhhhhaaaaaaaaaahhhhhhba...|...abhffffffffffffffffffffjba...|...abbbbbbbbbbbbbbbbbbbbbbbba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..alllllllbbblbbllbbblllllllla..|aaadddddddbdddbdbddbdddddddddaaa|amadddddddbbddbbdddbdddddddddama|amadddddddbdddbdbddbdddddddddama|.aannnnnnnbbbnbbnnnbnnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbffffffffffbbaaa...ama|aaa.....aabbbddffddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    morumbi: { pal: ['#1a1208', '#f4f4f0', '#d65862', '#c8202e', '#9c1924', '#505051', '#151517', '#f2c230', '#101012', '#1d4fa0', '#d99a1a', '#f7f7f4', '#8e8e8b', '#c3c3c0'],
      px: '...............aa...............|.............aabbaa.............|............abbccbba............|..........aabccddcbbaa..........|........aabbcdddebbbbbaa........|......aabbccaaaabbbbbbbbaa......|.....abbccaabbbbbbbbbbbfbba.....|....abccdabbbbbbbbbbbbagffba....|...abcddabbbbbbbbbbbbbbaggfba...|...abcdabbbhbbbhbbbhbbbbagiba...|...abcdabbbhhbhhhbhhbbbbagiba...|...abcdabbbhhhhhhhhhbbbbagiba...|...abcdabbbhdhhjhhdhhbbbagiba...|...abcdabbbhhhhhhhhhbbbbagiba...|...abcebbbbbkkkkkkkbbbbbagiba...|...abcbbbbbbbbbbbbbbbbbaggiba...|...abbbbbbbbbbbbbbbbbbagggiba...|...abbbbbbbbbbbbbbbbaaggggiba...|...abbbbbbbfaaaaaaaaggggggiba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllldddlddlldldlllllllla..|aaabbbbbbbbdbbdbdbdddbbbbbbbbaaa|amabbbbbbbbdbbdbdbdddbbbbbbbbama|amabbbbbbbbdbbdbdbdbdbbbbbbbbama|.aannnnnnnndnnddnndndnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbggggggggggbbaaa...ama|aaa.....aabbbddggddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    imortal: { pal: ['#1a1208', '#f4f4f0', '#5f9fe0', '#505051', '#2a7fd6', '#101012', '#0f3f7a', '#151517', '#2163a7', '#6aa5e2', '#184a7c', '#2266ab'],
      px: '..............aaaa..............|...........aaabbbbaaa...........|.........aabbbcdbcbbbaa.........|........abbdbcefbccdbbba........|.......abccfbaaabaaabccba.......|......abbcaaggggggggbaedba......|.....abdbaggggggbbggggafbba.....|....abcfbggggggbbbbggggabcba....|....abcagggggbbbggbbggggbcba....|...abceaggggbbgghhhhggggbccba...|...abceaggggghhhhhhhhgggbciba...|...abceagggghhhhhhhhhhggbciba...|...abceagghhheeeeeehhhggbciba...|...abceaghhhhhhhhhhhhhhgbciba...|...abcefbhhhhhhhhhhhhhhabciba...|...abcefbaggggggggggggafbciba...|...abcefbcaaggggggggbaefbciba...|...abcefbcefbaaabaaabcefbciba...|...abcefbcefbcefbcefbcefbciba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjbbbjbbbjjbbjjjjjjjja..|aaaeeeeeeeebeeebeebeeeeeeeeeeaaa|akaeeeeeeeebeeebeebebeeeeeeeeaka|akaeeeeeeeebeeebeebebeeeeeeeeaka|.aalllllllbbbllblllbbllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbhhhhhhhhhhbbaaa...aka|aaa.....aabbbeehheebbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    touro: { pal: ['#1a1208', '#d01c2a', '#f7f7f4', '#f4f4f0', '#bebebb', '#e8d8b0', '#151517', '#f0a0b0', '#de606a', '#791018', '#a61622', '#92141d'],
      px: '................................|................................|....aaaaaaaaaaaaaaaaaaaaaaaa....|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abccccccccccccccccccccccba...|...abcddddaaddddddddaaddddeba...|...abcdddaffaddddddaffadddeba...|...abcddddaffaaaaaaffaddddeba...|...abcdddddafbbbbbbfadddddeba...|...abcdddddabbbbbbbbadddddeba...|...abcddddabbgbbbbgbbaddddeba...|...abcdddddabbbbbbbbadddddeba...|...abcddddddabbbbbbaddddddeba...|...abcddddddabhhhhbaddddddeba...|...abcddddddahghhghaddddddeba...|...abcdddddddahhhhadddddddeba...|...abcddddddddaaaaddddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aiiiiiiidddiddiiddiiiiiiiiia..|aaabbbbbbbbdbbdbdbdbdbbbbbbbbaaa|ajabbbbbbbbdbbddbbddbbbbbbbbbaja|ajabbbbbbbbdbbdbdbdbdbbbbbbbbaja|.aakkkkkkkkdkkddkkdkdkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbbbbbbbbbbbbbaaa...aja|aaa.....aabbbllbbllbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    galo: { pal: ['#1a1208', '#f4f4f0', '#505051', '#101012', '#c8202e', '#3a3a40', '#f2c230', '#5b5b5d', '#151517', '#0c0c0d', '#111112'],
      px: '................................|................................|....aaaaaaaaaaaaaaaaaaaaaaaa....|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abccbbccbbccbbccbbccbbccba...|...abcdbbcdbbcabbcdbbcdbbcdba...|...abcdbbcdbeaebeadbbcdbbcdba...|...abcdbbcaeeeeeeeabbcdbbcdba...|...abcdbbcabbbbbbbabbcdbbcdba...|...abcdbbabbbbbfbbgbbcdbbcdba...|...abcdbbabbbbbbbbgggadbbcdba...|...abcdbbcabbbbbbeebbcdbbcdba...|...abcdbbcdbbbbbbeebbcdbbcdba...|...abcdbbcaffbbbbbbbbcdbbcdba...|...abcdbbaffffbbbbbbbcdbbcdba...|...abcdbbffffffbbbbbbadbbcdba...|...abcdbbaffffffbbbbbcdbbcdba...|...abcdbbcabbaabbaabbcdbbcdba...|...abcdbbcdbbcdbbcdbbcdbbcdba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ahhhhhhhhbbhhbhhbhbhhhhhhhha..|aaaiiiiiiibiiibibibbbiiiiiiiiaaa|ajaiiiiiiibibibbbibbbiiiiiiiiaja|ajaiiiiiiibibibibibibiiiiiiiiaja|.aakkkkkkkkbbkbkbkbkbkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbbbbbbbbbbbbbaaa...aja|aaa.....aabbbiibbiibbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    peixe: { pal: ['#1a1208', '#151517', '#f7f7f4', '#bebebb', '#f4f4f0', '#c9ced6', '#5b5b5d', '#0c0c0d', '#111112'],
      px: '................................|................................|......aaaaaaaaaaaaaaaaaaaa......|.....abbbbbbbbbbbbbbbbbbbba.....|....abbccbbccbbccbbccbbccbba....|...abbbcdbbcdbbcdbbcdbbcdbbba...|...abbbcdbbcdbbcdbbcdbbcdbbba...|...abbbcdbbcdbbcdbbcdbbcdbbba...|...abbbcdbbcdbbcdbbcdbbcdbbba...|...abbbcdbbcdbbcdbbcdbbcdbbba...|...abcceecceecceecceecceeccba...|...abceeeeeeeebbbbeeeeeeeedba...|...abceeeeeebbffffbbeebeeedba...|...abceeeebbffffffffbbbeeedba...|...abceeebfbbfffffffffbeeedba...|...abceeebffffffffffbbbeeedba...|...abceeeebbffffffffbebeeedba...|...abceeeeeebbbbbbbbeeeeeedba...|...abceeeeeeeeeeeeeeeeeeeedba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..agggggggeeggegegeeegggggggga..|aaabbbbbbbebebebebebbbbbbbbbbaaa|ahabbbbbbbeebbebebeebbbbbbbbbaha|ahabbbbbbbebbbebebebbbbbbbbbbaha|.aaiiiiiiieiiiieiieiiiiiiiiiiaa.|ahaaaaaaaaaaaaaaaaaaaaaaaaaaaaha|aha...aaabbeeeeeeeeeebbaaa...aha|aaa.....aabbbbbeebbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    timao: { pal: ['#1a1208', '#151517', '#f7f7f4', '#f4f4f0', '#bebebb', '#c8202e', '#5b5b5d', '#0c0c0d', '#111112'],
      px: '..............aaaa..............|...........aaabbbbaaa...........|.........aabbbccccbbbaa.........|........abbcccddddcccbba........|.......abccddddbbddddccba.......|......abcddbdddbbdddbddcba......|.....abcddbbbdbbbbdbbbddcba.....|....abcddddbbbbbbbbbbddddcba....|....abcddddbbbddddbbbddddeba....|...abcddddbbbddffddbbbddddcba...|...abcdddbbbbdffffdbbbbdddeba...|...abcdddbbbbdffffdbbbbdddeba...|...abcddddbbbddffddbbbddddeba...|...abcdddddbbbddddbbbdddddeba...|...abcdddddbbbbbbbbbbdddddeba...|...abcddddbbbdbbbbdbbbddddeba...|...abcdddddbdddbbdddbdddddeba...|...abcdddddddddbbdddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..agggggggdddgddgggddgggggggga..|aaabbbbbbbbdbbdbdbdbbbbbbbbbbaaa|ahabbbbbbbbdbbddbbbdbbbbbbbbbaha|ahabbbbbbbbdbbdbbbbbdbbbbbbbbaha|.aaiiiiiiiidiidiiiddiiiiiiiiiaa.|ahaaaaaaaaaaaaaaaaaaaaaaaaaaaaha|aha...aaabbbbbbbbbbbbbbaaa...aha|aaa.....aabbbddbbddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    colina: { pal: ['#1a1208', '#f4f4f0', '#505051', '#151517', '#101012', '#c8202e', '#5b5b5d', '#0c0c0d', '#111112'],
      px: '................................|................................|....aaaaaaaaaaaaaaaaaaaaaaaa....|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abbbbbbbccccccccccccccccba...|...abbbbbbbbbcddddddddddddeba...|...abcbbbbbbbbcddddaadddddeba...|...abccbbbbbffbbcdaffaddddeba...|...abcdcbbbbfffbbafffaddddeba...|...abcddccbbbfffffffadddddeba...|...abcddddcbbbffbffbcdddddeba...|...abcdddddccbfbbbfbbbcdddeba...|...abcdddddddaffbffbbbbcddeba...|...abcddddddafffffffbbbbbceba...|...abcdddddafffaabfffbbbbbcba...|...abcdddddaffaddcaffbbbbbbba...|...abcddddddaadddddabbbbbbbba...|...abcddddddddddddddccbbbbbba...|...abcddddddddddddddddcbbbbba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aggggggggbbggbbgbbggggggggga..|aaadddddddbdddbdddbdbddddddddaaa|ahadddddddbdbdbdddbbdddddddddaha|ahadddddddbdbdbdddbdbddddddddaha|.aaiiiiiiiibbiibbibibiiiiiiiiaa.|ahaaaaaaaaaaaaaaaaaaaaaaaaaaaaha|aha...aaabbddddddddddbbaaa...aha|aaa.....aabbbbbddbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    leaodabarra: { pal: ['#1a1208', '#f2c230', '#d65862', '#505051', '#c8202e', '#101012', '#151517', '#9c1924', '#d99a1a', '#f4f4f0', '#5b5b5d', '#0c0c0d', '#111112'],
      px: '................................|....aaaaa....aaaaaa....aaaaa....|...abbbbba..abbbbbba..abbbbba...|...abccdba..abcddcba..abdccba...|...abcefbaaaabcgghbaaaabdehba...|...abcegdbbbbceggecbbbbdgehba...|...abceggccddeeggeeddccggehba...|...abceggeeaaaaggeeggeeggehba...|...abceggeaiiiiageeggeeggehba...|...abceggaiiiiiiaaeggeeggehba...|...abcegaiiiibbbbbaageeggehba...|...abcegaiiibbbbjgbbaeeggehba...|...abcegaiiibbbbbbbbaeeggehba...|...abcegaiiiibbbggbageeggehba...|...abceggaiiiibbbaaggeeggehba...|...abceggeaiiiibbaeggeeggehba...|...abceggeeaiiiiaeeggeeggehba...|...abceggeegaaaageeggeeggehba...|...abceggeeggeeggeeggeeggehba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkbkkkbbkkbbkkkkkkkkka..|aaagggggggbgggbgbgbgbggggggggaaa|alagggggggbgggbgbgbbgggggggggala|alagggggggbgggbgbgbgbggggggggala|.aammmmmmmbbbmbbmmbbmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbeeeeeeeeeebbaaa...ala|aaa.....aabbbggeeggbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    saci: { pal: ['#1a1208', '#f4f4f0', '#dc5257', '#d0181f', '#ff5a4a', '#a21318', '#151517', '#8a5a2b', '#f7f7f4', '#8e8e8b', '#c3c3c0', '#921116'],
      px: '..............aaaa..............|...........aaabbbbaaa...........|.........aabbbccccbbbaa.........|........abbcccddddcccbba........|.......abccdddddaaaddccba.......|......abcddddddaeeeadddcba......|.....abcddddddaeeeeeadddcba.....|....abcddddddaeeeeeeeadddcba....|....abcdddddaeeeeeaaeeaddfba....|...abcdddddddaaggggaaaddddcba...|...abcddddddddagbgghadddddfba...|...abcddddddddaggggahaddddfba...|...abcdddddddaggggggadddddfba...|...abcddddddaggaggaggaddddfba...|...abcdddddaggaaggaaggadddfba...|...abcddddddaadaggadaaddddfba...|...abcdddddddddaggadddddddfba...|...abcdddddddddagggaddddddfba...|...abcddddddddddaaadddddddfba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aiiiiiiiiddiiddiiddiiiiiiiia..|aaabbbbbbbdbbbdbbbdbbbbbbbbbbaaa|ajabbbbbbbbdbbdbbbbdbbbbbbbbbaja|ajabbbbbbbbbdbdbbbbbdbbbbbbbbaja|.aakkkkkkkddkkkddkddkkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbddddddddddbbaaa...aja|aaa.....aabbbllddllbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    coxa: { pal: ['#1a1208', '#0a6b34', '#f7f7f4', '#f4f4f0', '#1f8a3a', '#bebebb', '#8a5a2b', '#549771', '#063e1e', '#08562a'],
      px: '..............aaaa..............|...........aaabbbbaaa...........|.........aabbbbbbbbbbaa.........|........abbbbbbbbbbbbbba........|.......abbbbbbbbbbbbbbbba.......|......abbbbbbbbbbbbbbbbbba......|.....abccaacaaaccaaacaaccba.....|....abcdaeeaeeeaaeeeaeeadcba....|....abcdaeeeeeeeeeeeeeeadfba....|...abcdddaeeeeeeeeeeeeadddcba...|...abcddddagaaeeeeaagaddddfba...|...abcdddaaagaaggaagaaadddfba...|...abcddaeeeagaggagaeeeaddfba...|...abcdddaeeeeggggeeeeadddfba...|...abcddddaaaaaggaaaaaddddfba...|...abcddddddddaggaddddddddfba...|...abcddddddddaggaddddddddfba...|...abcdddddddaggggadddddddfba...|...abcddddddddaaaaddddddddfba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ahhhhhhhhddhhdhhhddhhhhhhhha..|aaabbbbbbbdbbbdbdbdbbbbbbbbbbaaa|aiabbbbbbbdbbbdddbdbdbbbbbbbbaia|aiabbbbbbbdbbbdbdbdbdbbbbbbbbaia|.aajjjjjjjjddjdjdjjddjjjjjjjjaa.|aiaaaaaaaaaaaaaaaaaaaaaaaaaaaaia|aia...aaabbddddddddddbbaaa...aia|aaa.....aabbbbbddbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    furacao: { pal: ['#1a1208', '#f4f4f0', '#505051', '#d65862', '#151517', '#c8202e', '#9c1924', '#101012', '#5b5b5d', '#0c0c0d', '#111112'],
      px: '................................|................................|....aaaaaa............aaaaaa....|...abbbbbbaaa......aaabbbbbba...|...abcccddbbbaaaaaabbbdcccdba...|...abcefffcccbbbbbbdddeeefgba...|...abcfffeeaaeeeeeeaaeeeffgba...|...abdffeeaeeebbbbbeeaefffhba...|...abdfeeaeebbeeeeebeeaffehba...|...abdeeeaebeeebbbeebeafeehba...|...abceeaeebeebeeebebeeaeegba...|...abcefaeebeebebebebeeaefgba...|...abcffaeebeebeebbebeeaffgba...|...abdffeaebeeebeeeebeafffhba...|...abdfeeaeebeeebbbbeeaffehba...|...abdeeefaeebbeeeeeeaffeehba...|...abceefffaaeeeeeeaaffeeegba...|...abcefffeeeaaaaaafffeeefgba...|...abcfffeeefffeeefffeeeffgba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aiiiiiiifffiffiiffiiiiiiiiia..|aaaeeeeeeefeeefefefefeeeeeeeeaaa|ajaeeeeeeeffeefefeffeeeeeeeeeaja|ajaeeeeeeefeeefefefefeeeeeeeeaja|.aakkkkkkkfkkkffkkffkkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbffffffffffbbaaa...aja|aaa.....aabbbeeffeebbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    verdaooeste: { pal: ['#1a1208', '#f4f4f0', '#4a9b6e', '#0e7a3e', '#7fd09a', '#0b5f30', '#f2c230', '#f7f7f4', '#8e8e8b', '#c3c3c0', '#0a552b'],
      px: '...............aa...............|.............aabbaa.............|............abbccbba............|..........aabccddccbaa..........|........aabbcddddddcbbaa........|......aabbccddddddddccbbaa......|.....abbccdddddddddaadccbba.....|....abccddddddddddabbaddccba....|...abcdddddddddddabbbaddddcba...|...abcddddddddddabbeadddddfba...|...abcdddddddddabbebadddddfba...|...abcddddddddabbebbadddddfba...|...abcdddddddabbebbaddddddfba...|...abcddddddabbebbadddddddfba...|...abcddddddabebbaddddddddfba...|...abcddddddaebbadddddddddfba...|...abcdddddaeaaaddddddddddfba...|...abcdddddagaddddddddddddfba...|...abcddddddadddddddddddddfba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ahhhhhhhdhdhddhhhdhhhhhhhhha..|aaabbbbbbbdbdbdbdbdbdbbbbbbbbaaa|aiabbbbbbbdbdbdbdbdbdbbbbbbbbaia|aiabbbbbbbdbdbdbdbdbdbbbbbbbbaia|.aajjjjjjjjdjjddjjjdjjjjjjjjjaa.|aiaaaaaaaaaaaaaaaaaaaaaaaaaaaaia|aia...aaabbddddddddddbbaaa...aia|aaa.....aabbbkkddkkbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    leaoazul: { pal: ['#1a1208', '#f4f4f0', '#4f5a77', '#14234a', '#101b3a', '#c9a26a', '#f7f7f4', '#8e8e8b', '#c3c3c0', '#0e1834'],
      px: '................................|................................|....aaaaaaaaaaaaaaaaaaaaaaaa....|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcccaaccccccccccccaacccba...|...abcdabbaddddadddddabbadeba...|...abcdabbbaddabadddabbbadeba...|...abcddabbbaabbbaaabbbaddeba...|...abcdddafffaaaaafffaadddeba...|...abcddddafffadafffadddddeba...|...abcdddddafffafffaddddddeba...|...abcddddddafffffadddddddeba...|...abcdddddafffafffaddddddeba...|...abcddddafffadafffadddddeba...|...abcdddafffadddafffaddddeba...|...abcddafffadddddafffadddeba...|...abcdafffadddddddafffaddeba...|...abcddaaadddddddddaaadddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..agggggggdggggdgggdggggggggga..|aaabbbbbbbdbbbdbdbdbdbbbbbbbbaaa|ahabbbbbbbdbbbdddbdddbbbbbbbbaha|ahabbbbbbbdbbbdbdbdbdbbbbbbbbaha|.aaiiiiiiidddididididiiiiiiiiaa.|ahaaaaaaaaaaaaaaaaaaaaaaaaaaaaha|aha...aaabbddddddddddbbaaa...aha|aaa.....aabbbjjddjjbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
  };
  // (7.5.2) os escudos dos times da Espanha e da Inglaterra (paródias: símbolos inventados, no mesmo molde dos brasileiros)
  const EMB_EU = {
    blaugrana: { pal: ['#1a1208', '#edbb00', '#1f62a4', '#003c77', '#b01f5a', '#004d98', '#a50044', '#810035', '#f4f4f0', '#1c1c1f', '#c4c4be', '#2e6dab', '#002a54', '#00366a'],
      px: '................................|..............aaaa..............|............aaabbaaa............|..........aaabbcdbbaaa..........|........aaabbefffghbbaaa........|......aaabbegaaaaaggdbbaaa......|....aaabbcfgaiiiiiagffdbbaaa....|...aabbefffaiiijiiiafffghbbaa...|...abeggffaiiijjjiiiaffgggdba...|...abeggfaiiiijjjiiiiafgggdba...|...abeggfaijiiiiiiijiafgggdba...|...abeggfajjjiiiiijjjafgggdba...|...abeggfaijiiijiiijkafgggdba...|...abeggfaiiiijjjiikkafgggdba...|...abeggffaiiijjjikkaffgggdba...|...abeggfffaiiiiikkafffgggdba...|...abeggfffgaikkkkagfffgggdba...|...abeggfffggaaaaaggfffgggdba...|...abeggfffgggfffgggfffgggdba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllllbbllbblbbblllllllla..|aaafffffffbfffbfffbffffffffffaaa|amafffffffbfffbfffbbfffffffffama|amafffffffbfffbfffbffffffffffama|.aannnnnnnnbbnnbbnbnnnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbffffffffffbbaaa...ama|aaa.....aabbbffffffbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    merengue: { pal: ['#1a1208', '#c9a227', '#f5f5f2', '#f4f4f0', '#bebebb', '#e8b923', '#c8202e', '#2a72d6', '#a87a12', '#ffffff', '#d8d2c6', '#79509c', '#5b2a86', '#32174a', '#401d5e'],
      px: '.............aaaaaa.............|..........aaaabbbbaaaa..........|........aaabbbcddebbbaaa........|.......aabbadddadddaebbaa.......|......aabcafaaafaaafadebaa......|.....aabcdafffffffffaddebaa.....|....aabcddafgffhffgfadddebaa....|...aabcdddaiiiiiiiiiaddddebaa...|...abcdddddaaaajaaaaddddddeba...|...abcdddddddajjkaddddddddeba...|...abcddddddajjkjkadddddddeba...|...abcddddddajjjjkadddddddeba...|...abcdddddajjkkkjkaddddddeba...|...abcdddddajjjjjjjkadddddeba...|...abcddddajjkkkkkjjkaddddeba...|...abcddddajjjjjjjjjkaddddeba...|...abcdddddakkkkkkkkkaddddeba...|...abcddddddaaaaaaaaadddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllldldlddlllddlllllllla..|aaammmmmmmdddmdmdmdmmmmmmmmmmaaa|anammmmmmmdddmddmmdmmmmmmmmmmana|anammmmmmmdmdmdmdmdmmmmmmmmmmana|.aaooooooododododooddooooooooaa.|anaaaaaaaaaaaaaaaaaaaaaaaaaaaana|ana...aaabbddddddddddbbaaa...ana|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    colchonero: { pal: ['#1a1208', '#1d2f6f', '#cf3b47', '#c8202e', '#f4f4f0', '#bebebb', '#5a3418', '#8a5428', '#e0b888', '#465489', '#101a3d', '#14214e'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcdeeedddeeedddeeedddefba...|...abcdeeedaaeeedddaaedddefba...|...abcdeeeaggaeeddaggadddefba...|...abcdeeaghhgaaaaghhgaddefba...|...abcdeeaghihhhhhhihgaddefba...|...abcdeeeahhhhhhhhhhadddefba...|...abcdeeahhhahhhhahhhaddefba...|...abcdeeahhhhhhhhhhhhaddefba...|...abcdeeahhhhiiiihhhhaddefba...|...abcdeeeahhiiaaiihhadddefba...|...abcdeeedahhiiiihhaedddefba...|...abcdeeeddaahhhhaaeedddefba...|...abcdeeedddeaaaadeeedddefba...|...abcdeeedddeeedddeeedddefba...|...abcdeeedddeeedddeeedddefba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjjeejeejjejejjjjjjjja..|aaabbbbbbbebbbebebeeebbbbbbbbaaa|akabbbbbbbebbbebebeeebbbbbbbbaka|akabbbbbbbebbbebebebebbbbbbbbaka|.aalllllllleeleellelellllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbeeeeeeeeeebbaaa...aka|aaa.....aabbbeeeeeebbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    submarino: { pal: ['#1a1208', '#1d4fa0', '#b2ddf5', '#a8d8f4', '#83a8be', '#ffd21e', '#2a72d6', '#4483db', '#c89a10', '#2159a7', '#9fd0ff', '#466fb1', '#ffe02a', '#102b58', '#143770'],
      px: '................................|................................|..........aaaaaaaaaaaa..........|.......aaaabbbbbbbbbbaaaa.......|.....aaabbbcddddddddebbbaaa.....|....aabbcdddddddaddddddebbaa....|...aabcddddddddafadddddddebaa...|...abcdddddddddafaadddddddeba...|...abcdddddddaaafffaddddddeba...|...abcddddddaffffffaddddddeba...|...abcdddaaaffffffffaaddddeba...|...abcddafffffffffffffadddeba...|...abcdaffffgffgffgffffaddeba...|...abcdafffffffffffffffaddeba...|...abhggaiiiiiiiiiiiiiagggjba...|...abhgggakaakaaakaakaggggjba...|...abhggggaggagggaggagggggjba...|...abhggggggggggggggggggggjba...|...abhggggggggggggggggggggjba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllllmmllmlllmmlllllllla..|aaabbbbbbbmbbbmbmbmbbbbbbbbbbaaa|anabbbbbbbbmbbmmmbmbbbbbbbbbbana|anabbbbbbbbbmbmbmbmbbbbbbbbbbana|.aaooooooommoomomoommooooooooaa.|anaaaaaaaaaaaaaaaaaaaaaaaaaaaana|ana...aaabbddddddddddbbaaa...ana|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    verdiblanco: { pal: ['#1a1208', '#f2c230', '#f5f5f2', '#f4f4f0', '#0b8f3c', '#ffcc2a', '#09702f', '#289c53', '#bebebb', '#e07a1a', '#37a35f', '#064f21', '#08642a'],
      px: '................................|................................|.......aaaaaaaaaaaaaaaaaa.......|......aabbbbbbbabbbbbbbbaa......|.....aabcdeeadafaeadddegbaa.....|....aabcddeafaafaafaddeegbaa....|...aabhdddaeafffffadadeeeibaa...|...abheddafafffffffafaeeediba...|...abhedddaffjfffjffadeeediba...|...abheddafffffffffffaeeediba...|...abhedafffffffffffffaeediba...|...abheddafffjfffjfffaeeediba...|...abhedddafffjjjfffadeeediba...|...abheddafafffffffafaeeediba...|...abhedddaeafffffadadeeediba...|...abhedddeafaafaafaddeeediba...|...abhedddeeadafaeadddeeediba...|...abhedddeeeddaeeedddeeediba...|...abhedddeeedddeeedddeeediba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkdkdkddkkdkdkkkkkkkka..|aaaeeeeeeededededededeeeeeeeeaaa|alaeeeeeeedededededddeeeeeeeeala|alaeeeeeeededededededeeeeeeeeala|.aammmmmmmmdmmddmmdmdmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbddddddddddbbaaa...ala|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    leones: { pal: ['#1a1208', '#f4f4f0', '#d63744', '#d01c2a', '#bebebb', '#b8641a', '#7a3c10', '#f2c26a', '#c8202e', '#454547', '#1c1c1f', '#0f0f11', '#141416'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcdbbbdddbbbdddbbbdddbeba...|...abcdbbbddaaaaaaaabbdddbeba...|...abcdbbbdaffffffffabdddbeba...|...abcdbbbaffggffggffadddbeba...|...abcdbbaffghhhhhhgffaddbeba...|...abcdbaffghhhhhhhhgffadbeba...|...abcdbaffhhahhhhahhffadbeba...|...abcdbafghhhhhhhhhhgfadbeba...|...abcdbaffhhhaaaahhhffadbeba...|...abcdbbafghhhaahhhgfaddbeba...|...abcdbbaffghhiihhgffaddbeba...|...abcdbbbaffghhhhgffadddbeba...|...abcdbbbdaffffffffabdddbeba...|...abcdbbbddaaaaaaaabbdddbeba...|...abcdbbbdddbbbdddbbbdddbeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjbjjjbbjjbbjjjjjjjjja..|aaakkkkkkkbkkkbkbkbkbkkkkkkkkaaa|alakkkkkkkbkkkbkbkbbkkkkkkkkkala|alakkkkkkkbkkkbkbkbkbkkkkkkkkala|.aammmmmmmbbbmbbmmbmbmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbbbbbbbbbbbbbaaa...ala|aaa.....aabbbbbbbbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    txuriurdin: { pal: ['#1a1208', '#f4f4f0', '#3872b9', '#1d5fb0', '#174a89', '#568ed6', '#3f7fd0', '#3163a2', '#fff4dc', '#e0a878', '#b87a4a', '#467cbe', '#103461', '#14427b'],
      px: '.............aaaaaa.............|..........aaaabbbbaaaa..........|........aaabbbcddebbbaaa........|.......aabbcddddddddebbaa.......|......aabfggggaaaagggghbaa......|.....aabfgggaaiiiiaaggghbaa.....|....aabcdddaiijiijiiaaddebaa....|...aabcdddaijiijiijijiaddebaa...|...abfgggaijiijiijiijiaggghba...|...abfggaiijiijiijiijiiagghba...|...abcddaijiijiijiijijiaddeba...|...abcdddaijiijiijiijiadddeba...|...abfggggaiijiijiijiagggghba...|...abfgggggaiijiijiiaggggghba...|...abcddddddaakjjkaaddddddeba...|...abcddddddakjjjjkaddddddeba...|...abfgggggggaaaaaaggggggghba...|...abfgggggggggggggggggggghba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..alllllllbbblblblbbllllllllla..|aaaddddddddbddbdbdbdbddddddddaaa|amaddddddddbddbdbdbdbddddddddama|amaddddddddbddbdbdbdbddddddddama|.aannnnnnnnbnnbbbnbbnnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbggggggggggbbaaa...ama|aaa.....aabbbggggggbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    celeste: { pal: ['#1a1208', '#f4f4f0', '#98cded', '#8ac6ea', '#6c9ab7', '#5a7a22', '#9ab84a', '#2a1a3a', '#7a4a22', '#d24854', '#c8202e', '#6e1219', '#8c1620'],
      px: '................................|................................|..........aaaaaaaaaaaa..........|.......aaaabbbbbbbbbbaaaa.......|.....aaabbbcdaaaaaadebbbaaa.....|....aabbcddaaffffffaaddebbaa....|...aabcdddaffggffffgfadddebaa...|...abcdddafgffffhffggfadddeba...|...abcddafffhffgfffffhfaddeba...|...abcdddafgffffffgfhgadddeba...|...abcddddafffhffgfffaddddeba...|...abcdddddaaffiiffaadddddeba...|...abcdddddddaaiiaadddddddeba...|...abcddddddddaiiaddddddddeba...|...abcdddddddaiiiiadddddddeba...|...abcddddddaiiaaiiaddddddeba...|...abcdddddddaaddaadddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjjbbjjbjjbbbjjjjjjjja..|aaakkkkkkkbkkkbkbkbkkkkkkkkkkaaa|alakkkkkkkbkkkbkbkbbkkkkkkkkkala|alakkkkkkkbkkkbkbkbkkkkkkkkkkala|.aammmmmmmmbbmmbmmbmmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbddddddddddbbaaa...ala|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    nervion: { pal: ['#1a1208', '#d01c2a', '#bebebb', '#f5f5f2', '#e8b923', '#f4f4f0', '#f6ecd8', '#c8643c', '#a04a2a', '#d84550', '#720f17', '#92141d'],
      px: '................................|..............aaaa..............|............aaabbaaa............|..........aaabbacbbaaa..........|........aaabbdaeafcbbaaa........|......aaabbdfaeeeaffcbbaaa......|....aaabbdffffagafffffcbbaaa....|...aabbdfffffagggaffffffcbbaa...|...abdfffffffagagaffffffffcba...|...abdffffffagggggafffffffcba...|...abdffffffagagagafffffffcba...|...abdffffffagggggafffffffcba...|...abdffffffahhhhhafffffffcba...|...abdffffffahahaiafffffffcba...|...abdffffffahhhhiafffffffcba...|...abdffffffahahaiafffffffcba...|...abdfffffahhhhhhiaffffffcba...|...abdffffffaaaaaaafffffffcba...|...abdffffffffffffffffffffcba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjffjjffjjffjjjjjjjjja..|aaabbbbbbbfbfbfbfbfbfbbbbbbbbaaa|akabbbbbbbffbbfbfbfbfbbbbbbbbaka|akabbbbbbbfbfbfbfbfbfbbbbbbbbaka|.aalllllllflflffllflfllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbffffffffffbbaaa...aka|aaa.....aabbbffffffbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    murcielago: { pal: ['#1a1208', '#1c1c1f', '#f5f5f2', '#f4f4f0', '#bebebb', '#55555c', '#26262b', '#ff8c1a', '#eb8544', '#e8742a', '#b55a21', '#454547', '#0f0f11', '#141416'],
      px: '................................|...aaaaaaa..aaaaaaaa..aaaaaaa...|...abbbbba..abbbbbba..abbbbba...|...abcdebaaaabcddebaaaabcdeba...|...abcddebbbbcddddebbbbcddeba...|...abcddddddddddddddddddddeba...|...abcddfdddddfddfdddddfddeba...|...abcdfgfdddfgffgfdddfgfdeba...|...abcdfggfddfggggfddfggfdeba...|...abcdfgggfdfggggfdfgggfdeba...|...abcdfggggfghgghgfggggfdeba...|...abcdfggggggggggggggggfdeba...|...abcddfgfggggggggggfgfddeba...|...abcdddfgggffggffgggfdddeba...|...abcddddfgfddffddfgfddddeba...|...abcdddddfddddddddfdddddeba...|...abijjjjjjjjjjjjjjjjjjjjkba...|...abijjjjjjjjjjjjjjjjjjjjkba...|...abijjjjjjjjjjjjjjjjjjjjkba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllljljljjlljjjlllllllla..|aaabbbbbbbjjjbjbjbbjbbbbbbbbbaaa|amabbbbbbbjjjbjbjbbjbbbbbbbbbama|amabbbbbbbjbjbjbjbbjbbbbbbbbbama|.aannnnnnnjnjnjjnnnjnnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbddddddddddbbaaa...ama|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    azulon: { pal: ['#1a1208', '#f4f4f0', '#3864ab', '#1d4fa0', '#173e7d', '#e0282e', '#b8c4d8', '#466fb1', '#102b58', '#143770'],
      px: '................................|................................|.......aaaaaaaaaaaaaaaaaa.......|......aabbbbbbbbbbbbbbbbaa......|.....aabcddddddddddddddebaa.....|....aabcddddddddddddddddebaa....|...aabcddddddddaaddddddddebaa...|...abcddddddddabbaddddddddeba...|...abcddddddddabbaddddddddeba...|...abcddaaaaaabbbbaaaaaaddeba...|...abcdafbbbbbbbbbbbbbbfadeba...|...abcddagggbbbbbbbbgggaddeba...|...abcdddaaaaaabbaaaaaadddeba...|...abcddddddddabbaddddddddeba...|...abcdddddddabbbbadddddddeba...|...abcddddddafbaabfaddddddeba...|...abcdddddddaaddaadddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ahhhhhhhhbhhbbhhhbbhhhhhhhha..|aaadddddddbdbdbdbdbddddddddddaaa|aiadddddddbbbdbdbddbdddddddddaia|aiadddddddbdbdbdbdddbddddddddaia|.aajjjjjjjbjbjbbjjbbjjjjjjjjjaa.|aiaaaaaaaaaaaaaaaaaaaaaaaaaaaaia|aia...aaabbddddddddddbbaaa...aia|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    franjirrojo: { pal: ['#1a1208', '#d01c2a', '#d63744', '#f4f4f0', '#bebebb', '#f5f5f2', '#ffd21e', '#e8942a', '#d84550', '#720f17', '#92141d'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcbbbdddddddddddddddddeba...|...abfbbbbddddddaaaaddddddeba...|...abfdbbbbddddaggggadddddeba...|...abfddbbbbddaggggaddddddeba...|...abfdddbbbbaggggadddddddeba...|...abfdddddbaggggaaaddddddeba...|...abfdddddaggggggggadddddeba...|...abfddddddaaaggggaddddddeba...|...abfdddddddaggggadddddddeba...|...abfddddddagggaabbddddddeba...|...abfdddddagghadbbbbdddddeba...|...abfddddaghaadddbbbbddddeba...|...abfdddddaaddddddbbbbdddeba...|...abfddddddddddddddbbbbddeba...|...abfdddddddddddddddbbbbbeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aiiiiiiidddiddiididiiiiiiiia..|aaabbbbbbbdbbbdbdbdbdbbbbbbbbaaa|ajabbbbbbbddbbdbdbdbdbbbbbbbbaja|ajabbbbbbbdbbbdbdbdbdbbbbbbbbaja|.aakkkkkkkdkkkddkkkdkkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbbbbbbbbbbbbbaaa...aja|aaa.....aabbbbbbbbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    perico: { pal: ['#1a1208', '#f4f4f0', '#f5f5f2', '#1859b8', '#134590', '#3aa83a', '#346dc1', '#bebebb', '#7ad05a', '#f2a020', '#2a72d6', '#4277c5', '#0d3165', '#113e81'],
      px: '................................|................................|..........aaaaaaaaaaaa..........|.......aaaabbbbbbbbbbaaaa.......|.....aaabbbcdaaaabbbebbbaaa.....|....aabbcbbaaffffaaadddebbaa....|...aabgdbbafffffffffadddbhbaa...|...abgddbafffiiffffffaddbbhba...|...abgddbaffibaffffffjadbbhba...|...abgddafffiifffffffjjabbhba...|...abgddafffffffffffjjadbbhba...|...abgddafffffffffffaaddbbhba...|...abgddbaffffffffffadddbbhba...|...abgddbbaffkkkffffadddbbhba...|...abgddbbbafkkkkfffadddbbhba...|...abgddbbbbafffffffadddbbhba...|...abgddbbbbdaaaaaaaddddbbhba...|...abgddbbbbddddbbbbddddbbhba...|...abgddbbbbddddbbbbddddbbhba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..alllllllbbllbbllblllllllllla..|aaadddddddbdbdbdbdbddddddddddaaa|amadddddddbbddbdbdbddddddddddama|amadddddddbdddbdbdbddddddddddama|.aannnnnnnbnnnbbnnbbbnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbddddddddddbbaaa...ama|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    babazorro: { pal: ['#1a1208', '#f4f4f0', '#f5f5f2', '#1a3f99', '#143177', '#3556a5', '#3a8a2a', '#bebebb', '#5aaa3a', '#c8e08a', '#4362ab', '#0e2354', '#122c6b'],
      px: '................................|................................|.......aaaaaaaaaaaaaaaaaa.......|......aabbbbbbbbbbbbbbbbaa......|.....aabcbdddbbbdddbbbdebaa.....|....aabcbbdddbbbddaabbddebaa....|...aabfbbbdddbbaaaggabdddhbaa...|...abfdbbbdddaagggggabdddbhba...|...abfdbbbddagggiiggabdddbhba...|...abfdbbbdaggijjiigabdddbhba...|...abfdbbbaggijjijjgabdddbhba...|...abfdbbaggijjijjggabdddbhba...|...abfdbbagijjijjggabbdddbhba...|...abfdbaggjjijjggabbbdddbhba...|...abfdbagijjiggggabbbdddbhba...|...abfdbaggggggaaadbbbdddbhba...|...abfdbbagggaabdddbbbdddbhba...|...abfdbbbaaabbbdddbbbdddbhba...|...abfdbbbdddbbbdddbbbdddbhba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkbbkkbbkkbkbkkkkkkkka..|aaadddddddbdbdbdbdbdbddddddddaaa|aladddddddbbddbdbdbdbddddddddala|aladddddddbdbdbdbdbdbddddddddala|.aammmmmmmbbmmbbmmmbmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbbbbbbbbbbbbbaaa...ala|aaa.....aabbbbbbbbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    franjiverde: { pal: ['#1a1208', '#0f8a3c', '#f5f5f2', '#f4f4f0', '#bebebb', '#1f9a3a', '#5ac85a', '#e8a020', '#8a5a2b', '#2c9853', '#0c6c2f', '#3a9f5f', '#084c21', '#0a612a'],
      px: '.............aaaaaa.............|..........aaaabbbbaaaa..........|........aaabbbcddebbbaaa........|.......aabbcddddddddebbaa.......|......aabcddaaddddaaddebaa......|.....aabcddaffaddaffaddebaa.....|....aabcddafgffaaffgfaddebaa....|...aabcddaffaaffffaaffaddebaa...|...abcdddafaafgffgfaafadddeba...|...abcddddaaffahhaffaaddddeba...|...abcddddaffaaiiaaffaddddeba...|...abcdddddaadaiiadaadddddeba...|...abcddddddddaiiaddddddddeba...|...abcddddddddaiiaddddddddeba...|...abcdddddddaiiiaddddddddeba...|...abcdddddddaiiadddddddddeba...|...abjbbbbbbaiiiiabbbbbbbbkba...|...abjbbbbbbbaaaabbbbbbbbbkba...|...abjbbbbbbbbbbbbbbbbbbbbkba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllldddldddldlllllllllla..|aaabbbbbbbdbbbbdbbdbbbbbbbbbbaaa|amabbbbbbbddbbbdbbdbbbbbbbbbbama|amabbbbbbbdbbbbdbbdbbbbbbbbbbama|.aannnnnnndnnndddndddnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbddddddddddbbaaa...ama|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    granota: { pal: ['#1a1208', '#a3123a', '#38569c', '#1d3f8f', '#7f0e2d', '#5ab83a', '#f4f4f0', '#e05a6a', '#3a8a2a', '#b43d5d', '#5a0a20', '#720d29'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcdbbbdddbbbdddbbbdddbeba...|...abcdbbbdaaabbddaaabdddbeba...|...abcdbbbafffabdafffadddbeba...|...abcdbbafggafaafaggfaddbeba...|...abcdbbafgaaffffaagfaddbeba...|...abcdbbaffffffffffffaddbeba...|...abcdbaffffffffffffffadbeba...|...abcdbaffaffffffffaffadbeba...|...abcdbbaffaahhhhaaffaddbeba...|...abcdbbbaffffffffffadddbeba...|...abcdbbaiiaffaaffaiiaddbeba...|...abcdbaiiaaiabdaiaaiiadbeba...|...abcdbbaaddabbddabbaaddbeba...|...abcdbbbdddbbbdddbbbdddbeba...|...abcdbbbdddbbbdddbbbdddbeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjjggjgjgjggjjjjjjjjja..|aaabbbbbbbgbbbgbgbgbgbbbbbbbbaaa|akabbbbbbbgbgbgbgbgbgbbbbbbbbaka|akabbbbbbbgbgbgbgbgbgbbbbbbbbaka|.aallllllllgglggglgglllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbbbbbbbbbbbbbaaa...aka|aaa.....aabbbbbbbbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    rojillo: { pal: ['#1a1208', '#f2c230', '#cb3544', '#c41a2a', '#991421', '#5a0a12', '#f0e8d8', '#26262b', '#ffd21e', '#4a4a52', '#45506b', '#f4f4f0', '#1c2a4a', '#0f1729', '#141d34'],
      px: '................................|...aaaaaaa..aaaaaaaa..aaaaaaa...|...abbbbba..abbbbbba..abbbbba...|...abcdebaaaabcddebaaaabcdeba...|...abcddebbbbcddddebbbbcddeba...|...abcdddffddddddddddffdddeba...|...abcddfggffddddddffggfddeba...|...abcdddfgggffffffgggfdddeba...|...abcddddfgghhhhhhggfddddeba...|...abcdddddfhhhhhhhhfdddddeba...|...abcddddfhhihhhhihhfddddeba...|...abcddddfhhhhhhhhhhfddddeba...|...abcdddddfhhhhhhhhfdddddeba...|...abcddddddfhhhhhhfddddddeba...|...abcddddddfhjhhjhfddddddeba...|...abcdddddddfhhhhfdddddddeba...|...abcddddddddffffddddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkllkkllkkklkkkkkkkkka..|aaammmmmmmlmlmlmlmlmlmmmmmmmmaaa|anammmmmmmllmmllmmlllmmmmmmmmana|anammmmmmmlmlmlmmmlmlmmmmmmmmana|.aaooooooolololooololooooooooaa.|anaaaaaaaaaaaaaaaaaaaaaaaaaaaana|ana...aaabbddddddddddbbaaa...ana|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    racinguista: { pal: ['#1a1208', '#0f8a3c', '#f5f5f2', '#f4f4f0', '#bebebb', '#8a5a2b', '#e8b923', '#3a9f5f', '#084c21', '#0a612a'],
      px: '................................|................................|..........aaaaaaaaaaaa..........|.......aaaabbbbbbbbbbaaaa.......|.....aaabbbcddddddddebbbaaa.....|....aabbcddddddadddddddebbaa....|...aabcdddddadafadaddddddebaa...|...abcdddddafaafaafaddddddeba...|...abcdddddaafffffaaddddddeba...|...abcddddafffafafffadddddeba...|...abcdddaaffaafaaffaaddddeba...|...abcddaffffffgffffffadddeba...|...abcdddaaffaafaaffaaddddeba...|...abcddddafffafafffadddddeba...|...abcdddddaafffffaaddddddeba...|...abcdddddafaafaafaddddddeba...|...abcddddddadafadadddddddeba...|...abcdddddddddaddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ahhhhhhhddhhddhhddhhhhhhhhha..|aaabbbbbbbdbdbdbdbdbdbbbbbbbbaaa|aiabbbbbbbddbbdbdbddbbbbbbbbbaia|aiabbbbbbbdbdbdbdbdbdbbbbbbbbaia|.aajjjjjjjdjdjddjjddjjjjjjjjjaa.|aiaaaaaaaaaaaaaaaaaaaaaaaaaaaaia|aia...aaabbddddddddddbbaaa...aia|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    branquiazul: { pal: ['#1a1208', '#f4f4f0', '#1857a2', '#f5f5f2', '#e8b923', '#1f6fd0', '#3a80d6', '#bebebb', '#d8d0b8', '#a89e86', '#4789d8', '#113d72', '#164e92'],
      px: '................................|..............aaaa..............|............aaabbaaa............|..........aaabbacbbaaa..........|........aaabbdaeafcbbaaa........|......aaabbgfaeeeafbhbbaaa......|....aaabbdfffaiiiafbbbcbbaaa....|...aabbdbbffaiiiiiabbbffcbbaa...|...abgfbbbffaiaiaiabbbfffbhba...|...abgfbbbffaiiiijabbbfffbhba...|...abgfbbbffaijiijabbbfffbhba...|...abgfbbbffaiijijabbbfffbhba...|...abgfbbbffaiaiijabbbfffbhba...|...abgfbbbffaiiijjabbbfffbhba...|...abgfbbbfaiiiiiijabbfffbhba...|...abgfbbbfaijiiiajabbfffbhba...|...abgfbbbaiiiiiiijjabfffbhba...|...abgfbbbfaaaaaaaaabbfffbhba...|...abgfbbbfffbbbfffbbbfffbhba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkbbkkkbbkkbkkkkkkkkka..|aaafffffffbfbfbfffbfbffffffffaaa|alafffffffbbffbfffbfbffffffffala|alafffffffbfbfbfffbfbffffffffala|.aammmmmmmbbmmmbbmmbmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbbbbbbbbbbbbbaaa...ala|aaa.....aabbbbbbbbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    boquerones: { pal: ['#1a1208', '#f4f4f0', '#f5f5f2', '#4aa0e8', '#3a7db5', '#60abeb', '#bebebb', '#e8eef4', '#7a9ab8', '#4a6a8a', '#4362ab', '#1a3f99', '#0e2354', '#122c6b'],
      px: '.............aaaaaa.............|..........aaaabbbbaaaa..........|........aaabbbcbdebbbaaa........|.......aabbfdbbbdddbgbbaa.......|......aabcdddbbbdddbbbebaa......|.....aabcbdddbbbdddbbbdebaa.....|....aabcbbdddbbbaadbbbddebaa....|...aabfbbbdddaaahhabbadddgbaa...|...abfdbbbdaahhhhhhaahaddbgba...|...abfdbbaahhhhhhhhhahhadbgba...|...abfdbahhahhhhhhhhhhhadbgba...|...abfdahhhhhhhhhhhhhhhadbgba...|...abfdbaiiiiiiiiiiiiiiadbgba...|...abfdbbaaiiiiiiiijaiiadbgba...|...abfdbbbdaaiiiijjaaiaddbgba...|...abfdbbbdddaaaaaabbadddbgba...|...abfdbbbdddbbbdddbbbdddbgba...|...abfdbbbdddbbbdddbbbdddbgba...|...abfdbbbdddbbbdddbbbdddbgba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkbbkkkbkkkbbkkkkkkkka..|aaalllllllblblblblbllllllllllaaa|amalllllllbbllblblbllllllllllama|amalllllllblblbbllbllllllllllama|.aannnnnnnbbnnnbbnnbbnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbbbbbbbbbbbbbaaa...ama|aaa.....aabbbbbbbbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    gunners: { pal: ['#1a1208', '#f4f4f0', '#e43239', '#e0161e', '#af1117', '#f2c230', '#a87a12', '#9a5a2a', '#6a3a1a', '#e64046', '#7b0c10', '#9d0f15'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcddddddddddddddddddddeba...|...abcddaaddddddddddddddddeba...|...abcdaffaaaaaaaaadddddddeba...|...abcdafffffffffffaadddddeba...|...abcdafffffffffffffaadddeba...|...abcdafffffffffffffffaddeba...|...abcdaffgggggggggffffaddeba...|...abcdaffaaaaaahhhffaadddeba...|...abcddaaddddahiiihadddddeba...|...abcddddddddahiaihadddddeba...|...abcddddddddahiiihadddddeba...|...abcdddddddddahhhaddddddeba...|...abcddddddddddaaadddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjbjbjjbbjbbbjjjjjjjja..|aaadddddddbdbdbdddbddddddddddaaa|akadddddddbbbdbdbdbbdddddddddaka|akadddddddbdbdbdbdbddddddddddaka|.aalllllllblbllbblbllllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbddddddddddbbaaa...aka|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    citizens: { pal: ['#1a1208', '#f4f4f0', '#7eb5e1', '#6cabdd', '#5485ac', '#fff2a8', '#e8c860', '#455279', '#1c2c5b', '#0f1832', '#141f40'],
      px: '.............aaaaaa.............|..........aaaabbbbaaaa..........|........aaabbbcddebbbaaa........|.......aabbcddddddddebbaa.......|......aabcdddaaaadddddebaa......|.....aabcddaaffffadddadebaa.....|....aabcddafffffadddabadebaa....|...aabcddafffgaadddabbbadebaa...|...abcddafffgaddddddabadddeba...|...abcddaffgaddddadddaddddeba...|...abcddaffgadddabadddddddeba...|...abcddaffgaddabbbaddddddeba...|...abcddafffgaddabadddddddeba...|...abcdddafffgaadaddadddddeba...|...abcddddafffffaddabaddddeba...|...abcdddddaaffffaabbbadddeba...|...abcdddddddaaaaddabaddddeba...|...abcddddddddddddddadddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ahhhhhhhdhdhhddhdddhhhhhhhha..|aaaiiiiiiidddidiiidiiiiiiiiiiaaa|ajaiiiiiiidddiidiiddiiiiiiiiiaja|ajaiiiiiiididiiididiiiiiiiiiiaja|.aakkkkkkkdkdkddkkdkkkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbddddddddddbbaaa...aja|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    reddevils: { pal: ['#1a1208', '#f2c230', '#37373a', '#161618', '#8a0a12', '#4a0a0a', '#1c1c1f', '#e0282e', '#ffd21e', '#e14350', '#f4f4f0', '#da1a2a', '#780e17', '#99121d'],
      px: '................................|..............aaaa..............|............aaabbaaa............|..........aaabbcdbbaaa..........|........aaefbcggggdbfeaa........|......aaafeeffffffffeefaaa......|....aaabbcfeehhhhhheefdbbaaa....|...aabbcggfhhhhhhhhhhfggdbbaa...|...abcgggfhhhiihhhiihhfgggdba...|...abcgggfhhhaihhhaihhfgggdba...|...abcgggfhhhhhhhhhhhhfgggdba...|...abcgggfhhahhhhhhahhfgggdba...|...abcggggfhhaaaaaahhfggggdba...|...abcgggggfhhhhhhhhfgggggdba...|...abcggggggfhhhhhhfggggggdba...|...abcgggggggfheehfgggggggdba...|...abcggggggggfeefggggggggdba...|...abcgggggggggffgggggggggdba...|...abcggggggggggggggggggggdba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjkkkjkkjjkkjjjjjjjjja..|aaallllllllkllklklklkllllllllaaa|amallllllllkllkkllklkllllllllama|amallllllllkllklklklkllllllllama|.aannnnnnnnknnknknkknnnnnnnnnaa.|amaaaaaaaaaaaaaaaaaaaaaaaaaaaama|ama...aaabbggggggggggbbaaa...ama|aaa.....aabbbggggggbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    villans: { pal: ['#1a1208', '#95bfe5', '#792b4e', '#670e36', '#500b2a', '#7495b3', '#a2c7e8', '#e8a21e', '#a8641a', '#ffd86a', '#c8202e', '#82395a', '#f4f4f0', '#39081e', '#480a26'],
      px: '................................|...aaaaaaa..aaaaaaaa..aaaaaaa...|...abbbbba..abbbbbba..abbbbba...|...abcdebaaaabcdbfbaaaabgbfba...|...abcddebbbbcddbbfbbbbgbbfba...|...abcddddddaaaaaaaabbbbbbfba...|...abcdddddahhhhhhhhabbbbbfba...|...abcddddahhiihhiihhabbbbfba...|...abcdddahhijjjjjjihhabbbfba...|...abcddahhijjjjjjjjihhabbfba...|...abcddahhjjajjjjajjhhabbfba...|...abcddahijjjjjjjjjjihabbfba...|...abcddahhjjjaaaajjjhhabbfba...|...abcdddahijjjaajjjihabbbfba...|...abcdddahhijjkkjjihhabbbfba...|...abcddddahhijjjjihhabbbbfba...|...abcdddddahhhhhhhhabbbbbfba...|...abcddddddaaaaaaaabbbbbbfba...|...abcddddddddddbbbbbbbbbbfba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..allllllllmmlmlmlmmmlllllllla..|aaadddddddmdddmdmdmddddddddddaaa|anadddddddmdddmdmdmmdddddddddana|anadddddddmdddmdmdmddddddddddana|.aaoooooooommoomoomooooooooooaa.|anaaaaaaaaaaaaaaaaaaaaaaaaaaaana|ana...aaabbddddddddddbbaaa...ana|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    merseyreds: { pal: ['#1a1208', '#c8102e', '#f5f5f2', '#f4f4f0', '#bebebb', '#d0142e', '#f2c230', '#2a8a3a', '#8a0a1a', '#d23b54', '#6e0919', '#8c0b20'],
      px: '................................|................................|.......aaaaaaaaaaaaaaaaaa.......|......aabbbbbbbbbbbbbbbbaa......|.....aabcdddaaaddddddddebaa.....|....aabcdddafffaddddddddebaa....|...aabcdddafafffaddddddddebaa...|...abcdddaggffffadddddddddeba...|...abcdddahaffffadddddddddeba...|...abcdddahaaffffaddddddddeba...|...abcddddadaffffiadddddddeba...|...abcdddddaffffffiaddddddeba...|...abcdddddaffffffiiaaddddeba...|...abcddddddaffffffiiiadddeba...|...abcdddddddaffffiaiiadddeba...|...abcddddddddagaagaaaddddeba...|...abcdddddddaggaggaddddddeba...|...abcddddddddaadaadddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjdjdjjddjddjjjjjjjjja..|aaabbbbbbbdddbdbbbdbdbbbbbbbbaaa|akabbbbbbbdddbbdbbddbbbbbbbbbaka|akabbbbbbbdbdbbbdbdbdbbbbbbbbaka|.aallllllldldlddlldldllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbddddddddddbbaaa...aka|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    cherries: { pal: ['#1a1208', '#da291c', '#37373a', '#1c1c1f', '#3a1a1a', '#2d1414', '#523535', '#161618', '#3aa83a', '#7ad05a', '#e8282e', '#ffd0d0', '#9a0a12', '#454547', '#f4f4f0', '#0f0f11', '#141416'],
      px: '................................|................................|..........aaaaaaaaaaaa..........|.......aaaabbbbbbbbbbaaaa.......|.....aaabbbcdeeedddefbbbaaa.....|....aabbgedddeeedaaeeedhbbaa....|...aabceeedddeeeaiiaeedddfbaa...|...abcdeeedddeeaijiaeedddefba...|...abcdeeedddeaiaaiaeedddefba...|...abcdeeedddaiaddaiaedddefba...|...abcdeeedaaiaeddaaiadddefba...|...abcdeeeakkkaedakkkadddefba...|...abcdeeakklkkaakklkkaddefba...|...abcdeeakkkkkaakkkkkaddefba...|...abcdeeakkkkmaakkkkmaddefba...|...abcdeeeakmmaedakmmadddefba...|...abcdeeedaaaeeddaaaedddefba...|...abcdeeedddeeedddeeedddefba...|...abcdeeedddeeedddeeedddefba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..annnnnnnnoonnoonnonnnnnnnnna..|aaadddddddodddodddododdddddddaaa|apadddddddodddodddoooddddddddapa|apadddddddodddodddododdddddddapa|.aaqqqqqqqqooqqooqoqoqqqqqqqqaa.|apaaaaaaaaaaaaaaaaaaaaaaaaaaaapa|apa...aaabbeeeeeeeeeebbaaa...apa|aaa.....aabbbeeeeeebbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    blackcats: { pal: ['#1a1208', '#f4f4f0', '#ed3344', '#eb172b', '#bebebb', '#2a2a30', '#e07a9a', '#c8e83a', '#ef4151', '#810d18', '#a4101e'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcdbbbaddbbbdddbbadddbeba...|...abcdbbafadbbbdddbafaddbeba...|...abcdbbaffabbbdddaffaddbeba...|...abcdbbafgfaaaaaafgfaddbeba...|...abcdbbaffffffffffffaddbeba...|...abcdbbaffffffffffffaddbeba...|...abcdbbaffhhffffhhffaddbeba...|...abcdbbaffhaffffhaffaddbeba...|...abcdbbaffffffffffffaddbeba...|...abcdbbabffffggffffbaddbeba...|...abcdbbafbffffffffbfaddbeba...|...abcdbbbaffffffffffadddbeba...|...abcdbbbdaffffffffabdddbeba...|...abcdbbbddaaaaaaaabbdddbeba...|...abcdbbbdddbbbdddbbbdddbeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aiiiiiiibibibbiiibbiiiiiiiia..|aaadddddddbdbdbdbdbddddddddddaaa|ajadddddddbbbdbbddbddddddddddaja|ajadddddddbbbdbdbdbddddddddddaja|.aakkkkkkkbkbkbbkkkbbkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbbbbbbbbbbbbbaaa...aja|aaa.....aabbbbbbbbbbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    seagulls: { pal: ['#1a1208', '#f4f4f0', '#1f6bc1', '#0057b8', '#004490', '#2a2a30', '#a8b0b8', '#f2c230', '#2e75c5', '#003065', '#003d81'],
      px: '.............aaaaaa.............|..........aaaabbbbaaaa..........|........aaabbbcddebbbaaa........|.......aabbcddddddddebbaa.......|......aabcddddddddddddebaa......|.....aabcddddddddddddddebaa.....|....aabcddddddddddddddddebaa....|...aabcaadddddddddddddaadebaa...|...abcaffaadddddddddaaffadeba...|...abafggbbaadddddaabbggfaeba...|...abcaaabbbbaadaabbbbaaadeba...|...abcdddaabbbbabbbbaaddddeba...|...abcdddddaabbbbbahhaddddeba...|...abcdddddddabbbbbaadddddeba...|...abcddddddddabbbadddddddeba...|...abcdddddddddaaaddddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aiiiiiiibbiiibbiibbiiiiiiiia..|aaadddddddbdbdbdddbddddddddddaaa|ajadddddddbdbddbddbdbddddddddaja|ajadddddddbdbdddbdbdbddddddddaja|.aakkkkkkkbbkkbbkkkbbkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbddddddddddbbaaa...aja|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    bees: { pal: ['#1a1208', '#f4f4f0', '#e6242f', '#e30613', '#b1050f', '#e8f4ff', '#ffd21e', '#26262b', '#454547', '#f2c230', '#1c1c1f', '#0f0f11', '#141416'],
      px: '................................|................................|.......aaaaaaaaaaaaaaaaaa.......|......aabbbbbbbbbbbbbbbbaa......|.....aabcddddddddddddddebaa.....|....aabcddddddddddddddddebaa....|...aabcdddddddaadaaddddddebaa...|...abcdddddddaffaffaddddddeba...|...abcddddddafffffffadddddeba...|...abcdddddaaafffffaadddddeba...|...abcddddagghhgghhggaddddeba...|...abcdddahgghhgghhgggadddeba...|...abcddahagghhgghhggghaddeba...|...abcdddahgghhgghhgggadddeba...|...abcddddagghhgghhggaddddeba...|...abcdddddahaahaahaadddddeba...|...abcddddddaddaddadddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aiiiiiiiijjijjiijjjiiiiiiiia..|aaakkkkkkkjkkkjkjkjkkkkkkkkkkaaa|alakkkkkkkjkjkjjkkjjkkkkkkkkkala|alakkkkkkkjkjkjkjkjkkkkkkkkkkala|.aammmmmmmmjjmjjmmjmmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbddddddddddbbaaa...ala|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    kingsroad: { pal: ['#1a1208', '#f4f4f0', '#215ca1', '#034694', '#023773', '#f2c230', '#b8c0cc', '#3067a7', '#022651', '#023168'],
      px: '................................|...aaaaaaa..aaaaaaaa..aaaaaaa...|...abbbbba..abbbbbba..abbbbba...|...abcdebaaaabcddebaaaabcdeba...|...abcddebbbbcdaddebbbbcddeba...|...abcddddddddafadddddddddeba...|...abcdddddddafffaddddddddeba...|...abcdddddddaafaaddddddddeba...|...abcddddddabbbbbadddddddeba...|...abcdddddabbbbbbgaddddddeba...|...abcddddddabbbbgadddddddeba...|...abcdddddddabbgaddddddddeba...|...abcdddddddabbgaddddddddeba...|...abcddddddabbbbgadddddddeba...|...abcdddddabbbbbbgaddddddeba...|...abcddddabbbbbbbbgadddddeba...|...abcddddagggggggggadddddeba...|...abcdddddaaaaaaaaaddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ahhhhhhhbhbhbbhhbbhhhhhhhhha..|aaadddddddbdbdbdbdbdbddddddddaaa|aiadddddddbbddbbddbbdddddddddaia|aiadddddddbdbdbdbdbdbddddddddaia|.aajjjjjjjbjbjbjbjbbjjjjjjjjjaa.|aiaaaaaaaaaaaaaaaaaaaaaaaaaaaaia|aia...aaabbddddddddddbbaaa...aia|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    cottagers: { pal: ['#1a1208', '#f4f4f0', '#37373a', '#1c1c1f', '#161618', '#9a9aa2', '#5a5a62', '#8a5a2b', '#8ac6ea', '#c8202e', '#f6f6f3', '#868684', '#ababa8'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcddddddddddddddddddddeba...|...abcdddddddddffdddfdddddeba...|...abcdddddddffggfffhfddddeba...|...abcdddddffggggggfhfddddeba...|...abcdddffgggggggggghfdddeba...|...abcddfggggggggggggggfddeba...|...abcdddfbbbbbbbbbbbbfdddeba...|...abcdddfbiibbbbbbiibfdddeba...|...abcdddfbiibbjjbbiibfdddeba...|...abcdddfbbbbbjjbbbbbfdddeba...|...abcdddfbbbbbjjbbbbbfdddeba...|...abcddddffffffffffffddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkdddkkddkkdkkkkkkkkka..|aaabbbbbbbbdbbdbbbdbdbbbbbbbbaaa|alabbbbbbbbdbbdbbbdbdbbbbbbbbala|alabbbbbbbbdbbdbbbdbdbbbbbbbbala|.aammmmmmmmdmmmddmmdmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbddddddddddbbaaa...ala|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    magpies: { pal: ['#1a1208', '#f4f4f0', '#528ecb', '#2d6399', '#3a7fc4', '#202026', '#3a4a9a', '#454547', '#1c1c1f', '#0f0f11', '#141416'],
      px: '................................|..............aaaa..............|............aaabbaaa............|..........aaabbcdbbaaa..........|........aaabbceeeedbbaaa........|......aaabaaaeeeeeeedbbaaa......|....aaabbafffaeeeeeeeedbbaaa....|...aabbcafbfffaeeeeeeeeedbbaa...|...abceaffffffaeeeeeeeeeeedba...|...abceeaafffffaaeeeeeeeeedba...|...abceeeaffbbbffaaeeeeeeedba...|...abceeeeafbbbbfgfaaeeeeedba...|...abceeeeafbbbbffggfaaeeedba...|...abceeeeeaffbfffffggfaeedba...|...abceeeeeeafffffaaffffaedba...|...abceeeeeeeafafaeeaaffaedba...|...abceeeeeeaffaffaeeeaaeedba...|...abceeeeeeeaaeaaeeeeeeeedba...|...abceeeeeeeeeeeeeeeeeeeedba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ahhhhhhhbbbhbhbhhbbhhhhhhhha..|aaaiiiiiiiibiibbbibiiiiiiiiiiaaa|ajaiiiiiiiibiibbbibibiiiiiiiiaja|ajaiiiiiiiibiibibibibiiiiiiiiaja|.aakkkkkkkkbkkbkbkkbbkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbeeeeeeeeeebbaaa...aja|aaa.....aabbbeeeeeebbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    toffees: { pal: ['#1a1208', '#f4f4f0', '#1f4ba5', '#003399', '#002877', '#f2c230', '#c89a10', '#a8601e', '#f0c890', '#7a4010', '#2e58ab', '#001c54', '#00246b'],
      px: '................................|................................|..........aaaaaaaaaaaa..........|.......aaaabbbbbbbbbbaaaa.......|.....aaabbbcddddddddebbbaaa.....|....aabbcddddddddddddddebbaa....|...aabcddddddddddddddddddebaa...|...abcddaddddddddddddddaddeba...|...abcdafaddddaaaaddddafadeba...|...abcdafgadaahhhhaadagfadeba...|...abcdaffgahhhhhhhhagffadeba...|...abcdaffffhhiihhhhjfffadeba...|...abcdaffgahhhhhhjjagffadeba...|...abcdafgadaajjjjaadagfadeba...|...abcdafaddddaaaaddddafadeba...|...abcddaddddddddddddddaddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkbbbkbbkkbbbkkkkkkkka..|aaaddddddddbddbdbdbddddddddddaaa|aladdddddddbddbbddbbdddddddddala|aladdddddddbddbdbdbddddddddddala|.aammmmmmmmbmmbbmmbmmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbddddddddddbbaaa...ala|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    peacocks: { pal: ['#1a1208', '#ffcd00', '#f5f5f2', '#f4f4f0', '#bebebb', '#1f9a5a', '#e8b923', '#1d428a', '#2a8ad6', '#46649f', '#10244c', '#142e61'],
      px: '.............aaaaaa.............|..........aaaabbbbaaaa..........|........aaabbbcddebbbaaa........|.......aabbcddddddddebbaa.......|......aabcddddaaaaddddebaa......|.....aabcddaaaffffaaaddebaa.....|....aabcddaffffffffffaddebaa....|...aabcddaffghhffghhffaddebaa...|...abcddafffghgffghgfffaddeba...|...abcddaffffggffggfffffadeba...|...abcdaffghhfffffghhfffadeba...|...abcdaffghgffiiffghgffadeba...|...abcddaffggfiiiifggffaddeba...|...abcdddaaffiiiiiiffaadddeba...|...abcdddddaaiiaiiiaadddddeba...|...abcdddddddaiiiiadddddddeba...|...abcddddddddaiiaddddddddeba...|...abcdddddddddaadddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjbbbjbjjjbbjjjjjjjjja..|aaahhhhhhhbhhhbhhhbhbhhhhhhhhaaa|akahhhhhhhbbhhbhhhbbhhhhhhhhhaka|akahhhhhhhbhhhbhhhbhhhhhhhhhhaka|.aalllllllbbblbbblbllllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbddddddddddbbaaa...aka|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    eagles: { pal: ['#1a1208', '#f4f4f0', '#cb2e47', '#c4122e', '#1b458f', '#153670', '#f2c230', '#7a4a22', '#5a3418', '#4466a3', '#0f264f', '#133064'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcddeeeeddaaaaeeddddeefba...|...abcddeeeeaabbbbaeddddeefba...|...abcddeeeabbbbbbbaddddeefba...|...abcddeeabbbabbbggadddeefba...|...abcddeeabbbbbbggggaddeefba...|...abcddeeabbbbbbbggagadeefba...|...abcddeeahbbbbbbbadaddeefba...|...abcddeeahhbbbbbaeddddeefba...|...abcddeeahihbbbbaeddddeefba...|...abcddeeeahhihhbaeddddeefba...|...abcddeeeahihhhhhaddddeefba...|...abcddeeeeahhhihhhadddeefba...|...abcddeeeedaaaaaaaddddeefba...|...abcddeeeeddddeeeeddddeefba...|...abcddeeeeddddeeeeddddeefba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjjbbjbjbjbbbjjjjjjjja..|aaaeeeeeeebeeebebebeeeeeeeeeeaaa|akaeeeeeeebebebbbebbeeeeeeeeeaka|akaeeeeeeebebebebebeeeeeeeeeeaka|.aallllllllbblblblbbbllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbddddddddddbbaaa...aka|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    sherwood: { pal: ['#1a1208', '#dd0000', '#3a7c44', '#1f6a2a', '#185321', '#a86a2a', '#d8d8d8', '#e8e8e8', '#f0d8a0', '#e32e2e', '#f4f4f0', '#7a0000', '#9b0000'],
      px: '................................|................................|.......aaaaaaaaaaaaaaaaaa.......|......aabbbbbbbbbbbbbbbbaa......|.....aabcddaaddddddddddebaa.....|....aabcddaffaddddddddddebaa....|...aabcddagaffaddddddddddebaa...|...abcdddagaafadddddddddddeba...|...abcdddagaaffadddddaddddeba...|...abcdddagadafaddddahadddeba...|...abcddaagaaafaaaaaaahaddeba...|...abcdabbabiiiiiiiiiiihadeba...|...abcddaagaaafaaaaaaahaddeba...|...abcdddagadafaddddahadddeba...|...abcdddagaaffadddddaddddeba...|...abcdddagaafadddddddddddeba...|...abcdddagaffadddddddddddeba...|...abcddddaffaddddddddddddeba...|...abcdddddaadddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjjkkjkjkjkkjjjjjjjjja..|aaabbbbbbbkbbbkbkbkbkbbbbbbbbaaa|alabbbbbbbbkbbkkkbkkbbbbbbbbbala|alabbbbbbbbbkbkkkbkbkbbbbbbbbala|.aammmmmmmkkmmkmkmkmkmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbddddddddddbbaaa...ala|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    lilywhites: { pal: ['#1a1208', '#f4f4f0', '#0f1b44', '#2f3d6b', '#132257', '#c8ccd8', '#f2c230', '#3aa83a', '#3d4a75', '#0a1330', '#0d183d'],
      px: '................................|..............aaaa..............|............aaabbaaa............|..........aaabbacbbaaa..........|........aaabbdabaecbbaaa........|......aaabbdeabbbaeecbbaaa......|....aaabbdaeeabfbaeeaecbbaaa....|...aabbdeabaeabfbaeabaeecbbaa...|...abdeeeabbaabfbaabbaeeeecba...|...abdeeeeabbabfbabbaeeeeecba...|...abdeeeeeabbbfbbbaeeeeeecba...|...abdeeeeeeabbgbbaeeeeeeecba...|...abdeeeeeeeagggaeeeeeeeecba...|...abdeeeeeeaaahaaaeeeeeeecba...|...abdeeeeeahhahahhaeeeeeecba...|...abdeeeeeeahhhhhaeeeeeeecba...|...abdeeeeeeeaahaaeeeeeeeecba...|...abdeeeeeeeeeaeeeeeeeeeecba...|...abdeeeeeeeeeeeeeeeeeeeecba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aiiiiiiibiiibibiibbiiiiiiiia..|aaaeeeeeeebeeebebebeeeeeeeeeeaaa|ajaeeeeeeebeeebbbebeeeeeeeeeeaja|ajaeeeeeeebeeebbbebeeeeeeeeeeaja|.aakkkkkkkbbbkbkbkkbbkkkkkkkkaa.|ajaaaaaaaaaaaaaaaaaaaaaaaaaaaaja|aja...aaabbeeeeeeeeeebbaaa...aja|aaa.....aabbbeeeeeebbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    skyblues: { pal: ['#1a1208', '#f4f4f0', '#6db3e4', '#59a9e0', '#4584af', '#e8b923', '#2a2a30', '#c8d0d8', '#45506b', '#1c2a4a', '#0f1729', '#141d34'],
      px: '................................|................................|..........aaaaaaaaaaaa..........|.......aaaabbbbbbbbbbaaaa.......|.....aaabbbcdddaadddebbbaaa.....|....aabbcdddddaffadddddebbaa....|...aabcddddddabbffaddddddebaa...|...abcddddddabbbbffaddddddeba...|...abcdddddabgbbbbffadddddeba...|...abcddddabbbbbbbbffaddddeba...|...abcdddabbbbbbbbbffaddddeba...|...abcdddagbbhabbbbffaddddeba...|...abcddddahhadabbbbfaddddeba...|...abcdddddaaddabbbbbaddddeba...|...abcdddddddddabbbbbaddddeba...|...abcddddddddabbbbbbaddddeba...|...abcdddddddddaaaaaadddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..aiiiiiiiibbiibbibbiiiiiiiiia..|aaajjjjjjjbjjjbjjjbjbjjjjjjjjaaa|akajjjjjjjbjbjjbjjbbjjjjjjjjjaka|akajjjjjjjbjbjjjbjbjbjjjjjjjjaka|.aallllllllbblbbllbblllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbddddddddddbbaaa...aka|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    tractors: { pal: ['#1a1208', '#f4f4f0', '#3570c7', '#1a5dbf', '#144995', '#26262b', '#d0202e', '#cfe8ff', '#f2c230', '#9a9aa2', '#437acb', '#0e3369', '#124186'],
      px: '................................|................................|...aaaaaaaaaaaaaaaaaaaaaaaaaa...|...abbbbbbbbbbbbbbbbbbbbbbbba...|...abcdddddddddaddddddddddeba...|...abcddddddddafadddddddddeba...|...abcdddddaaaafadddddddddeba...|...abcddddaggggggaddddddddeba...|...abcddddaghhhhgaaaaaddddeba...|...abcdddaaghhhhggggggaaddeba...|...abcddaggggggggggggggiadeba...|...abcddaggggggggggggggaddeba...|...abcddaffffaaaagggaffaddeba...|...abcdaffjjffaddaaffjffadeba...|...abcdafjjjffadddafjjjfadeba...|...abcdaffjjffaddddafffaddeba...|...abcddaffffaddddddaaadddeba...|...abcdddaaaadddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..akkkkkkkkbbkbbbkbbkkkkkkkkka..|aaadddddddbddddbddbdbddddddddaaa|aladdddddddbdddbddbbdddddddddala|aladddddddddbddbddbdbddddddddala|.aammmmmmmbbmmmbmmbbmmmmmmmmmaa.|alaaaaaaaaaaaaaaaaaaaaaaaaaaaala|ala...aaabbddddddddddbbaaa...ala|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
    tigers: { pal: ['#1a1208', '#f5a12d', '#37373a', '#1c1c1f', '#161618', '#6a3a0a', '#26262b', '#e07a9a', '#f4f4f0', '#f7b253', '#875919', '#ac7120'],
      px: '................................|...aaaaaaa..aaaaaaaa..aaaaaaa...|...abbbbba..abbbbbba..abbbbba...|...abcdebaaaabcddebaaaabcdeba...|...abcddebffbcddddebffbcddeba...|...abcdddfbbfddddddfbbfdddeba...|...abcddfbghbffffffbhgbfddeba...|...abcddfbbbbbbbbgbbbbbfddeba...|...abcddfbggbbbbbbbbggbfddeba...|...abcddfbbbbabbbbabbbbfddeba...|...abcddfbbgbbbbbbbbbgbfddeba...|...abcddfbbbbiiiiiibbbbfddeba...|...abcdddfbiiiiggiiiibfdddeba...|...abcddddfbiiihhiiibfddddeba...|...abcdddddfbbiiiibbfdddddeba...|...abcddddddfbbbbbbfddddddeba...|...abcdddddddffffffdddddddeba...|...abcddddddddddddddddddddeba...|...abcddddddddddddddddddddeba...|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..ajjjjjjjdjdjdddjjdjjjjjjjjja..|aaabbbbbbbdbdbbdbbdbdbbbbbbbbaaa|akabbbbbbbdddbbdbbdddbbbbbbbbaka|akabbbbbbbdbdbbdbbdbdbbbbbbbbaka|.aallllllldldlldlldldllllllllaa.|akaaaaaaaaaaaaaaaaaaaaaaaaaaaaka|aka...aaabbddddddddddbbaaa...aka|aaa.....aabbbddddddbbbaa.....aaa|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|...............aa...............|................................' },
  };
  // (7.6.21) os escudos dos 4 times reservas: o lobo do Papão, a onça-pintada (com 3 estrelas na faixa verde), a locomotiva de frente e o losango de 4 cores com a bola
  Object.assign(EMB_B, {
    papao: { pal: ['#06102a',  '#14285a',  '#ffd23a',  '#4aa8e0',  '#f6f6f2',  '#626a7a',  '#cfe8f8',  '#f0f0ea',  '#101014'],
      px: '................................|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..abbbbbbbbbbbbbbbbbbbbbbbbbba..|..abbbbbbbbbbbbbbbbbbbbbbbbbba..|..abbbbbbbcbbbbbcbbbbbcbbbbbba..|..abbbbbbcccbbbcccbbbcccbbbbba..|..abbbbbcccccbcccccbcccccbbbba..|..abbbbbbcbcbbbcbcbbbcbcbbbbba..|..abbbbbbbbbbbbbbbbbbbbbbbbbba..|..abdddeeedddeeedddeeedddeeeba..|..abdddeeedddeeedddeeedddeeeba..|..abdddeeedddeeedddeeedddeeeba..|..abdddeeedddebbbbdeeedddeeeba..|..abdddeeefdbbbggbbbfedddeeeba..|..abdddeeeffgggggggffedddeeeba..|..abdddeeefhfgggggfhfbdddeeeba..|..abdddeebfffffffffffbbddeeeba..|..aabddeebfffffffffffgbddeebaa..|...abddeebfciffgfficfgbddeeba...|...abddeebfffhhhhhfffgbddeeba...|...abddeebgffhhihhffggbddeeba...|...abddeebggfhhhhhfgggbddeeba...|...aabdeebbggfhhhfgggbbddebaa...|....abdeeebgggfffggggbdddeba....|....aabeeedbggggggggbedddbaa....|.....abeeeddbbbggbbbeedddba.....|.....aabeedddebbbbdeeeddbaa.....|......aabbdddeeedddeeebbaa......|.......aaabbdeeedddebbaaa.......|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|................................' },
    onca: { pal: ['#000000',  '#16161a',  '#ffd84a',  '#f2b81a',  '#c88a10',  '#d86a8a',  '#fff6e0',  '#3ab04a',  '#f6f6f2',  '#2a7a3a'],
      px: '.............aaaaaa.............|.........aaaaabbbbaaaaa.........|.......aaabbbbbcbbbbbbaaa.......|......aabbbbddddddddbbbbaa......|.....aabbcddddddddddddcbbaa.....|....aabbddddddddddddddddbbaa....|...aabbddddddddddddddddddbbaa...|..aabbddddddddddddddddddddbbaa..|..abbddddeeedddddddeeedddddbba..|.aabcddddefedddddddefedddddcbaa.|.abbddddddddddddddddddddddddbba.|.abbddddddddddbddbddddddddddbba.|.abdddddddbggddddddggbdddddddba.|aabdddddddhbgddddddgbhdddddddbaa|abbddddddddggddddddggddddddddbba|abbddddddddddddddddddddddddddbba|abcddddddbddddbbbdddddbddddddcba|abbdddddddddbdbbbddbdddddddddbba|aabddddddddddddgdddddddddddddbaa|.abddddddddbgggggggdbddddddddba.|.abbddddddddgggggggdddddddddbba.|.abbdddddddddgggggddddddddddbba.|.aabcddddddddddddddddddddddcbaa.|..abbddddddiddddiddddidddddbba..|..aabbjjjjiiijjiiijjiiijjjbbaa..|...aabbjjiiiiiiiiiiiiiiijbbaa...|....aabbjjijijjijijjijijbbaa....|.....aabbcjjjjjjjjjjjjcbbaa.....|......aabbbbjjjjjjjjbbbbaa......|.......aaabbbbbbcbbbbbaaa.......|.........aaaaabbbbaaaaa.........|.............aaaaaa.............' },
    locomotiva: { pal: ['#2a0608',  '#f2c230',  '#a8323f',  '#7a1f2b',  '#f6f6f2',  '#e8e8e2',  '#c9ced4',  '#2a4a6a',  '#ffe45a',  '#5a6068',  '#e0262e',  '#1c1c1f'],
      px: '................................|..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..|..abbbbbbbbbbbbbbbbbbbbbbbbbba..|..abcccccccccccccdddddddddddba..|..abccccccccccccddddddddddddba..|..abeeeeeeeeeeeeeeeeeeeeeeeeba..|..abeeeeeedeeeeddeedeeeeeeeeba..|..abeeeeeedeeedeeededeeeeeeeba..|..abeeeeeedeeedededddeeeeeeeba..|..abeeeeeedeeededededeeeeeeeba..|..abeeeeeedddeeddededeeeeeeeba..|..abeeeeeeeeeeeeeeeeeeeeeeeeba..|..abccccddddddddddddddddddddba..|..abcccdddddffddffddddddddddba..|..abccdddddffffdffffddddddddba..|..abcdddddddddddddddddddddddba..|..abdddddddgggggggggddddddddba..|..aabdddddgggggggggggddddddbaa..|...abdddddghhhgighhhgddddddba...|...abdddddghhhggghhhgddddddba...|...abdddddgggggggggggddddddba...|...abdddddgggggjgggggddddddba...|...aabddddgggggjgggggdddddbaa...|....abdddgggkgggggkgggddddba....|....aabdddldldddddldlddddbaa....|.....abddllllllllllllldddba.....|.....aabddddddddddddddddbaa.....|......aabbddddddddddddbbaa......|.......aaabbddddddddbbaaa.......|.........aaabbbbbbbbaaa.........|...........aaaaaaaaaa...........|................................' },
    quadricolor: { pal: ['#000000',  '#16161a',  '#1f8a3a',  '#f2c230',  '#ffffff',  '#e0262e',  '#f6f6f2'],
      px: '................................|..............aaaa..............|.............aabbaa.............|............aabcdbaa............|...........aabccddbaa...........|..........aabcccdddbaa..........|.........aabccccddddbaa.........|........aabcccccdddddbaa........|.......aabccccccddddddbaa.......|......aabcccccccdddddddbaa......|.....aabcccccbbbbbddddddbaa.....|....aabcccccbeebeebddddddbaa....|...aabcccccbeebbbeebddddddbaa...|..aabcccccbbeebbbeebbddddddbaa..|.aabccccccbbbeeeeebbbdddddddbaa.|.abcccccccbbeeeeeeebbddddddddba.|.abfffffffbeeeeeeeeebggggggggba.|.aabffffffbebbeeebbebgggggggbaa.|..aabffffffbbbeeebbbgggggggbaa..|...aabffffffbeebeebgggggggbaa...|....aabffffffbbbbbgggggggbaa....|.....aabffffffffggggggggbaa.....|......aabfffffffgggggggbaa......|.......aabffffffggggggbaa.......|........aabfffffgggggbaa........|.........aabffffggggbaa.........|..........aabfffgggbaa..........|...........aabffggbaa...........|............aabfgbaa............|.............aabbaa.............|..............aaaa..............|................................' },
  });
  Object.assign(EMB_B, EMB_A, EMB_EU);
  // ---- OS ESCUDOS DE FRANÇA, ALEMANHA E ITÁLIA: montados pixel a pixel (32x32) a partir do br de cada time: a forma com o contorno
  //   escuro e o aro, o desenho do fundo, a faixa com as letras e o símbolo do meio (11 x 11; '#' = cor do símbolo, '+' = detalhe)
  const SIMBOLOS = {
    sol: ['#....#....#', '.#..###..#.', '..#######..', '.##+###+##.', '###########', '####+++####', '.#########.', '..#######..', '.#..###..#.', '#....#....#'],
    montanha: ['....#......', '...#+#.....', '..#+++#..#.', '..#####.###', '.##########', '###########', '###########'],
    lhama: ['..##.......', '..###......', '..#+#......', '..###......', '..##.......', '..##.......', '..#######..', '..########.', '..#######..', '..#.#..#.#.', '..#.#..#.#.'],
    estrela: ['.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '...#####...', '..#######..', '..###.###..', '.###...###.', '.##.....##.'],
    coroa: ['#....#....#', '##..###..##', '###.###.###', '###########', '##+##+##+##', '###########', '###########'],
    torre: ['.....#.....', '.....#.....', '....###....', '....#.#....', '....###....', '...##.##...', '...#####...', '..##...##..', '..#######..', '.##.....##.', '##.......##'],
    leao: ['..##...##..', '.#########.', '###########', '##+#####+##', '###########', '###.###.###', '####+#+####', '.#########.', '..##+++##..', '...#####...', '....###....'],
    aguia: ['.....#.....', '....###....', '#...#+#...#', '##..###..##', '###.###.###', '###########', '.#########.', '...#####...', '....###....', '...##.##...', '..##...##..'],
    lis: ['.....#.....', '....###....', '....###....', '.#..###..#.', '###.###.###', '#.#######.#', '...#####...', '###########', '...#####...', '..#.###.#..', '.#...#...#.'],
    cruz: ['....###....', '....###....', '....###....', '###########', '###########', '###########', '....###....', '....###....', '....###....', '....###....', '....###....'],
    ancora: ['.....#.....', '....#+#....', '.....#.....', '..#######..', '.....#.....', '.....#.....', '#....#....#', '##...#...##', '.##..#..##.', '..#######..', '....###....'],
    castelo: ['#.#.....#.#', '###.#.#.###', '###.###.###', '###########', '####+++####', '###+++++###', '###+++++###', '###+++++###', '###########'],
    touro: ['#.........#', '##.......##', '.##.....##.', '..#######..', '.#########.', '..#+###+#..', '...#####...', '...#####...', '...#+#+#...', '....###....'],
    lobo: ['#.........#', '##.......##', '###.....###', '#+#######+#', '###########', '.##+###+##.', '..#######..', '...#####...', '....#+#....', '.....#.....'],
    raio: ['......####.', '.....####..', '....####...', '...####....', '..########.', '.......##..', '......##...', '.....##....', '....##.....', '...##......', '..#........'],
    barco: ['.....#.....', '.....##....', '.....###...', '.....####..', '.....#####.', '.....#.....', '###########', '.#########.', '..#######..', '.+.+.+.+.+.'],
    cabra: ['##.......##', '.##.....##.', '..##...##..', '...#####...', '..#######..', '..#+###+#..', '...#####...', '...#####...', '....###....', '....#+#....', '....+++....'],
    cavalo: ['....##.....', '...####....', '..######...', '.###+####..', '#########..', '########...', '...#####...', '...######..', '...#######.', '...########', '...########'],
    galo: ['...#.......', '..###......', '..#+##.....', '.####......', '..###...###', '..####.###.', '..########.', '...######..', '....####...', '.....#.#...', '....##.##..'],
    cao: ['##.......##', '###.....###', '.#########.', '.##+###+##.', '.#########.', '..##+++##..', '..#+++++#..', '...#####...'],
    peixe: ['...######..', '#.########.', '###+#######', '###########', '#.########.', '...######..'],
    arminho: ['.....#.....', '....###....', '...#.#.#...', '.....#.....', '....###....', '...#####...', '..#######..', '..###.###..', '.###...###.', '.##.....##.'],
    cegonha: ['....##.....', '...####....', '...##+###..', '....##.....', '...####....', '..######...', '.########..', '..#######..', '....#.#....', '....#.#....', '....#.#....'],
    picareta: ['##.......##', '###.....###', '.###...###.', '..###.###..', '...#####...', '....###....', '...#####...', '..##...##..', '.##.....##.', '##.......##'],
    folha: ['......####.', '....######.', '...#######.', '..########.', '..###+####.', '.###+####..', '.##+####...', '.#+####....', '+#####.....', '+..........'],
    chifres: ['#.#.#.#.#.#', '#.#.#.#.#.#', '###.###.###', '.###...###.', '.##.....##.', '..#######..', '...#####...', '..#######..', '...#####...'],
    pinheiro: ['.....#.....', '....###....', '...#####...', '....###....', '...#####...', '..#######..', '...#####...', '..#######..', '.#########.', '.....#.....', '.....#.....'],
    pinha: ['.....#.....', '....###....', '...#+#+#...', '...##+##...', '..#+#+#+#..', '..##+#+##..', '..#+#+#+#..', '...##+##...', '...#+#+#...', '....###....'],
    roda: ['...#####...', '..#..#..#..', '.#...#...#.', '#.#..#..#.#', '#..#.#.#..#', '#####+#####', '#..#.#.#..#', '#.#..#..#.#', '.#...#...#.', '..#..#..#..', '...#####...'],
    martelo: ['.#######...', '.#######...', '.#######...', '....##.....', '....##.....', '....##.....', '....##.....', '....##.....', '....##.....', '...####....'],
    letraW: ['#.........#', '#.........#', '#....#....#', '#...###...#', '#..##.##..#', '#.##...##.#', '###.....###', '##.......##'],
    ondas: ['.##...##...', '#..#.#..#.#', '....#....#.', '...........', '.##...##...', '#..#.#..#.#', '....#....#.', '...........', '.##...##...', '#..#.#..#.#'],
    serpente: ['...####....', '..#+##+#...', '..######...', '...####....', '....###....', '...###.....', '..###......', '..####.....', '...#####...', '.....####..', '......###..', '....####...'],
    vulcao: ['....#.#....', '...#.#.#...', '....###....', '....+#+....', '...#####...', '..#######..', '.#########.', '###########'],
    diabo: ['#.........#', '##.......##', '.##.....##.', '..#######..', '.#########.', '.##+###+##.', '.#########.', '..##+++##..', '...#####...', '....###....', '.....#.....'],
    letraJ: ['..#######..', '..#######..', '.....##....', '.....##....', '.....##....', '.....##....', '##...##....', '##...##....', '.######....', '..####.....'],
    deusa: ['...####....', '..######...', '.########..', '.####+###..', '..#######..', '...#####...', '..####.....', '.#####.....', '#######....'],
    zebra: ['..##.......', '.####......', '##+###.....', '#######....', '.#+#+##....', '..#+#+##...', '...#+#+##..', '....#+#+#..', '.....####..'],
    ilha: ['....#..#...', '...#####...', '....##.....', '....#......', '...###.....', '.#######...', '##########.', '+.+.+.+.+.+'],
    grifo: ['...##......', '..####.....', '.##+##.##..', '.#####.###.', '..########.', '..#######..', '..######...', '...#####...', '..##..##...', '.##....##..'],
    leaoalado: ['#.........#', '##.#####.##', '###########', '###+###+###', '.#########.', '..###+###..', '...#####...', '....###....'],
    passaro: ['...###.....', '..##+##....', '..#####+...', '...####....', '..#######..', '.#########.', '..########.', '...#####...', '....#.#....', '...##.##...'],
  };
  const FONTE3x5 = {
    A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..', G: '.##|#..|#.#|#.#|.##',
    H: '#.#|#.#|###|#.#|#.#', I: '###|.#.|.#.|.#.|###', J: '..#|..#|..#|#.#|.#.', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###', M: '#.#|###|###|#.#|#.#', N: '##.|#.#|#.#|#.#|#.#',
    O: '.#.|#.#|#.#|#.#|.#.', P: '##.|#.#|##.|#..|#..', Q: '.#.|#.#|#.#|##.|.##', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###',
    V: '#.#|#.#|#.#|#.#|.#.', W: '#.#|#.#|###|###|#.#', X: '#.#|#.#|.#.|#.#|#.#', Y: '#.#|#.#|.#.|.#.|.#.', Z: '###|..#|.#.|#..|###' };
  const pixLetra = (ch, x, y) => { const s = FONTE3x5[ch]; return !!s && s.split('|')[y][x] === '#'; };
  const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const lumi = (h) => { const [r, g, b] = hexRGB(h); return 0.299 * r + 0.587 * g + 0.114 * b; };
  const distC = (a, b) => { const A = hexRGB(a), B = hexRGB(b); return Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) + Math.abs(A[2] - B[2]); };
  function gerarBrasao(B) {
    const N = 32, cx = 15.5, f = B.f || 'escudo', c0 = B.c[0], c1 = B.c[1] || c0, c2 = B.c[2] || c1;
    const dentro = (x, y) => {
      const px = x + 0.5, py = y + 0.5, dx = Math.abs(px - 16);
      if (f === 'redondo') return (px - 16) ** 2 + (py - 16) ** 2 <= 14.6 ** 2;
      if (f === 'oval') return ((px - 16) / 12.6) ** 2 + ((py - 16) / 14.8) ** 2 <= 1;
      if (f === 'losango') return dx / 15 + Math.abs(py - 16) / 15.4 <= 1;
      if (f === 'quadrado') return px >= 3 && px <= 29 && py >= 3 && py <= 29 && !((dx > 11) && (py < 5 || py > 27));
      if (py < 2 || py > 30.6) return false;                                       // escudo: reto em cima, ponta embaixo
      if (py < 17) return dx <= 13;
      const t = (py - 17) / 13.6; return dx <= 13 * Math.sqrt(Math.max(0, 1 - t * t));
    };
    const M = [];
    for (let y = 0; y < N; y++) { M.push([]); for (let x = 0; x < N; x++) M[y].push(dentro(x, y) ? 1 : 0); }
    const erodir = (A) => A.map((ln, y) => ln.map((v, x) => (v && y > 0 && y < N - 1 && x > 0 && x < N - 1 && A[y - 1][x] && A[y + 1][x] && A[y][x - 1] && A[y][x + 1] ? 1 : 0)));
    const M1 = erodir(M), M2 = erodir(M1);
    const fundo = (x, y) => {
      const p = B.p || 'liso';
      if (p === 'listras') return Math.floor((x - 1) / 3) % 2 ? c1 : c0;
      if (p === 'aros') return Math.floor((y - 1) / 3) % 2 ? c1 : c0;
      if (p === 'metade') return x < 16 ? c0 : c1;
      if (p === 'faixa') return Math.abs(x - y) <= 3 ? c1 : c0;
      if (p === 'diagonal') return x + y > 31 ? c1 : c0;
      if (p === 'vfaixa') { const d = Math.abs(x + 0.5 - 16); return d <= 3.5 ? c1 : d <= 4.5 ? c2 : c0; }
      if (p === 'cruz') return Math.abs(x + 0.5 - 16) <= 2.5 || Math.abs(y + 0.5 - 17) <= 2.5 ? c1 : c0;
      if (p === 'quartos') return (x < 16) !== (y < 16) ? c1 : c0;
      if (p === 'losangos') return (Math.floor((x + y) / 4) + Math.floor((x - y + 64) / 4)) % 2 ? c1 : c0;
      return c0;
    };
    const G = [];                                                                     // a cor de cada pixel (null = transparente)
    for (let y = 0; y < N; y++) { G.push([]); for (let x = 0; x < N; x++) G[y].push(!M[y][x] ? null : !M1[y][x] ? '#1a1208' : !M2[y][x] ? c2 : fundo(x, y)); }
    const L = (B.l || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3), sim = SIMBOLOS[B.s];
    const sc = B.sc || (lumi(c0) < 110 ? '#f4f4f0' : '#1c1c1f'), sc2 = lumi(sc) > 140 ? '#1c1c1f' : '#f4f4f0';
    const pinta = (x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N && M2[y][x]) G[y][x] = c; };
    const contorno = (pts, c) => {                                                     // borda de 1 pixel quando o símbolo some no fundo
      const S = new Set(pts.map(([x, y]) => x + ',' + y));
      for (const [x, y] of pts) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + dx, Y = y + dy; if (S.has(X + ',' + Y) || X < 0 || Y < 0 || X >= N || Y >= N || !M2[Y][X]) continue;
        if (distC(G[Y][X], c) < 150) G[Y][X] = lumi(c) > 140 ? '#1a1208' : '#f4f4f0';
      }
    };
    if (!sim) {                                                                       // sem símbolo: as letras grandes (2x) no meio
      const W = L.length * 6 + (L.length - 1) * 2, x0 = Math.round(16 - W / 2), y0 = 11, pts = [];
      for (let i = 0; i < L.length; i++) for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 3; xx++) if (pixLetra(L[i], xx, yy))
        for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pts.push([x0 + i * 8 + xx * 2 + a, y0 + yy * 2 + b]);
      const cl = B.sc || (lumi(c0) < 110 ? '#f2c230' : '#1c1c1f');
      contorno(pts, cl); for (const [x, y] of pts) pinta(x, y, cl);
    } else {
      const yB = f === 'escudo' ? 5 : f === 'losango' ? 9 : 6, cb = c2 === c0 ? c1 : c2, cl = lumi(cb) > 140 ? '#1c1c1f' : '#f4f4f0';
      for (let y = yB; y < yB + 7; y++) for (let x = 0; x < N; x++) pinta(x, y, cb);    // a faixa das letras
      const W = L.length * 4 - 1, x0 = Math.round(16 - W / 2);
      for (let i = 0; i < L.length; i++) for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 3; xx++) if (pixLetra(L[i], xx, yy)) pinta(x0 + i * 4 + xx, yB + 1 + yy, cl);
      const h = sim.length, w = sim[0].length, sx = Math.round(16 - w / 2), sy = yB + 8 + Math.max(0, Math.floor((11 - h) / 2)) + (f === 'escudo' ? 1 : 0), pts = [], det = [];
      sim.forEach((ln, yy) => { for (let xx = 0; xx < w; xx++) { if (ln[xx] === '#') pts.push([sx + xx, sy + yy]); else if (ln[xx] === '+') det.push([sx + xx, sy + yy]); } });
      contorno(pts.concat(det), sc);
      for (const [x, y] of pts) pinta(x, y, sc);
      for (const [x, y] of det) pinta(x, y, sc2);
    }
    const pal = [], ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const px = G.map((ln) => ln.map((c) => { if (!c) return '.'; let i = pal.indexOf(c); if (i < 0) { i = pal.length; pal.push(c); } return ABC[i]; }).join('')).join('|');
    return { pal, px };
  }
  if (LB) for (const s in LB.SIMBOLOS) if (!SIMBOLOS[s]) SIMBOLOS[s] = LB.SIMBOLOS[s];   // (8.1.14) os símbolos das segundas divisões (martelos, cisne, trem...)
  for (const t of TIMES_FR.concat(TIMES_DE, TIMES_IT, TIMES_AR, TIMES_CL, TIMES_BO, TIMES_CO, TIMES_B, TIMES_B_C)) if (t.br && !EMB_B[t.k]) EMB_B[t.k] = gerarBrasao(t.br);
  const ARTES = {};
  function arte(k) {                                                       // o canvas 32x32 do emblema (desenhado uma vez só)
    if (ARTES[k]) return ARTES[k];
    const E = EMB_B[k], cv = document.createElement('canvas'); cv.width = cv.height = 32;
    const g = cv.getContext('2d');
    if (E) { const L = E.px.split('|'), ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
      L.forEach((ln, y) => { for (let x = 0; x < ln.length; x++) { const c = ln[x]; if (c !== '.') { g.fillStyle = E.pal[ABC.indexOf(c)]; g.fillRect(x, y, 1, 1); } } }); }
    else { const F = TIME_DE[k]; if (F && typeof desenharEmblema === 'function') desenharEmblema(g, 2, 2, 28, 28, F.emblemaSimples); }   // times das copas: o escudo simples do motor
    return (ARTES[k] = cv);
  }
  const urlArte = (k) => { const c = arte(k); return c.__url || (c.__url = c.toDataURL()); };

  // ============================================================================================ OS TIMES MENORES DAS COPAS
  //   Para completar a Copa Estadual (4 times) e a Copa Regional (8 times): clubes do interior inventados, mais fracos.
  const PEQUENOS = [
    ['Atlético Riacho Fundo', 'ARF', '#2f6f3a', '#f2c230'], ['União do Vale', 'UDV', '#1f4a8a', '#f4f4f0'], ['EC Barro Branco', 'EBB', '#8a5a2b', '#f4f4f0'],
    ['Sertanejo FC', 'SFC', '#c86a1a', '#1c1c1f'], ['Real Pedra Lisa', 'RPL', '#5a2a7a', '#f2c230'], ['Grêmio Sol Nascente', 'GSN', '#e8742a', '#1f2a44'],
    ['Operário Pé-Vermelho', 'OPV', '#a8201a', '#f4f4f0'], ['Juventude da Várzea Grande', 'JVG', '#127a3a', '#f2c230'], ['Esporte Clube Lagoa Seca', 'ELS', '#3a9ad8', '#1c1c1f'],
    ['Ferrinho FC', 'FFC', '#55595f', '#f2c230'], ['Associação Morro Alto', 'AMA', '#1c1c1f', '#e8742a'], ['Ypiranguinha EC', 'YEC', '#f4f4f0', '#a8201a'],
    ['Cruzeirinho do Sul', 'CDS', '#1d4fa0', '#f4f4f0'], ['Tupi das Águas', 'TDA', '#2a8a8a', '#f4f4f0'], ['Comercial da Serra', 'CMS', '#7a1f2b', '#e8c27a'],
    ['Palmeirinha do Brejo', 'PDB', '#1f8a3a', '#f4f4f0'], ['Vasquinho da Praia', 'VDP', '#f4f4f0', '#1c1c1f'], ['Botinha FC', 'BFC', '#1c1c1f', '#f4f4f0'],
  ].map(([nome, sigla, c1, c2], i) => {
    const forca = 4.6 + ((i * 7) % 9) * 0.09;                                // (7.4.4) de 4,6 a 5,3 (antes 5,6 a 6,3): abaixo do Brasileirão B
    return { k: 'pq' + i, nome, sigla, pequeno: true, formacao: ['4-4-2', '5-3-2', '4-3-3'][i % 3], tatica: ['contra', 'retranca', 'aerea'][i % 3], estilo: 'Time do interior: muita vontade e pouca técnica.',
      tecnico: ['Seu Juca', 'Professor Didi', 'Seu Tonico', 'Dona Lurdes', 'Mister Peixoto', 'Seu Zequinha'][i % 6], estrelas: 1,
      uni: [c1, c2, c2, c1, c1, c2, '#f2c230'], uni2: [c2, c1, c1, c2, c2, c1, '#1c1c1f'], setores: { gk: forca, def: forca, mid: forca, fwd: forca - 0.1 },
      emblemaSimples: { forma: ['escudo', 'circulo', 'losango'][i % 3], cor1: c1, cor2: c2, letras: sigla.slice(0, 2) } };
  });
  let mundoG = 'M';                                                      // (8.23.0) o mundo que vale agora: 'M' (masculino) ou 'F' (feminino). Só o definirGenero mexe
  const TIME_DE = {}; for (const t of TIMES_B.concat(TIMES_C, TIMES_A, TIMES_ES, TIMES_EN, TIMES_FR, TIMES_DE, TIMES_IT, TIMES_AR, TIMES_CL, TIMES_BO, TIMES_CO, TIMES_B_C, PEQUENOS)) TIME_DE[t.k] = t;

  // ============================================================================================ HABILIDADES E ELENCOS
  const HABS = ['defesa', 'desarme', 'forca', 'resistencia', 'recuperacao', 'velocidade', 'chute', 'efeito', 'passe', 'cruzamento', 'drible', 'dominio', 'cabeceio', 'finalizacao', 'goleiro'];
  const VIES = {
    GK: { goleiro: 2, defesa: 0, drible: -2, finalizacao: -3, chute: -1, cabeceio: -1 },
    DEF: { defesa: 1, desarme: 1, cabeceio: 1, finalizacao: -1, drible: -1, goleiro: -5 },
    MID: { passe: 1, drible: 1, resistencia: 1, goleiro: -5 },
    FWD: { finalizacao: 1, chute: 1, velocidade: 1, defesa: -1, desarme: -1, goleiro: -5 },
  };
  const CONTA = {
    GK: { goleiro: 4, dominio: 1, passe: 1, forca: 1, defesa: 1, resistencia: 1 },
    DEF: { defesa: 2, desarme: 2, cabeceio: 1, forca: 1, velocidade: 1, resistencia: 1, passe: 1, dominio: 1 },
    MID: { passe: 2, drible: 1, dominio: 1, resistencia: 1, cruzamento: 1, defesa: 1, chute: 1, velocidade: 1 },
    FWD: { finalizacao: 2, chute: 1, velocidade: 1, drible: 1, dominio: 1, cabeceio: 1, efeito: 1, forca: 1 },
  };
  function mediaPos(hab, pos) { const W = CONTA[pos] || CONTA.MID; let s = 0, n = 0; for (const k in W) { s += (hab[k] != null ? hab[k] : 5) * W[k]; n += W[k]; } return s / n; }
  function gerarHab(alvo, pos, sem) {
    const r = rndDe(sem), V = VIES[pos] || {}, h = {};
    for (const n of HABS) h[n] = alvo + (V[n] || 0) * 0.8 + (r() - 0.5) * 2.0;
    for (let it = 0; it < 3; it++) { const dlt = alvo - mediaPos(h, pos); for (const n of HABS) h[n] = clampN(h[n] + dlt, 1, 10); }
    for (const n of HABS) h[n] = r1(h[n]);
    return h;
  }
  // os papéis das 11 posições de cada formação (as mesmas linhas do motor: FORMACOES[f].linhas[10])
  const LINHAS11 = { '4-4-2': [4, 4, 2], '4-3-3': [4, 3, 3], '5-3-2': [5, 3, 2], '3-5-2': [3, 5, 2], '4-2-3-1': [4, 2, 3, 1], '4-1-2-1-2': [4, 1, 2, 1, 2], '3-4-3': [3, 4, 3] };
  const papeis11 = (f) => { const L = LINHAS11[f] || LINHAS11['4-4-2'], r = ['GK']; L.forEach((m, li) => { for (let i = 0; i < m; i++) r.push(li === 0 ? 'DEF' : li === L.length - 1 ? 'FWD' : 'MID'); }); return r; };
  const LINHAS6 = { '4-4-2': [2, 2, 2], '4-3-3': [2, 1, 3], '5-3-2': [3, 2, 1], '3-5-2': [2, 3, 1], '4-2-3-1': [2, 1, 2, 1], '4-1-2-1-2': [2, 1, 1, 2], '3-4-3': [1, 3, 2] };   // (7.6.9) os mesmos de FORMACOES (jogo.js)
  const papeis7 = (f) => { const L = LINHAS6[f] || LINHAS6['4-4-2'], r = ['GK']; L.forEach((m, li) => { for (let i = 0; i < m; i++) r.push(li === 0 ? 'DEF' : li === L.length - 1 ? 'FWD' : 'MID'); }); return r; };
  // nomes dos jogadores: nome + sobrenome ou apelido (sorteados pela semente do time; ninguém se repete)
  const PRIMEIROS = ['Thiago', 'Rodrigo', 'Matheus', 'Lucas', 'Caio', 'Diego', 'Renan', 'Igor', 'Vitor', 'Wesley', 'Gustavo', 'Bruno', 'Ítalo', 'Jefferson', 'Fabrício', 'Alan', 'Danilo', 'Everton',
    'Henrique', 'Jonas', 'Kauã', 'Leandro', 'Marlon', 'Nícolas', 'Otávio', 'Pedro', 'Rafael', 'Samuel', 'Tiago', 'Ulisses', 'Valdir', 'Wellington', 'Yuri', 'Anderson', 'Breno', 'Cristiano', 'Douglas',
    'Emerson', 'Felipe', 'Gabriel', 'Hugo', 'Jean', 'Luan', 'Maicon', 'Natan', 'Patrick', 'Ruan', 'Sandro', 'Talles', 'Vinícius', 'Wagner', 'Adriano', 'Murilo', 'Rogério', 'Elias', 'Tássio'];
  const SOBRENOMES = ['Rocha', 'Barros', 'Teixeira', 'Moura', 'Siqueira', 'Lemos', 'Freitas', 'Prado', 'Viana', 'Sampaio', 'Coutinho', 'Araújo', 'Queiroz', 'Bezerra', 'Tavares', 'Aguiar', 'Pacheco',
    'Brandão', 'Cardoso', 'Dantas', 'Esteves', 'Farias', 'Galvão', 'Holanda', 'Leal', 'Macedo', 'Nogueira', 'Paiva', 'Rangel', 'Salgado', 'Toledo', 'Vasconcelos', 'Xavier', 'Medeiros', 'Peixoto', 'Bastos'];
  const APELIDOS = ['Biel', 'Juninho Pé', 'Tchê', 'Pimpa', 'Dodô Bala', 'Neguinho', 'Careca', 'Tatá', 'Mineiro', 'Baiano', 'Cabeção', 'Fumaça', 'Gringo', 'Paulistinha', 'Nenê', 'Chicão', 'Tuta',
    'Dedé', 'Zé Mário', 'Lelo', 'Bolinha', 'Cocada', 'Pirulito', 'Formiga', 'Pitbull', 'Galego', 'Sapinho', 'Capixaba', 'Russo', 'Bibi', 'Tico', 'Guga'];
  // (7.5.2) os nomes dos times da Espanha e da Inglaterra (inventados: nome + sobrenome comuns de cada país; na Inglaterra também
  //   os estrangeiros, como na liga de verdade)
  const NOMES_PAIS = {
    ES: { p: ['Álvaro', 'Iker', 'Unai', 'Pablo', 'Sergio', 'Javier', 'Adrián', 'Rubén', 'Mikel', 'Jorge', 'Íñigo', 'Raúl', 'Marcos', 'Hugo', 'Gonzalo', 'Víctor', 'Jaime', 'Óscar',
        'Aitor', 'Alejandro', 'Borja', 'Dani', 'Fran', 'Jesús', 'Joan', 'Pau', 'Nacho', 'Rafa', 'Santi', 'Toni', 'Asier', 'Eneko', 'Julen', 'Alberto', 'Carlos', 'Mario', 'Manu', 'Iván',
        'Xabier', 'Ander', 'Gorka', 'Martín', 'Lucas', 'Enzo', 'Facundo', 'Mateo', 'Thiago', 'Brahim', 'Youssef', 'Moussa'],
      s: ['García', 'Martínez', 'López', 'Sánchez', 'Pérez', 'Gómez', 'Fernández', 'Ruiz', 'Díaz', 'Moreno', 'Muñoz', 'Álvarez', 'Romero', 'Navarro', 'Torres', 'Domínguez', 'Gil',
        'Vázquez', 'Serrano', 'Ramírez', 'Blanco', 'Molina', 'Morales', 'Ortega', 'Delgado', 'Castro', 'Ortiz', 'Rubio', 'Marín', 'Sanz', 'Iglesias', 'Medina', 'Garrido', 'Cortés',
        'Castillo', 'Lozano', 'Guerrero', 'Cano', 'Prieto', 'Méndez', 'Calvo', 'Gallego', 'Vidal', 'León', 'Herrera', 'Márquez', 'Peña', 'Cabrera', 'Campos', 'Vega', 'Fuentes',
        'Carrasco', 'Caballero', 'Reyes', 'Nieto', 'Aguirre', 'Etxeberria', 'Arrieta', 'Goikoetxea', 'Larrañaga', 'Olabarria', 'Iturbe', 'Mendizábal'],
      a: ['Chema', 'Kiko', 'Lolo', 'Juanma', 'Chus', 'Rober', 'Fede', 'Tito', 'Pichu', 'Josete', 'Tonete', 'Moi', 'Charly', 'Nano', 'Rulo', 'Chechu', 'Txema', 'Kuko'], pa: 0.14 },
    EN: { p: ['Jack', 'Harry', 'Oliver', 'George', 'Charlie', 'James', 'Thomas', 'Jacob', 'Alfie', 'Callum', 'Connor', 'Kyle', 'Liam', 'Ryan', 'Ben', 'Sam', 'Joe', 'Lewis', 'Jordan',
        'Jamie', 'Tyrone', 'Dominic', 'Ethan', 'Mason', 'Aaron', 'Reece', 'Luke', 'Danny', 'Jake', 'Theo', 'Max', 'Archie', 'Freddie', 'Noah', 'Lucas', 'Mateo', 'Kai', 'Ibrahim',
        'Yusuf', 'Moussa', 'Kwame', 'Emeka', 'Jonas', 'Lars', 'Sven', 'Diogo', 'Rodrigo', 'Bruno', 'Pierre', 'Youri', 'Mikkel', 'Niko'],
      s: ['Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson', 'Johnson', 'Davies', 'Robinson', 'Wright', 'Thompson', 'Evans', 'Roberts', 'Green', 'Hall', 'Wood', 'Jackson',
        'Clarke', 'Turner', 'Hill', 'Cooper', 'Ward', 'Morris', 'Moore', 'Clark', 'Lee', 'King', 'Baker', 'Harrison', 'Morgan', 'Allen', 'Scott', 'Phillips', 'Watson', 'Parker',
        'Price', 'Bennett', 'Young', 'Griffiths', 'Mitchell', 'Kelly', 'Cook', 'Carter', 'Richardson', 'Bailey', 'Collins', 'Bell', 'Murphy', 'Miller', 'Cox', 'Khan', 'Okafor',
        'Mensah', 'Diallo', 'Andersen', 'Lindqvist', 'Ferreira', 'Murray', "O'Brien", 'McCarthy', 'Doyle', 'Byrne', 'Van Dijkstra', 'Moreau', 'Kowalski', 'Haugen'],
      a: [], pa: 0 },
    FR: { p: ['Lucas', 'Hugo', 'Théo', 'Nathan', 'Maxime', 'Antoine', 'Julien', 'Romain', 'Kevin', 'Florian', 'Bastien', 'Clément', 'Adrien', 'Valentin', 'Quentin', 'Mathis', 'Enzo',
        'Rayan', 'Yanis', 'Bilal', 'Moussa', 'Ibrahima', 'Mamadou', 'Ousmane', 'Kylian', 'Warren', 'Désiré', 'Jean-Clair', 'Benjamin', 'Lilian', 'Aurélien', 'Dayot', 'Loïc', 'Malo',
        'Gaëtan', 'Corentin', 'Thibault', 'Jordan', 'Sofiane', 'Amine', 'Naël', 'Ismaël', 'Wilfried', 'Steve', 'Rémi', 'Pierre', 'Victor', 'Arthur', 'Eliesse', 'Bradley'],
      s: ['Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'David', 'Bertrand',
        'Roux', 'Vincent', 'Fournier', 'Morel', 'Girard', 'André', 'Mercier', 'Dupont', 'Lambert', 'Bonnet', 'François', 'Martinez', 'Legrand', 'Garnier', 'Faure', 'Rousseau', 'Blanc',
        'Guérin', 'Muller', 'Henry', 'Roussel', 'Nicolas', 'Perrin', 'Morin', 'Mathieu', 'Clément', 'Gauthier', 'Dumont', 'Lopez', 'Fontaine', 'Chevalier', 'Robin', 'Diallo', 'Traoré',
        'Koné', 'Camara', 'Cissé', 'Touré', 'Sissoko', 'Kanté', 'Mendy', 'Gomis', 'Bakayoko', 'Benali', 'Haddad', 'Le Goff', 'Le Bihan', 'Kerjean'],
      a: [], pa: 0 },
    DE: { p: ['Lukas', 'Leon', 'Jonas', 'Finn', 'Felix', 'Maximilian', 'Paul', 'Elias', 'Niklas', 'Tim', 'Julian', 'Florian', 'Kevin', 'Marco', 'Sebastian', 'Tobias', 'Jannik',
        'Kai', 'Leroy', 'Serge', 'Joshua', 'Florian', 'Robin', 'Nico', 'Mats', 'Thilo', 'Benjamin', 'Moritz', 'Timo', 'Lennart', 'Malik', 'Emre', 'Yusuf', 'Kerem', 'Denis', 'Marius',
        'Jamal', 'Karim', 'Dominik', 'Oliver', 'Manuel', 'Alexander', 'Christoph', 'Philipp', 'Jonathan', 'Luca', 'Ilkay', 'Armel', 'Jeremie', 'Ansgar'],
      s: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann', 'Schäfer', 'Koch', 'Bauer', 'Richter', 'Klein', 'Wolf', 'Schröder',
        'Neumann', 'Schwarz', 'Zimmermann', 'Braun', 'Krüger', 'Hofmann', 'Hartmann', 'Lange', 'Schmitt', 'Werner', 'Schmitz', 'Krause', 'Meier', 'Lehmann', 'Schmid', 'Schulze',
        'Maier', 'Köhler', 'Herrmann', 'König', 'Walter', 'Mayer', 'Huber', 'Kaiser', 'Fuchs', 'Peters', 'Lang', 'Scholz', 'Möller', 'Weiß', 'Jung', 'Hahn', 'Vogel', 'Friedrich',
        'Keller', 'Günther', 'Frank', 'Berger', 'Winkler', 'Roth', 'Beck', 'Lorenz', 'Baumann', 'Yilmaz', 'Öztürk', 'Kowalczyk', 'Nowak', 'Petrović', 'Asante', 'Okoye'],
      a: [], pa: 0 },
    IT: { p: ['Alessandro', 'Lorenzo', 'Matteo', 'Andrea', 'Gabriele', 'Riccardo', 'Davide', 'Federico', 'Francesco', 'Marco', 'Giacomo', 'Nicolò', 'Simone', 'Luca', 'Stefano',
        'Daniele', 'Giorgio', 'Pietro', 'Tommaso', 'Edoardo', 'Filippo', 'Manuel', 'Mattia', 'Christian', 'Gianluca', 'Leonardo', 'Samuele', 'Alberto', 'Emanuele', 'Giovanni',
        'Salvatore', 'Domenico', 'Vincenzo', 'Raffaele', 'Ciro', 'Gennaro', 'Antonio', 'Fabio', 'Roberto', 'Paolo', 'Sandro', 'Rafael', 'Lautaro', 'Nicolás', 'Dusan', 'Teun',
        'Hakan', 'Mehdi', 'Youssef', 'Adama'],
      s: ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'De Luca', 'Mancini', 'Costa', 'Giordano',
        'Rizzo', 'Lombardi', 'Moretti', 'Barbieri', 'Fontana', 'Santoro', 'Mariani', 'Rinaldi', 'Caruso', 'Ferrara', 'Galli', 'Martini', 'Leone', 'Longo', 'Gentile', 'Martinelli',
        'Vitale', 'Lombardo', 'Serra', 'Coppola', 'De Santis', "D'Angelo", 'Marchetti', 'Parisi', 'Villa', 'Conte', 'Ferraro', 'Ferri', 'Fabbri', 'Bianco', 'Marini', 'Grasso',
        'Valentini', 'Messina', 'Sala', 'De Angelis', 'Gatti', 'Pellegrini', 'Palumbo', 'Sanna', 'Farina', 'Rizzi', 'Monti', 'Cattaneo', 'Morelli', 'Amato', 'Silvestri'],
      a: ['Totò', 'Pippo', 'Gigi', 'Beppe', 'Ciccio', 'Tonino', 'Peppino', 'Nando', 'Sasà', 'Lele', 'Bobo', 'Ninni'], pa: 0.08 },
    AR: { p: ['Santiago', 'Mateo', 'Facundo', 'Nicolás', 'Lautaro', 'Franco', 'Agustín', 'Tomás', 'Gonzalo', 'Matías', 'Ezequiel', 'Leandro', 'Maximiliano', 'Lucas',
        'Emiliano', 'Juan Ignacio', 'Rodrigo', 'Exequiel', 'Thiago', 'Valentín', 'Bruno', 'Federico', 'Joaquín', 'Ramiro', 'Cristian', 'Nahuel', 'Gastón', 'Lisandro', 'Marcos',
        'Enzo', 'Alexis', 'Claudio', 'Germán', 'Hernán', 'Ignacio', 'Julián', 'Kevin', 'Milton', 'Brian', 'Braian', 'Walter', 'Ulises', 'Pablo', 'Diego', 'Martín', 'Gabriel'],
      s: ['González', 'Rodríguez', 'Fernández', 'López', 'Martínez', 'Pérez', 'Gómez', 'Díaz', 'Sosa', 'Romero', 'Álvarez', 'Benítez', 'Acosta', 'Medina', 'Herrera',
        'Suárez', 'Aguirre', 'Giménez', 'Molina', 'Castro', 'Ortiz', 'Silva', 'Ledesma', 'Quiroga', 'Ojeda', 'Paredes', 'Ponce', 'Godoy', 'Villalba', 'Cabral', 'Coronel',
        'Báez', 'Ramírez', 'Ferreyra', 'Correa', 'Vera', 'Peralta', 'Zárate', 'Insúa', 'Bustos', 'Domínguez', 'Lucero', 'Figueroa', 'Rossi', 'Bianchi', 'Lombardi', 'Mancuso'],
      a: ['Chino', 'Turco', 'Mono', 'Tano', 'Pato', 'Flaco', 'Ruso', 'Negro', 'Gringo', 'Pelado', 'Gordo', 'Polaco'], pa: 0.12 },
    CL: { p: ['Benjamín', 'Vicente', 'Martín', 'Matías', 'Cristóbal', 'Diego', 'Felipe', 'Ignacio', 'Joaquín', 'José', 'Sebastián', 'Gonzalo', 'Esteban', 'Nicolás', 'Bastián',
        'Maximiliano', 'Rodrigo', 'Claudio', 'Arturo', 'Gary', 'Mauricio', 'Erick', 'Brayan', 'Darío', 'Lucas', 'Marcelo', 'Luciano', 'Alexis', 'Charles', 'Jean'],
      s: ['González', 'Muñoz', 'Rojas', 'Díaz', 'Pérez', 'Soto', 'Contreras', 'Silva', 'Martínez', 'Sepúlveda', 'Morales', 'Rodríguez', 'López', 'Fuentes', 'Hernández',
        'Torres', 'Araya', 'Flores', 'Espinoza', 'Valenzuela', 'Castillo', 'Tapia', 'Reyes', 'Gutiérrez', 'Castro', 'Pizarro', 'Álvarez', 'Vásquez', 'Sánchez', 'Fernández',
        'Carrasco', 'Gómez', 'Cortés', 'Herrera', 'Núñez', 'Jara', 'Vergara', 'Rivera', 'Figueroa', 'Riquelme', 'Bravo', 'Vidal', 'Orellana', 'Mena', 'Aránguiz'],
      a: ['Huaso', 'Cabezón', 'Pollo', 'Chino', 'Flaco', 'Negro'], pa: 0.08 },
    BO: { p: ['Juan Carlos', 'Luis', 'Marcelo', 'Ronald', 'Jhasmani', 'Henry', 'Diego', 'Erwin', 'Carlos', 'José', 'Miguel', 'Jaime', 'Ramiro', 'Fernando', 'Moisés',
        'Boris', 'Víctor', 'Jhon', 'Leonel', 'Adalid', 'Gilbert', 'Robson', 'Roberto', 'Mario', 'Alejandro', 'Danny', 'Héctor', 'Jesús', 'Rodrigo', 'Pablo'],
      s: ['Mamani', 'Quispe', 'Flores', 'Vargas', 'Choque', 'Rojas', 'Gutiérrez', 'Fernández', 'Justiniano', 'Suárez', 'Vaca', 'Arce', 'Cuéllar', 'Saavedra', 'Chávez',
        'Ribera', 'Haquin', 'Villarroel', 'Montaño', 'Rocha', 'Sagredo', 'Algarañaz', 'Terceros', 'Mercado', 'Cabrera', 'Peña', 'Paz', 'Ortiz', 'Céspedes', 'Moreno',
        'Abrego', 'Lampe', 'Viscarra', 'Melgar', 'Romero', 'Salinas', 'Bejarano', 'Torrico', 'Zenteno', 'Aguilar'],
      a: ['Pochi', 'Chapaco', 'Panchito', 'Flaco', 'Negro'], pa: 0.06 },
    CO: { p: ['Juan David', 'Juan Camilo', 'Santiago', 'Sebastián', 'Andrés', 'Carlos', 'Daniel', 'Jhon', 'Brayan', 'Kevin', 'Yerry', 'Davinson', 'Duván', 'Jefferson',
        'Wilmar', 'Luis', 'Jorge', 'Óscar', 'Mateus', 'Jhon Jáder', 'Faustino', 'Edwin', 'Cristian', 'Jhojan', 'Déiber', 'Yairo', 'Harold', 'Steven', 'Jader', 'Johan'],
      s: ['Rodríguez', 'Gómez', 'González', 'Martínez', 'García', 'López', 'Hernández', 'Sánchez', 'Ramírez', 'Pérez', 'Díaz', 'Muñoz', 'Rojas', 'Moreno', 'Jiménez',
        'Vargas', 'Castro', 'Ortiz', 'Mosquera', 'Cuesta', 'Valencia', 'Murillo', 'Arboleda', 'Palacios', 'Rentería', 'Córdoba', 'Asprilla', 'Lerma', 'Quintero', 'Zapata',
        'Restrepo', 'Ospina', 'Cardona', 'Uribe', 'Londoño', 'Arango', 'Montoya', 'Cuadrado', 'Borja', 'Mina', 'Caicedo', 'Banguero', 'Angulo', 'Hinestroza', 'Carabalí'],
      a: ['Chicho', 'Cafetero', 'Rolo', 'Costeño', 'Flaco', 'Negro'], pa: 0.07 },
  };
  if (LB && LB.NOMES_J) for (const p in LB.NOMES_J) if (!NOMES_PAIS[p]) NOMES_PAIS[p] = LB.NOMES_J[p];   // (9.4.0) os clubes da Ásia, da África, da América do Norte e da Oceania
  const USADOS = new Set(), GRUPOS_FX = [];
  // (8.0.33) AS SELEÇÕES (selecoes.js) e o que mais vier de fora: os times entram no TIME_DE (com o nível de fábrica), os emblemas no
  //   EMB_B e os nomes dos jogadores de cada país no NOMES_PAIS. Chamado uma vez pelo selecoes.js (registrar); repetir não faz nada.
  function registrarExtras(o) {
    for (const t of (o && o.times) || []) { if (TIME_DE[t.k]) continue; TIME_DE[t.k] = t; if (!t.setores0) { t.setores0 = Object.assign({}, t.setores); t.estrelas0 = t.estrelas; } }
    for (const k of Object.keys((o && o.emb) || {})) { EMB_B[k] = o.emb[k]; delete ARTES[k]; }
    for (const p of Object.keys((o && o.nomes) || {})) if (!NOMES_PAIS[p]) NOMES_PAIS[p] = o.nomes[p];
    const ks = ((o && o.times) || []).map((t) => t.k); if (ks.length) GRUPOS_FX.push(ks);   // (9.7.0) nomesFixos: quem chega junto sorteia junto
    if (mundoG === 'F') { try { fotografarFabrica(ks); vestirFem(ks); } catch (e) { console.warn('[Feminino] seleções:', e); } }   // (8.23.0) as seleções chegaram com o futebol feminino já ligado
    try { aplicarEdicoes(ks); } catch (e) { console.warn('[Editar] seleções:', e); }   // (8.1.9)
  }
  function nomeNovo(r, pais, g) {                                         // g: 'M' ou 'F' força o gênero (a comissão técnica do Mestre); sem g, o do futebol que está valendo
    if ((g || mundoG) === 'F' && window.FemininoFJS) return nomeFem(r, pais);                         // (8.23.0) as jogadoras
    const NP = NOMES_PAIS[pais] || (LB && LB.PAISES[pais] ? NOMES_PAIS[LB.PAISES[pais][2]] : null);   // (8.1.14) os convidados: os nomes do país ou de um vizinho
    if (NP) {
      for (let t = 0; t < 40; t++) {
        const n = r() < NP.pa ? NP.a[Math.floor(r() * NP.a.length)] : NP.p[Math.floor(r() * NP.p.length)] + ' ' + NP.s[Math.floor(r() * NP.s.length)];
        if (!USADOS.has(n)) { USADOS.add(n); return n; }
      }
    }
    for (let t = 0; t < 40; t++) {
      const n = r() < 0.28 ? APELIDOS[Math.floor(r() * APELIDOS.length)] + (r() < 0.4 ? ' ' + SOBRENOMES[Math.floor(r() * SOBRENOMES.length)].slice(0, 1) + '.' : '')
        : PRIMEIROS[Math.floor(r() * PRIMEIROS.length)] + ' ' + SOBRENOMES[Math.floor(r() * SOBRENOMES.length)];
      if (!USADOS.has(n)) { USADOS.add(n); return n; }
    }
    for (let t = 0; t < 60; t++) { const P = NP ? NP.p : PRIMEIROS, S = NP ? NP.s : SOBRENOMES, n = P[Math.floor(r() * P.length)] + ' ' + S[Math.floor(r() * S.length)] + ' ' + S[Math.floor(r() * S.length)]; if (!USADOS.has(n)) { USADOS.add(n); return n; } }   // (9.7.0) os nomes simples do país acabaram: dois sobrenomes (antes virava "Jogador 812")
    const n = 'Jogador ' + (USADOS.size + 1); USADOS.add(n); return n;
  }
  // (8.23.0) o nome de uma jogadora: os nomes de mulher do país (feminino.js) com os sobrenomes de sempre (os do país; no Brasil, os do Brasil)
  function nomeFem(r, pais) {
    const F0 = window.FemininoFJS.NOMES, SMf = window.SelecoesMais ? window.SelecoesMais.NOMES_F : null, F = SMf && !F0[pais] && SMf[pais] ? { BR: F0.BR, [pais]: SMf[pais] } : F0,   /* (9.9.0) os países do selecoesMais.js */ viz = !NOMES_PAIS[pais] && LB && LB.PAISES[pais] ? LB.PAISES[pais][2] : pais, NP = NOMES_PAIS[viz], FN = NP && F[viz] ? F[viz] : F.BR, S = NP && F[viz] ? (window.SelecoesMais && window.SelecoesMais.SOBR_F && window.SelecoesMais.SOBR_F[viz] ? NP.s.map(window.SelecoesMais.SOBR_F[viz]) : NP.s) : SOBRENOMES, /* (9.9.0) Kowalski: Kowalska */ pa = FN === F.BR ? 0.22 : FN.a && FN.a.length ? 0.07 : 0;
    for (let t = 0; t < 60; t++) {
      const n = r() < pa ? FN.a[Math.floor(r() * FN.a.length)] + (FN === F.BR && r() < 0.4 ? ' ' + S[Math.floor(r() * S.length)].slice(0, 1) + '.' : '') : FN.p[Math.floor(r() * FN.p.length)] + ' ' + S[Math.floor(r() * S.length)];
      if (!USADOS.has(n)) { USADOS.add(n); return n; }
    }
    for (let t = 0; t < 60; t++) { const n = FN.p[Math.floor(r() * FN.p.length)] + ' ' + S[Math.floor(r() * S.length)] + ' ' + S[Math.floor(r() * S.length)]; if (!USADOS.has(n)) { USADOS.add(n); return n; } }   // (9.7.0)
    const n = 'Jogadora ' + (USADOS.size + 1); USADOS.add(n); return n;
  }
  // o elenco de um time: 11 titulares (na ordem dos lugares da formação) e 7 reservas
  const ELENCOS = {};
  const setorDe = (t, pos) => (pos === 'GK' ? t.setores.gk : pos === 'DEF' ? t.setores.def : pos === 'MID' ? t.setores.mid : t.setores.fwd);
  // (8.0.54, pedido do Herick) AS TRANSFERÊNCIAS DO ELENCO: o elenco continua saindo da semente do clube, mas cada lugar (0 a 17) pode ter
  //   outro dono, guardado no save em pro().elencoMov[clube] = { v: contador, jan: janelas vistas, s: { lugar: { nome, sem, off, de, tipo,
  //   desde, ateN, volta } } } (o mercado da janela, mais abaixo: mercadoDaJanela). O movElenco é ligado pelo criar (que conhece o save).
  //   Quem chega ocupa o lugar de quem saiu (mesma posição, titular ou reserva), com o nível do setor do clube mais o off dele.
  let movElenco = () => null;
  const visual = (j) => (typeof vestirVisual === 'function' ? vestirVisual(j) : j);   // (8.1.5) o cabelo, as tatuagens, os acessórios e as comemorações de cada um já no elenco (jogo.js: visualDoJogador)
  function jogadorMov(t, b, o) {
    const alvo = clampN(setorDe(t, b.pos) + o.off, 3, 10), ap = typeof gerarAparencia === 'function' ? gerarAparencia(o.sem, mundoG) : {};
    const j = Object.assign({ nome: o.nome, genero: mundoG, semente: o.sem, pos: b.pos, titular: b.titular, _off: o.off, hab: gerarHab(alvo, b.pos, o.sem), novo: o.tipo || 'compra' }, ap);
    j.media = r1(mediaPos(j.hab, b.pos)); return visual(j);
  }
  function aplicarMov(t, E) {                       // troca os donos dos lugares pelo que está no save (e devolve o da base quando o empréstimo acaba)
    const MV = movElenco(t.k), S = (MV && MV.s) || {}; E._base = E._base || {};
    for (let i = 0; i < E.length; i++) {
      const o = S[i];
      if (o) { if (E[i].nome !== o.nome) { if (!E[i].novo && !E._base[i]) E._base[i] = E[i]; E[i] = jogadorMov(t, E[i], o); } }
      else if (E[i].novo && E._base[i]) E[i] = E._base[i];
    }
    E._cm = MV ? MV.v | 0 : 0;
  }
  // (9.7.0, pedido do Herick) OS NOMES DOS JOGADORES NUNCA MUDAM. Um nome não se repete no mundo, e por isso ele dependia de quais times tinham sido montados antes: ao reabrir a carreira, a artilharia, os
  //   cartões e as lesões (guardados pelo nome) ficavam órfãos. Agora os nomes de TODOS os clubes das ligas saem de uma vez, sempre na mesma ordem (a das LISTAS_ED), na primeira vez que um elenco é pedido
  //   (uns 10 ms, só os nomes e a sorte do nível; o resto do jogador continua sob demanda). Quem não está nas ligas (seleções, clubes dos outros continentes) sorteia fugindo só dos nomes delas: também não
  //   depende da ordem. Nada vai para o save. Os torneios da partida livre continuam na ordem de quando nasceram (montarElencos liga o ordemLivre), para os salvos não mudarem.
  const NOMES_FX = {}; let ordemLivre = false;
  function sortearNomes(t) { const F = (typeof FAB !== 'undefined' && FAB[t.k]) || t, r = rndDe(semDe((mundoG === 'F' ? 'sf-time|' : 'sb-time|') + t.k)), L = []; for (let i = 0; i < 18; i++) { const off = (r() - 0.5) * 0.9 - (i < 11 ? 0 : 0.55); L.push([nomeNovo(r, F.pais || t.pais), off]); } return L; }
  function nomesFixos(t) {
    if (ordemLivre || t.pequeno) return null;
    let N = NOMES_FX[mundoG]; const antes = () => Array.from(USADOS), volta = (A) => { USADOS.clear(); for (const n of A) USADOS.add(n); };
    if (!N) {
      const A = antes(); USADOS.clear(); N = { t: {}, u: null };
      for (const L in LISTAS_ED) for (const k of FAB_L[L] || LISTAS_ED[L].map((x) => x.k)) { const x = TIME_DE[k]; if (x && !N.t[k] && !x.pequeno) N.t[k] = sortearNomes(x); }
      const extra = new Set(GRUPOS_FX.flat()); for (const k in TIME_DE) { const x = TIME_DE[k]; if (!N.t[k] && !x.pequeno && !x.novo && !x.gerado && !extra.has(k) && FAB[k]) N.t[k] = sortearNomes(x); }   // (os convidados e a reserva: também nasceram com este arquivo)
      N.u = Array.from(USADOS); volta(A.concat(N.u)); NOMES_FX[mundoG] = N;
    }
    if (!N.t[t.k]) {
      const A = antes(), G = GRUPOS_FX.find((g) => g.includes(t.k)) || [t.k]; volta(N.u);
      for (const k of G) if (TIME_DE[k] && !N.t[k]) { N.t[k] = sortearNomes(TIME_DE[k]); for (const x of N.t[k]) A.push(x[0]); } volta(A);
    }
    return N.t[t.k];
  }
  function elencoB(t) {
    const chave = JSON.stringify(t.setores), E0 = ELENCOS[t.k], MV = movElenco(t.k), cm = MV ? MV.v | 0 : 0;   // (8.0.54) cm: muda a cada janela com troca no elenco deste clube
    if (E0 && E0._chave === chave && (E0._cm | 0) === cm) { for (const j of E0) visual(j); return E0; }   // (8.1.5) a loja carregou depois: o visual é refeito
    if (t._ed || BASE_EL[t.k]) { const EE = elencoEditado(t); EE._chave = chave; EE._ed = 1; if (cm) aplicarMov(t, EE); return (ELENCOS[t.k] = EE); }   // (8.1.9) o time mexido no Editar
    if (E0) {                                       // (7.3.0) o nível do time mudou (subiu, caiu...): os MESMOS jogadores, com as habilidades novas
      if ((E0._cm | 0) !== cm) aplicarMov(t, E0);   // (8.0.54) teve janela: os donos novos dos lugares
      if (E0._chave !== chave) { for (const j of E0.concat(Object.values(E0._base || {}))) { j.hab = gerarHab(clampN(setorDe(t, j.pos) + j._off, 3, 10), j.pos, j.semente); j.media = r1(mediaPos(j.hab, j.pos)); } }
      E0._chave = chave; return E0;
    }
    const pap = papeis11(t.formacao), lista = pap.concat(['GK', 'DEF', 'DEF', 'MID', 'MID', 'FWD', 'FWD']), NF = nomesFixos(t);   // (9.7.0) NF: os nomes não dependem mais da ordem em que os times foram montados
    const r = rndDe(semDe((mundoG === 'F' ? 'sf-time|' : 'sb-time|') + t.k)), out = [];
    lista.forEach((pos, i) => {
      const titular = i < 11, off = NF ? NF[i][1] : (r() - 0.5) * 0.9 - (titular ? 0 : 0.55), alvo = clampN(setorDe(t, pos) + off, 3, 10);   // (7.5.2) até 10: os gigantes da Europa
      const nome = NF ? NF[i][0] : nomeNovo(r, t.pais), sem = semDe('sb|' + t.k + '|' + nome);
      const ap = typeof gerarAparencia === 'function' ? gerarAparencia(sem, mundoG) : {};
      const j = Object.assign({ nome, genero: mundoG, semente: sem, pos, titular, _off: off, hab: gerarHab(alvo, pos, sem) }, ap);
      j.media = r1(mediaPos(j.hab, pos)); out.push(visual(j));
    });
    out._chave = chave; if (cm) aplicarMov(t, out);   // (8.0.54) as transferências que já aconteceram (save carregado)
    return (ELENCOS[t.k] = out);
  }
  // (9.6.4, pedido do Herick) OS ELENCOS DE UM TORNEIO DA PARTIDA LIVRE. O nome de um jogador nunca repete, então ele depende de quais times foram montados antes (USADOS): o campeonato salvo voltava com
  //   outros jogadores, e a artilharia, os cartões e as lesões, guardados pelo nome, ficavam órfãos. Agora cada torneio monta os seus times numa ordem fixa, do zero (montarElencos), e o que estava montado antes
  //   volta quando ele sai de lá (fotoElencos e porElencos).
  const fotoElencos = () => ({ E: Object.assign({}, ELENCOS), B: Object.assign({}, BASE_EL), U: Array.from(USADOS) });
  function porElencos(f) {
    ordemLivre = !f;                                                   // (9.7.0) f: voltou o que estava montado antes (os nomes fixos)
    for (const k of Object.keys(ELENCOS)) delete ELENCOS[k]; for (const k of Object.keys(BASE_EL)) delete BASE_EL[k]; USADOS.clear();
    if (f) { Object.assign(ELENCOS, f.E); Object.assign(BASE_EL, f.B); for (const n of f.U) USADOS.add(n); }
  }
  function montarElencos(ks) { porElencos(null); for (const k of ks) { const t = TIME_DE[k]; if (t && !t.pequeno) elencoB(t); } }
  // ============================================================================================ (8.1.9, pedido do Herick) O QUE FOI EDITADO
  //   A tela Editar (editar.js) guarda no Edicoes (jogo.js); aqui os times ganham o que mudou. aplicarEdicoes() volta tudo para o de fábrica
  //   (FAB) e aplica de novo: roda ao carregar este arquivo, quando as seleções entram e a cada mudança na tela Editar.
  //   · Nome, sigla, técnico, cores, escudo, cidade, formação e estilo: entram direto no time (TIME_DE), então todo o jogo já lê o novo.
  //   · AS LIGAS: as listas TIMES_A, TIMES_B, TIMES_C... trocam de dono no mesmo lugar (o tamanho nunca muda). Quem não está em nenhuma
  //     fica na reserva (div0 'R') e continua existindo (um save pode citar o time).
  //   · A FORÇA de um time com jogador editado, time novo ou escalação mudada (edForca) sai dos JOGADORES: a média dos titulares de cada
  //     setor vira o nível de fábrica (setores0) e as estrelas saem dela, na régua da liga em que ele está. O que os outros times ganham e perdem
  //     entre as temporadas vale também, mas o nível dele nunca fica abaixo do que os jogadores dizem.
  //   · acertarSave(P): cada save aplica UMA vez as trocas de liga feitas depois que a temporada dele começou (Edicoes.dados.ops): quem entra
  //     fica com o lugar, os jogos e os pontos de quem sai. Se quem sai é o clube em que o jogador está, a troca espera ele mudar de clube.
  const LISTAS_ED = { A: TIMES_A, B: TIMES_B, C: TIMES_C, ES: TIMES_ES, EN: TIMES_EN, IT: TIMES_IT, DE: TIMES_DE, FR: TIMES_FR, AR: TIMES_AR, CO: TIMES_CO, CL: TIMES_CL, BO: TIMES_BO };
  for (const p in LIGAS_B) { LISTAS_ED[p + '2'] = LIGAS_B[p]; LISTAS_ED[p + '3'] = LIGAS_C[p]; }   // (8.1.14) a 2ª divisão e os reservas de cada país (ES2, ES3...)
  const paisDaLista = (L) => (/^[A-Z]{2}[23]$/.test(L) ? L.slice(0, 2) : L);
  const FAB = {}, FAB_L = {}, BASE_EL = {};
  const CAMPOS_ED = ['nome', 'sigla', 'tecnico', 'formacao', 'tatica', 'uf', 'uni', 'uni2'];
  const REG_UF = { AC: 'N', AM: 'N', AP: 'N', PA: 'N', RO: 'N', RR: 'N', TO: 'N', AL: 'NE', BA: 'NE', CE: 'NE', MA: 'NE', PB: 'NE', PE: 'NE', PI: 'NE', RN: 'NE', SE: 'NE', DF: 'CO', GO: 'CO', MT: 'CO', MS: 'CO', ES: 'SE', MG: 'SE', RJ: 'SE', SP: 'SE', PR: 'S', RS: 'S', SC: 'S' };
  const edD = () => (typeof Edicoes !== 'undefined' ? Edicoes.dados : { t: {}, j: {}, lig: {}, ops: [], livres: [] });
  const copiaEd = (v) => (Array.isArray(v) ? v.slice() : v && typeof v === 'object' ? Object.assign({}, v) : v);
  const setoresIguais = (a, b) => ['gk', 'def', 'mid', 'fwd'].every((x) => Math.abs((a[x] || 0) - (b[x] || 0)) < 0.001);
  function fotografarFabrica(so) {
    for (const L in LISTAS_ED) if (!FAB_L[L]) FAB_L[L] = LISTAS_ED[L].map((t) => t.k);
    for (const k in TIME_DE) { const t = TIME_DE[k]; if (FAB[k] || (so && !so.includes(k)) || t.pequeno || t.gerado || t.novo || !t.setores0) continue;
      FAB[k] = { nome: t.nome, sigla: t.sigla, tecnico: t.tecnico, formacao: t.formacao, tatica: t.tatica, uf: t.uf, reg: t.reg, uni: t.uni, uni2: t.uni2, div0: t.div0, pais: t.pais, faixa: t.faixa, forcaPos: t.forcaPos, estrelas0: t.estrelas0, ov: t.ov, setores0: Object.assign({}, t.setores0), emb: EMB_B[k] || null }; }
  }
  const NIVEL_NOVO = { gk: 6, def: 6, mid: 6, fwd: 6 };                      // um time criado do zero nasce no meio do Brasileirão B
  function nascerNovo(k) {
    if (TIME_DE[k]) return;
    TIME_DE[k] = { k, novo: true, hist: [], estilo: T_ESTILO_NOVO, ov: 0.5, atk: 0.5, def: 0.5, rank: 0.5, setores: Object.assign({}, NIVEL_NOVO), setores0: Object.assign({}, NIVEL_NOVO), estrelas: 3, estrelas0: 3 };
    FAB[k] = { nome: '?', sigla: '?', tecnico: '?', formacao: '4-4-2', tatica: 'tikitaka', uf: 'SP', reg: 'SE', uni: ['#1d4fa0', '#f4f4f0', '#f4f4f0', '#f4f4f0', '#1d4fa0', '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', '#1d4fa0', '#1d4fa0', '#1d4fa0', '#f4f4f0', '#1d4fa0', '#1c1c1f'], div0: 'R', pais: undefined, faixa: 'medio', forcaPos: 10, estrelas0: 3, setores0: Object.assign({}, NIVEL_NOVO), emb: null, novo: true };
  }
  const T_ESTILO_NOVO = 'Um time criado do zero: joga do jeito que o dono montou.';
  if (typeof I18N !== 'undefined' && !I18N[T_ESTILO_NOVO]) I18N[T_ESTILO_NOVO] = ['A team built from scratch: it plays the way its owner set it up.', 'Un equipo creado desde cero: juega como lo armó su dueño.', 'Una squadra creata da zero: gioca come l’ha costruita il suo proprietario.', 'Une équipe créée de zéro : elle joue comme son propriétaire l’a construite.'];
  // as listas das ligas que valem agora (as editadas, se estiverem inteiras; senão as de fábrica): ninguém falta e ninguém repete
  function ligasEditadas() {
    const D = edD(), out = {}, vistos = new Set(); let ok = true;
    for (const L in FAB_L) { const ks = Array.isArray(D.lig[L]) && D.lig[L].length === FAB_L[L].length ? D.lig[L] : FAB_L[L]; out[L] = ks.slice(); for (const k of ks) { if (!TIME_DE[k] || vistos.has(k)) ok = false; vistos.add(k); } }
    return ok ? out : null;
  }
  // as estrelas pela força, na régua da liga (as mesmas contas que deram as estrelas de fábrica)
  function estrelasDaForca(L, m) {
    if (L === 'SEL') { const ov = Math.pow(clampN((m - 7.1) / 2.6, 0, 1.2), 1 / 1.15); return ov >= 0.9 ? 5 : ov >= 0.76 ? 4 : ov >= 0.6 ? 3 : ov >= 0.46 ? 2 : 1; }   // (a conta do selecoes.js)
    if (L === 'A') return estrelasA((m - BASE_A[0]) / BASE_A[1]);
    if (/^[A-Z]{2}[23]$/.test(L) && ESC_B[L.slice(0, 2)]) { const S = ESC_B[L.slice(0, 2)], o = (m - S[0]) / S[1]; return o >= 0.85 ? 5 : o >= 0.65 ? 4 : o >= 0.45 ? 3 : o >= 0.25 ? 2 : 1; }   // (8.1.14)
    const E = LIGAS_EU[L] || LIGAS_SA[L]; if (E && E.base) return estrelasA(Math.pow(clampN((m - E.base[0]) / E.base[1], 0, 1.2), 1 / 1.25));
    const ov = (m - BASE_B0[0]) / BASE_B0[1]; return ov >= 0.75 ? 5 : ov >= 0.55 ? 4 : ov >= 0.42 ? 3 : ov >= 0.2 ? 2 : 1;
  }
  // (8.1.14) as trocas de liga feitas no Editar antes do padrão 2027: as listas guardadas eram as de 2026. Refaz cada troca (o diário D.ops) em
  //   cima das listas de agora; o que já não faz sentido fica de fora. Uma vez só (D.v27).
  function ligasPara2027(D) {
    if (D.v27) return; D.v27 = 1; if (!LB || !Object.keys(D.lig || {}).length) return;
    const LS = {}; for (const L in FAB_L) LS[L] = FAB_L[L].slice(); const onde = (k) => { for (const L in LS) if (LS[L].includes(k)) return L; return null; };
    for (const [a, b] of D.ops || []) { const La = onde(a), Lb = onde(b); if (La === Lb || !TIME_DE[a] || !TIME_DE[b]) continue; if (La) LS[La] = LS[La].map((k) => (k === a ? b : k)); if (Lb) LS[Lb] = LS[Lb].map((k) => (k === b ? a : k)); }
    D.lig = {}; for (const L in LS) if (JSON.stringify(LS[L]) !== JSON.stringify(FAB_L[L])) D.lig[L] = LS[L];
  }
  function aplicarEdicoes(so) {                         // so: aplica só nestes times (as seleções, que chegam depois)
    if (typeof Edicoes === 'undefined') return;
    fotografarFabrica(); const D = edD();
    for (const k in D.t) if (D.t[k] && D.t[k].novo) nascerNovo(k);
    ligasPara2027(D);   // (8.1.14)
    let LG = ligasEditadas(); if (!LG) { console.warn('[Editar] as ligas guardadas não fecham: valem as de fábrica'); LG = {}; for (const L in FAB_L) LG[L] = FAB_L[L].slice(); }
    const ligaDeK = {}; for (const L in LG) { for (const k of LG[L]) ligaDeK[k] = L; LISTAS_ED[L].splice(0, LISTAS_ED[L].length, ...LG[L].map((k) => TIME_DE[k])); }
    let mexeuB = false; if (!so) for (const k in FAB) if (FAB[k].div0 === 'B') { TIME_DE[k].faixa = FAB[k].faixa; TIME_DE[k].forcaPos = FAB[k].forcaPos; }
    for (const k of so ? so.filter((x) => FAB[x]) : Object.keys(FAB)) {
      const t = TIME_DE[k], F = FAB[k], e = D.t[k] || null, J = D.j[k] || null, L = ligaDeK[k] || (LISTAS_ED[F.div0] ? 'R' : F.div0), mudou = L !== F.div0;
      if (!e && !J && !mudou && !t._ed) continue;
      for (const c of CAMPOS_ED) { const v = e && e[c] != null ? e[c] : F[c]; if (v === undefined) delete t[c]; else t[c] = copiaEd(v); }
      t.reg = e && e.uf ? REG_UF[e.uf] || F.reg : F.reg;
      if (e && (e.cidade || e.uf)) t.cidEd = [e.cidade || '', e.uf || t.uf || '', ['SC', 'PR', 'RS'].includes(e.uf) ? 0.03 : 0]; else delete t.cidEd;
      const emb = (e && e.emb) || F.emb; if (emb) EMB_B[k] = emb; else delete EMB_B[k]; delete ARTES[k];
      t.div0 = L; t.faixa = !mudou ? F.faixa : L === 'B' || L === 'C' || L === 'R' ? 'medio' : paisDaLista(L);
      const pais = L === 'A' || L === 'B' || L === 'C' ? undefined : L === 'R' ? F.pais : LISTAS_ED[L] ? paisDaLista(L) : F.pais; if (pais) t.pais = pais; else delete t.pais;
      t._ed = e || J ? 1 : 0; delete ELENCOS[k];
      t.edForca = !!((J && Object.values(J).some((r) => r && r.hab)) || (e && (e.novo || e.ordem || (e.formacao && e.formacao !== F.formacao))));
      t.setores = Object.assign({}, F.setores0); t.setores0 = Object.assign({}, F.setores0); t.setoresF = F.setores0; t.estrelas = t.estrelas0 = F.estrelas0;
      if (t.edForca) {
        const E11 = elencoEditado(t).slice(0, 11), md = (p) => { const l = E11.filter((j) => j.pos === p); return l.length ? r1(l.reduce((s, j) => s + j.media, 0) / l.length) : F.setores0.mid; };
        t.setores0 = { gk: md('GK'), def: md('DEF'), mid: md('MID'), fwd: md('FWD') }; t.setores = Object.assign({}, t.setores0); delete ELENCOS[k];
      }
      if (L === 'SEL') t.ov = t.edForca ? r1(Math.pow(clampN((mediaSet(t.setores0) - 7.1) / 2.6, 0, 1), 1 / 1.15) * 10) / 10 : F.ov;
      if (t.edForca || mudou) t.estrelas = t.estrelas0 = estrelasDaForca(L, mediaSet(t.setores0));
      if ((t.edForca || mudou) && (L === 'B' || F.div0 === 'B')) mexeuB = true;
    }
    if (mexeuB) TIMES_B.slice().sort((a, b) => mediaSet(b.setores0) - mediaSet(a.setores0)).forEach((t, pos) => { t.forcaPos = pos + 1; t.faixa = pos < 7 ? 'bom' : pos < 14 ? 'medio' : 'ruim'; });   // quem chama na peneira: os bons, os médios e os ruins
    nivelAplicado = null;
  }
  // ============================================================================================ (8.23.0, pedido do Herick) O FUTEBOL FEMININO
  //   definirGenero('F') veste todo o jogo de futebol feminino no mesmo lugar em que o masculino mora: a foto de fábrica de cada time (FAB) ganha a força, as
  //   estrelas, a divisão e a técnica ou o técnico do time feminino (feminino.js), as listas das ligas (TIMES_A, TIMES_B, LIGAS_B...) trocam de clubes e de
  //   tamanho, o mundo.js troca as regras e os elencos são esquecidos (nascem de novo com jogadoras). definirGenero('M') põe de volta a foto do masculino.
  //   Quem chama é o MundoGenero (jogo.js), que baixa o feminino.js antes e troca também os textos e o que foi mexido no Editar.
  let FOTO_M = null;
  const notaFem = (k, t) => { const F = window.FemininoFJS.FORCA[k]; return F != null ? F : 4.5 + rndDe(semDe('ff|' + k))() * 0.75; };   // sem time feminino nas divisões nacionais: modesto, sempre o mesmo
  const treinadorFem = (k, pais, selecao) => {                           // a técnica ou o técnico do time feminino (sempre os mesmos para cada clube, sem repetir no país enquanto der)
    const TC = window.FemininoFJS.TEC, L = TC[pais || 'BR'] || TC['*'], r = rndDe(semDe('tecF|' + k)), U = FOTO_M.tec; for (let i = 0; i < 4; i++) r();
    for (let t = 0; t < 40; t++) {
      const n = r() < (selecao ? 0.55 : 0.46) ? L.f[0] + ' ' + L.f[1][Math.floor(r() * L.f[1].length)] : L.m[0][Math.floor(r() * L.m[0].length)] + ' ' + L.m[1][Math.floor(r() * L.m[1].length)];
      if (t < 39 && U.has(n)) continue; U.add(n); return n;
    }
  };
  function vestirFem(ks) {                                               // troca a foto de fábrica destes times pela do time feminino e veste
    const F = window.FemininoFJS;
    const onde = {}; for (const p in F.LIGAS) for (const z of ['A', 'B', 'C']) F.LIGAS[p][z].forEach((k) => { onde[k] = p === 'BR' ? z : z === 'A' ? p : p + (z === 'B' ? '2' : '3'); });
    const lugar = {}; for (const p in F.LIGAS) for (const z of ['A', 'B', 'C']) { const L = F.LIGAS[p][z].slice().sort((a, b) => F.FORCA[b] - F.FORCA[a]); L.forEach((k, i) => { lugar[k] = [i, L.length]; }); }
    for (const k of ks) {
      const t = TIME_DE[k], A = FAB[k]; if (!t || !A || t.novo) continue; const M = (FOTO_M.F[k] = FOTO_M.F[k] || Object.assign({}, A, { hist: t.hist, titulos: t.titulos, ov0: t.ov, estilo: t.estilo }));
      if (t.selecao) {
        const ov = F.ovSel(t.bandeira), base = 7.1 + Math.pow(ov, 1.15) * 2.6, m = mediaSet(M.setores0), S = {}; for (const x of ['gk', 'def', 'mid', 'fwd']) S[x] = r1(clampN(base + M.setores0[x] - m, 6.6, 10));
        t.titulos = F.TITULOS[t.bandeira] | 0; Object.assign(A, { setores0: S, ov, estrelas0: ov >= 0.88 ? 5 : ov >= 0.74 ? 4 : ov >= 0.58 ? 3 : ov >= 0.4 ? 2 : 1, tecnico: treinadorFem(k, t.paisNomes, true), emb: t.emblemaDe ? t.emblemaDe(t.titulos) : M.emb });
      } else {
        const v = notaFem(k, t), m = mediaSet(M.setores0), r = rndDe(semDe('setF|' + k)), S = {}, J = {}; let sj = 0; for (const x of ['gk', 'def', 'mid', 'fwd']) { J[x] = (M.setores0[x] - m) * 0.5 + (r() - 0.5) * 0.44; sj += J[x] / 4; }
        for (const x of ['gk', 'def', 'mid', 'fwd']) S[x] = r1(clampN(v + J[x] - sj, 4, 10));
        const d = onde[k] || (t.convidado ? 'FORA' : 'R'), [i, n] = lugar[k] || [0, 1], z = !onde[k] ? '' : d === 'A' || (d.length === 2 && d !== 'BR') ? 'A' : d === 'B' || /2$/.test(d) ? 'B' : 'C';
        let est = 1; if (z === 'A') { let ac = 0; const C = [2, 7, 6, 3, 2]; for (let q = 0; q < 5; q++) { ac += C[q] * n / 20; if (i < ac - 1e-9) { est = 5 - q; break; } } } else if (z === 'B') est = estrelasB(i, n); else if (z === 'C') est = 2; else if (t.convidado) est = v >= 7.5 ? 4 : v >= 6.9 ? 3 : 2; else est = v >= 5.6 ? 2 : 1;
        Object.assign(A, { setores0: S, estrelas0: est, div0: d, ov: clampN((v - 4.5) / 5, 0, 1), tecnico: treinadorFem(k, A.pais), faixa: d === 'A' ? 'A' : d === 'B' ? (i < 5 ? 'bom' : i < 11 ? 'medio' : 'ruim') : d === 'C' ? 'ruim' : d === 'R' ? (A.pais || 'medio') : A.pais || A.faixa, forcaPos: d === 'B' ? i + 1 : d === 'C' ? 21 + i : M.forcaPos });
      }
      t.hist = []; vestirFabrica(k);
    }
  }
  function vestirFabrica(k) {                                            // o time como está na foto de fábrica (as edições entram depois, no aplicarEdicoes)
    const t = TIME_DE[k], F = FAB[k]; if (!t || !F) return; for (const c of CAMPOS_ED) if (F[c] === undefined) delete t[c]; else t[c] = copiaEd(F[c]);
    t.reg = F.reg; t.div0 = F.div0; t.faixa = F.faixa; t.forcaPos = F.forcaPos; t.ov = F.ov; t.setores = Object.assign({}, F.setores0); t.setores0 = Object.assign({}, F.setores0); t.estrelas = t.estrelas0 = F.estrelas0; t._ed = 0; t.edForca = false;
    if (F.pais) t.pais = F.pais; else delete t.pais; if (F.emb) EMB_B[k] = F.emb; delete ARTES[k];
  }
  function definirGenero(g) {
    g = g === 'F' && window.FemininoFJS ? 'F' : 'M'; if (g === mundoG) return mundoG; fotografarFabrica();
    const limpa = () => { for (const k of Object.keys(ELENCOS)) delete ELENCOS[k]; for (const k of Object.keys(BASE_EL)) delete BASE_EL[k]; USADOS.clear(); edSessao = null; edVisto = null; nivelAplicado = null; };
    if (g === 'F') {
      const F = window.FemininoFJS; FOTO_M = { F: {}, L: {}, R: TIMES_R.slice(), tec: new Set() }; for (const L in FAB_L) FOTO_M.L[L] = FAB_L[L].slice(); mundoG = 'F'; limpa();
      if (window.MundoFJS && window.MundoFJS.mundoFeminino) window.MundoFJS.mundoFeminino(true); if (MUg && MUg.limpar) MUg.limpar();
      for (const p in F.LIGAS) for (const z of ['A', 'B', 'C']) { const L = p === 'BR' ? z : z === 'A' ? p : p + (z === 'B' ? '2' : '3'); if (FAB_L[L]) FAB_L[L] = F.LIGAS[p][z].slice(); }
      vestirFem(Object.keys(FAB)); const nas = new Set(Object.values(FAB_L).flat()); TIMES_R.splice(0, TIMES_R.length, ...Object.keys(FAB).filter((k) => !nas.has(k) && FAB[k].div0 === 'R' && !FAB[k].pais).map((k) => TIME_DE[k]));
    } else {
      mundoG = 'M'; limpa(); if (window.MundoFJS && window.MundoFJS.mundoFeminino) window.MundoFJS.mundoFeminino(false); if (MUg && MUg.limpar) MUg.limpar();
      for (const L in FOTO_M.L) FAB_L[L] = FOTO_M.L[L].slice(); TIMES_R.splice(0, TIMES_R.length, ...FOTO_M.R);
      for (const k in FOTO_M.F) { const M = FOTO_M.F[k], t = TIME_DE[k]; Object.assign(FAB[k], M); for (const x of ['hist', 'titulos', 'ov0', 'estilo']) delete FAB[k][x]; if (M.emb) EMB_B[k] = M.emb; t.hist = M.hist; if (M.titulos === undefined) delete t.titulos; else t.titulos = M.titulos; vestirFabrica(k); }
      FOTO_M = null;
    }
    aplicarEdicoes(); return mundoG;
  }
  // a tela Editar abriu ou fechou: enquanto ela está aberta, os times aparecem como são de fábrica + edições (sem as transferências nem os
  //   níveis do último save jogado); ao fechar, os elencos montados só para olhar são esquecidos (o sorteio dos nomes não pode mudar)
  let edSessao = null;
  function sessaoEditar(abre) {
    if (abre && !edSessao) {
      edSessao = { mov: movElenco, usados: Array.from(USADOS), tinha: new Set(Object.keys(ELENCOS)) }; movElenco = () => null;
      for (const k in FAB) { const t = TIME_DE[k]; if (ELENCOS[k] && !t.pequeno) { baseElenco(t); delete ELENCOS[k]; } t.setores = Object.assign({}, t.setores0); t.estrelas = t.estrelas0; }
    } else if (!abre && edSessao) {
      const S = edSessao; edSessao = null; movElenco = S.mov; USADOS.clear(); for (const n of S.usados) USADOS.add(n);
      for (const k in FAB) { const e = edD().t[k]; if (e && e.nomes) for (const x of e.nomes) USADOS.add(x[0]); else if (!S.tinha.has(k)) { delete BASE_EL[k]; delete ELENCOS[k]; } }
      nivelAplicado = null; edVisto = null;
    }
  }
  // os 18 de fábrica de um time (nome, sorte do nível, posição e rosto): guardados fora do ELENCOS, para o nome não mudar no meio da edição.
  //   Com o time editado, os nomes ficam no save (e.nomes): o sorteio depende da ordem em que os times são montados.
  function baseElenco(t) {
    if (BASE_EL[t.k]) return BASE_EL[t.k];
    const F = FAB[t.k] || t, e = edD().t[t.k], N = e && Array.isArray(e.nomes) && e.nomes.length === 18 ? e.nomes : null, r = rndDe(semDe('sb-time|' + t.k)), E0 = ELENCOS[t.k], usa0 = E0 && E0.length === 18 && !E0._ed, NF = N ? null : nomesFixos(t);   // (9.7.0)
    const lista = papeis11(F.formacao).concat(['GK', 'DEF', 'DEF', 'MID', 'MID', 'FWD', 'FWD']);
    return (BASE_EL[t.k] = lista.map((pos, i) => {
      const j0 = usa0 ? (E0._base && E0._base[i]) || E0[i] : null, off = N ? N[i][1] : j0 ? j0._off : NF ? NF[i][1] : (r() - 0.5) * 0.9 - (i < 11 ? 0 : 0.55);
      const nome = N ? N[i][0] : j0 ? j0.nome : NF ? NF[i][0] : nomeNovo(r, F.pais), sem = semDe('sb|' + t.k + '|' + nome);
      return { nome, off, pos, sem, ap: typeof gerarAparencia === 'function' ? gerarAparencia(sem, mundoG) : {} };
    }));
  }
  function elencoEditado(t) {
    const B = baseElenco(t), D = edD(), e = D.t[t.k] || {}, J = D.j[t.k] || {}, F = (t.edForca && t.setoresF) || t.setores, pap = papeis11(t.formacao);
    const ord = Array.isArray(e.ordem) && e.ordem.length === B.length && new Set(e.ordem).size === B.length ? e.ordem : B.map((x, i) => i), set = (S, p) => (p === 'GK' ? S.gk : p === 'DEF' ? S.def : p === 'MID' ? S.mid : S.fwd);
    return ord.map((bi, s) => {
      const b = B[bi], R = J[bi], posN = (R && R.pos) || b.pos, titular = s < 11, pos = titular ? pap[s] : posN;
      const h = R && R.hab ? Edicoes.habObj(R.hab) : gerarHab(clampN(set(F, posN) + b.off, 3, 10), posN, b.sem), dlt = t.edForca ? set(t.setores, pos) - set(t.setores0, pos) : 0;
      if (Math.abs(dlt) > 0.001) for (const n of HABS) h[n] = r1(clampN(h[n] + dlt, 1, 10));
      const j = Object.assign({ nome: b.nome, genero: mundoG, semente: b.sem }, b.ap, R ? Edicoes.jogador(R) : null, { pos, posN, titular, _off: b.off, _bi: bi, hab: h });
      j.media = r1(mediaPos(h, pos)); return visual(j);   // (quem foi editado tem rostoFixo: o sorteio do visual não mexe nele)
    });
  }
  function forcaTime(t) {
    if (t.pequeno) return { media: t.setores.mid, gk: t.setores.gk, def: t.setores.def, mid: t.setores.mid, fwd: t.setores.fwd };
    const E = elencoB(t).slice(0, 11), m = E.reduce((s, j) => s + j.media, 0) / E.length;
    const set = (p) => { const l = E.filter((j) => j.pos === p); return l.length ? l.reduce((s, j) => s + j.media, 0) / l.length : m; };
    return { media: r1(m), gk: r1(set('GK')), def: r1(set('DEF')), mid: r1(set('MID')), fwd: r1(set('FWD')) };
  }
  // (8.0.54, pedido do Herick: sem emojis) OS ÍCONES EM PIXEL ART: cada desenho é uma grade ('#' pinta) que vira um SVG pequeno, na cor do
  //   texto em volta (currentColor) e do tamanho da letra (1em). Servem no HTML (títulos dos cartões, estrelas dos times, empresário).
  function icoSvg(grade, extra) {
    const H = grade.length, W = grade[0].length; let d = '';
    grade.forEach((l, y) => { for (let x = 0; x < W; x++) if (l[x] === '#') d += 'M' + x + ' ' + y + 'h1v1h-1z'; });
    return '<svg class="sbIco" viewBox="0 0 ' + W + ' ' + H + '" width="1em" height="1em" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-0.12em' + (extra || '') + '"><path fill="currentColor" d="' + d + '"/></svg>';
  }
  const ICO = {
    estrela: icoSvg(['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '##...##']),
    estrelaV: icoSvg(['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '##...##'], ';opacity:.3'),
    trofeu: icoSvg(['#########', '#.#####.#', '#.#####.#', '.#######.', '...###...', '....#....', '...###...', '..#####..']),
    bola: icoSvg(['..####..', '.#....#.', '#..##..#', '#.####.#', '#..##..#', '#......#', '.#....#.', '..####..']),
    alvo: icoSvg(['..#####..', '.#.....#.', '#..###..#', '#.#...#.#', '#.#.#.#.#', '#.#...#.#', '#..###..#', '.#.....#.', '..#####..']),
    trave: icoSvg(['###########', '#.#.#.#.#.#', '##.#.#.#.##', '#.#.#.#.#.#', '##.#.#.#.##', '#.........#', '#.........#']),   // (8.14.0) a lista dos goleiros
    lista: icoSvg(['#######.', '#.....#.', '#.###.#.', '#.....#.', '#.###.#.', '#.....##', '#.###..#', '########']),
    pasta: icoSvg(['...####...', '...#..#...', '##########', '#........#', '####..####', '#...##...#', '#........#', '##########']),
  };
  const estrelasTxt = (n, max) => { max = max || 5; n = clampN(n | 0, 0, max); return '<span class="sbEstrelas" style="display:inline-flex;flex-direction:row;flex-wrap:nowrap;white-space:nowrap;align-items:center;gap:1px;max-width:none">' + ICO.estrela.repeat(n) + ICO.estrelaV.repeat(max - n) + '</span>'; };   // (8.1.1, pedido do Herick) as estrelas sempre na HORIZONTAL (numa coluna flex elas viravam uma pilha)   // (8.0.54) eram os caracteres de estrela cheia e vazia
  // o desenho da camisa (modelo) e a pixel art do peito vêm do uniformes.js (Uniformes.kit(k, 0 = uniforme 1, 1 = uniforme 2))
  const uniDe = (u, k, n) => Object.assign({ camisa: u[0], listra: u[1], gola: u[2], calcao: u[3], meia: u[4], sola: u[5], goleiro: u[6] }, (k && window.Uniformes && window.Uniformes.kit(k, n)) || null);
  // (8.4.2, defeito do Herick: "esse não é o modelo do meu treinador") O TÉCNICO É UM SÓ. Na beira do campo o jogo.js (visualTecnico) sorteava, pelo
  //   clube, o corte, a barba, o cabelo grisalho e os óculos; nas conversas vinha o rosto de base, sem nada disso: outra pessoa. Agora apTecnico()
  //   já devolve o rosto da beira do campo. apTecBase é o ponto de partida dos dois (não usar nas cenas).
  const femTec = (t) => /^(Dona|Doña|Ms\.|Madame|Frau|Signora) /.test(t.tecnico), VIS_TEC = {};
  const apTecBase = (t) => (typeof gerarAparencia === 'function' ? gerarAparencia(semDe('sb-tec|' + t.k), femTec(t) ? 'F' : 'M') : {});
  const apMotor = (t) => { const a = apTecBase(t); return { pele: a.pele, cabelo: a.cabelo, estilo: a.estilo, rosto: a.rosto, labio: a.labio, genero: femTec(t) ? 'F' : 'M', roupa: t.uni[3] }; };
  function apTecnico(t) {
    const a = apTecBase(t); if (typeof visualTecnico !== 'function') return a;
    const ch = t.k + '|' + t.tecnico, V = VIS_TEC[ch] || (VIS_TEC[ch] = visualTecnico({ nome: t.tecnico, aparencia: apMotor(t) }, { id: 'sb_' + t.k, nome: t.nome, uniforme: uniDe(t.uni, t.k, 0) })), oc = V.traje && V.traje.oculos;
    const r = Object.assign({}, a, { pele: V.pele, cabelo: V.cabelo, corBarba: V.corBarba, estilo: V.estilo, barba: V.barba, rosto: V.rosto });
    if (oc) r.enfeites = Object.assign({}, a.enfeites || {}, { o: oc === 'escuro' ? ['m_oc_quadrado', 'grafite'] : ['m_oc_grau', 'grafite'] });   // os óculos dele também vão para as conversas
    return r;
  }
  // o time no formato do motor. voce: o time do jogador (o elenco sai sem o titular da posição dele: o motor põe o jogador no lugar)
  function timeMotor(t, o) {
    o = o || {};
    const fz = forcaTime(t);
    let elenco;
    if (t.pequeno) {
      const r = rndDe(semDe('sb-pq|' + t.k));
      elenco = (ELENCOS[t.k] = ELENCOS[t.k] || papeis11(t.formacao).concat(['GK', 'DEF', 'MID', 'FWD', 'MID']).map((pos, i) => {
        const nome = nomeNovo(r), sem = semDe('sbpq|' + t.k + '|' + nome), alvo = clampN(fz.media + (r() - 0.5) * 0.8 - (i < 11 ? 0 : 0.5), 3, 9);
        return visual(Object.assign({ nome, genero: mundoG, semente: sem, pos, titular: i < 11, hab: gerarHab(alvo, pos, sem) }, typeof gerarAparencia === 'function' ? gerarAparencia(sem, mundoG) : {}));
      }));
    } else elenco = elencoB(t);
    elenco = elenco.map((j) => Object.assign({}, j));
    if (o.voce) {                                     // tira o titular da posição do jogador (ele vai para o banco)
      const i = elenco.findIndex((j, k) => k < 11 && j.pos === o.voce);
      if (i >= 0) { const sai = elenco.splice(i, 1)[0]; elenco.splice(10, 0, sai); }
    }
    return {
      id: 'sb_' + t.k, nome: t.nome, sigla: t.sigla, forca: Math.round(fz.media * 10), popularidade: 0.4, formacao: t.formacao, tatica: t.tatica,
      uniforme: uniDe(t.uni, t.k, 0), uniforme2: uniDe(t.uni2, t.k, 1), tecnicoFixo: true,
      emblema: t.pequeno ? Object.assign({}, t.emblemaSimples) : { forma: 'escudo', cor1: t.uni[0], cor2: t.uni[1], letras: t.sigla.slice(0, 2), arte: arte(t.k) },
      tecnico: { nome: t.tecnico, aparencia: apMotor(t) },
      elenco,
    };
  }

  // ============================================================================================ A PENEIRA: "Time 1" x "Time 2"
  //   14 garotos (o jogador no Time 1). Sem nome de time, sem emblema: camisa branca (Time 1) e cinza (Time 2).
  const BRANCO = { camisa: '#f4f4f0', listra: '#f4f4f0', gola: '#e4e4e4', calcao: '#f4f4f0', meia: '#f4f4f0', sola: '#e4e4e4', goleiro: '#2a72d6' };
  const CINZA = { camisa: '#8c9199', listra: '#8c9199', gola: '#6c7179', calcao: '#8c9199', meia: '#8c9199', sola: '#6c7179', goleiro: '#e8742a' };
  function timePeneira(lado, voce) {
    const r = rndDe(semDe('peneira|' + lado)), pap = papeis7(lado ? '4-3-3' : '4-4-2');
    let lista = pap.concat(['MID', 'FWD', 'DEF']);
    if (voce) { const i = lista.indexOf(voce); if (i > 0 && i < 7) lista.splice(i, 1); }
    const elenco = lista.map((pos, i) => {
      const nome = nomeNovo(r), sem = semDe('pen|' + lado + '|' + nome), alvo = 5.2 + r() * 1.4;
      return visual(Object.assign({ nome, genero: mundoG, semente: sem, pos, titular: i < 7, hab: gerarHab(alvo, pos, sem) }, typeof gerarAparencia === 'function' ? gerarAparencia(sem, mundoG) : {}));
    });
    return { id: 'peneira' + (lado + 1), nome: lado ? T('Time 2') : T('Time 1'), sigla: lado ? 'T2' : 'T1', forca: 58, popularidade: 0.1, formacao: lado ? '4-3-3' : '4-4-2', tatica: 'tikitaka',
      uniforme: lado ? CINZA : BRANCO, uniforme2: lado ? CINZA : BRANCO, emblema: { vazio: true }, tecnicoFixo: true,
      tecnico: { nome: lado ? 'Avaliador' : 'Avaliador', aparencia: { pele: '#c99a77', cabelo: '#3b2416', estilo: 5, roupa: '#2a3f66' } }, elenco };
  }
  // A NOTA DA PENEIRA: a nota do motor é a base; gol, assistência e o resultado pesam por cima. Expulsão derruba.
  function desempenhoPeneira(r) {
    if (!r) return 5;
    let s = (+r.nota || 6) + (r.gols | 0) * 0.35 + ((r.estatisticas && r.estatisticas.assist) | 0) * 0.25 + (r.venceu ? 0.3 : r.empate ? 0 : -0.25);
    if (r.expulso) s -= 2;
    return r1(clampN(s, 3, 10));
  }
  // a faixa das propostas: Tranquilo facilita os bons; Problemático dificulta os bons (mas chama os médios)
  // (7.1.14) GANÂNCIA (o lado Ganancioso do eixo Humilde): 0 a 1. Os clubes fogem de quem só pensa em dinheiro: as faixas ficam mais
  //   difíceis (até +0,6 na nota) e os valores das propostas caem (até −30% no fixo, no bicho da vitória e nas luvas)
  function ganancia() { try { return Math.max(0, -Espectros.valor('humilde')) / 100; } catch (e) { return 0; } }
  function faixaPeneira(score, pers) {
    const L0 = pers === 'tranquilo' ? { bom: 7.6, medio: 6.1 } : pers === 'problematico' ? { bom: 8.7, medio: 5.6 } : { bom: 8.1, medio: 6.5 }, gg = ganancia() * 0.6;
    const L = { bom: L0.bom + gg, medio: L0.medio + gg };
    return score >= L.bom ? 'bom' : score >= L.medio ? 'medio' : 'ruim';
  }
  function personalidade() {
    try { const v = Espectros.valor('tranquilo'); return v >= 25 ? 'tranquilo' : v <= -25 ? 'problematico' : 'neutro'; } catch (e) { return 'neutro'; }
  }
  // as 3 PROPOSTAS: 3 times diferentes da mesma faixa, com estilos diferentes (o sorteio prefere táticas que não se repetem)
  function gerarOfertas(faixa, pers, sem) {
    const r = rndDe(sem >>> 0 || 7), cand = timesDaFaixa(faixa).slice(), out = [], taticas = new Set();
    while (out.length < 3 && cand.length) {
      cand.sort(() => r() - 0.5);
      let i = cand.findIndex((t) => !taticas.has(t.tatica)); if (i < 0) i = 0;
      const t = cand.splice(i, 1)[0]; taticas.add(t.tatica);
      const S0 = SALARIOS[faixa], vit = Math.round(S0.vit[0] + r() * (S0.vit[1] - S0.vit[0])), luvas = Math.round((S0.luvas[0] + r() * (S0.luvas[1] - S0.luvas[0])) / 10) * 10;
      const kG = 1 - 0.3 * ganancia();                                    // (7.1.14) ganancioso: propostas menores
      out.push({ k: t.k, faixa, base: Math.round(S0.base * kG), gol: S0.gol, ass: S0.ass, vit: Math.round(vit * kG), luvas: Math.round(luvas * kG / 10) * 10, extra: pers === 'problematico' ? EXTRA_PROBLEMATICO : 0, meses: 12 });   // (7.4.6) o 1º contrato: 1 ano
    }
    return out;
  }

  // ============================================================================================ A TEMPORADA (7.3.0: Brasileirão A e Brasileirão B)
  //   Cada temporada guarda os 20 times de cada divisão (T.times.A / T.times.B, pelas chaves) e as duas tabelas de 38 rodadas
  //   (T.ligaA e T.liga, a do Brasileirão B com o nome antigo). Cada jogo fica compacto: [casa, fora, gols casa, gols fora], com o ÍNDICE
  //   do time na lista da divisão (−1 = ainda não jogado). Pontos: vitória 3, empate 1, derrota 0. Desempate: vitórias, saldo, gols
  //   feitos. As duas divisões andam juntas: cada vaga de liga do calendário fecha a mesma rodada na A e na B (tudo simulado, menos
  //   o jogo do jogador). No fim: os 4 primeiros da B sobem, os 4 últimos da A caem e começa outra temporada.
  //   Temporadas salvas antes da 7.3.0 (só com o Brasileirão B): garantirLiga cria o Brasileirão A e simula as rodadas que já passaram.
  const DIVS = ['A', 'B'];
  let MCg = null;                                                       // (9.4.0) os Mundiais de clubes na carreira (mundialCarreira.js): os avisos do clube, a aba MUNDIAL e o que a imprensa pergunta
  let MUg = null;                                                       // (8.0.29) o mundo (mundo.js): as ligas de fora, as continentais, as cidades. null = só o Brasil
  function tabelaLiga(sem, n) {
    n = n || 20; const r = rndDe(sem), arr = []; for (let i = 0; i < n; i++) arr.push(i); arr.sort(() => r() - 0.5);
    const ida = [];
    for (let k = 0; k < n - 1; k++) {
      const rod = [];
      for (let i = 0; i < n / 2; i++) { const a = arr[i], b = arr[n - 1 - i], casaA = (k + i) % 2 === 0; rod.push([casaA ? a : b, casaA ? b : a, -1, -1]); }
      ida.push(rod); arr.splice(1, 0, arr.pop());
    }
    return ida.concat(ida.map((rod) => rod.map(([c, f]) => [f, c, -1, -1])));
  }
  const ligaDe = (T, div) => (div === 'A' ? T.ligaA : T.liga);
  // (8.1.14) as duas divisões de um país podem ter números diferentes de rodadas (na Inglaterra, 38 e 46). T.nRod é o número de datas da liga; a divisão
  //   com menos rodadas joga espalhada nelas: rodDe diz que rodada ela joga na data r (ou -1: folga). Os saves de antes não têm nRod (r = r).
  function rodDe(T, div, r) { const R = ligaDe(T, div).length, N = T.nRod || R; if (R >= N) return r; const a = Math.floor((r + 1) * R / N); return a > Math.floor(r * R / N) ? a - 1 : -1; }
  const jogosDaRod = (T, div, r) => { const i = rodDe(T, div, r); return (i >= 0 && ligaDe(T, div)[i]) || []; };
  const COPAS_TIT = ['est', 'reg', 'cdb', 'cn', 'cl', 'lib', 'sul', 'cha', 'eur', 'con', 'ic', 'mc'];   // (8.1.14) as copas que dão taça (cl: a copa da liga; con: a Liga Conferência)
  const estDe = (T, div) => (div === 'A' ? (T.estA = T.estA || {}) : (T.est = T.est || {}));
  const divPadrao = () => ({ A: TIMES_A.map((t) => t.k), B: TIMES_B.map((t) => t.k), C: TIMES_C.map((t) => t.k) });   // (7.6.21) C: os 4 que estão "na Série C" (voltam no ano seguinte)
  function garantirLiga(T) {
    if (!T) return T;
    if (!T.times) T.times = divPadrao();
    if (!T.times.C) T.times.C = ['papao', 'onca', 'locomotiva', 'quadricolor'].concat(TIMES_C.map((t) => t.k)).filter((k) => TIME_DE[k] && !T.times.A.includes(k) && !T.times.B.includes(k)).slice(0, 4);   // (7.6.21) saves de antes: os reservas (os de 2026)
    if (!T.divNosso) T.divNosso = T.times.A.includes(T.nosso) ? 'A' : 'B';
    if (!T.estA) T.estA = {};
    if (MUg) MUg.anoT(T);   // (8.0.29) saves de antes: a temporada ganha pais e ano
    if (!T.ligaA) {
      T.ligaA = tabelaLiga(semDe('ligaA|' + T.n + '|' + T.nosso), T.times.A.length);
      for (const v of T.vagas) if (v.comp === 'liga' && v.feito) simularRodada(T, 'A', v.r);   // o que o Brasileirão A jogou até aqui
    }
    return T;
  }
  const divDe = (T, k) => (T.times.A.includes(k) ? 'A' : T.times.B.includes(k) ? 'B' : null);
  function classificacao(T, div) {
    div = div || 'B'; garantirLiga(T);
    const K = T.times[div], L = K.map((k, i) => ({ i, k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }));
    for (const rod of ligaDe(T, div)) for (const [c, f, a, b] of rod) {
      if (a < 0) continue;
      const A = L[c], B = L[f]; A.j++; B.j++; A.gp += a; A.gc += b; B.gp += b; B.gc += a;
      if (a > b) { A.v++; A.p += 3; B.d++; } else if (a < b) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; }
    }
    const ord = (x, y) => y.p - x.p || y.v - x.v || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || x.i - y.i;
    if (T.zB && div === 'B') {                                           // (8.1.14) a 2ª argentina tem duas zonas: a lista vem como 1º da zona A, 1º da zona B, 2º da A... (ps = a posição na zona, zn = a zona)
      const m = K.length / 2, za = L.slice(0, m).sort(ord), zb = L.slice(m).sort(ord), out = []; for (let i = 0; i < m; i++) { za[i].ps = zb[i].ps = i + 1; za[i].zn = 0; zb[i].zn = 1; out.push(za[i], zb[i]); } return out;
    }
    L.sort(ord); L.forEach((x, i) => { x.ps = i + 1; }); return L;
  }
  // (8.1.14) quem é o campeão de uma divisão: o 1º (na 2ª argentina, quem ganhou a final entre os líderes das zonas; antes dela, ninguém)
  const letraDiv = (d) => (mundoG === 'F' ? { A: 'A1', B: 'A2' }[d] || d : d);   // (8.23.0) no feminino as séries são A1 e A2
  function campeaoDiv(T, div) { if (T.fem && div === 'B' && T.copas.acs && (T.copas.acs.J || []).some((x) => x.id === 'b1')) { const O = T.copas.acs, w = ['b1', 'b2', 'b3', 'b4'].map((i) => O.v[i]); return w.every(Boolean) ? w.sort((a, b) => O.ordem.indexOf(a) - O.ordem.indexOf(b))[0] : null; }   /* a A2 feminina: sobem as 4 que passam no mata-mata; campeã é a de melhor campanha entre elas */
    if (T.zB && div === 'B') return (T.copas.acs && T.copas.acs.v && T.copas.acs.v.g) || null; if (T.tit && div === 'A') return (T.copas.acs && T.copas.acs.v && T.copas.acs.v.tf) || null;   /* (8.23.0) no feminino o título pode sair no mata-mata */ const c = classificacao(T, div)[0]; return c ? c.k : null; }
  // a força de um time num número (a média dos titulares): compara times de divisões diferentes
  const forcaNum = (k) => { const t = TIME_DE[k]; return t ? forcaTime(t).media : 5; };
  // força de ataque e de defesa para a simulação (o nosso time sem o jogador: um pouco mais fraco)
  function poder(k, fator) {
    const f = forcaTime(TIME_DE[k]), at = f.fwd * 0.6 + f.mid * 0.4, df = f.def * 0.55 + f.gk * 0.45, x = fator || 1;
    return { at: at * x, df: df * x };
  }
  function poisson(l, r) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r(); } while (p > L && k < 12); return k - 1; }
  const lambda = (at, df, casa) => clampN(1.05 * Math.pow(at / df, 2.2) + (casa ? 0.2 : 0), 0.15, 4.5);
  function simularPlacar(kc, kf, fc, ff, r) {
    r = r || Math.random; const A = poder(kc, fc), B = poder(kf, ff);
    return [poisson(lambda(A.at, B.df, true), r), poisson(lambda(B.at, A.df, false), r)];
  }
  function penaltis(kc, kf) {
    const ga = forcaTime(TIME_DE[kc]).gk, gb = forcaTime(TIME_DE[kf]).gk, ganhaA = Math.random() < 0.5 + (ga - gb) * 0.04, base = 3 + Math.floor(Math.random() * 3);
    return ganhaA ? [base, base - 1 - Math.floor(Math.random() * 2)] : [base - 1 - Math.floor(Math.random() * 2), base];
  }
  // fecha uma rodada inteira de uma divisão (sem o jogo do jogador: esse vem de fecharVaga)
  function simularRodada(T, div, r, pula) {
    const K = T.times[div], E = estDe(T, div);
    for (const g of jogosDaRod(T, div, r)) {
      if (g[2] >= 0 || (pula && pula(g))) continue;
      const kc = K[g[0]], kf = K[g[1]], p = simularPlacar(kc, kf, 1, 1); g[2] = p[0]; g[3] = p[1];
      marcarJogo(E, kc, g[2], g[3]); marcarJogo(E, kf, g[3], g[2]);
    }
  }
  // AS COPAS (mata-mata, jogo único, empate = pênaltis; o mais forte manda o jogo)
  //   Estadual (4): os times do mesmo estado, das DUAS séries (o nosso e os 3 mais fortes) + pequenos do interior até 4.
  //   Regional (8): os da mesma região, das duas séries (o nosso e os 7 mais fortes) + pequenos até 8.
  //   (7.3.0) Copa do Brasil (32): os 20 do Brasileirão A e os 12 mais fortes do Brasileirão B (o nosso sempre entra). Na 1ª fase os 16 mais
  //   fortes pegam os 16 mais fracos (sorteio dentro de cada pote), como os cabeças de chave de verdade.
  const N_COPA = { est: 4, reg: 8, cdb: 32 };
  function montarCopa(tipo, nosso, sem, times) {
    times = times || divPadrao();
    const t0 = TIME_DE[nosso], r = rndDe(sem), N = N_COPA[tipo], todos = times.A.concat(times.B);
    const forte = (a, b) => forcaNum(b) - forcaNum(a);
    let ks;
    if (tipo === 'cdb') {
      const B = times.B.slice().sort(forte); ks = times.A.slice().concat(B.slice(0, 12));
      if (!ks.includes(nosso)) { ks.pop(); ks.push(nosso); }
    } else {
      ks = todos.filter((k) => (tipo === 'est' ? TIME_DE[k].uf === t0.uf : TIME_DE[k].reg === t0.reg) && k !== nosso).sort(forte).slice(0, N - 1);
      ks.push(nosso);
    }
    ks.sort(forte);
    const peq = PEQUENOS.map((p) => p.k).sort(() => r() - 0.5);
    while (ks.length < N) ks.push(peq.shift());
    let pares;
    if (N === 4) pares = [[0, 3], [1, 2]];
    else if (N === 8) pares = [[0, 7], [3, 4], [1, 6], [2, 5]];
    else { const fortes = [], fracos = []; for (let i = 0; i < N / 2; i++) { fortes.push(i); fracos.push(N - 1 - i); } fortes.sort(() => r() - 0.5); fracos.sort(() => r() - 0.5); pares = fortes.map((a, i) => [a, fracos[i]]); }
    return { tipo, times: ks, fases: [pares.map(([a, b]) => ({ c: ks[a], f: ks[b], gc: -1, gf: -1, pen: null }))], campeao: null };
  }
  const NOME_FASE = { 2: ['Semifinal', 'Final'], 3: ['Quartas de final', 'Semifinal', 'Final'], 4: ['Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'], 5: ['Primeira fase', 'Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'] };
  const nFases = (C) => (C.cont ? (MUg ? MUg.planoDe(C).length : 11) : C.po ? C.nd : C.tipo === 'est' ? 2 : C.tipo === 'cl' ? Math.round(Math.log2(C.times.length)) : C.tipo === 'cdb' || C.tipo === 'cn' ? 5 : 3);   // (8.0.29) cn: a copa nacional de fora; cont: as continentais (6 de grupos, 4 de ida e volta e a final)
  const nomeFase = (C, fi, k) => (C && C.po && MUg ? MUg.nomeFaseAcesso(C, fi, k) : C && C.cont && MUg ? MUg.nomeFaseCont(fi, C, k) : T((NOME_FASE[nFases(C)] || [])[fi] || ''));
  const vencedorJogo = (g) => (g.pen ? (g.pen[0] > g.pen[1] ? g.c : g.f) : g.gc > g.gf ? g.c : g.gc < g.gf ? g.f : g.c);
  function proximaFase(C) {
    const F = C.fases[C.fases.length - 1]; if (F.some((g) => g.gc < 0)) return;
    const w = F.map(vencedorJogo);
    if (w.length === 1) { C.campeao = w[0]; return; }
    const ordem = (a, b) => (C.times.indexOf(a) <= C.times.indexOf(b) ? [a, b] : [b, a]);
    const prox = []; for (let i = 0; i < w.length; i += 2) { const [c, f] = ordem(w[i], w[i + 1]); prox.push({ c, f, gc: -1, gf: -1, pen: null }); }
    C.fases.push(prox);
  }
  // O CALENDÁRIO: terça, quinta e sábado a partir da primeira terça depois de dia0. Os jogos das copas caem em vagas fixas e a liga
  //   ocupa o resto (38 vagas). Temporada antiga (v1): 43 vagas (Estadual 1ª e 4ª; Regional 7ª, 13ª e 19ª).
  //   (7.3.0) v2: 48 vagas, com a Copa do Brasil (5 fases) espalhada pela temporada.
  const VAGAS_COPA = { 0: ['est', 0], 3: ['est', 1], 6: ['reg', 0], 12: ['reg', 1], 18: ['reg', 2] };
  const VAGAS_COPA2 = { 0: ['est', 0], 3: ['est', 1], 6: ['cdb', 0], 9: ['reg', 0], 14: ['cdb', 1], 18: ['reg', 1], 23: ['cdb', 2], 28: ['reg', 2], 33: ['cdb', 3], 41: ['cdb', 4] };
  function montarCalendario(dia0, v2) {
    const VC = v2 ? VAGAS_COPA2 : VAGAS_COPA, N = 38 + Object.keys(VC).length;
    let d = dia0; while (semanaDe(d) !== 1) d++;
    const dias = []; while (dias.length < N) { if ([1, 3, 5].includes(semanaDe(d))) dias.push(d); d++; }
    let rod = 0;
    return dias.map((dia, i) => {
      const h = HORAS_JOGO[(i * 3 + Math.floor(i / 5)) % HORAS_JOGO.length];
      const cp = VC[i];
      return cp ? { dia, h, comp: cp[0], fase: cp[1], feito: false } : { dia, h, comp: 'liga', r: rod++, feito: false };
    });
  }
  // (7.4.6) v3: A TEMPORADA NO CALENDÁRIO (meses de 30 dias; j1 = o dia do save que é 1º de janeiro do ano da temporada).
  //   1ª metade: de 28 de janeiro a 30 de maio · JUNHO livre (pausa e janela de transferências) · 2ª metade: de 1º de julho a
  //   30 de novembro · DEZEMBRO de férias (a outra janela). As 48 vagas (38 rodadas + 10 de copa) ficam 24 em cada metade
  //   (19 rodadas da liga + 5 de copa = um turno inteiro em cada), nas quintas e nos sábados: escolhidas espalhadas, dá semanas
  //   com 2 jogos e semanas com 1 (como na vida real: 1 a 2 jogos por semana).
  const VAGAS_COPA3 = { 0: ['est', 0], 3: ['est', 1], 8: ['cdb', 0], 13: ['reg', 0], 19: ['cdb', 1], 27: ['reg', 1], 32: ['cdb', 2], 37: ['reg', 2], 42: ['cdb', 3], 46: ['cdb', 4] };
  const METADES = [[27, 149], [180, 329]];                                   // dias do ano (0 = 1º de janeiro): 28/01–30/05 e 01/07–30/11
  const DIAS_JOGO3 = [3, 5];                                                 // quinta e sábado (os hábitos são seg, qua, sex e dom)
  function montarCalendario3(j1, nPO) {                                      // (8.1.14) nPO: as últimas datas da temporada ficam para os playoffs de acesso (3º ao 6º da B)
    const dias = []; let fim = [];
    for (const [a, b] of METADES) {
      let cand = []; for (let d = j1 + a; d <= j1 + b; d++) if (DIAS_JOGO3.includes(semanaDe(d))) cand.push(d);
      if (nPO && a > 100) { fim = cand.slice(-nPO); cand = cand.slice(0, -nPO); }
      for (let i = 0; i < 24; i++) dias.push(cand[Math.round(i * (cand.length - 1) / 23)]);
    }
    let rod = 0;
    return dias.map((dia, i) => {
      const h = HORAS_JOGO[(i * 3 + Math.floor(i / 5)) % HORAS_JOGO.length], cp = VAGAS_COPA3[i];
      return cp ? { dia, h, comp: cp[0], fase: cp[1], feito: false } : { dia, h, comp: 'liga', r: rod++, feito: false };
    }).concat(fim.map((dia, i) => ({ dia, h: i % 2 ? 19 : 16, comp: 'acs', fase: i, feito: false })));
  }
  function novaTemporada(nosso, j1, n, times) {
    times = times || divPadrao();
    const sem = semDe('temporada|' + nosso + '|' + n + '|' + j1);
    const T1 = { n, v: 3, j1, nosso, times, divNosso: times.A.includes(nosso) ? 'A' : 'B', vagas: montarCalendario3(j1, 2), v27: 1,   /* (8.1.14) v27: a temporada já nasce com as regras de 2027 (2 sobem direto e 2 nos playoffs) */
      liga: tabelaLiga(sem, times.B.length), ligaA: tabelaLiga(sem + 3, times.A.length),
      copas: { est: montarCopa('est', nosso, sem + 1, times), reg: montarCopa('reg', nosso, sem + 2, times), cdb: montarCopa('cdb', nosso, sem + 4, times) },
      fechadas: 0, est: {}, estA: {}, ops: edD().ops.length };
    if (mundoG === 'F' && MUg && MUg.temporadaBRFem) MUg.temporadaBRFem(T1), delete T1.copas.reg;   // (8.23.0) a temporada feminina do Brasil (não existe Copa Regional feminina)   // (8.1.9) ops: as trocas de liga do Editar que esta temporada já conhece
    if (MUg) try { T1.pais = 'BR'; T1.ano = MUg.anoDoDia(j1); MUg.adicionarCont(T1); } catch (e) { console.warn('[Brasileirão B] continental:', e); }   // (8.0.29) Libertadores ou Sul-Americana, se classificou
    return T1;
  }
  // o jogo do nosso time numa vaga (ou null: folga, eliminado da copa)
  function jogoNosso(T, v) {
    if (v.comp === 'liga') {
      garantirLiga(T); const div = T.divNosso, K = T.times[div], i = K.indexOf(T.nosso);
      const g = jogosDaRod(T, div, v.r).find((x) => x[0] === i || x[1] === i); return g ? { liga: true, div, g, c: K[g[0]], f: K[g[1]] } : null;
    }
    const C = T.copas[v.comp]; if (!C) return null; const F = C.fases[v.fase]; if (!F) return null;
    const g = F.find((x) => x.c === T.nosso || x.f === T.nosso); return g ? { copa: v.comp, g, c: g.c, f: g.f } : null;
  }
  // (9.7.0) a edição de uma copa (a mesma chave para dois clubes do mesmo país ou da mesma continental) e o clube pelo qual ele já entrou em campo nela, se não for o de agora
  const edicaoCopa = (T0, comp) => { const C = T0.copas && T0.copas[comp]; return !C || C.mund ? '' : (C.cont ? '' : (T0.pais || 'BR') + ':') + comp + '|' + (T0.ano != null ? T0.ano : 'n' + T0.n); };
  function copaPresaDe(P, T0, v) { if (!v || v.comp === 'liga' || !P) return ''; const J = P.copasJog, k = J && J[edicaoCopa(T0, v.comp)]; return k && k !== T0.nosso ? k : ''; }
  // os artilheiros e garçons simulados (das duas séries; o jogador entra como __voce)
  const PESO_GOL = { GK: 0.02, DEF: 0.7, MID: 2.2, FWD: 5 }, PESO_ASS = { GK: 0.1, DEF: 1, MID: 4, FWD: 2 };
  function sorteiaPeso(lista, peso) { const tot = lista.reduce((s, x) => s + peso(x), 0); let v = Math.random() * tot; for (const x of lista) { v -= peso(x); if (v <= 0) return x; } return lista[lista.length - 1]; }
  // os 11 titulares de um time num jogo de liga: gols, assistências, jogos e a soma das notas ([g, a, j, notas])
  function notaB(x, g, a, res, sofr) {
    let n = 6 + res * 0.45 + g * 0.9 + a * 0.5 + ((x.media || 6) - 6) * 0.25 + (Math.random() + Math.random() + Math.random() - 1.5) * 0.7;
    if (x.pos === 'GK' || x.pos === 'DEF') n += sofr === 0 ? 0.7 : -0.18 * (sofr - 1);
    return r1(clampN(n, 3, 10));
  }
  // (8.14.0) o GOLEIRO tem mais três números na linha dele: e[4] jogos sem sofrer gol, e[5] gols sofridos, e[6] defesas. semGk: o goleiro desse jogo foi você (a sua linha já tem os seus)
  const defesasSim = (x, sofr) => Math.max(0, Math.round(1.4 + Math.random() * 3.6 + ((x.media || 6) - 6) * 0.35 + Math.min(2, sofr) * 0.4));
  function marcarJogo(E, k, gols, sofr, semGk) {
    const t = TIME_DE[k]; if (!t || t.pequeno) return;
    const L = elencoB(t).slice(0, 11).filter((x) => !(semGk && x.pos === 'GK')), G = new Map(), A = new Map();
    for (let i = 0; i < gols; i++) {
      const a = sorteiaPeso(L, (x) => PESO_GOL[x.pos] * Math.pow((x.hab.finalizacao || 5) / 7, 2)); G.set(a, (G.get(a) | 0) + 1);
      if (Math.random() < 0.7) { const o = L.filter((x) => x !== a), b = sorteiaPeso(o, (x) => PESO_ASS[x.pos] * Math.pow((x.hab.passe || 5) / 7, 2)); A.set(b, (A.get(b) | 0) + 1); }
    }
    const res = Math.sign(gols - sofr);
    for (const x of L) {
      const e = (E[k + '|' + x.nome] = E[k + '|' + x.nome] || [0, 0, 0, 0]), g = G.get(x) | 0, a = A.get(x) | 0;
      let n = notaB(x, g, a, res, sofr); if (x.pos === 'GK') { const df = defesasSim(x, sofr); n = r1(clampN(n + (df - 3) * 0.1, 3, 10)); somaGk(e, sofr, df); }
      e[0] += g; e[1] += a; e[2] = (e[2] | 0) + 1; e[3] = r1((e[3] || 0) + n);
    }
  }
  function somaGk(e, sofr, df, zero) { e[4] = (e[4] | 0) + (zero != null ? zero : sofr === 0 ? 1 : 0); e[5] = (e[5] | 0) + (sofr | 0); e[6] = (e[6] | 0) + (df | 0); }
  // (8.14.0, pedido do Herick) O MELHOR GOLEIRO: a nota média conta mais, e os jogos sem sofrer gol e as defesas somam por cima. Devolve a lista em ordem (só quem tem a linha de goleiro)
  const valeGk = (x) => (x.j ? x.nota / x.j + 1.6 * x.sg / x.j + Math.min(0.7, x.df / x.j * 0.08) - 0.12 * x.gs / x.j : 0);
  function goleirosDe(E, minJ, n) {
    const L = Object.entries(E || {}).filter(([, e]) => e.length > 4).map(([key, e]) => { const i = key.indexOf('|'); return { k: key.slice(0, i), n: key.slice(i + 1), nome: key.slice(i + 1), j: e[2] | 0, nota: e[3] || 0, sg: e[4] | 0, gs: e[5] | 0, df: e[6] | 0 }; });
    const min = minJ != null ? minJ : Math.max(1, Math.ceil(L.reduce((m, x) => Math.max(m, x.j), 0) / 2));
    return L.filter((x) => x.j >= min).sort((a, b) => valeGk(b) - valeGk(a) || b.sg - a.sg).slice(0, n || 99);
  }
  // (8.0.48, pedido do Herick: "quem é o artilheiro de cada competição separada") a estatística de uma COPA fica na própria copa (C.est,
  //   no mesmo formato da liga: 'time|nome' -> [gols, assistências, jogos, soma das notas]); R = o resultado do jogo do jogador, quando é o dele
  function marcarCopa(C, g, nosso, R) {
    if (!C || !g || g.gc < 0) return; const E = (C.est = C.est || {}), eN = !!R && (g.c === nosso || g.f === nosso);
    try { marcarJogo(E, g.c, eN && g.c === nosso ? R.golsNPC : g.gc, g.gf, eN && R.gkMeu && g.c === nosso); marcarJogo(E, g.f, eN && g.f === nosso ? R.golsNPC : g.gf, g.gc, eN && R.gkMeu && g.f === nosso); } catch (e) { /* time sem elenco simulado */ }
  }
  // os prêmios individuais da temporada de uma divisão: artilheiro, líder de assistências e o melhor jogador (nota média, com pelo menos metade dos jogos)
  function premiosSerieB(T, div) {
    const L = Object.entries(estDe(T, div || 'B')).map(([key, e]) => { const i = key.indexOf('|'); return { k: key.slice(0, i), n: key.slice(i + 1), g: e[0] | 0, a: e[1] | 0, j: e[2] | 0, nota: e[3] || 0 }; });
    const min = mundoG === 'F' ? Math.ceil(ligaDe(T, div || 'B').length / 2) : 19, melhor = L.filter((x) => x.j >= min).sort((a, b) => b.nota / b.j - a.nota / a.j || b.j - a.j)[0];
    const art = L.slice().sort((a, b) => b.g - a.g || b.a - a.a || a.j - b.j)[0], ass = L.slice().sort((a, b) => b.a - a.a || b.g - a.g || a.j - b.j)[0];   // (8.14.0) gol: o melhor goleiro; v = os jogos sem sofrer gol
    const pk = (x, v) => (x && v > 0 ? { k: x.k, n: x.n, v } : null), gk = goleirosDe(estDe(T, div || 'B'), min, 1)[0];
    return { gol: gk ? { k: gk.k, n: gk.n, v: gk.sg } : null, art: pk(art, art ? art.g : 0), ass: pk(ass, ass ? ass.a : 0), melhor: melhor ? { k: melhor.k, n: melhor.n, v: r1(melhor.nota / melhor.j) } : null };
  }
  function artilheiros(T, n, div, campo) {
    const c = campo === 'a' ? 1 : 0;
    return Object.entries(estDe(T, div || 'B')).map(([key, e]) => { const i = key.indexOf('|'); return { k: key.slice(0, i), nome: key.slice(i + 1), g: e[0] | 0, a: e[1] | 0, j: e[2] | 0 }; })
      .filter((x) => (c ? x.a : x.g) > 0).sort((x, y) => (c ? y.a - x.a || y.g - x.g : y.g - x.g || y.a - x.a) || x.j - y.j).slice(0, n || 5);
  }

  // ============================================================================================ (7.3.0) O NÍVEL DOS TIMES ENTRE AS TEMPORADAS
  //   P.niveis[k] = { setores, estrelas, temp }: o nível de um time que mudou (subiu, caiu, foi melhor ou pior do que prometia).
  //   · quem SOBE é nivelado com o Brasileirão A: 3 estrelas (campeão e vice da B) ou 2 (3º e 4º) na primeira temporada lá, com os setores
  //     no nível de Brasileirão A dessas estrelas (o clube se reforça); o jeito do time (ataque melhor que defesa etc.) continua o mesmo;
  //   · quem CAI perde parte do elenco e cai para o nível dos melhores do Brasileirão B (4 ou 5 estrelas lá): volta a ser favorito, mas
  //     não um gigante — sem isso os rebaixados voltavam todos no ano seguinte (nos testes, quase 100%);
  //   · todo mundo: terminou acima do que a força prometia → +0,02 por posição (até +0,25); abaixo → o contrário.
  //   As estrelas de cada temporada saem do ranking de força dentro da própria divisão, na mesma proporção das de fábrica
  //   (Brasileirão A, em estrelas: 2 de 5, 7 de 4, 6 de 3, 3 de 2, 2 de 1; Brasileirão B: 1, 6, 7, 4, 2). Na 1ª temporada valem as de fábrica.
  const mediaSet = (s) => (s.gk + s.def + s.mid + s.fwd) / 4;
  const COTA_ESTRELAS = { A: [2, 7, 6, 3, 2], B: [1, 6, 7, 4, 2] };
  function estrelasPorCota(div, n, pos) { const C = COTA_ESTRELAS[div], tot = C.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < 5; i++) { acc += C[i] * n / tot; if (pos < acc - 1e-9) return 5 - i; } return 1; }
  // (8.1.9) o save alcança o que foi editado: as trocas de liga que ele ainda não viu, o nível dos times editados e os nomes trocados na artilharia
  const TROCA_LIGA = { A: 'BR:A', B: 'BR:B', C: 'BR:C' }; for (const p in LIGAS_B) { TROCA_LIGA[p + '2'] = p + ':B'; TROCA_LIGA[p + '3'] = p + ':C'; }   // (8.1.14)
  function lugarNoSave(P, k) {
    const T = P.temporada, pT = T.pais || 'BR'; for (const d of ['A', 'B', 'C']) if (T.times && T.times[d] && T.times[d].includes(k)) return pT + ':' + d;
    const W = (P.mundo && P.mundo.paises) || {}; for (const p in W) { if (p === pT || !W[p] || !W[p].times) continue; for (const d of ['A', 'B', 'C']) if ((W[p].times[d] || []).includes(k)) return p + ':' + d; }
    return null;
  }
  function trocarNoSave(P, a, b) {                      // a e b trocam de lugar (ou b entra no de a, se só um deles está no save)
    const est = (O) => { if (!O) return; for (const key of Object.keys(O)) { const i = key.indexOf('|'), k = key.slice(0, i), n = key.slice(i + 1); if (k !== a && k !== b) continue;   // (já com o dono novo) os gols passam para quem joga no mesmo lugar do elenco
      const de = k === a ? b : a, E1 = TIME_DE[de] ? elencoB(TIME_DE[de]) : [], E2 = TIME_DE[k] ? elencoB(TIME_DE[k]) : [], q = E1.findIndex((j) => j.nome === n), v = O[key]; if (q < 0 || !E2[q]) continue; delete O[key]; O[key + '\u0001'] = v; O['\u0002' + k + '|' + E2[q].nome] = v; delete O[key + '\u0001']; }
      for (const key of Object.keys(O)) if (key[0] === '\u0002') { O[key.slice(1)] = O[key]; delete O[key]; } };
    const troca = (o) => { const n = JSON.parse(JSON.stringify(o).replace(new RegExp('"(' + a + '|' + b + ')(["|])', 'g'), (m, k, f) => '"' + (k === a ? b : a) + f)); for (const x of Object.keys(o)) delete o[x]; return Object.assign(o, n); };
    const T = P.temporada, clube = P.clube; troca(T); if (P.mundo) troca(P.mundo);
    est(T.est); est(T.estA); for (const c of Object.values(T.copas || {})) if (c && c.est) est(c.est);
    if (clube === a || clube === b) { T.nosso = clube; const outro = clube === a ? b : a; for (const O of [T.est, T.estA].concat(Object.values(T.copas || {}).map((c) => c && c.est))) if (O && O[outro + '|__voce']) { O[clube + '|__voce'] = O[outro + '|__voce']; delete O[outro + '|__voce']; } }
    if (T.times) T.divNosso = T.times.A.includes(T.nosso) ? 'A' : 'B';
  }
  let edVisto = null;
  function acertarSave(P) {
    if (!P || !P.temporada || typeof Edicoes === 'undefined') return;
    const D = edD(), ops = D.ops, T = P.temporada, n0 = P.opsV != null ? P.opsV : T.ops | 0;
    if (edVisto && edVisto.P === P && edVisto.v === Edicoes.ver && edVisto.T === T && edVisto.c === P.clube) return;
    for (const d of ['A', 'B', 'C']) for (const k of (T.times && T.times[d]) || []) if (!TIME_DE[k]) { nascerNovo(k); Object.assign(TIME_DE[k], copiaEd(FAB[k]), { nome: 'Time ' + k.slice(-3).toUpperCase(), sigla: k.slice(-3).toUpperCase() }); }   // um time criado que não está mais guardado neste aparelho: o save não quebra
    garantirLiga(T);
    const fila = (P.opsP || []).concat(ops.slice(n0)); P.opsP = []; P.opsV = ops.length;
    for (const op of fila) {
      const [a, b, La, Lb] = op; if (!TIME_DE[a] || !TIME_DE[b]) continue;
      const volta = P.opsP.findIndex((q) => (q[0] === a && q[1] === b && q[2] === Lb && q[3] === La) || (q[0] === b && q[1] === a && q[2] === La && q[3] === Lb)); if (volta >= 0) { P.opsP.splice(volta, 1); continue; }   // desfeita antes de valer aqui: uma anula a outra
      const pa = lugarNoSave(P, a), pb = lugarNoSave(P, b); if ((!pa && !pb) || pa === pb) continue;
      if (pa && pb) { if (pa !== (TROCA_LIGA[La] || La + ':A') || pb !== (TROCA_LIGA[Lb] || Lb + ':A')) continue; }   // neste save eles já mudaram de divisão jogando: fica como está
      if (P.clube === a || P.clube === b) {              // o clube do jogador: só troca na hora entre as duas divisões do mesmo país; para a reserva ou outro país, a troca espera ele sair de lá
        const de = P.clube === a ? pa : pb, para = P.clube === a ? pb : pa, fica = de && para && de.slice(0, 3) === para.slice(0, 3) && !/C$/.test(para);
        if (de && !fica) { P.opsP.push(op); continue; }
      }
      try { trocarNoSave(P, a, b); } catch (e) { console.warn('[Editar] troca de liga no save:', e); }
    }
    if (!P.opsP.length) delete P.opsP;
    // o nível guardado de cada time (P.niveis) foi contado em cima do de fábrica: se os jogadores mudaram, ele anda junto
    const R = (P.refNiv = P.refNiv || {});
    for (const k in P.niveis || {}) {
      const t = TIME_DE[k], n = P.niveis[k], F = FAB[k]; if (!t || !n || !n.setores || !F) continue; const ref = R[k] || F.setores0; if (setoresIguais(ref, t.setores0)) continue;
      const s = {}; for (const x of ['gk', 'def', 'mid', 'fwd']) s[x] = r1(clampN((n.setores[x] || 5) + t.setores0[x] - ref[x], 1, 10)); P.niveis[k] = Object.assign({}, n, { setores: s });
      if (setoresIguais(t.setores0, F.setores0)) delete R[k]; else R[k] = Object.assign({}, t.setores0);
    }
    if (!Object.keys(R).length) delete P.refNiv;
    for (const k in D.j) for (const i in D.j[k]) { const r = D.j[k][i]; if (!r || !Array.isArray(r.ant)) continue; for (const O of [T.est, T.estA].concat(Object.values(T.copas || {}).map((c) => c && c.est))) if (O) for (const v of r.ant) { const x = k + '|' + v, y = k + '|' + r.nome; if (x !== y && O[x] && !O[y]) { O[y] = O[x]; delete O[x]; } } }
    edVisto = { P, v: Edicoes.ver, T, c: P.clube };
  }
  let nivelAplicado = null;
  // (7.4.4) saves de antes do nivelamento: os setores guardados em P.niveis estavam na régua antiga (B 6,05–7,8 · A 8,0–9,4)
  function migrarNiveis(P) {
    if (!P || !P.niveis || P.niveisV2) return;
    const conv = (v) => r1(v < 7.9 ? 5.1 + (v - 6.05) * (1.8 / 1.75) : 6.6 + (v - 8.0) * (1.8 / 1.4));
    for (const k in P.niveis) { const n = P.niveis[k]; if (n && n.setores) for (const x of ['gk', 'def', 'mid', 'fwd']) if (n.setores[x] != null) n.setores[x] = clampN(conv(n.setores[x]), FAIXA.B[0] - 0.5, FAIXA.A[1]); }
    P.niveisV2 = true;
  }
  // (8.1.14) save que começou antes do padrão 2027: os clubes do Brasil continuam na força que tinham (o Glorioso segue forte na A dele)
  function niveisDe26(P) {
    if (!P || !P.temporada || P.v27) return; P.v27 = 1; if (P.temporada.v27 || !LB) return;
    const N = (P.niveis = P.niveis || {}); for (const k in NIVEL_26) if (!N[k] || !N[k].setores) N[k] = Object.assign({}, N[k], { setores: Object.assign({}, NIVEL_26[k]) }); P.niveisV2 = true;
  }
  // (8.1.14) save com os times gerados das 2ªs divisões de antes ('ges3', 'gen10'...): o mundo.js refaz esses times na hora. Vale para qualquer
  //   save aberto (trocar de vaga no menu também); olha cada save uma vez só
  const VISTOS_G = typeof WeakSet !== 'undefined' ? new WeakSet() : null, RE_GER = /"g(es|en|fr|de|it|ar|co|cl|bo)\d+["|]/;
  function geradosDoSave(P) {
    if (!P || !MUg || !MUg.gerarAntigos || !VISTOS_G || VISTOS_G.has(P)) return; VISTOS_G.add(P);
    try { if (RE_GER.test(JSON.stringify([P.temporada, P.mundo, P.clube, P.temporadas, P.clubes]))) MUg.gerarAntigos(); } catch (e) { console.warn('[Brasileirão B] times antigos:', e); }
  }
  function aplicarNiveis(P) {
    geradosDoSave(P);   // (8.1.14)
    migrarNiveis(P); niveisDe26(P); try { acertarSave(P); } catch (e) { console.warn('[Editar] save:', e); }   // (8.1.9)
    const N = (P && P.niveis) || {}, T = P && P.temporada ? garantirLiga(P.temporada) : null, chave = JSON.stringify(N) + '|' + (T ? T.n + JSON.stringify(T.times) : '') + '|' + (typeof Edicoes !== 'undefined' ? Edicoes.ver : 0);
    if (chave === nivelAplicado) return; nivelAplicado = chave;
    for (const t of TIMES_A.concat(TIMES_B, TIMES_C, TIMES_R)) {   // (8.1.14) TIMES_R: os clubes do Brasil fora das ligas (um save de antes pode estar com eles)
      const set = N[t.k] && N[t.k].setores ? N[t.k].setores : t.setores0;
      if (JSON.stringify(set) !== JSON.stringify(t.setores)) t.setores = Object.assign({}, set);   // (o elenco se ajusta sozinho: elencoB)
      t.estrelas = t.estrelas0;
    }
    if (!T || !P.niveis) return;
    for (const div of DIVS) {
      const K = T.times[div].slice().sort((a, b) => mediaSet(TIME_DE[b].setores) - mediaSet(TIME_DE[a].setores));
      K.forEach((k, pos) => { const n = N[k]; TIME_DE[k].estrelas = n && n.estrelas && n.temp === T.n ? n.estrelas : estrelasPorCota(div, K.length, pos); });
    }
  }
  // a virada de temporada: sobe/cai, os níveis novos e a temporada seguinte (devolve o resumo da que acabou)
  // (9.7.0) R.presas: as copas que ele não podia jogar por este clube (já tinha jogado por outro). O título delas não é dele (a estante)
  function virarTemporada(P, j1) { const T = P.temporada, pr = T ? Object.keys(T.copas || {}).filter((c) => copaPresaDe(P, T, { comp: c })) : [], R = virarTemporada0(P, j1); if (pr.length && R) R.presas = pr; return R; }
  function virarTemporada0(P, j1) {                                            // (7.4.6) j1 = 1º de janeiro da temporada nova
    if (MUg && P.temporada && P.temporada.pais && P.temporada.pais !== 'BR') {   // (8.0.29) a virada de um país de fora: sobe e cai pela regra de lá; a próxima começa 360 dias depois (julho na Europa)
      const T = garantirLiga(P.temporada), R = MUg.virarPais(T);
      (P.temporadas = P.temporadas || []).push(R.resumo); if (P.temporadas.length > 30) P.temporadas.shift();
      P.temporada = MUg.novaTemporadaPais(T.pais, P.clube || T.nosso, T.j1 + 360, T.n + 1, R.times, (T.ano || MUg.anoDoDia(T.j1)) + 1);
      return R.resumo;
    }
    const T = garantirLiga(P.temporada), clA = classificacao(T, 'A'), clB = classificacao(T, 'B');
    let D27 = null; if (T.v27 && MUg) try { D27 = MUg.decidir(T); } catch (e) { console.warn('[Brasileirão] playoffs:', e); }   // (8.1.14) 1º e 2º sobem direto, o 3º ao 6º decidem as outras duas vagas nos playoffs
    const caem = D27 ? D27.caem : clA.slice(-4).map((x) => x.k), sobem = D27 ? D27.sobem : clB.slice(0, 4).map((x) => x.k);
    const caemC = D27 ? D27.caemC : clB.slice(-4).map((x) => x.k), voltamC = D27 ? D27.voltamC : (T.times.C || []).slice();          // (7.6.21) os 4 últimos da B caem para a C; os 4 da C voltam
    migrarNiveis(P); P.niveisV2 = true;
    const N = (P.niveis = P.niveis || {}), setDe = (k) => Object.assign({}, (N[k] && N[k].setores) || TIME_DE[k].setores0);
    const mexe = (k, d) => { const s = setDe(k); for (const x of ['gk', 'def', 'mid', 'fwd']) s[x] = r1(clampN(s[x] + d, FAIXA.B[0] - 0.5, FAIXA.A[1])); N[k] = Object.assign({}, N[k], { setores: s }); };
    for (const div of DIVS) {
      const cl = classificacao(T, div), pelaForca = cl.map((x) => x.k).sort((a, b) => mediaSet(setDe(b)) - mediaSet(setDe(a)));
      cl.forEach((x, pos) => mexe(x.k, clampN((pelaForca.indexOf(x.k) - pos) * 0.02, -0.25, 0.25)));
    }
    caem.forEach((k, i) => {                                             // rebaixados: no nível dos melhores do Brasileirão B (ov 0,95 a 0,8)
      const s = setDe(k), m = mediaSet(s), alvo = BASE_B[0] + (0.95 - i * 0.05) * BASE_B[1];
      for (const x of ['gk', 'def', 'mid', 'fwd']) s[x] = r1(clampN(alvo + (s[x] - m), FAIXA.B[0], FAIXA.B[1]));
      N[k] = { setores: s };
    });
    caemC.forEach((k, i) => {                                            // (7.6.21) quem cai para a C se reorganiza lá: volta no ano seguinte no nível do meio para baixo da B
      const s = setDe(k), m = mediaSet(s), alvo = BASE_B[0] + (0.36 - i * 0.03) * BASE_B[1];
      for (const x of ['gk', 'def', 'mid', 'fwd']) s[x] = r1(clampN(alvo + (s[x] - m), FAIXA.B[0], FAIXA.B[1]));
      N[k] = { setores: s };
    });
    sobem.forEach((k, i) => {                                            // nivelados com o Brasileirão A: 3 estrelas (1º e 2º) ou 2 (3º e 4º)
      const s = setDe(k), m = mediaSet(s), alvo = BASE_A[0] + (i < 2 ? 0.5 : 0.3) * BASE_A[1], est = i < 2 ? 3 : 2;
      for (const x of ['gk', 'def', 'mid', 'fwd']) s[x] = r1(clampN(alvo + (s[x] - m), FAIXA.A[0], FAIXA.A[1]));
      N[k] = { setores: s, estrelas: est, temp: T.n + 1 };
    });
    for (const k of Object.keys(N)) { const t = TIME_DE[k], n = N[k]; if (t && t.edForca && n && n.setores) for (const x of ['gk', 'def', 'mid', 'fwd']) n.setores[x] = Math.max(n.setores[x], t.setores0[x]); }   // (8.1.9) time editado: nunca abaixo do que os jogadores valem
    const times = { A: T.times.A.filter((k) => !caem.includes(k)).concat(sobem), B: T.times.B.filter((k) => !sobem.includes(k) && !caemC.includes(k)).concat(caem, voltamC), C: caemC };
    const pos = classificacao(T, T.divNosso).findIndex((x) => x.k === T.nosso) + 1;
    const resumo = { n: T.n, nosso: T.nosso, campA: campeaoDiv(T, 'A') || clA[0].k, campB: (T.fem && campeaoDiv(T, 'B')) || clB[0].k,   /* (8.0.6) nosso: o clube do jogador naquela temporada (a estante de troféus do CT) */ sobem, caem, caemC, voltamC, div: T.divNosso, pos, nossoCaiuC: caemC.includes(T.nosso), copas: { est: T.copas.est && T.copas.est.campeao, reg: T.copas.reg && T.copas.reg.campeao, cdb: T.copas.cdb ? T.copas.cdb.campeao : null } };
    (P.temporadas = P.temporadas || []).push(resumo); if (P.temporadas.length > 30) P.temporadas.shift();
    nivelAplicado = null; aplicarNiveis(P);                              // os setores novos já valem para montar as copas
    for (const c of ['lib', 'sul', 'cha', 'eur', 'con', 'ic', 'mc']) if (T.copas[c]) resumo.copas[c] = T.copas[c].campeao || null;   // (8.0.29) a continental que o nosso jogou
    if (MUg) try { MUg.registrarResultado({ pais: 'BR', ano: T.ano || MUg.anoDoDia(T.j1) }, T.tit && MUg.ordemComTitulo ? MUg.ordemComTitulo(clA.map((x) => x.k), T.copas.acs) : clA.map((x) => x.k), clB.map((x) => x.k), T.copas.cdb ? T.copas.cdb.campeao : null, times); MUg.guardarCont(T); } catch (e) { console.warn('[Brasileirão B] mundo:', e); }   // (8.0.29) o Brasil no mundo: as vagas da Libertadores e da Sul-Americana
    P.temporada = novaTemporada(P.clube || T.nosso, j1, T.n + 1, times);       // (7.4.6) o clube pode ter mudado na janela de dezembro
    nivelAplicado = null; aplicarNiveis(P);
    return resumo;
  }

  // a partida acabou no meio de um replay (o apito final chegou junto do gol): nada da tela do replay sobra por cima da cena seguinte
  function limparHudPartida() {
    try { if (typeof G !== 'undefined' && G.replay) G.replay = null; if (typeof setLetterbox === 'function') setLetterbox(false); const sk = document.getElementById('skipBtn'), cl = document.getElementById('cineLabel'); if (sk) sk.hidden = true; if (cl) cl.textContent = ''; } catch (e) { /* nada */ }
  }

  // ============================================================================================ (7.3.0) AS TABELAS (antes do jogo e no computador)
  //   Times de divisões diferentes frente a frente (copas): as estrelas vão para a régua de 10, com as do Brasileirão A em dobro —
  //   uma Brasileirão B de 4 estrelas mostra 4/10; uma Brasileirão A de 3 estrelas, 6/10. Assim a diferença entre os campeonatos aparece.
  // (8.0.32, pedido do Herick) A DIFICULDADE DA PARTIDA NO MODO HISTÓRIA SAI DAS ESTRELAS: a diferença (adversário menos nós, na mesma
  //   régua da tela do confronto: entre a A e outra divisão, as da A em dobro na régua de 10 e a diferença dividida por 2).
  //   2 ou mais a nosso favor: fácil · 1 a favor: normal · iguais: difícil · 1 ou 2 contra: muito difícil · 3 ou mais contra: especialista
  //   (o "expert": um 1 estrela contra um 5 estrelas). O jogo.js usa só o nível (difEstrelas: sem somar de novo a diferença de força).
  function difPorEstrelas(TT, nosso, adv) {
    const a = TIME_DE[nosso], b = TIME_DE[adv]; if (!a || !b) return 'normal';
    let ea = a.estrelas || 1, eb = b.estrelas || 1;
    const dA = TT ? divDe(garantirLiga(TT), nosso) : a.div0, dB = TT ? divDe(TT, adv) : b.div0;
    const misto = !!dA && !!dB && dA !== dB && (dA === 'A' || dB === 'A');   // (continental: o de fora não está na nossa tabela, régua normal)
    if (misto) { ea *= dA === 'A' ? 2 : 1; eb *= dB === 'A' ? 2 : 1; }
    const d = misto ? (eb - ea) / 2 : eb - ea;
    return d >= 3 ? 'especialista' : d >= 1 ? 'muito_dificil' : d >= 0 ? 'dificil' : d >= -1 ? 'normal' : 'facil';
  }
  function estrelasNoJogo(TT, k, outro) {
    const t = TIME_DE[k]; if (!t) return '';
    const dA = TT ? divDe(garantirLiga(TT), k) : t.div0, dB = TT ? divDe(TT, outro) : (TIME_DE[outro] || {}).div0;
    if (dA === dB || (dA !== 'A' && dB !== 'A')) return estrelasTxt(t.estrelas || 1);   // (pequeno do interior x Brasileirão B: a régua normal)
    return estrelasTxt((t.estrelas || 1) * (dA === 'A' ? 2 : 1), 10);
  }
  const sobeAntes = (p) => (['AR', 'CO', 'CL', 'BO'].includes(p) ? 2 : 3);   // quantos subiam (e caíam) nas temporadas que começaram antes da 8.1.14
  // (8.1.14, pedido do Herick) A TABELA COM O EFEITO DE CADA POSIÇÃO: a cor na frente de cada time (vaga continental, acesso, playoff, queda) e a legenda
  //   com a regra de verdade do país (MUg.zonas). Na 2ª argentina, uma tabela por zona; onde a queda é pela média de 3 anos, a tabela das médias embaixo.
  function htmlTabela27(TT, div, nosso, esc) {
    const p = TT.pais || 'BR', cl = classificacao(TT, div), tot = ligaDe(TT, div).length, rod = cl.reduce((m, x) => Math.max(m, x.j), 0), cn = TT.copas.cn || TT.copas.cdb;
    const Z = MUg.zonas(cl, { pais: p, div, ano: TT.ano, A: TT.times.A, copa: cn && cn.campeao, clg: TT.copas.cl && TT.copas.cl.campeao }), seta = { sobe: '<i class="tbSobe">▲</i>', cai: '<i class="tbCai">▼</i>' };
    const linha = (x, i) => '<tr class="' + (x.k === nosso ? 'nos ' : '') + (Z[i] ? 'z_' + Z[i].z : '') + '"><td>' + x.ps + (Z[i] && seta[Z[i].z] ? seta[Z[i].z] : '') + '</td><td><img src="' + urlArte(x.k) + '" alt="">' + esc(TIME_DE[x.k].nome)
      + ' <span class="tbEst">' + estrelasTxt(TIME_DE[x.k].estrelas || 1) + '</span></td><td><b>' + x.p + '</b></td><td>' + x.j + '</td><td>' + x.v + '</td><td>' + x.e + '</td><td>' + x.d + '</td><td>' + x.gp + '</td><td>' + x.gc + '</td><td>' + (x.gp - x.gc) + '</td></tr>';
    const cab = '<tr><th>#</th><th>' + esc(T('Time')) + '</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th></tr>', tab = (L) => '<table class="crTab tbTab">' + cab + L.join('') + '</table>';
    const notas = MUg.notas(p, div); let corpo = TT.zB && div === 'B' ? [0, 1].map((z) => '<h5 class="tbZona">' + esc(Tf('Zona {0}', 'AB'[z])) + '</h5>' + tab(cl.map((x, i) => (x.zn === z ? linha(x, i) : '')))).join('') : tab(cl.map(linha));
    if (div === 'A' && MUg.REGRA(p).media) { const M = MUg.medias(p, TT.ano, cl), cai = new Set(cl.filter((x, i) => Z[i] && Z[i].z === 'cai').map((x) => x.k)); corpo += '<h5 class="tbZona">' + esc(T('Média de pontos (3 temporadas)')) + '</h5><table class="crTab tbTab"><tr><th>#</th><th>' + esc(T('Time')) + '</th><th>' + esc(T('Média')) + '</th><th>P</th><th>J</th></tr>' + M.map((x, i) => '<tr class="' + (x.k === nosso ? 'nos ' : '') + (cai.has(x.k) ? 'z_cai' : '') + '"><td>' + (i + 1) + '</td><td><img src="' + urlArte(x.k) + '" alt="">' + esc(TIME_DE[x.k].nome) + '</td><td><b>' + x.m.toFixed(2) + '</b></td><td>' + x.p + '</td><td>' + x.j + '</td></tr>').join('') + '</table>'; }
    return '<p class="tbSub">' + esc(Tf('{0} de {1} rodadas', rod, tot)) + '</p><p class="tbLeg">' + MUg.legenda(Z).map(([z, t]) => '<span class="z_' + z + '"><i></i>' + esc(t) + '</span>').join('') + '</p>' + notas.map((n) => '<p class="tbSub">' + esc(n) + '</p>').join('') + corpo;
  }
  function htmlTabela(TT, div, nosso, esc) {
    garantirLiga(TT);
    if (TT.v27 && MUg) try { return htmlTabela27(TT, div, nosso, esc); } catch (e) { console.warn('[Brasileirão] tabela:', e); }   // (8.1.14)
    const cl = classificacao(TT, div), rod = TT.vagas.filter((v) => v.comp === 'liga' && v.feito).length;
    const fora = !!(MUg && TT.pais && TT.pais !== 'BR'), nS = fora ? sobeAntes(TT.pais) : 4, n = cl.length, cai = (i) => (fora && div === 'B' ? false : i >= n - nS);   // (8.0.29) fora: sobem e caem pela regra de lá (a 2ª de fora não cai)                       // (7.6.21) na B os 4 últimos caem para a Série C
    const marca = (i) => (div === 'B' && i < nS ? '<i class="tbSobe">▲</i>' : cai(i) ? '<i class="tbCai">▼</i>' : '');
    return '<p class="tbSub">' + esc(fora ? Tf('{0} de {1} rodadas', rod, ligaDe(TT, div).length) : Tf('{0} de 38 rodadas', rod)) + ' · ' + esc(fora ? (div === 'B' ? Tf('Os {0} primeiros sobem para a {1}.', nS, MUg.nomeLiga(TT.pais, 'A')) : Tf('Os {0} últimos caem para a {1}.', nS, MUg.nomeLiga(TT.pais, 'B'))) : div === 'B' ? T('Os 4 primeiros sobem para o Brasileirão A e os 4 últimos caem para a Série C.') : T('Os 4 últimos caem para o Brasileirão B.')) + '</p>'
      + '<table class="crTab tbTab"><tr><th>#</th><th>' + esc(T('Time')) + '</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th></tr>'
      + cl.map((x, i) => '<tr class="' + (x.k === nosso ? 'nos' : '') + (div === 'B' && i < nS ? ' sobe' : cai(i) ? ' cai' : '') + '"><td>' + (i + 1) + marca(i) + '</td><td><img src="' + urlArte(x.k) + '" alt="">' + esc(TIME_DE[x.k].nome)
        + ' <span class="tbEst">' + estrelasTxt(TIME_DE[x.k].estrelas || 1) + '</span></td><td><b>' + x.p + '</b></td><td>' + x.j + '</td><td>' + x.v + '</td><td>' + x.e + '</td><td>' + x.d + '</td><td>' + x.gp + '</td><td>' + x.gc + '</td><td>' + (x.gp - x.gc) + '</td></tr>').join('')
      + '</table>';
  }
  function htmlCopas(TT, nosso, esc) {
    const t0 = TIME_DE[nosso] || {}, out = [];
    for (const tipo of ['mc', 'ic', 'acs', 'lib', 'sul', 'cha', 'eur', 'con', 'cdb', 'cn', 'cl', 'est', 'reg']) {   // (8.0.29) as continentais e a copa nacional de fora
      const C = TT.copas[tipo]; if (!C) continue;
      const nm = tipo === 'est' ? Tf('Copa Estadual ({0})', t0.uf) : tipo === 'reg' ? Tf('Copa Regional {0}', T(NOME_REG[t0.reg] || '')) : MUg ? MUg.nomeComp(TT, tipo) || T('Copa do Brasil') : T('Copa do Brasil');
      if (C.po && !C.J.length) continue;   // (8.1.14)
      const grupos = C.cont && C.grupos && MUg ? C.grupos.map((G, gi) => '<p><b>' + esc(C.grupos.length === 1 ? T('Fase de liga') : Tf('Grupo {0}', 'ABCDEFGH'[gi])) + ':</b> ' + MUg.tabelaGrupo(C, gi).map((x, i) => '<span class="' + (x.k === nosso ? 'tbNos' : '') + '">' + (i + 1) + '. ' + esc(TIME_DE[x.k].sigla) + ' ' + x.p + '</span>').join(' · ') + '</p>').join('') : '';
      const linhas = grupos + C.fases.map((F, fi) => (C.cont && MUg && MUg.ehGrupoF(C, fi)) || !F.length ? '' : '<p><b>' + esc(nomeFase(C, fi, nosso)) + ':</b> ' + F.map((g) => '<span class="' + (g.c === nosso || g.f === nosso ? 'tbNos' : '') + '">' + esc(TIME_DE[g.c].sigla + ' ' + (g.gc < 0 ? '–' : g.gc) + ' x ' + (g.gf < 0 ? '–' : g.gf) + ' ' + TIME_DE[g.f].sigla) + (g.pen ? ' (' + g.pen[0] + '-' + g.pen[1] + ')' : '') + '</span>').join(' · ') + '</p>').join('');
      out.push('<div class="crCard"><h4>' + ICO.trofeu + ' ' + esc(nm) + (C.campeao ? ' · ' + esc(Tf('Campeão: {0}', TIME_DE[C.campeao].nome)) : '') + '</h4>' + linhas + '</div>');
    }
    return out.join('') || '<p>—</p>';
  }
  function htmlArtilharia(TT, nosso, esc, nomeJog) {
    garantirLiga(TT); const fora = !!(MUg && TT.pais && TT.pais !== 'BR');
    const nome = (x) => (x.nome === '__voce' ? nomeJog() : x.nome) + ' (' + TIME_DE[x.k].sigla + ')';
    const lista = (div, campo) => { const l = artilheiros(TT, 8, div, campo); return l.length ? l.map((x, i) => '<p class="' + (x.nome === '__voce' ? 'tbNos' : '') + '">' + (i + 1) + '. ' + esc(nome(x)) + ' · ' + esc(campo === 'a' ? Tf('{0} assistências', x.a) : Tf('{0} gols', x.g)) + '</p>').join('') : '<p>—</p>'; };
    let h = '';
    const gols = (div) => { const l = goleirosDe(estDe(TT, div), null, 8); return '<div class="crCard"><h4>' + ICO.trave + ' ' + esc(Tf('Goleiros: {0}', fora ? MUg.nomeLiga(TT.pais, div) : Tf('Brasileirão {0}', letraDiv(div)))) + '</h4><p style="margin:0 0 3px;opacity:.75">' + esc(T('A ordem soma nota, jogos sem sofrer gol, defesas e gols sofridos.')) + '</p>' + (l.length ? l.map((x, i) => '<p class="' + (x.nome === '__voce' ? 'tbNos' : '') + '">' + (i + 1) + '. ' + esc(nome(x)) + ' · ' + esc(Tf('{0} jogos sem sofrer gol', x.sg)) + ' · ' + esc(Tf('{0} defesas', x.df)) + ' · ' + esc(Tf('nota média {0}', (x.nota / x.j).toFixed(1))) + '</p>').join('') : '<p>—</p>') + '</div>'; };   // (8.14.0)
    if (souGoleiro()) h += gols(TT.divNosso);
    for (const div of [TT.divNosso, TT.divNosso === 'A' ? 'B' : 'A'])
      h += (souGoleiro() && div === TT.divNosso ? '' : gols(div)) + '<div class="crCard"><h4>' + ICO.bola + ' ' + esc(fora ? Tf('Artilharia: {0}', MUg.nomeLiga(TT.pais, div)) : Tf('Artilharia do Brasileirão {0}', letraDiv(div))) + '</h4>' + lista(div, 'g') + '</div><div class="crCard"><h4>' + ICO.alvo + ' ' + esc(fora ? Tf('Assistências: {0}', MUg.nomeLiga(TT.pais, div)) : Tf('Assistências do Brasileirão {0}', letraDiv(div))) + '</h4>' + lista(div, 'a') + '</div>';
    return h;
  }
  function htmlHistorico(P, esc) {
    const L = (P.temporadas || []).slice().reverse(); if (!L.length) return '';
    return '<div class="crCard"><h4>' + ICO.lista + ' ' + esc(T('Temporadas anteriores')) + '</h4>' + L.map((x) => '<p><b>' + esc(Tf('Temporada {0}', x.n)) + ':</b> ' + esc(x.pais && x.pais !== 'BR' && MUg ? Tf('{0}º na {1}', x.pos, MUg.nomeLiga(x.pais, x.div)) : Tf('{0}º no Brasileirão {1}', x.pos, letraDiv(x.div))) + ' · '
      + esc(Tf('Campeão da A: {0} · da B: {1}', TIME_DE[x.campA].sigla, TIME_DE[x.campB].sigla)) + ' · ' + esc(Tf('Subiram: {0} · Caíram: {1}', x.sobem.map((k) => TIME_DE[k].sigla).join(', '), x.caem.map((k) => TIME_DE[k].sigla).join(', ')))
      + (x.caemC && x.caemC.length ? ' · ' + esc(Tf(x.pais && x.pais !== 'BR' ? '3ª divisão: {0}' : 'Série C: {0}', x.caemC.map((k) => TIME_DE[k].sigla).join(', '))) : '') + '</p>').join('') + '</div>';
  }
  const CSS_TABELAS = `.tbTab td,.tbTab th{white-space:nowrap}.tbTab td img{width:16px;height:16px;image-rendering:pixelated;vertical-align:middle;margin-right:4px}
.tbTab tr.sobe td:first-child{box-shadow:inset 3px 0 0 #3fbf5a}.tbTab tr.cai td:first-child{box-shadow:inset 3px 0 0 #d8443a}.tbSobe{color:#3fbf5a;font-style:normal;margin-left:2px}.tbCai{color:#d8443a;font-style:normal;margin-left:2px}
.tbLeg{display:flex;flex-wrap:wrap;gap:3px 10px;margin:0 0 5px;font-size:10px}.tbLeg span{display:inline-flex;align-items:center;gap:4px}.tbLeg i{width:8px;height:8px;background:var(--z)}.tbZona{margin:8px 0 3px;font-size:11px}.z_c1{--z:#3f8fe8}.z_pre{--z:#8fd0f0}.z_c2{--z:#f08a2a}.z_c3{--z:#b070e0}.z_sobe{--z:#3fbf5a}.z_po{--z:#f2c230}.z_out{--z:#e8762a}.z_cai{--z:#d8443a}.tbTab tr[class*="z_"] td:first-child{box-shadow:inset 3px 0 0 var(--z)}
.tbEst{color:#f2c230;font-size:9px;letter-spacing:0}.tbSub{margin:0 0 4px;font-size:10px;opacity:.8}.tbNos{color:#f2c230;font-weight:700}`;

  // ============================================================================================ POPULARIDADE (15 a 100, 5 faixas)
  //   A torcida no estádio do Brasileirão B sai daqui (ocupação de 0 a 1). O sistema que faz ela subir ainda vai ser feito: por enquanto
  //   só existe a API (popularidade.somar), que guarda o motivo de cada mudança.
  const FAIXAS_POP = [
    { min: 15, nome: 'Torcida pequena', ocup: 0.16 }, { min: 30, nome: 'Torcida fiel', ocup: 0.3 }, { min: 45, nome: 'Torcida crescendo', ocup: 0.46 },
    { min: 60, nome: 'Torcida grande', ocup: 0.64 }, { min: 72, nome: 'Casa cheia', ocup: 0.84 },   // (7.6.20) 72: o teto da B vai até 75
  ];
  const faixaPop = (v) => { let i = 0; FAIXAS_POP.forEach((f, k) => { if (v >= f.min) i = k; }); return i; };
  // ============================================================================================ (7.6.20) OS CLÁSSICOS
  //   'maior' pesa mais (perguntas e popularidade); 'classico' e 'regional' (times sem rival no mesmo estado) pesam 1
  const RIVAIS = (() => {
    const L = [], todos = (ks, t) => { for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) L.push([ks[i], ks[j], t]); };
    todos(['urubu', 'laranjeiras', 'glorioso', 'colina'], 'classico'); todos(['periquito', 'timao', 'morumbi', 'peixe'], 'classico');
    L.push(['leaocaipira', 'touro', 'classico'], ['aurora', 'fogareu', 'classico'], ['pinguela', 'bernao', 'classico'],
      ['raposa', 'galo', 'maior'], ['coelhao', 'delrei', 'classico'], ['coelhao', 'raposa', 'classico'], ['coelhao', 'galo', 'classico'],
      ['imortal', 'saci', 'maior'], ['juventa', 'imortal', 'classico'], ['juventa', 'saci', 'classico'],
      ['coxa', 'furacao', 'maior'], ['fantasma', 'tubarao', 'classico'], ['esquadrao', 'leaodabarra', 'maior'], ['rubronegro', 'timbu', 'maior'],
      ['fortalecer', 'vovo', 'maior'], ['esmeraldino', 'vilarubra', 'maior'], ['dragao', 'esmeraldino', 'classico'], ['dragao', 'vilarubra', 'classico'],
      ['carvoeiro', 'avante', 'maior'], ['verdaooeste', 'carvoeiro', 'classico'], ['verdaooeste', 'avante', 'classico'],
      ['dourado', 'dragao', 'regional'], ['regatas', 'rubronegro', 'regional'], ['leaoazul', 'fortalecer', 'regional']);
    // (8.1.14) os clássicos de fora do Brasil, das duas divisões, e os dos clubes novos (as rivalidades de verdade de cada país)
    for (const [t, s] of [['maior', 'merengue-blaugrana verdiblanco-nervion carbayon-astur piopio-tinerfe gunners-lilywhites reddevils-merseyreds toffees-merseyreds blackcats-magpies villans-smallheath baggies-wolfpack swans-taffbirds southsaints-pompey canaries-tractors blades-owls clarets-redrose irons-denlions biscione-diavolo signora-granata lupa-aquile grifone-marinai tricolore-canarini isar-ruhrgelb ruhrgelb-knappen geissbock-fohlen rothosen-weser rothosen-freibeuter eiserne-altedame leine-okerloewen derclub-kleeblatt capitale-vieuxport gones-verts dogues-sangetor grenats-chardon xeneize-bandaroja academia-rojo cuervo-globo canalla-leproso pincha-lobotripero taladro-granate tatengue-sabalero albiazul-pirata bohemio-funebrero ciruja-decano albosalta-cuervosalta calamar-matador milrayitas-gasolero tomba-lepra embajador-cardenal verdolaga-poderoso escarlata-azucarero albomacul-bulla caturro-ruletero papayero-bucanero celestepaz-atigrado refinero-florecido cerrorico-banense aviador-amanecer cobracoral-rubronegro papao-leaoazul'],
      ['classico', 'merengue-colchonero leones-txuriurdin celeste-branquiazul murcielago-granota blaugrana-perico boquerones-nazari leonebro-oscense reddevils-citizens eagles-seagulls kingsroad-cottagers hoops-cottagers baggies-smallheath baggies-villans sherwood-rams sherwood-foxes reddevils-peacocks gunners-kingsroad signora-biscione vesuvio-lupa patavini-lanieri mastini-lanieri patavini-laguna felsina-canarini crociati-tricolore lupirpini-stregoni werkself-geissbock flingern-geissbock adlermain-karneval lilien-adlermain wildpark-brustring almwald-adlerland castroper-knappen lausitz-sachsen merlus-breton breton-canaris armor-finistere aiglons-rocher alsacien-grenats capitale-lumiere lumiere-etoilerouge cielmarine-vikings gloria-academiacba blanquinegro-lepra cuyabro-matecana blancoblanco-matecana leopardo-motilon albomacul-cruzado bulla-cruzado campanil-lila italico-hispano cobracoral-timbu dogao-tubarao']]) for (const p of s.split(' ')) L.push(p.split('-').concat(t));
    for (const x of L) if ((x[0] === 'urubu' && (x[1] === 'colina' || x[1] === 'laranjeiras')) || (x[0] === 'periquito' && x[1] === 'timao')) x[2] = 'maior';
    return L;
  })();
  const classicoEntre = (a, b) => { const x = RIVAIS.find((r) => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a)); return x ? x[2] : null; };
  // ============================================================================================ (7.6.20) AS REGRAS DA POPULARIDADE
  //   TETO por série e estrelas (A: 60 + 8 x estrelas; B: 40 + 7 x estrelas); INÍCIO = teto x 0,35 … 0,75 (1 a 5 estrelas) ± 5; por jogo:
  //   vitória +0,52 · empate 0 · derrota −0,55 · +0,08 por gol (até 3) · nota 8+ +0,15 · expulsão −1 · clássico ±2 (maior) / ±1, tudo
  //   x escala = (teto / 60) x (1 − fração do começo) / 0,45: o clube grande ganha e perde mais por jogo, e o que começa longe do teto
  //   anda mais; assim ~1 temporada quase toda de vitórias leva ao teto em qualquer série e estrela.
  //   O PERFIL (os Espectros acumulados) multiplica: Problemático (e Boçal) ganha x1,5 e perde x2; Humilde ganha x1 e perde x0,5;
  //   Tranquilo x1 e x1. A ENTREVISTA dá um bônus pontual (a resposta e o resultado). Acima do teto (subiu/caiu de série): −2 por jogo.
  const POP_REGRAS = {
    teto: (div, e) => (div === 'A' ? 60 + 8 * e : 40 + 7 * e),
    inicioFrac: [0.35, 0.45, 0.55, 0.65, 0.75],
    jogo: { v: 0.52, e: 0, d: -0.55, gol: 0.08, golMax: 3, nota8: 0.15, expulso: -1.0, advPerde: -0.5 },
    // (revisão) x teto/60 e x a distância do começo até o teto (1 estrela começa mais longe: anda mais por jogo; 5 estrelas, menos)
    escala: (teto, e) => ((teto || 60) / 60) * (e ? (1 - [0.35, 0.45, 0.55, 0.65, 0.75][Math.max(1, Math.min(5, e | 0)) - 1]) / 0.45 : 1),
    perfil: { problematico: [1.5, 2], humilde: [1, 0.5], tranquilo: [1, 1] },
    classico: { maior: 2, classico: 1, regional: 1 },
    entrevista: { humilde: { v: 0.15, e: 0.1, d: 0 }, tranquilo: { v: 0.1, e: 0, d: -0.1 }, problematico: { v: 0.4, e: 0, d: -0.4 }, bocal: { v: 0.6, e: -0.2, d: -0.6 } },
    autografo: 0.15,                                          // o autógrafo: ±0,15 x escala (a revisão mostrou que ±0,3 fixo empurrava o neutro para cima)
    coletivaX: 2, decai: 2,
  };
  // o que um jogo dá de popularidade (puro: usado no jogo e na simulação do revisor)
  function deltaPopJogo(o) {                                // o: { venceu, empate, gols, nota, expulso, classico, perfil, teto }
    const J = POP_REGRAS.jogo, mult = POP_REGRAS.perfil[o.perfil] || POP_REGRAS.perfil.tranquilo;
    const partes = [o.venceu ? J.v : o.empate ? J.e : J.d, Math.min(J.golMax, o.gols | 0) * J.gol, o.nota >= 8 ? J.nota8 : 0, o.expulso ? J.expulso : 0];
    if (o.classico) { const b = POP_REGRAS.classico[o.classico] || 1; partes.push(o.venceu ? b : o.empate ? 0 : -b); }
    let pos = 0, neg = 0; for (const x of partes) { if (x > 0) pos += x; else neg += x; }
    return Math.round((pos * mult[0] + neg * mult[1]) * (o.escala || POP_REGRAS.escala(o.teto)) * 100) / 100;
  }
  function bonusEntrevista(estilo, resultado, coletiva, escala) { const B = POP_REGRAS.entrevista[estilo]; return B ? Math.round((B[resultado] || 0) * (coletiva ? POP_REGRAS.coletivaX : 1) * (escala || 1) * 100) / 100 : 0; }

  // ============================================================================================ O MÓDULO NA CIDADE
  // ============================================================================================ (7.4.6) EMPRESÁRIOS E CONTRATOS
  //   O técnico (de qualquer clube) recomenda um empresário logo depois da contratação e passa 5 contatos. O pacote é sempre de 5
  //   meses (metade do campeonato, que tem 10), pago todo mês: a 1ª mensalidade na assinatura e as outras a cada 30 dias. Ela é
  //   descontada MESMO SEM SALDO (fica no vermelho), porque ele já começa a procurar clubes desde o contrato.
  //   times = propostas que ele leva para a janela · melhor = chance de cada uma ser de um time melhor que o atual
  //   sal = salário a mais · meses = durações de contrato que ele consegue (sem empresário: 6 ou 12 meses)
  const EMPRESARIOS = [
    { id: 1, nome: 'Juca Barbosa', preco: 200, times: 1, melhor: 0, sal: 0, meses: [12, 18], txt: 'Começou levando garoto da várzea para teste. Conhece gente em todo clube.' },
    { id: 2, nome: 'Rosângela Prado', preco: 250, times: 1, melhor: 0.1, sal: 0, meses: [12, 18], txt: 'Ex-jogadora de futsal. Tem bons contatos com os diretores.' },
    { id: 3, nome: 'Valdir Matos', preco: 350, times: 2, melhor: 0, sal: 0.15, meses: [12, 18, 24], txt: 'Negociador duro: não sai da mesa sem um salário melhor.' },
    { id: 4, nome: 'Helena Bastos', preco: 500, times: 2, melhor: 0.25, sal: 0.25, meses: [18, 24], txt: 'Advogada esportiva. Cuida de jogadores do Brasileirão A.' },
    { id: 5, nome: 'Marcão Vilela', preco: 1000, times: 3, melhor: 0.8, sal: 0.5, meses: [24, 36], txt: 'O empresário mais famoso do país. Se ele liga, os grandes atendem.' },
    // (7.6.23) o SEU ALCIMAR (vizinho.js): o melhor de todos, e não aparece na lista. Só com 100 corações, depois da revelação, pedindo a ele.
    //   Sem mensalidade e sem prazo: fica com 10% das luvas de cada contrato que o jogador assina com ele (renovação também). Larga o jogador
    //   se a amizade cair abaixo de 50 (vizinho.js). Na tela das propostas, a opinião dele em cada uma.
    { id: 6, nome: 'Seu Alcimar', preco: 0, comissao: 0.1, times: 4, melhor: 0.9, sal: 0.6, meses: [24, 36, 48], secreto: true, txt: 'Ex-goleiro do Glorioso da Estrela. Foi enganado por um empresário e jurou que com quem ele cuida isso não acontece.' },
  ];
  const EMP_DE = (id) => EMPRESARIOS.find((e) => e.id === id) || null;
  const PACOTE_MESES = 5;
  // o fim de um contrato de `meses` assinado no dia `dia`: o começo da janela (1º de junho ou 1º de dezembro) depois de `meses/6`
  //   metades de temporada (a metade em que ele assina conta como a 1ª)
  function fimDoContrato(c, dia, meses) {
    if (typeof Calendario === 'undefined') return dia + meses * 30;
    const j1 = Calendario.jan1(c, dia), h = Math.max(1, Math.round((meses || 12) / 6)), W = [];
    for (let a = 0; W.length < h; a++) for (const w of [150, 330]) { const dW = j1 + a * 360 + w; if (dW > dia + 10 && W.length < h) W.push(dW); }
    return W[h - 1];
  }
  // os 40 times das duas séries, do mais forte para o mais fraco (a força da temporada atual)
  function rankingTimes(T0) {
    const K = T0 && T0.times ? T0.times.A.concat(T0.times.B) : TIMES_A.concat(TIMES_B).map((t) => t.k);
    return K.slice().sort((a, b) => forcaTime(TIME_DE[b]).media - forcaTime(TIME_DE[a]).media);
  }
  // o salário de um clube pela posição dele entre os 40 (o melhor da A paga uns 450 por jogo; o pior da B, 100)
  function salarioDoClube(rank) { return 100 + (39 - clampN(rank, 0, 39)) * 9; }
  // (8.1.1, pedido do Herick) O TETO DOS SALÁRIOS: uma proposta paga no máximo 2 mil fakes por jogo, e só os melhores clubes do mundo
  //   chegam perto disso (o fator do topo sobe o salário dos ~10 mais fortes do mundo); o empresário, a renovação e o aumento do técnico
  //   podem passar dos 2 mil, mas nunca dos 3 mil. SAL_TOPO é a força dos melhores (medida uma vez: o mais forte de todos os países).
  const SAL_PROP = 2000, SAL_MAX = 3000;
  let SAL_TOPO = null;
  function fatorTopo(k) {
    if (SAL_TOPO == null) { let mx = 0; for (const q of Object.keys(TIME_DE)) { const f = forcaNum(q); if (f > mx) mx = f; } SAL_TOPO = mx || 9; }
    const u = clampN((forcaNum(k) - (SAL_TOPO - 1.1)) / 1.1, 0, 1); return 1 + 0.75 * u * u;   // até +75% para o mais forte do mundo
  }
  const tetoProposta = (v) => Math.min(SAL_PROP, v), tetoSal = (v) => Math.min(SAL_MAX, Math.max(0, v | 0));

  function criar(api) {
    const S = () => api.S();
    const M = { cena: false, onibus: null, tLento: 0, filaMsg: [], tMsg: 0, lendo: false };
    const dados = () => S().dados;
    const pro = () => { const d = dados(); return (d.pro = d.pro || { etapa: 'nada' }); };
    movElenco = (k) => { try { const e = pro().elencoMov; return (e && e[k]) || null; } catch (er) { return null; } };   // (8.0.54) as transferências do elenco ficam no save (elencoB lê por aqui)
    const agora = () => hAbs(dados().dia || 1, dados().hora || 0);
    const pk = (l) => l[Math.floor(Math.random() * l.length)];
    const nomeJ = () => { try { return api.nomeJog(); } catch (e) { return 'Você'; } };
    const vozJ = () => (typeof PERSONAGEM !== 'undefined' && typeof PERSONAGEM.voz === 'number' ? PERSONAGEM.voz : 2);
    const posJ = () => { const p = (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.posicaoHist) || 'FWD'; return ['GK', 'DEF', 'MID', 'FWD'].includes(p) ? p : 'FWD'; };
    const namorando = () => { const n = dados().namorando; return !!(n && !n.amante); };   // (8.1.8) o amante não conta
    const parDe = (d) => { for (const [k, nome, fem] of [['lucia', 'Lúcia', true], ['joao', 'João', false], ['julia', 'Júlia', true], ['carla', 'Carla', true], ['rosa', 'Rosa', true], ['cadu', 'Cadu', false], ['violeta', 'Violeta', true], ['indigo', 'Índigo', false], ['breno', 'Breno', false]]) { const x = k === 'lucia' ? d : d[k]; if (x && x.namorando && !x.namorando.amante) return { nome, fem }; } return null; };
    const gravar = () => { try { api.gravar(dados().ponto || 'chegada'); } catch (e) { /* sem save */ } };
    const fmt = (h) => api.fmtHora(h);
    const DIAS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];

    // (7.6.20) a popularidade nova: teto por série e estrelas, início pelo tamanho do clube, o perfil do jogador multiplica
    const popP = () => { const P = pro(); if (P.popV !== 2) { P.pop = {}; P.popV = 2; } P.pop = P.pop || {}; return P; };   // saves antigos: recalcula (o 15 da B era provisório)
    const popularidade = {
      teto(k) {
        const t = TIME_DE[k]; if (!t || t.pequeno) return 30;
        const T0 = temp(), div = (T0 && garantirLiga(T0) && divDe(T0, k)) || t.div0 || 'B';
        return POP_REGRAS.teto(div, clampN((t.estrelas || t.estrelas0 || 1) | 0, 1, 5));
      },
      inicio(k) {
        const t = TIME_DE[k]; if (!t) return POP0; const e = clampN((t.estrelas || t.estrelas0 || 1) | 0, 1, 5), tt = this.teto(k);
        return r1(clampN(tt * POP_REGRAS.inicioFrac[e - 1] + ((semDe('pop|' + k) % 11) - 5), 5, tt));
      },
      valor(k) { const P = popP(); if (P.pop[k] != null) return P.pop[k]; return this.inicio(k); },
      somar(k, n, motivo) {
        const P = popP(), v0 = this.valor(k), tt = this.teto(k);
        let v = v0 + n; if (n > 0) v = Math.min(v, Math.max(v0, tt));             // não passa do teto (quem já está acima não sobe mais)
        v = Math.round(clampN(v, 0, 100) * 100) / 100;                           // (7.6.20) 2 casas: os passos pequenos não somem no arredondamento
        if (k === P.clube) { const tj = (temp() && temp().j1) || 0; if (!P.popAc || P.popAc.t !== tj) P.popAc = { t: tj, v: 0 }; P.popAc.v = Math.round((P.popAc.v + v - v0) * 100) / 100; }   // o ganho da temporada (a coletiva)
        P.pop[k] = v; (P.popLog = P.popLog || []).push([dados().dia | 0, k, r1(v - v0), String(motivo || '')]); if (P.popLog.length > 80) P.popLog.shift();
        if (k === P.clube) { try { fama.aoMudar(n, v - v0); } catch (e) { /* a fama não trava a popularidade */ } }   // (8.0.46) os seguidores andam junto (contam o que foi pedido, mesmo com a popularidade já no teto)
        return v;
      },
      decair() {                                                              // acima do teto (mudou de série ou perdeu estrela): −2 por jogo
        const P = popP(); for (const k of Object.keys(P.pop)) { const tt = this.teto(k); if (P.pop[k] > tt) this.somar(k, -Math.min(POP_REGRAS.decai, P.pop[k] - tt), 'acima do teto');
          else if (k !== P.clube) { const i0 = this.inicio(k), d = i0 - P.pop[k]; if (Math.abs(d) >= 0.05) P.pop[k] = Math.round((P.pop[k] + Math.sign(d) * Math.min(0.1, Math.abs(d))) * 100) / 100; } }   // (7.6.20) os outros clubes voltam devagar ao normal deles
      },
      escala(k) { const t = TIME_DE[k]; return POP_REGRAS.escala(this.teto(k), t && !t.pequeno ? clampN((t.estrelas || t.estrelas0 || 1) | 0, 1, 5) : 0); },
      perfil() { try { const t = Espectros.valor('tranquilo'), h = Espectros.valor('humilde'); return t <= -25 ? 'problematico' : h >= 25 ? 'humilde' : 'tranquilo'; } catch (e) { return 'tranquilo'; } },
      faixa(k) { return faixaPop(this.valor(k)); },
      nomeFaixa(k) { return T(FAIXAS_POP[this.faixa(k)].nome); },
      ocupacao(k) { return FAIXAS_POP[this.faixa(k)].ocup; },
      FAIXAS: FAIXAS_POP,
    };
    // ================================================================ (8.0.46, pedido do Herick) A FAMA DO JOGADOR: OS SEGUIDORES E A TENDÊNCIA
    //   A popularidade (acima) continua sendo a régua de 0 ao teto do clube, que enche o estádio. Por cima dela:
    //   · OS SEGUIDORES (P.fama.seg) não têm teto: sobem a cada ganho de popularidade (mesmo com ela já no teto) e a cada jogo, e caem
    //     um pouco a cada perda. O tamanho do passo é o ALCANCE da liga (Série B 60 mil; Série A 900 mil; fora do Brasil de 3 a 6
    //     milhões, pelas estrelas do clube): é difícil ficar famoso na B e bem mais rápido num grande da Europa.
    //   · OS DEGRAUS (FAMA_NIVEIS): o topo ("Estrela mundial") é com 10 milhões; a conta continua depois (12, 20, 200 milhões).
    //   · A TENDÊNCIA: a soma do que a popularidade andou nos últimos 7 dias (subindo, caindo ou estável), mostrada no mapa da cidade
    //     grande (famaMetro.js) e na tela do pós-jogo.
    //   · A HERANÇA (herdarPop, chamada na troca de clube): ele não começa do zero. A fração do teto que ele tinha no clube antigo vai
    //     para o novo (65% dela subindo de divisão ou de país, 80% no mesmo nível), nunca abaixo do começo normal do clube.
    //   · QUEM JÁ É CONHECIDO SOBE MAIS FÁCIL: a partir de 500 mil seguidores os ganhos de popularidade valem até 1,4 vezes.
    const FAMA_NIVEIS = [[0, 'Sem fama'], [10e3, 'Promessa'], [100e3, 'Nome na cidade'], [1e6, 'Fama nacional'], [5e6, 'Ídolo'], [10e6, 'Estrela mundial']];
    const fama = {
      alcance(k) { const t = TIME_DE[k]; if (!t || t.pequeno) return 8e3; let fora = false; try { fora = !!(MUg && MUg.paisDe(k) !== 'BR'); } catch (e) { fora = false; }
        const e = clampN((t.estrelas || t.estrelas0 || 1) | 0, 1, 5); let div = 'B'; try { const T0 = temp(); div = (T0 && garantirLiga(T0) && divDe(T0, k)) || t.div0 || 'B'; } catch (er) { div = t.div0 || 'B'; }
        return fora ? (div === 'A' ? 2.4e6 * (1 + e * 0.3) : 4e5) : div === 'A' ? 9e5 : 6e4; },
      F() { const P = pro(); if (!P.fama || typeof P.fama.seg !== 'number') { const k = P.clube, v = k ? popularidade.valor(k) : POP0, tt = k ? popularidade.teto(k) : 60; P.fama = { seg: Math.round(this.alcance(k) * Math.pow(v / tt, 2) * 0.5) + 200 + (semDe('seg|' + nomeJ()) % 300), feitos: {} }; } return P.fama; },
      seg() { return Math.round(this.F().seg); },
      ganhoX() { const sg = this.F().seg; return sg >= 5e5 ? Math.min(1.4, 1 + Math.log10(sg / 5e5) * 0.25) : 1; },
      aoMudar(pedido, real) {                                               // pedido: o que a regra quis somar; real: o que a popularidade andou (o teto corta)
        const P = pro(), Fm = this.F(), k = P.clube, v = popularidade.valor(k), tt = popularidade.teto(k) || 60;
        if (pedido > 0) Fm.seg += this.alcance(k) * 0.012 * pedido * (0.5 + v / tt); else if (pedido < 0) Fm.seg -= Fm.seg * Math.min(0.03, 0.006 * -pedido);
        Fm.seg = Math.max(100, Fm.seg);
      },
      aoJogar(nota) { const P = pro(), Fm = this.F(), k = P.clube, v = popularidade.valor(k), tt = popularidade.teto(k) || 60; Fm.seg += this.alcance(k) * 0.004 * (v / tt) * clampN(((+nota || 6) - 4) / 3, 0.2, 1.6); },
      nivel() { const sg = this.F().seg; let i = 0; FAMA_NIVEIS.forEach((n, j) => { if (sg >= n[0]) i = j; }); return i; },
      tendencia(dias) { const P = pro(), h = dados().dia | 0, L = P.popLog || []; let sd = 0; for (const x of L) if (x[1] === P.clube && h - x[0] < (dias || 7) && h - x[0] >= 0) sd += x[2]; return Math.round(sd * 100) / 100; },
      segTxt(n) { const v = n == null ? this.seg() : n, c = (x) => String(Math.round(x * 10) / 10).replace('.', /K/.test(T('{0} mil')) ? '.' : ','); return v >= 1e6 ? Tf('{0} mi', c(v / 1e6)) : v >= 1e4 ? Tf('{0} mil', c(v / 1e3)) : String(Math.round(v)); },
      info() { const P = pro(), k = P.clube; if (!k) return null; const v = popularidade.valor(k), tt = popularidade.teto(k), d7 = this.tendencia(7), i = this.nivel(), px = FAMA_NIVEIS[i + 1];
        return { v, teto: tt, d7, tend: d7 >= 0.3 ? 1 : d7 <= -0.3 ? -1 : 0, seg: this.seg(), segTxt: this.segTxt(), nivel: i, nome: T(FAMA_NIVEIS[i][1]), falta: px ? Math.max(0, Math.round(px[0] - this.F().seg)) : 0, proximo: px ? T(px[1]) : '', topo: !px, hoje: this.tendencia(1) }; },
      // a campanha, o evento de rua, a doação: mexe na popularidade pelo tamanho do clube (como a entrevista) e conta para a tendência
      evento(pts, motivo) { const P = pro(); if (!P.clube) return 0; const x = Math.round(pts * popularidade.escala(P.clube) * (pts > 0 ? this.ganhoX() : 1) * 100) / 100; popularidade.somar(P.clube, x, motivo); gravar(); return x; },
      herdar(antigo, novo) {
        const P = popP(); if (!antigo || !novo || antigo === novo) return; const f0 = clampN(popularidade.valor(antigo) / (popularidade.teto(antigo) || 60), 0, 1), tt = popularidade.teto(novo);
        const sobe = this.alcance(novo) > this.alcance(antigo) * 1.5, v = Math.round(clampN(tt * f0 * (sobe ? 0.65 : 0.8), popularidade.inicio(novo), tt * 0.92) * 100) / 100;
        if (v > popularidade.valor(novo)) P.pop[novo] = v;
      },
    };

    // trava: enquanto uma cena longa roda, nada (ligação, mensagem, outra cena) devolve o controle no meio dela
    function travar() { const s = S(); s.modo = 'cena'; if (api.UI && api.UI()) { try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ } } return setInterval(() => { const q = S(); if (q && q.ativo && q.modo !== 'cena' && q.modo !== 'saindo') q.modo = 'cena'; }, 120); }

    // ---------------------------------------------------------------- o ANO andando para a frente (o contrário do começo do jogo)
    function anosAvancando(a0, a1, txt) {
      return new Promise((fim) => {
        const el = document.createElement('div'); el.id = 'sbAno';
        el.style.cssText = 'position:fixed;inset:0;z-index:31;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#000;color:#fff;opacity:0;transition:opacity .8s ease';
        el.innerHTML = '<div style="font:700 clamp(56px,calc(24 * var(--avh, 1vh)),130px)/1 var(--font-display,monospace);letter-spacing:.06em;font-variant-numeric:tabular-nums">' + (a0 == null ? '' : a0) + '</div><p style="margin:0;font:700 14px/1.2 var(--font-display,monospace);letter-spacing:.14em;text-transform:uppercase;opacity:0;transition:opacity .6s">' + escH(txt || '') + '</p>';
        (document.getElementById('raizJogo') || document.body).appendChild(el);
        const num = el.firstChild, leg = el.lastChild;
        requestAnimationFrame(() => { el.style.opacity = '1'; });
        if (a0 == null) { num.style.display = 'none'; setTimeout(() => { leg.style.opacity = '1'; setTimeout(() => fim(el), 1900); }, 700); return; }
        setTimeout(() => {
          const ini = performance.now(), dur = 2200;
          const passo = (n) => { const k = Math.min(1, (n - ini) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; num.textContent = String(Math.round(a0 + (a1 - a0) * e)); if (k < 1) requestAnimationFrame(passo); else { leg.style.opacity = '1'; setTimeout(() => { fim(el); }, 1700); } };
          requestAnimationFrame(passo);
        }, 1100);
      });
    }

    // ================================================================ O PRESENTE: o aquecimento do começo do jogo, dois anos depois
    //   Mesmo campo (várzea padrão), mesmo uniforme todo branco, mesma câmera girando. Dois olheiros na beira do campo, de
    //   prancheta na mão. Namorando: a Lúcia do lado de fora do alambrado, pulando e torcendo.
    const BASE = { x: -3, z: 0 };
    async function modeloAdulto(ap, femi, roupa, cores) {
      try { const F2 = await Fases.carregar('fase2'); if (F2 && F2.modeloPessoa) return F2.modeloPessoa({ ap, fem: femi, roupa, cores }); } catch (e) { console.warn('[Brasileirão B] modelo:', e); }
      return null;
    }
    // (8.1.2, pedido do Herick) quem namora com ele na beira do campo: [o que o jogador diz, o grito], do jeito de cada um
    const XP = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
    // (9.13.0) a idade no corpo e as mensagens de quem criou o jogador da nova geração
    const TXI = { quem: XP('Preparação física', 'Fitness staff', 'Preparación física', 'Preparazione atletica', 'Préparation physique'), caiu: XP('Velocidade neste ano: menos {0}.', 'Speed this year: down {0}.', 'Velocidad este año: menos {0}.', 'Velocità quest’anno: meno {0}.', 'Vitesse cette année : moins {0}.'),
      i31: XP('{0} anos. A perna ainda responde, só demora meio segundo para atender. É normal. O passe não envelhece.', '{0} years old. Your legs still answer, they just take half a second to pick up. That’s normal. Passing doesn’t age.', '{0} años. Las piernas todavía responden, solo tardan medio segundo en atender. Es normal. El pase no envejece.', '{0} anni. Le gambe rispondono ancora, ci mettono solo mezzo secondo in più. È normale. Il passaggio non invecchia.', '{0} ans. Les jambes répondent encore, avec une demi-seconde de retard. C’est normal. La passe ne vieillit pas.'),
      i33: XP('{0} anos. Agora quem manda no treino é a recuperação. Menos corrida, mais cabeça.', '{0} years old. Recovery runs the training now. Less running, more thinking.', '{0} años. Ahora en el entrenamiento manda la recuperación. Menos carrera, más cabeza.', '{0} anni. Adesso in allenamento comanda il recupero. Meno corsa, più testa.', '{0} ans. Maintenant, c’est la récupération qui commande. Moins de course, plus de tête.'),
      i35: XP('{0} anos. Vai ter gente de dezenove passando voando. Deixa passar: a bola vai até você.', '{0} years old. Nineteen-year-olds will fly past you. Let them: the ball will come to you.', '{0} años. Van a pasar volando chicos de diecinueve. Que pasen: la pelota viene a ti.', '{0} anni. Ti passeranno accanto i diciannovenni. Lasciali andare: la palla viene da te.', '{0} ans. Des joueurs de dix-neuf ans vont te passer devant. Laisse-les filer : le ballon viendra à toi.'),
      i35g: XP('{0} anos. A perna pesa mais na saída do gol. No lugar certo, você pula menos.', '{0} years old. Your legs feel heavier coming off your line. In the right spot, you dive less.', '{0} años. Las piernas pesan más al salir del arco. En el lugar justo, te tiras menos.', '{0} anni. Le gambe pesano di più nelle uscite. Al posto giusto, ti tuffi meno.', '{0} ans. Les jambes pèsent plus dans les sorties. Bien placé, tu plonges moins.|{0} ans. Les jambes pèsent plus dans les sorties. Bien placée, tu plonges moins.'),
      i37: XP('{0} anos. O exame diz uma coisa e o jogo diz outra. Vamos ouvir os dois.', '{0} years old. The tests say one thing and the matches say another. We’ll listen to both.', '{0} años. El examen dice una cosa y el partido otra. Vamos a escuchar a los dos.', '{0} anni. Gli esami dicono una cosa e la partita un’altra. Ascoltiamo entrambi.', '{0} ans. Les examens disent une chose, les matchs une autre. On écoutera les deux.'),
      i40: XP('{0} anos. É o último ano que o corpo assina. Vamos aproveitar cada jogo.', '{0} years old. This is the last year your body will sign for. Let’s enjoy every match.', '{0} años. Es el último año que el cuerpo firma. A disfrutar cada partido.', '{0} anni. È l’ultimo anno che il corpo firma. Godiamoci ogni partita.', '{0} ans. C’est la dernière année que le corps signe. Profitons de chaque match.'),
      p1: XP('Eu vi a sua apresentação daqui do sofá. Quem estava do meu lado teve que ouvir a história inteira.', 'I watched your presentation from the sofa. Whoever was next to me had to hear the whole story.', 'Vi tu presentación desde el sofá. Quien estaba al lado tuvo que escuchar toda la historia.', 'Ho visto la tua presentazione dal divano. Chi era accanto a me si è dovuto sorbire tutta la storia.', 'J’ai regardé ta présentation depuis le canapé. La personne à côté de moi a eu droit à toute l’histoire.'), p1b: XP('Come direito, dorme cedo e não lê comentário depois da derrota. O resto você sabe melhor do que eu.', 'Eat well, sleep early and don’t read the comments after a defeat. You know the rest better than I do.', 'Come bien, duerme temprano y no leas comentarios después de perder. Lo demás lo sabes mejor que yo.', 'Mangia bene, dormi presto e non leggere i commenti dopo una sconfitta. Il resto lo sai meglio di me.', 'Mange bien, dors tôt et ne lis pas les commentaires après une défaite. Le reste, tu le sais mieux que moi.'),
      p2: XP('O PRIMEIRO GOL! Eu gritei tanto que o vizinho veio ver se estava tudo bem. Estava.', 'YOUR FIRST GOAL! I screamed so loud the neighbour came to check if everything was fine. It was.', '¡EL PRIMER GOL! Grité tanto que el vecino vino a ver si estaba todo bien. Estaba.', 'IL PRIMO GOL! Ho urlato così forte che il vicino è venuto a vedere se andava tutto bene. Andava.', 'TON PREMIER BUT ! J’ai crié si fort que le voisin est venu voir si tout allait bien. Tout allait bien.'), p2g: XP('PRIMEIRO JOGO SEM SOFRER GOL! Eu gritei tanto que o vizinho veio ver se estava tudo bem. Estava.', 'YOUR FIRST CLEAN SHEET! I screamed so loud the neighbour came to check if everything was fine. It was.', '¡PRIMER PARTIDO SIN GOLES EN CONTRA! Grité tanto que el vecino vino a ver si estaba todo bien. Estaba.', 'PRIMA PORTA INVIOLATA! Ho urlato così forte che il vicino è venuto a vedere se andava tutto bene. Andava.', 'TON PREMIER MATCH SANS ENCAISSER ! J’ai crié si fort que le voisin est venu voir si tout allait bien. Tout allait bien.'), p2b: XP('Eu fiz {0} na carreira. Ainda bem que eu parei antes de você chegar.', 'I scored {0} in my career. Good thing I stopped before you showed up.', 'Yo hice {0} en mi carrera. Menos mal que paré antes de que llegaras.', 'Io ne ho fatti {0} in carriera. Meno male che ho smesso prima del tuo arrivo.', 'J’en ai marqué {0} dans ma carrière. Heureusement que j’ai arrêté avant ton arrivée.') };
    // o pai ou a mãe acompanha de longe: depois da apresentação e no primeiro gol (ou no primeiro jogo sem sofrer gol)
    function mensagensDosPais() { const d = dados(), Q = d.pais, P = pro(); if (!Q || !contratado()) return; const E = P.est || {}, gk = souGoleiro(); if (!Q.m1 && !P.apresentar) { Q.m1 = 1; M.filaMsg.push(['pais', { t: TXI.p1, pe: TXI.p1b }]); } else if (Q.m1 && !Q.m2 && ((gk ? E.sg : E.g) | 0) > 0) { Q.m2 = 1; M.filaMsg.push(['pais', { t: gk ? TXI.p2g : TXI.p2, pe: !gk && !Q.gk && (Q.gols | 0) > 1 ? TXI.p2b : '', n: Q.gols | 0 }]); } }
    const Tx2 = (k) => { const v = T(k); if (v.indexOf('|') < 0) return v; const q = v.split('|'); return fem() ? q[1] : q[0]; };
    const FALA_TORCIDA = {
      lucia: [XP('Ah, e claro que a Lúcia está aqui.', 'Oh, and of course Lúcia is here.', 'Ah, y claro que Lúcia está aquí.', 'Ah, e ovviamente c’è Lúcia.', 'Ah, et bien sûr, Lúcia est là.'),
        XP('Vai lá, amor! Mostra pra eles quem você é!', 'Go on, love! Show them who you are!', '¡Vamos, amor! ¡Muéstrales quién eres!', 'Vai, amore! Fagli vedere chi sei!', 'Vas-y, mon amour ! Montre-leur qui tu es !')],
      julia: [XP('A Júlia veio direto do treino, de tênis e tudo.', 'Júlia came straight from training, running shoes and all.', 'Júlia vino directo del entrenamiento, con zapatillas y todo.', 'Júlia è venuta direttamente dall’allenamento, con le scarpe da corsa.', 'Júlia est venue directement de l’entraînement, en baskets.'),
        XP('Primeiro toque limpo e cabeça erguida! Você sabe fazer isso!', 'Clean first touch and head up! You know how to do this!', '¡Primer toque limpio y cabeza arriba! ¡Tú sabes hacerlo!', 'Primo tocco pulito e testa alta! Lo sai fare!', 'Première touche propre et tête haute ! Tu sais le faire !')],
      joao: [XP('O João chegou antes de todo mundo. Tá mais nervoso do que eu.', 'João got here before everyone. He’s more nervous than I am.', 'João llegó antes que todos. Está más nervioso que yo.', 'João è arrivato prima di tutti. È più nervoso di me.', 'João est arrivé avant tout le monde. Il a plus le trac que moi.'),
        XP('É a mesma bola do sintético! Joga do nosso jeito que ninguém te segura!', 'It’s the same ball as on the turf! Play our way and nobody can stop you!', '¡Es la misma pelota del sintético! ¡Juega a nuestra manera y nadie te para!', 'È lo stesso pallone del sintetico! Gioca a modo nostro e nessuno ti ferma!', 'C’est le même ballon qu’au synthétique ! Joue à notre façon et personne ne t’arrêtera !')],
      carla: [XP('A Carla veio. Ela disse que não ia gritar.', 'Carla came. She said she wouldn’t shout.', 'Vino Carla. Dijo que no iba a gritar.', 'È venuta Carla. Ha detto che non avrebbe urlato.', 'Carla est venue. Elle avait dit qu’elle ne crierait pas.'),
        XP('EU ACREDITO EM VOCÊ, TÁ OUVINDO? VAI!', 'I BELIEVE IN YOU, YOU HEAR ME? GO!', '¡CREO EN TI! ¿ME OYES? ¡VAMOS!', 'IO CREDO IN TE, MI SENTI? VAI!', 'JE CROIS EN TOI, TU M’ENTENDS ? VAS-Y !')],
      rosa: [XP('E a Rosa trouxe uma sacola de lanche para depois do jogo.', 'And Rosa brought a bag of snacks for after the game.', 'Y Rosa trajo una bolsa de comida para después del partido.', 'E Rosa ha portato una borsa di merende per dopo la partita.', 'Et Rosa a apporté un sac de goûters pour après le match.'),
        XP('Joga feliz, viu? E se cair, levanta, que eu tô de olho nesse joelho!', 'Play happy, okay? And if you fall, get up, I’m watching that knee!', 'Juega feliz, ¿sí? ¡Y si te caes, levántate, que estoy mirando esa rodilla!', 'Gioca felice, eh? E se cadi, rialzati, che tengo d’occhio quel ginocchio!', 'Joue avec le sourire, d’accord ? Et si tu tombes, relève-toi, je surveille ce genou !')],
      cadu: [XP('O Cadu está ali, com um caderninho. Aposto que anotou os olheiros.', 'Cadu’s over there with a little notebook. I bet he wrote down the scouts.', 'Cadu está allí con una libretita. Apuesto a que anotó a los ojeadores.', 'C’è Cadu, con un quadernetto. Scommetto che si è segnato gli osservatori.', 'Cadu est là, avec un petit carnet. Je parie qu’il a noté les recruteurs.'),
        XP('De nós dois, a coragem sempre foi sua. Agora joga com ela!', 'Out of the two of us, you were always the brave one. Now play like it!', 'De los dos, tú siempre tuviste más valor. ¡Ahora juega así!', 'Tra noi due sei sempre stato tu il coraggio. Adesso gioca così!|Tra noi due sei sempre stata tu il coraggio. Adesso gioca così!', 'De nous deux, c’est toi qui as toujours eu du cran. Maintenant, joue comme ça !')],
      violeta: [XP('Aquela mancha preta na arquibancada é a Violeta. Ela trouxe cartaz com caveira.', 'That black spot in the stands is Violet. She brought a skull sign.', 'Esa mancha negra en la tribuna es Violeta. Trajo un cartel con calavera.', 'Quella macchia nera in tribuna è Viola. Ha un cartello con il teschio.', 'Cette tache noire en tribune, c’est Violette. Elle a une pancarte tête de mort.'),
        XP('Vai lá e faz arte! Se errar, a gente chama de abstrato!', 'Go out there and make art! If you miss, we’ll call it abstract!', '¡Ve y haz arte! ¡Si fallas, decimos que es abstracto!', 'Vai e fai arte! Se sbagli, diciamo che è astratto!', 'Vas-y, fais de l’art ! Si tu rates, on dira que c’est abstrait !')],
      indigo: [XP('O Índigo veio. De terno. Na arquibancada de cimento, com um lencinho para sentar em cima.', 'Indigo came. In a suit. On the concrete stands, sitting on a handkerchief.', 'Vino Índigo. De traje. En la tribuna de cemento, sentado sobre un pañuelo.', 'È venuto Indaco. In abito. Sugli spalti di cemento, seduto su un fazzoletto.', 'Indigo est venu. En costume. Sur les gradins en béton, assis sur un mouchoir.'),
        XP('Vá e termine o que começou. É o conselho que eu demorei anos para seguir.', 'Go and finish what you started. It’s the advice I took years to follow.', 'Ve y termina lo que empezaste. Es el consejo que tardé años en seguir.', 'Vai e finisci quello che hai iniziato. È il consiglio che ho seguito dopo anni.', 'Va finir ce que tu as commencé. C’est le conseil que j’ai mis des années à suivre.')],
      breno: [XP('Aquele de camisa apertada gritando antes de o jogo começar é o Breno. O jogo ainda não começou.', 'That guy in the tight shirt yelling before kickoff is Breno. The game hasn’t started yet.', 'Ese de camisa apretada que grita antes de empezar es Breno. Aún no empezó el partido.', 'Quello con la maglia stretta che urla prima del fischio è Breno. La partita non è iniziata.', 'Le gars au maillot serré qui crie avant le coup d’envoi, c’est Breno. Le match n’a pas commencé.'),
        XP('Esquece o olheiro! Joga igual no quintal! Eu tô aqui!', 'Forget the scout! Play like in the yard! I’m right here!', '¡Olvida al ojeador! ¡Juega como en el patio! ¡Aquí estoy!', 'Dimentica l’osservatore! Gioca come in cortile! Io sono qui!', 'Oublie le recruteur ! Joue comme dans le jardin ! Je suis là !')],
    };
    async function montarAquecimento() {
      const P0 = typeof PARTIDA_PADRAO !== 'undefined' ? PARTIDA_PADRAO : {};
      montarPartida(Object.assign({}, P0, { campo: 'varzea', horario: 'dia', clima: 'seco', times: [timePeneira(0, posJ()), timePeneira(1)], mandante: 0, usuario: { nome: nomeJ(), posicao: posJ() } }));
      kickoff(0); G.state = 'menu'; snapCamera();
      for (const o of ESTADIO.children) if (o.geometry && o.geometry.getAttribute && o.geometry.getAttribute('aFase')) o.visible = false;   // a torcida (a malha de sprites): ninguém na arquibancadinha, só quem importa na cena
      const ap = api.aparenciaNaPartida(), atores = [];
      const b = makeAthlete({ camisa: '#FFFFFF', listra: '#FFFFFF', gola: '#E4E4E4', numero: numJ(), calcao: 0xFFFFFF, meia: '#FFFFFF', sola: '#E4E4E4', corTexto: '#111111',
        pele: ap.pele, cabelo: ap.cabelo, estilo: ap.estilo, barba: ap.barba, rosto: ap.rosto, labio: ap.labio, corBarba: ap.corBarba, manga: ap.manga, meiao: ap.meiao, chuteira: ap.chuteira,
        nomeCamisa: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || '', nome: nomeJ(), fundoNome: 'rgba(0,0,0,0.5)' });
      b.etiqueta.visible = false; b.raiz.position.set(BASE.x, 0, BASE.z); scene.add(b.raiz); atores.push(b);
      // os olheiros: boné, camisa polo e a prancheta presa na mão direita (no antebraço, que dobra no cotovelo)
      const olheiros = [];
      for (const [i, ap2] of [[0, { pele: '#c99a77', cabelo: '#3b2416', estilo: 5, rosto: 2, labio: 3, barba: 3 }], [1, { pele: '#7c4a2a', cabelo: '#15100d', estilo: 4, rosto: 0, labio: 3, barba: 0 }]]) {
        const r = await modeloAdulto(ap2, false, 0, i ? ['#1f2a44', '#3a3a40', '#f4f4f0', '#1c1c1f'] : ['#f4f4f0', '#2a3f66', '#1f2a44', '#1c1c1f']);
        if (!r) continue;
        const m = r.m; ATLETAS.delete(m); scene.add(m.raiz);
        const L = new Lote(); L.caixa(0.03, 0.3, 0.23, 0x8a5a2b, 0, 0, 0); L.caixa(0.035, 0.24, 0.19, 0xf4f4f0, 0.004, -0.01, 0); L.caixa(0.04, 0.03, 0.08, 0x9aa1ab, 0.006, 0.14, 0);
        const pr = L.malha(MAT_CORES); pr.position.set(0.1, -0.29, 0.02); pr.rotation.z = -0.25; m.bracoD.cotovelo.add(pr);
        const x = 1.5 + i * 1.3, z = -(HALF_W + 1.4);
        m.raiz.position.set(x, 0, z); m.raiz.rotation.y = -Math.PI / 2 + (i ? 0.25 : -0.2);
        olheiros.push(m); atores.push(m);
      }
      let lucia = null;
      const par = api.parAtual ? api.parAtual() : null;                   // (8.1.2) quem namora com ele torce do lado de fora, seja quem for
      if (par) {
        const r = await modeloAdulto(par.ap, par.fem, par.roupa[0], par.roupa[1]);
        if (r) { lucia = r.m; ATLETAS.delete(lucia); scene.add(lucia.raiz); lucia.raiz.position.set(-2.2, 0.45, BOARD_Z + 1.75); lucia.raiz.rotation.y = Math.PI / 2; lucia.y0 = 0.45; atores.push(lucia); }
      }
      return { b, olheiros, lucia, par, atores };
    }
    function desmontarAquecimento(C) {
      GANCHO_RENDER = null; camera.clearViewOffset();
      for (const m of C.atores) { ATLETAS.delete(m); scene.remove(m.raiz); m.raiz.traverse((o) => { if (o.geometry && o.geometry !== SHADOW_GEO) o.geometry.dispose(); if (o.material && o.material !== SHADOW_MAT && o.material !== MAT_CORES) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
    }
    // o quadro do aquecimento: câmera girando em volta do jogador (como no começo do jogo) ou parada num enquadramento (cam)
    function ganchoAquecimento(C) {
      let yaw = 0.5, az = 0.4;
      return (rdt) => {
        const t = performance.now() / 1000, dt = Math.min(0.05, rdt || 0.016);
        for (const A of ATLETAS) A.raiz.visible = false;
        for (const m of C.atores) m.raiz.visible = true;
        ball.mesh.visible = ball.shadow.visible = false; userRing.visible = targetRing.visible = dribbleRing.visible = aimArrow.visible = false;
        const b = C.b;
        if (C.aquece) {
          const f = t * 2.2, pul = Math.max(0, Math.sin(f * 3));
          b.raiz.position.y = pul * 0.12;
          b.bracoE.rotation.z = Math.sin(f * 2) * 1.6 + 1.2; b.bracoD.rotation.z = Math.sin(f * 2 + Math.PI) * 1.6 + 1.2;
          b.bracoE.rotation.x = 0.25; b.bracoD.rotation.x = -0.25; usarCotovelo(b.bracoE, 0, 0); usarCotovelo(b.bracoD, 0, 0);
          b.pernaE.rotation.z = b.pernaD.rotation.z = pul * 0.35;
        } else {
          b.raiz.position.y = 0; b.pernaE.rotation.z = b.pernaD.rotation.z = 0;
          b.bracoE.rotation.x = b.bracoD.rotation.x = 0; usarCotovelo(b.bracoE, 0, 0); usarCotovelo(b.bracoD, 0, 0);
          b.bracoE.rotation.z = C.fala ? Math.sin(t * 5) * 0.3 + 0.35 : 0.08; b.bracoD.rotation.z = C.fala ? Math.sin(t * 5 + 2) * 0.3 + 0.35 : 0.08;
        }
        yaw += dt * (C.cam ? 0 : 0.6); b.raiz.rotation.y = C.virar != null ? C.virar : yaw;
        for (const [i, m] of C.olheiros.entries()) {                      // olheiros: prancheta na frente do peito, o outro braço solto
          m.bracoD.rotation.z = 0.95; m.bracoD.rotation.x = -0.1; usarCotovelo(m.bracoD, 0, 1.25);
          m.bracoE.rotation.z = 0.12 + Math.sin(t * 1.3 + i) * 0.05; m.bracoE.rotation.x = 0.05; usarCotovelo(m.bracoE, 0, 0.2);
        }
        if (C.lucia) {                                                     // a Lúcia pulando, braços para cima, alternando
          const L = C.lucia, f = t * 3.2, pul = Math.max(0, Math.sin(f * 2));
          L.raiz.position.y = (L.y0 || 0) + pul * 0.16;
          L.bracoE.rotation.z = 2.75 + Math.sin(f) * 0.25; L.bracoD.rotation.z = 2.75 - Math.sin(f) * 0.25;
          L.bracoE.rotation.x = 0.35; L.bracoD.rotation.x = -0.35; usarCotovelo(L.bracoE, 0, 0.25); usarCotovelo(L.bracoD, 0, 0.25);
          L.pernaE.rotation.z = L.pernaD.rotation.z = pul * 0.25;
        }
        if (C.cam) { camera.position.set(C.cam[0], C.cam[1], C.cam[2]); camera.lookAt(C.cam[3], C.cam[4], C.cam[5]); return; }
        az += dt * 0.09;
        const d = 5.6;
        camera.position.set(BASE.x + Math.cos(az) * d, 1.55, BASE.z + Math.sin(az) * d);
        camera.lookAt(BASE.x, 0.72, BASE.z);
      };
    }
    const XC = XP('O dia da peneira', 'Tryout day', 'El día de la prueba', 'Il giorno del provino', 'Le jour de la détection');   // (9.11.0) a carreira que começa na peneira
    async function presente() {
      if (M.cena) return; M.cena = true;
      const P = pro(), d = dados(), trava = travar(), car = !!d.modoCarreira;   // (8.0.59) o modo carreira não tem o "passado": sem o salto de dois anos
      P.etapa = 'peneira'; P.presente = true; P.presenteDia = d.dia | 0; if (car) P.idade = 18;   // (8.0.59) começou com 17: na peneira ele já fez 18
      if (typeof Calendario !== 'undefined') Calendario.acertar(d, d.dia | 0, 1, 8);   // (7.4.6) "dois anos depois": a peneira é em 8 de janeiro
      if (!car && d.rel) { d.rel.cr = null; d.rel.gr = {}; } P.evSit = null;   // (9.11.0) dois anos depois: o que estava em jogo no namoro ficou para trás
      gravar();
      let C = null, r = null;
      try {
        await api.preto(true, 900); api.aviso('');
        try { if (typeof Musica !== 'undefined') Musica.parar(); } catch (e) { /* nada */ }
        if (!car) await Dialogo.mostrar([T('Vocês ainda lembram que isso estava no passado, né?'), T('Pois é. Agora, no presente...')], { nome: nomeJ(), voz: vozJ() });
        Dialogo.esconder();
        const ano = new Date().getFullYear(), elAno = car ? await anosAvancando(null, null, T((d.modoCarreira.comeco | 0) === 1 ? XC : 'Alguns meses depois...')) : await anosAvancando(ano - 2, ano, T('Dois anos depois'));   // (8.0.59)
        api.sairParaPartida();
        C = await montarAquecimento(); C.aquece = true;
        GANCHO_RENDER = ganchoAquecimento(C);
        elAno.style.opacity = '0'; setTimeout(() => elAno.remove(), 900);
        await api.preto(false, 900); await api.esperar(1800);
        if (!car) await Dialogo.mostrar([T('É aqui que estamos, no presente.')], { nome: nomeJ(), voz: vozJ() });   // (8.0.59) no modo carreira não teve flashback
        C.aquece = false; C.fala = true;
        await Dialogo.mostrar([Tg('Estou tendo a chance da minha vida, maior de idade agora: jogar futebol profissional.'), T('Por isso, eu preciso me destacar nessa peneira. Preciso chamar a atenção dos olheiros.')], { nome: nomeJ(), voz: vozJ(),
          aoLinha: (i) => { if (i === 1 && C.olheiros.length) { C.virar = -Math.PI / 2 + 0.5; C.cam = [0.1, 1.2, -(HALF_W - 2.8), 2.2, 0.6, -(HALF_W + 1.4)]; } } });
        if (C.lucia) {
          C.virar = -Math.PI / 2; C.cam = [-1.3, 3.35, BOARD_Z - 0.25, -2.2, 1.2, BOARD_Z + 1.75];   // por cima do alambrado (2,6 m): nada de tela na frente dela
          const FP = FALA_TORCIDA[C.par.id] || FALA_TORCIDA.lucia;
          await Dialogo.mostrar([Tx2(FP[0])], { nome: nomeJ(), voz: vozJ() });
          await Dialogo.mostrar([Tx2(FP[1])], { nome: C.par.nome, voz: C.par.fem ? 0 : 3 });
        }
        C.fala = false; C.cam = null; C.virar = null; C.aquece = true;
        await Dialogo.mostrar([T('Bora!')], { nome: nomeJ(), voz: vozJ() });
        Dialogo.esconder();
        await api.preto(true, 800);
        desmontarAquecimento(C); C = null;
        r = await jogarPeneira();
        await api.preto(true, 600);
        // a nota da peneira e as 3 propostas (a carta chega alguns dias depois)
        const score = desempenhoPeneira(r), pers = personalidade(), faixa = faixaPeneira(score, pers);
        P.peneira = { score, nota: r ? +r.nota : 0, gols: r ? r.gols | 0 : 0, ass: r && r.estatisticas ? r.estatisticas.assist | 0 : 0, placar: r ? r.placar : null, venceu: !!(r && r.venceu), pers, faixa, dia: d.dia | 0 };
        P.ofertas = gerarOfertas(faixa, pers, semDe('ofertas|' + score + '|' + (d.dia | 0) + '|' + nomeJ()));
        P.etapa = 'carta';
        api.voltarDaPartida();
        await Dialogo.mostrar([score >= 8 ? Tg('Acho que eu fui muito bem... agora é esperar a resposta dos olheiros.') : score >= 6.5 ? T('Fiz um jogo bom. Agora é torcer para algum olheiro ter gostado.') : T('Não foi o meu melhor dia... mas eu dei tudo o que eu tinha.')], { nome: nomeJ(), voz: vozJ() });
        Dialogo.esconder();
        const el = await anosAvancando(null, null, T('Alguns dias depois...')).catch(() => null);
        d.dia = (d.dia | 0) + 3; d.hora = 10; d.avisouDormir = false;
        clearInterval(trava);
        if (el) setTimeout(() => el.remove(), 2600);
        api.irParaFase2({ cartaPeneira: true, par: api.parAtual ? api.parAtual() : null });   // (8.1.2) a carta com quem ele namora, seja quem for
      } catch (e) {
        console.error('[Brasileirão B] presente:', e);
        clearInterval(trava);
        if (C) try { desmontarAquecimento(C); } catch (e2) { /* nada */ }
        try { Historia.abortar(); } catch (e2) { /* nada */ }
        try { api.voltarDaPartida(); } catch (e2) { /* nada */ }
        await api.preto(false, 500); M.cena = false; S().modo = 'livre';
      }
    }
    async function jogarPeneira() {
      const eu = { nome: nomeJ(), posicao: posJ(), numero: numJ(), aparencia: api.aparenciaNaPartida() };
      const cfg = { campo: 'varzea', times: [timePeneira(0, posJ()), timePeneira(1)], mandante: 0,
        competicao: { tipo: 'amistoso', nome: T('Peneira'), rodada: 0, fase: '', mataMata: false, jogo: 'unico', placarIda: null },
        dificuldade: 'normal', clima: 'seco', gramado: 'baixo', horario: 'dia', duracao: DUR_PENEIRA, usuario: eu, atributos: api.atributosJogador(), taticas: [null, null], formacoes: [null, null] };
      let r = null;
      try { r = await Historia.partida({ cfg, aviso: T('Peneira: Time 1 x Time 2. Mostre o seu futebol para os olheiros!'), aoPronto: () => api.preto(false, 800) }); }
      catch (e) { console.error(e); try { Historia.abortar(); } catch (e2) { /* nada */ } }
      try { Historia.confirmarResultado(); } catch (e) { /* nada */ }
      limparHudPartida();
      return r;
    }

    // ================================================================ A CARREIRA: o calendário, a confiança, os hábitos
    const temp = () => { const P = pro(); geradosDoSave(P); return P.temporada || null; };   // (8.1.14) geradosDoSave: olha cada save uma vez só
    const clube = () => TIME_DE[pro().clube];
    const contratado = () => pro().etapa === 'contratado' && !!temp();
    const nomeT = (k) => (TIME_DE[k] ? TIME_DE[k].nome : k);
    function nomeComp(T0, v) {
      if (v.comp === 'liga' && MUg && T0.pais && T0.pais !== 'BR') return Tf('{0} · Rodada {1} de {2}', MUg.nomeLiga(T0.pais, garantirLiga(T0).divNosso), rodDe(T0, T0.divNosso, v.r) + 1, ligaDe(T0, T0.divNosso).length);   // (8.0.29) a liga de fora
      if (v.comp === 'liga' && T0.fem) return Tf('{0} · Rodada {1} de {2}', T(garantirLiga(T0).divNosso === 'A' ? 'Brasileirão A' : 'Brasileirão B'), rodDe(T0, T0.divNosso, v.r) + 1, ligaDe(T0, T0.divNosso).length);   // (8.23.0) no feminino a A1 e a A2 têm menos rodadas
      if (v.comp === 'liga') return garantirLiga(T0).divNosso === 'A' ? Tf('Brasileirão A · Rodada {0} de 38', v.r + 1) : Tf('Brasileirão B · Rodada {0} de 38', v.r + 1);
      const C = T0.copas[v.comp], fase = nomeFase(C, v.fase, T0.nosso);
      if (C && C.po) return fase;   // (8.1.14) os playoffs: o nome do confronto já diz tudo
      return nomeCopa(v.comp) + ' · ' + fase;
    }
    const nomeCopa = (comp) => (comp === 'est' ? Tf('Copa Estadual ({0})', clube().uf) : comp === 'reg' ? Tf('Copa Regional {0}', T(NOME_REG[clube().reg])) : MUg ? MUg.nomeComp(temp(), comp) || T('Copa do Brasil') : T('Copa do Brasil'));   // (8.0.29) a copa nacional de fora e as continentais
    function proximaVaga() {
      const T0 = temp(); if (!T0) return null;
      for (let i = T0.fechadas; i < T0.vagas.length; i++) { const v = T0.vagas[i]; if (!v.feito && jogoNosso(T0, v) && !copaPresa(T0, v)) return { i, v }; }
      return null;
    }
    // ---- (9.7.0, pedido do Herick) A MESMA COPA POR DOIS CLUBES NÃO PODE. Quem já entrou em campo numa copa por um clube não joga essa edição por outro (P.copasJog = { edição: clube }): os jogos dela saem da
    //   agenda dele, o clube joga sem ele e paga o jogo. A tela das propostas avisa antes de assinar (copasPresas). A liga pode, e o Mundial de clubes fica de fora (ninguém troca de clube no meio dele).
    function anotarCopa(T0, comp, k) { const e = comp !== 'liga' && edicaoCopa(T0, comp); if (!e) return; const P = pro(), J = (P.copasJog = P.copasJog || {}); if (!J[e]) J[e] = k; const L = Object.keys(J); while (L.length > 12) delete J[L.shift()]; }
    const copaPresa = (T0, v) => copaPresaDe(pro(), T0, v);
    function anotarDoHist() { const T0 = temp(), P = pro(); if (T0) for (const h of P.hist || []) { const v = h.cl === P.clube && !h.nj && !h.faltou && h.i != null ? T0.vagas[h.i] : null; const jn = v && v.feito && v.comp === h.comp ? jogoNosso(T0, v) : null; if (jn && (jn.c === h.adv || jn.f === h.adv)) anotarCopa(T0, h.comp, P.clube); } }   // saves de antes: o que ele já jogou nesta temporada
    function copasPresas(k) {                                            // os nomes das copas que ele não poderia jogar se assinasse com o clube k hoje
      anotarDoHist(); const T0 = temp(), J = pro().copasJog || {}, out = []; if (!T0 || (T0.j1 != null && T0.j1 > hoje())) return out; const mesmo = !MUg || MUg.paisDe(k) === (T0.pais || 'BR');
      for (const c of Object.keys(T0.copas || {})) {
        const C = T0.copas[c], e = edicaoCopa(T0, c); if (!e || !J[e] || J[e] === k || C.campeao) continue;
        const ult = (C.fases || []).length - 1, dentro = ult >= 0 && ((C.fases[ult] || []).some((g) => g.c === k || g.f === k) || (C.cont && C.grupos && MUg && MUg.ehGrupoF(C, ult) && C.grupos.some((G) => G.includes(k))));
        if (mesmo || C.cont ? dentro : false) out.push(MUg ? MUg.nomeComp(T0, c) : nomeCopa(c));
      }
      return out;
    }
    // a suspensão vai junto para o clube novo (ela era guardada por clube e sumia na troca); os amarelos, só no mesmo país
    function levarSuspensao(de, para, mesmoPais) {
      try { const H = lerHistorico(), a = fichaDe(H, 'sb_' + de, CHAVE_VOCE), b = fichaDe(H, 'sb_' + para, CHAVE_VOCE); b.suspenso = a.suspenso | 0; b.amarelos = mesmoPais ? a.amarelos | 0 : 0; b.lesao = a.lesao || null; a.suspenso = 0; a.amarelos = 0; a.lesao = null; salvo.gravar('futebolJs.historico.v1', H); } catch (e) { /* sem histórico */ }
    }
    // (8.0.17, pedido do Herick) O NÚMERO E A FAIXA DE CAPITÃO. Ao chegar num clube o jogador recebe um número qualquer (P.numClube,
    //   nunca o favorito); com 80 de confiança o técnico chama para conversar e entrega a camisa com o número favorito (P.numFav).
    //   Com 100 de confiança (uma vez basta: P.cap100) e pelo menos uma temporada completa no clube, ele vira CAPITÃO (P.capitao):
    //   a braçadeira no braço e a tática na pausa da partida liberada como sugestão ao técnico (jogo.js atualizarTelaDeTatica).
    function numJ() {
      const P = pro(), fav = favJ();
      if (!P || !P.clube) return fav;
      if (P.numClube == null) { P.numFav = (P.conf == null ? CONF0 : P.conf) >= 80; P.numClube = sortearNumero(fav); }   // saves de antes: quem já tinha 80 fica com o favorito
      return P.numFav ? fav : P.numClube;
    }
    const temporadasNoClube = () => { const P = pro(); return (P.temporadas || []).filter((r) => r.nosso === P.clube).length; };
    function mudarConf(n, motivo) {
      const P = pro(), c0 = P.conf == null ? CONF0 : P.conf, c = clampN(c0 + n, 0, 100);
      P.conf = c; (P.confLog = P.confLog || []).push([dados().dia | 0, n, motivo]); if (P.confLog.length > 40) P.confLog.shift();
      if (c0 < 50 && c >= 50) P.chance = true;                       // chegou em 50: a primeira chance de titular
      if (c >= 100) P.cap100 = true;                                 // (8.0.17) a faixa vem quando completar a temporada
      return [c0, c];
    }
    // titular ou banco no próximo jogo (e quando entra, se for do banco)
    function escalacao() {
      const P = pro(), c = P.conf == null ? CONF0 : P.conf;
      if (M.forcarEntra != null) { const e = M.forcarEntra; M.forcarEntra = null; return e < 0 ? { titular: false, entra: 80, naoEntra: true } : { titular: false, entra: e }; }   // (8.0.7) testes: entrar do banco num minuto escolhido · (8.1.1) -1: não entra
      if (c >= 80) return { titular: true, motivo: 'sempre' };
      if (c >= 50 && (P.manter || P.chance)) return { titular: true, motivo: P.manter ? 'manteve' : 'chance' };
      const r = Math.random();
      if (souGoleiro()) {                                                 // (8.14.0) goleiro não entra aos 60: ou começa (o rodízio, mais fácil com mais confiança), ou fica no banco, ou o titular se machuca
        if (Math.random() < 0.3 + c / 125) return { titular: true, motivo: 'chance' }; const m = Math.round(20 + r * 60); return { titular: false, entra: m, naoEntra: Math.random() >= 0.45 };
      }
      if (c >= 35 && Math.random() < 0.12) return { titular: false, entra: Math.round(26 + r * 16) };   // (8.0.7) às vezes um titular se machuca e ele entra ainda no 1º tempo
      const entra = Math.round(c < 35 ? 72 + r * 10 : c < 50 ? 62 + r * 10 : 55 + r * 9);
      if (Math.random() < (c < 35 ? 0.22 : c < 50 ? 0.12 : 0.06)) return { titular: false, entra, naoEntra: true };   // (8.1.1, pedido do Herick) às vezes o técnico nem coloca: o jogo inteiro no banco
      return { titular: false, entra };
    }
    // ---- os HÁBITOS (segunda, quarta, sexta e domingo): treinar, comer saudável, dormir cedo
    const diaDeHabito = (dia) => { const P = pro(); return contratado() && dia > (P.contratoDia | 0) && [0, 2, 4, 6].includes(semanaDe(dia)) && !janelaDe(dia) && !lesaoNoDia(dia); };   // (8.0.28) lesionado: sem missões (só a fisioterapia, lesaoMetro.js)
    // (8.0.28) A LESÃO DA CARREIRA (lesaoMetro.js guarda em dados().metro.lesao = { id, ini, fim, ... } e, depois, em metro.lesoesHist = [{ ini, fim }]):
    //   nesses dias não há hábito, o jogador não é escalado e o clube paga o salário do jogo sem ele (sem perder confiança)
    function lesaoNoDia(dia) {
      const m = dados().metro; if (!m) return null; const L = m.lesao;
      if (L && dia >= (L.ini | 0) && dia < (L.fim | 0)) return L;
      for (const h of m.lesoesHist || []) if (dia >= (h.ini | 0) && dia < (h.fim | 0)) return h;
      { const Lc = m.licenca; if (Lc && dia >= (Lc.ini | 0) && dia < (Lc.fim | 0)) return Lc; for (const h of m.licencasHist || []) if (dia >= (h.ini | 0) && dia < (h.fim | 0)) return h; }   // (8.0.58) a LICENÇA-MATERNIDADE (familia.js) conta como a lesão: o salário do jogo segue, sem jogo, sem hábito e sem perder confiança
      return null;
    }   // (7.4.6) junho (pausa) e dezembro (férias): sem missões
    // (8.0.0) A CIDADE GRANDE (metropole.js): com o clube no Brasileirão A o jogador mora lá. O ônibus do clube e as missões da cidadezinha
    //   param (o metropole.js mostra a agenda no mapa e leva ao estádio); m.vila = ele está passando o dia na cidadezinha (aí vale o de sempre).
    const naMetro = () => { const m = dados().metro; return !!(m && m.ativa && !m.vila); };
    const vaiProMetro = (s) => { if (!s || !s.metro || !contratado()) return false; const T0 = temp(); if (!T0) return false; const m = dados().metro, ok = garantirLiga(T0).divNosso === 'A' || (T0.pais && T0.pais !== 'BR') || !!(m && m.clube);   /* (9.8.0) quem já se mudou fica lá também na Série B */ return !!ok && !(m && m.ativa && m.clube === pro().clube); };   // (8.0.29) o metropole.js ainda vai ativar (ou trocar de cidade)
    function treinouHoje() {
      const d = dados();
      if (d.metro && d.metro.treinoDia === d.dia) return true;        // (8.0.0) treinou no CT do clube
      return !!((d.academia && d.academia.treinoDia === d.dia && (d.academia.treinos | 0) > 0) || (d.treinoNonato && d.treinoNonato.hoje && d.treinoNonato.hoje.dia === d.dia && (d.treinoNonato.hoje.n | 0) > 0));
    }
    const comeuSaudavelHoje = () => dados().comeuSaudavelDia === dados().dia;
    function registrarHabitos() {
      const d = dados(), P = pro(); if (!diaDeHabito(d.dia)) return;
      const H = (P.hab = P.hab || {}), h = (H[d.dia] = H[d.dia] || { t: 0, c: 0 });
      if (!h.t && treinouHoje()) h.t = 1;
      if (!h.c && comeuSaudavelHoje()) h.c = 1;
    }
    // avalia os dias de hábito que já passaram (o sono só se sabe ao acordar: d.sono.dia = o dia em que acordou)
    function avaliarHabitos() {
      const d = dados(), P = pro(); if (!contratado()) return;
      if (P.habAval == null) P.habAval = P.contratoDia | 0;
      while (P.habAval < (d.dia | 0) - 0) {
        const H = P.habAval + 1; if (H >= d.dia) break;
        if (!diaDeHabito(H)) { P.habAval = H; continue; }
        const sono = d.sono && d.sono.dia === H + 1 ? !!d.sono.ok : null;
        if (sono === null && agora() < hAbs(H + 1, 12)) break;          // ainda não acordou desse dia (ou não dormiu em casa): espera até o meio-dia
        const h = (P.hab && P.hab[H]) || { t: 0, c: 0 }, s = sono ? 1 : 0;
        const n = (h.t ? 1 : -1) + (h.c ? 1 : -1) + (s ? 1 : -1);
        const [c0, c1] = mudarConf(n, 'habitos'); if (!h.t) saidaConta('treino');   // (8.0.46) dia sem treino depois de pedir para sair
        M.filaMsg.push(['habitos', { h, s, n, c0, c1 }]);
        P.habAval = H;
        if (P.hab) for (const k of Object.keys(P.hab)) if (+k < H - 6) delete P.hab[k];
      }
    }
    // ---- a MISSÃO do dia: no dia de jogo, o ônibus; nos outros, os hábitos, um depois do outro
    let ultMissao = '';
    function missaoDoDia() {
      const s = S(), d = dados(); if (!contratado() || s.modo !== 'livre' || M.cena) return;
      if (naMetro()) { if (ultMissao && s.missao === ultMissao) { s.missao = ''; ultMissao = ''; try { api.recolherMissao(); } catch (e) { /* nada */ } } return; }   // (8.0.0)
      const nossa = (txt) => !s.missao || s.missao === ultMissao;
      let txt = '';
      const pv = proximaVaga();
      const fora = pv && pv.v.dia === d.dia ? foraDoJogo() : '';
      if (fora && d.hora < pv.v.h + 2) {
        const jn = jogoNosso(temp(), pv.v), adv = jn.c === pro().clube ? jn.f : jn.c;
        txt = Tf('Missão do clube: hoje tem jogo contra o {0}, mas você está {1}. Descanse e se recupere.', nomeT(adv), fora);
      } else if (pv && pv.v.dia === d.dia && d.hora < pv.v.h - ANTES_ONIBUS + 0.5) {
        const jn = jogoNosso(temp(), pv.v), adv = jn.c === pro().clube ? jn.f : jn.c;
        txt = Tf('Missão do clube: jogo contra o {0} às {1}. O ônibus do clube passa no ponto da avenida às {2}.', nomeT(adv), fmt(pv.v.h), fmt(pv.v.h - ANTES_ONIBUS));
        if (!s.dentro) api.definirMarca(api.PONTO.x, api.PONTO.z);
      } else if (diaDeHabito(d.dia)) {
        const h = (pro().hab && pro().hab[d.dia]) || { t: 0, c: 0 };
        txt = !h.t ? T('Missão do clube (1/3): treinar hoje (academia ou CT do Seu Nonato).') : !h.c ? T('Missão do clube (2/3): comer comida saudável (o wrap integral do seu Valdemar).') : T('Missão do clube (3/3): dormir cedo, até as 22h.');
      } else if (mundPend()) txt = '';   // (9.4.0) com jogo de Mundial de clubes pela frente não é pausa nem férias
      else if (janelaDe(d.dia) === 'meio') txt = Calendario.data(d).mes === 12 ? T('Pausa de inverno: sem jogos nem missões do clube. A janela de transferências está aberta.') : T('Junho livre: sem jogos nem missões do clube. A janela de transferências está aberta.');
      else if (janelaDe(d.dia) === 'fim' && temp().j1 > d.dia) txt = Tf(Calendario.data(d).mes === 6 ? 'Férias! Junho é seu. A próxima temporada começa em {0}.' : 'Férias! Dezembro é seu. A próxima temporada começa em {0}.', dataTxt(primVaga().dia));   // (8.0.29) na Europa as férias são em junho
      if (txt && txt !== ultMissao && nossa()) { s.missao = txt; ultMissao = txt; api.mostrarMissao(); }
      else if (!txt && ultMissao && s.missao === ultMissao) { s.missao = ''; ultMissao = ''; try { api.recolherMissao(); } catch (e) { /* nada */ } }
    }
    // ---- SUSPENSO OU MACHUCADO (o histórico de cartões e lesões do motor: 'sb_' + clube, o jogador é CHAVE_VOCE): não joga, o
    //   ônibus não passa e o jogo que ele perde conta como cumprido (sem perder confiança nem receber)
    function fichaVoce() { try { const H = lerHistorico(), t = H.times['sb_' + pro().clube]; return t ? t[CHAVE_VOCE] || null : null; } catch (e) { return null; } }
    function foraDoJogo(dia) {
      { const L = lesaoNoDia(dia == null ? dados().dia | 0 : dia); if (L) return L.prisao ? T('cumprindo pena') : L.licenca ? T('de licença-maternidade') : Tf('em recuperação de lesão ({0})', L.nomeTxt || T('lesão')); }   // (8.0.58) a licença-maternidade   // (8.0.28)
      const f = fichaVoce(); if (!f) return '';
      if (f.suspenso > 0) return Tgf('suspenso por {0} jogo(s)', f.suspenso);
      if (f.lesao && f.lesao.jogos > 0) return Tgf('machucado por {0} jogo(s)', f.lesao.jogos);
      return '';
    }
    function cumprirFora() {
      try { const H = lerHistorico(), f = fichaDe(H, 'sb_' + pro().clube, CHAVE_VOCE); if (f.suspenso > 0) f.suspenso--; else if (f.lesao && f.lesao.jogos > 0) { f.lesao.jogos--; if (f.lesao.jogos <= 0) f.lesao = null; } salvo.gravar('futebolJs.historico.v1', H); } catch (e) { /* sem histórico */ }
    }
    // ---- fecha as vagas que já passaram (quem não foi: o time joga sem o jogador)
    function fecharVagas() {
      const T0 = temp(); if (!T0 || M.cena) return;
      if (!MUg && ((T0.pais && T0.pais !== 'BR') || Object.values(T0.copas || {}).some((c) => c && c.cont))) { if (!M.avisoSemMundo) { M.avisoSemMundo = true; console.warn('[Brasileirão] mundo.js não veio: a temporada de fora (ou com continental) espera'); } return; }   // (8.0.29) save com o mundo aberto sem o mundo.js: não fecha nem vira (não estraga)
      while (T0.fechadas < T0.vagas.length) {
        const v = T0.vagas[T0.fechadas]; if (agora() < hAbs(v.dia, v.h) + 3) break;
        fecharVaga(T0, T0.fechadas, null);
      }
      if (MCg && P0().temporada === T0) { if (!T0.mund) { T0.mund = 1; MUg.adicionarMundiais(T0); } MCg.avisos(T0, T0.nosso); }   // (9.4.0) um save de antes ganha as edições que ainda vão acontecer; e o clube avisa quando está numa delas
    }
    // (9.4.0) o clube ainda tem jogo de Mundial de clubes pela frente (nos próximos 45 dias)? As férias, a pausa e, em dezembro, a janela de transferências esperam
    const mundPend = () => { try { const T0 = temp(); return MUg && T0 && contratado() ? MUg.mundialPendente(T0, pro().clube, hoje() + 45) : 0; } catch (e) { return 0; } };
    const primVaga = () => (temp().vagas.find((v) => !(MUg && MUg.ehMund(v))) || temp().vagas[0]);   // o primeiro jogo da temporada de verdade (sem as edições que caem nas férias)
    // a sede de um jogo de Mundial de clubes em campo neutro: { k (o clube dono do estádio), m (o modelo), pais } ou null
    function sedeMundial(T0, v, jn) {
      const C = MUg && T0 && T0.copas ? T0.copas[v.comp] : null; if (!C || !C.mund || !window.EstadiosA) return null; const F = C.fases[v.fase] || [], g = (jn && jn.g) || F.find((x) => x.final) || F[0];
      try { return MUg.casaMundial(C, v.fase, g, (k) => window.EstadiosA.modeloDoClube(k)); } catch (e) { console.warn('[Brasileirão] sede do Mundial de clubes:', e); return null; }
    }
    // a delegação já está no país-sede? (ele jogou a fase de antes desta mesma edição há poucos dias: ninguém volta para casa entre um jogo e outro)
    function jaNaSede(T0, v) { const C = T0 && T0.copas ? T0.copas[v.comp] : null; if (!C || !C.mund || !sedeMundial(T0, v)) return false; const H = pro().hist || [], h = H[H.length - 1], u = h && !h.faltou && !h.fora && h.comp === v.comp ? T0.vagas[h.i] : null; return !!(u && u.comp === v.comp && u.fase < v.fase && v.dia - u.dia <= 8 && sedeMundial(T0, u)); }
    // fecha a vaga i: simula o que falta (o nosso jogo com o resultado R, se o jogador jogou) e anda a copa
    function fecharVaga(T0, i, R) {
      const v = T0.vagas[i], P = pro(), nosso = T0.nosso, jn = jogoNosso(T0, v);
      if (v.feito) return;
      const sem = jn && !R ? 0.93 : 1;                                  // sem o jogador: o reserva entra no lugar
      if (v.comp === 'liga') {
        garantirLiga(T0);
        for (const div of DIVS) {                                       // (7.3.0) a mesma rodada nas duas divisões
          const K = T0.times[div], E = estDe(T0, div);
          for (const g of jogosDaRod(T0, div, v.r)) {
            if (g[2] >= 0) continue;
            const kc = K[g[0]], kf = K[g[1]], eNosso = kc === nosso || kf === nosso;
            if (eNosso && R) { g[2] = R.gc; g[3] = R.gf; }
            else { const p = simularPlacar(kc, kf, kc === nosso ? sem : 1, kf === nosso ? sem : 1); g[2] = p[0]; g[3] = p[1]; }
            marcarJogo(E, kc, eNosso && R && kc === nosso ? R.golsNPC : g[2], g[3], eNosso && R && R.gkMeu && kc === nosso); marcarJogo(E, kf, eNosso && R && kf === nosso ? R.golsNPC : g[3], g[2], eNosso && R && R.gkMeu && kf === nosso);
          }
        }
      } else if (MUg && T0.copas[v.comp] && T0.copas[v.comp].cont) {      // (8.0.29) a continental: grupos, ida e volta (agregado) e a final
        const Cc = T0.copas[v.comp], pend = ((Cc.fases || [])[v.fase] || []).filter((g) => g.gc < 0);   // (8.0.48) os jogos que fecham agora: entram na estatística da copa
        const camp = MUg.fecharCont(T0, v, nosso, R, sem); for (const g of pend) if (g.gc >= 0) marcarCopa(Cc, g, nosso, R);   // (8.14.0) antes da mensagem: a luva de ouro conta a final
        if (camp && Cc.mund && MCg) {                                    // (9.4.0) um Mundial de clubes: o campeão, a taça na estante (P.mundTit) e a parte dele na premiação
          const g = (Cc.fases[v.fase] || []).find((x) => x.final) || {}, inv = g.f === camp, v0 = MCg.premio(Cc, P.clube); M.filaMsg.push(['mundial', { q: 'camp', comp: v.comp, k: camp, eu: camp === P.clube, v: Cc.vice, plc: g.gc >= 0 ? (inv ? g.gf + ' x ' + g.gc : g.gc + ' x ' + g.gf) + (g.pen ? ' (' + (inv ? g.pen[1] + '-' + g.pen[0] : g.pen[0] + '-' + g.pen[1]) + ')' : '') : '' }]);
          if (camp === P.clube) (P.mundTit = P.mundTit || []).push({ c: v.comp, ano: Cc.ano, k: camp, n: T0.n }); if (v0) { const d2 = dados(); d2.fakes = (d2.fakes | 0) + v0; P.ganhos = (P.ganhos | 0) + v0; M.filaMsg.push(['mundial', { q: 'premio', v: v0 }]); }
          luvaDaCopa(Cc, v.comp);
        } else if (camp) M.filaMsg.push(['copa', { comp: v.comp, campeao: camp, gol: luvaDaCopa(Cc, v.comp) }]);
      } else if (v.comp === 'acs') {                                     // (8.1.14) os playoffs do fim da temporada
        if (MUg) try { const Ca = MUg.abrirAcesso(T0), pend = (Ca.fases[v.fase] || []).filter((g) => g.gc < 0); MUg.fecharAcesso(Ca, v.fase, nosso, R, sem); for (const g of pend) if (g.gc >= 0) marcarCopa(Ca, g, nosso, R); } catch (e) { console.warn('[Brasileirão] playoffs:', e); }
      } else {
        const C = T0.copas[v.comp], F = C && C.fases[v.fase];
        if (F) for (const g of F) {
          if (g.gc >= 0) continue;
          const eNosso = g.c === nosso || g.f === nosso;
          if (eNosso && R) { g.gc = R.gc; g.gf = R.gf; g.pen = R.pen || null; }
          else { const p = simularPlacar(g.c, g.f, g.c === nosso ? sem : 1, g.f === nosso ? sem : 1); g.gc = p[0]; g.gf = p[1]; if (g.gc === g.gf && temProrroga(T0, v)) window.Prorroga.jogo(g); if (g.gc === g.gf) g.pen = penaltis(g.c, g.f); }   // (9.10.0) onde tem prorrogação, ela vem antes dos pênaltis
          marcarCopa(C, g, nosso, R);                                     // (8.0.48) os artilheiros, os garçons e as notas de cada copa (menu do clube)
        }
        if (F) proximaFase(C);
        if (C && C.campeao) M.filaMsg.push(['copa', { comp: v.comp, campeao: C.campeao, gol: luvaDaCopa(C, v.comp) }]);
      }
      v.feito = true; T0.fechadas = Math.max(T0.fechadas, i + 1);
      if (v.comp === 'liga' && T0.v27 && MUg && MUg.ligaAcabou(T0)) try { avisarPlayoffs(T0, MUg.abrirAcesso(T0)); } catch (e) { console.warn('[Brasileirão] playoffs:', e); }   // (8.1.14) a última rodada fechou: os confrontos de acesso e de queda
      if (jn && !R) {
        const ci = jn.liga ? T0.times[jn.div].indexOf(nosso) : -1;
        const g = jn.g, nos = jn.liga ? (g[0] === ci ? g[2] : g[3]) : (g.c === nosso ? g.gc : g.gf), eles = jn.liga ? (g[0] === ci ? g[3] : g[2]) : (g.c === nosso ? g.gf : g.gc);
        const presa = copaPresa(T0, v), fora = presa ? T('fora desta copa') : foraDoJogo(v.dia), adv = jn.c === nosso ? jn.f : jn.c, Lv = lesaoNoDia(v.dia);
        if (Lv) {                                                        // (8.0.28) lesionado: o clube paga o salário do jogo e o jogo entra no relatório da semana (sem mensagem no celular)
          const C2 = P.contrato || {}, pago = Lv.prisao ? 0 : (C2.base | 0) + (C2.extra | 0), d2 = dados();   // (8.1.15) preso: o contrato está suspenso, sem salário
          d2.fakes = (d2.fakes | 0) + pago; P.ganhos = (P.ganhos | 0) + pago;
          (Lv.jogosLog = Lv.jogosLog || []).push({ adv: nomeT(adv), nos, eles, comp: v.comp === 'liga' ? (MUg && T0.pais && T0.pais !== 'BR' ? MUg.nomeLiga(T0.pais, T0.divNosso) : T(T0.divNosso === 'A' ? 'Brasileirão A' : 'Brasileirão B')) : nomeCopa(v.comp), pago });   // (8.0.29) a liga de fora
        } else if (presa) {                                              // (9.7.0) já jogou esta copa por outro clube: o clube paga o jogo e o técnico conta o resultado
          const C3 = P.contrato || {}, pago = (C3.base | 0) + (C3.extra | 0); dados().fakes = (dados().fakes | 0) + pago; P.ganhos = (P.ganhos | 0) + pago; M.filaMsg.push(['foraCopa', { adv, nos, eles, comp: v.comp, de: presa, pago }]);
        } else if (fora) { cumprirFora(); M.filaMsg.push(['fora', { adv, nos, eles, fora }]); }   // suspenso/machucado: cumpriu o jogo
        else {                                                           // faltou: o técnico não gostou
          const [c0, c1] = mudarConf(-3, 'faltou'); P.manter = false; saidaConta('falta');   // (8.0.46) faltar depois de pedir para sair conta como forçar a saída
          M.filaMsg.push(['faltou', { adv, nos, eles, c0, c1 }]);
          redes({ g: 'falta', s: 'jogo', tom: -1, adv: nomeT(adv), placar: nos + ' x ' + eles, grande: true });   // (8.0.57) a falta repercute nas redes (sempre)
        }
        (P.hist = P.hist || []).push({ i, comp: v.comp, adv, casa: jn.c === nosso, nos, eles, faltou: !fora, fora: !!fora });
      }
      if (T0.fechadas >= T0.vagas.length && P.etapa === 'contratado') { P.etapa = 'fimTemporada'; M.filaMsg.push(['fim', null]); }
    }
    // (8.1.14) o clube avisa quando a liga acaba e ainda falta um playoff (de acesso ou para não cair)
    function avisarPlayoffs(T0, O) {
      if (!O || O.avisou) return; O.avisou = 1; const j = O.J.find((x) => [x.a, x.b].includes(T0.nosso)); if (!j) return;
      if (/^t/.test(j.n)) { M.filaMsg.push(['playoff', { ef: 'tit', adv: j.a === T0.nosso ? j.b : j.a }]); return; }   // (8.23.0) o mata-mata do título
      M.filaMsg.push(['playoff', { ef: j.ef === 'cai' || j.ef === 'bc' || (j.ef === 'ab' && T0.divNosso === 'A') ? 'fica' : 'sobe', adv: j.a === T0.nosso ? j.b : j.a, zona: j.n === 'fz' }]);
    }
    // (8.1.14) a mensagem do fim da temporada, com o que aconteceu de verdade (acesso direto ou no playoff, a vaga continental, a queda)
    function txtFim27(T0, D) {
      const p = T0.pais || 'BR', div = T0.divNosso, nosso = T0.nosso, cl = classificacao(T0, div), x = cl.find((y) => y.k === nosso), pos = x.ps, L = MUg.nomeLiga(p, div), LA = MUg.nomeLiga(p, 'A'), LB1 = MUg.nomeLiga(p, 'B');
      if (campeaoDiv(T0, div) === nosso) return div === 'A' ? Tf('CAMPEÕES DA {0}! O título é nosso!', L.toUpperCase()) : Tf('CAMPEÕES DA {0}! E com o acesso para a {1}!', L.toUpperCase(), LA);
      if (D.caem.includes(nosso)) return Tf('Terminamos a {0} em {1}º lugar e fomos rebaixados. Ano que vem é a {2}.', L, pos, LB1);
      if (D.caemC.includes(nosso)) return p === 'BR' ? Tf('Terminamos o Brasileirão B em {0}º lugar e caímos para a Série C.', pos) : Tf('Terminamos a {0} em {1}º lugar e caímos para a terceira divisão.', L, pos);
      if (D.sobem.includes(nosso)) return MUg.abrirAcesso(T0).direto.includes(nosso) ? Tf('ACESSO! Terminamos a {0} em {1}º lugar e subimos para a {2}!', L, pos, LA) : Tf('ACESSO NO PLAYOFF! Subimos para a {0}!', LA);
      if (div === 'A') { const cn = T0.copas.cn || T0.copas.cdb, i = cl.indexOf(x), z = MUg.zonas(cl, { pais: p, div, ano: T0.ano, copa: cn && cn.campeao, clg: T0.copas.cl && T0.copas.cl.campeao })[i]; if (z && /^(c\d|pre)$/.test(z.z)) return Tf('Fim da {0}: terminamos em {1}º lugar. Vaga garantida: {2}!', L, pos, T(z.t)); }
      if (T0.tit && div === 'A' && pos <= T0.tit) return Tf('Fim da {0}: {1}º lugar na tabela, e o título ficou no mata-mata.', L, pos);   // (8.23.0)
      return Tf('Fim da {0}: terminamos em {1}º lugar.', L, pos);
    }
    // o que dizer depois de um jogo de playoff ou de continental (a ida, a volta e a decisão)
    function txtMataMata(T0, v, nosso) {
      const C = T0.copas[v.comp], F = C && C.fases[v.fase], g = F && F.find((x) => x.c === nosso || x.f === nosso); if (!g || !MUg) return null;
      if (C.mund && MCg) { const tx = MCg.fimDeJogo(T0, v, nosso); if (tx) return tx; }   // (9.4.0)
      if (C.po) { const j = MUg.jogoAcesso(C, g); if (g.t === 1) return T('Foi só a ida. A volta decide.'); const passou = C.v[g.j] === nosso;
        if (/^t/.test(j.n)) return passou ? (j.n === 'tf' ? T('CAMPEÕES!') : T('Classificados para a próxima fase!')) : T(j.n === 'tf' ? 'Ficamos com o vice-campeonato.' : 'Paramos no mata-mata do título. Ano que vem tem mais.');   // (8.23.0)
        if (j.ef === 'sobe' || (j.ef === 'ab' && nosso === j.kb)) return passou ? T('ACESSO! Estamos na primeira divisão!') : g.j === 'g' ? T('Não deu na final. Ainda temos o outro playoff.') : T('O acesso ficou para o ano que vem.');
        if (j.ef) return passou ? (j.ef === 'ab' ? T('Seguimos na primeira divisão!') : T('Nos salvamos da queda!')) : T('Fomos rebaixados.'); return passou ? T('Classificados para a próxima fase!') : T('O acesso ficou para o ano que vem.'); }
      if (C.cont) { if (MUg.ehIdaF(C, v.fase)) return T('Foi só a ida. A volta decide.'); if (C.perdPre && C.perdPre.includes(nosso)) { const b = ['sul', 'eur'].find((c) => T0.copas[c]); if (b && MUg.codF(C, v.fase) === 'p2') return Tf('Fora na fase prévia: vamos jogar a {0}.', MUg.nomeComp(T0, b)); } if (MUg.ehGrupoF(C, v.fase) && MUg.ehGrupoF(C, v.fase + 1)) { const gi = C.grupos.findIndex((G) => G.includes(nosso)), L = MUg.tabelaGrupo(C, gi), i = L.findIndex((x) => x.k === nosso); return Tf('{0}º no grupo, com {1} pontos.', i + 1, L[i].p); } }
      return null;
    }
    // ---- as mensagens no celular (uma de cada vez, com o jogador livre)
    async function tickMensagens(dt) {
      const s = S(); if (!M.filaMsg.length || s.modo !== 'livre' || M.lendo || M.cena) return;
      if ((M.tMsg -= dt) > 0) return;
      M.lendo = true; const [tipo, x] = M.filaMsg.shift(), tec = clube() ? clube().tecnico : T('Técnico');
      try {
        if (tipo === 'habitos') {
          const ok = (b) => (b ? T('sim') : T('não'));   // (8.0.54) a mensagem do celular é só texto: no lugar dos sinais de certo e errado, as palavras
          await api.mensagemCelular(tec, Tf('Treino {0} · Comida saudável {1} · Dormiu cedo {2}', ok(x.h.t), ok(x.h.c), ok(x.s)),
            Tf('Confiança do técnico: de {0} para {1} ({2}{3})', x.c0, x.c1, x.n >= 0 ? '+' : '', x.n));
        } else if (tipo === 'faltou') await api.mensagemCelular(tec, Tgf('Você não apareceu no ônibus do jogo contra o {0}.', nomeT(x.adv)), Tf('Jogamos sem você: {0} x {1}. Confiança do técnico: de {2} para {3}.', x.nos, x.eles, x.c0, x.c1));
        else if (tipo === 'mundial') { const [a, b] = MCg ? MCg.mensagem(x) : ['', '']; if (a) await api.mensagemCelular(clube().nome, a, b); }   // (9.4.0) os Mundiais de clubes
        else if (tipo === 'gk') await api.mensagemCelular(x.q, x.t, '');   // (8.14.0) os marcos de quem joga no gol (goleiroVida.js)
        else if (tipo === 'foraCopa') await api.mensagemCelular(tec, Tf('Você já jogou a {0} pelo {1} e não pode jogar por nós nesta edição.', MUg ? MUg.nomeComp(temp(), x.comp) : nomeCopa(x.comp), nomeT(x.de)), Tf('Contra o {0}: {1} x {2}. O salário do jogo está pago: {3} fakes.', nomeT(x.adv), x.nos, x.eles, x.pago));   // (9.7.0)
        else if (tipo === 'fora') await api.mensagemCelular(tec, Tf('Você estava {0} e não jogou contra o {1}.', x.fora, nomeT(x.adv)), Tf('Resultado: {0} x {1}. Cuida de você, que a vaga te espera.', x.nos, x.eles));
        else if (tipo === 'copa') await api.mensagemCelular(clube().nome, x.campeao === pro().clube ? Tf('SOMOS CAMPEÕES DA {0}!', (x.comp === 'est' ? T('Copa Estadual') : x.comp === 'reg' ? T('Copa Regional') : MUg ? MUg.nomeComp(temp(), x.comp) : T('Copa do Brasil')).toUpperCase()) : Tf('O campeão da {0} foi o {1}.', x.comp === 'est' ? T('Copa Estadual') : x.comp === 'reg' ? T('Copa Regional') : MUg ? MUg.nomeComp(temp(), x.comp) : T('Copa do Brasil'), nomeT(x.campeao)), x.gol ? (x.gol.eu ? Tf('A LUVA DE OURO É SUA! Jogos sem sofrer gol: {0}. Defesas: {1}. Prêmio: {2} fakes.', x.gol.sg, x.gol.df, x.gol.v) : Tf('Melhor goleiro: {0} ({1}). Jogos sem sofrer gol: {2}.', x.gol.n, x.gol.sig, x.gol.sg)) : '');
        else if (tipo === 'fim') {
          const T0 = garantirLiga(temp()), div = T0.divNosso, cl = classificacao(T0, div), pos = cl.findIndex((y) => y.k === T0.nosso) + 1;
          const D27 = T0.v27 && MUg ? MUg.decidir(T0) : null;
          if (D27) { const x27 = txtFim27(T0, D27); await api.mensagemCelular(clube().nome, x27, D27.caemC.includes(T0.nosso) ? T('Depois da festa de premiação o clube vai falar com você sobre o seu contrato.') : T('Depois da festa de premiação começa a próxima temporada. Descansa, que você merece!')); M.lendo = false; M.tMsg = 2.5; gravar(); return; }   // (8.1.14)
          const foraF = !!(MUg && T0.pais && T0.pais !== 'BR'), nS = foraF ? sobeAntes(T0.pais) : 4, LA = foraF ? MUg.nomeLiga(T0.pais, 'A') : '', LB = foraF ? MUg.nomeLiga(T0.pais, 'B') : '';   // (8.0.29) a liga de fora
          const txt = foraF ? (div === 'A' ? (pos === 1 ? Tf('CAMPEÕES DA {0}! O título é nosso!', LA.toUpperCase()) : pos > cl.length - nS ? Tf('Terminamos a {0} em {1}º lugar e fomos rebaixados. Ano que vem é a {2}.', LA, pos, LB) : Tf('Fim da {0}: terminamos em {1}º lugar.', LA, pos))
            : (pos === 1 ? Tf('CAMPEÕES DA {0}! E com o acesso para a {1}!', LB.toUpperCase(), LA) : pos <= nS ? Tf('ACESSO! Terminamos a {0} em {1}º lugar e subimos para a {2}!', LB, pos, LA) : Tf('Fim da {0}: terminamos em {1}º lugar.', LB, pos))) : div === 'A' ? (pos === 1 ? T('CAMPEÕES DO BRASILEIRÃO A! O título mais importante do país é nosso!') : pos >= 17 ? Tf('Terminamos o Brasileirão A em {0}º lugar e fomos rebaixados. Ano que vem é Brasileirão B.', pos) : Tf('Fim do Brasileirão A: terminamos em {0}º lugar.', pos))
            : (pos === 1 ? T('CAMPEÕES DO BRASILEIRÃO B! E com o acesso para o Brasileirão A!') : pos <= 4 ? Tf('ACESSO! Terminamos o Brasileirão B em {0}º lugar e subimos para o Brasileirão A!', pos)
              : pos > cl.length - 4 ? Tf('Terminamos o Brasileirão B em {0}º lugar e caímos para a Série C.', pos) : Tf('Fim do Brasileirão B: terminamos em {0}º lugar.', pos));
          await api.mensagemCelular(clube().nome, txt, !foraF && div === 'B' && pos > cl.length - 4 ? T('Depois da festa de premiação o clube vai falar com você sobre o seu contrato.') : T('Depois da festa de premiação começa a próxima temporada. Descansa, que você merece!'));
        } else if (tipo === 'playoff') {                                     // (8.1.14)
          await api.mensagemCelular(clube().nome, x.ef === 'fica' ? T('A liga acabou e ainda falta um passo: temos um playoff para não cair.') : x.ef === 'tit' ? T('A fase de pontos acabou e estamos no mata-mata do título!') : x.zona ? T('Ganhamos a nossa zona! Agora é a final: quem vencer sobe para a primeira divisão.') : T('A liga acabou, mas a temporada não: estamos nos playoffs de acesso!'), TIME_DE[x.adv] ? Tf('O adversário é o {0}. Veja a data na agenda do clube.', nomeT(x.adv)) : T('O adversário sai do outro confronto. Fique de olho na agenda do clube.'));
        } else if (tipo === 'nivel') {                                       // (8.0.0)
          await api.mensagemCelular(clube() ? clube().nome : T('Técnico'), T('Liga nova, nível mais alto: aqui todo mundo é bom. As suas habilidades foram reequilibradas para o nível 5.'), T('Treine para subir de novo. O que você já aprendeu volta mais rápido.'));
        } else if (tipo === 'nova') {
          const nomes = (l) => l.map((k) => TIME_DE[k].sigla).join(', '), Tn = temp();
          if (MUg && Tn && Tn.pais && Tn.pais !== 'BR') {                   // (8.0.29) a temporada nova de fora
            const LA = MUg.nomeLiga(Tn.pais, 'A'), LB = MUg.nomeLiga(Tn.pais, 'B'), L = x.div === 'A' ? LA : LB;
            await api.mensagemCelular(clube().nome, Tf('Temporada {0} começando! Subiram para a {1}: {2}. Caíram para a {3}: {4}.', x.n, LA, nomes(x.sobem), LB, nomes(x.caem)) + (x.caemC && x.caemC.length ? ' ' + Tf('Caíram para a 3ª divisão: {0}. Subiram de lá: {1}.', nomes(x.caemC), nomes(x.voltamC || [])) : ''),
              x.novoClube ? Tf('Clube novo, vida nova na {0}. Bora!', L) : x.subimos ? Tf('Subimos para a {0}! O seu contrato subiu para {1} fakes por jogo.', LA, x.base) : x.caimos ? Tf('Caímos para a {0}. Vamos voltar mais fortes!', LB) : Tf('Mais um ano na {0}. Bora!', L));
          } else await api.mensagemCelular(clube().nome, Tf('Temporada {0} começando! Subiram para o Brasileirão A: {1}. Caíram para o Brasileirão B: {2}.', x.n, nomes(x.sobem), nomes(x.caem))
              + (x.caemC && x.caemC.length ? ' ' + Tf('Caíram para a Série C: {0}. Voltaram da Série C: {1}.', nomes(x.caemC), nomes(x.voltamC || [])) : ''),
            x.novoClube ? (x.div === 'A' ? T('Clube novo, Brasileirão A! Bora mostrar serviço.') : T('Clube novo, vida nova no Brasileirão B. Bora!'))
              : x.subimos ? Tf('Agora somos Brasileirão A! O seu contrato subiu para {0} fakes por jogo.', x.base) : x.caimos ? T('Agora é Brasileirão B de novo. Vamos voltar mais fortes!') : x.div === 'A' ? T('Mais um ano no Brasileirão A. Bora!') : T('Mais um ano no Brasileirão B: dessa vez é o acesso!'));
        } else if (['empRec', 'empOk', 'empCobra', 'empFim', 'janelaAbre', 'janelaOfertas', 'alcimarCom', 'saidaMsg'].includes(tipo)) await mensagemCarreira(tipo, x);   // (7.4.6)
        else if (tipo === 'pais') await api.mensagemCelular(dados().pais.nome, T(x.t), x.pe ? T(x.pe).split('{0}').join(x.n || '') : '');   // (9.13.0)
        else if (tipo === 'idade') await api.mensagemCelular(T(TXI.quem), Tx2(x.i === 40 ? TXI.i40 : x.a === 35 && souGoleiro() ? TXI.i35g : TXI['i' + x.a]).split('{0}').join(x.i), x.caiu > 0 ? T(TXI.caiu).split('{0}').join(String(x.caiu).replace('.', typeof Idioma !== 'undefined' && Idioma.atual === 'en' ? '.' : ',')) : '');   // (9.13.0)
        else if (tipo === 'posResp') await api.mensagemCelular(tec, x.txt, x.pe);   // (8.1.4) a resposta do pedido de posição
        else if (tipo === 'intMsg') await api.mensagemCelular(tec, x.txt, x.pe || '');   // (8.1.4) o que ficou da conversa do intervalo
        else if (tipo === 'mercado') await mensagemMercado();
        else if (tipo === 'redes') await mostrarRedes(x);   // (8.0.57) a repercussão nas redes (redesSociais.js)   // (8.0.54) o mercado da janela: quem saiu, quem chegou e, às vezes, o próprio jogador
        else if (tipo === 'hoje') await api.mensagemCelular(clube().nome, Tf('Hoje tem jogo! {0} contra o {1}, às {2}.', x.comp, nomeT(x.adv), fmt(x.h)), Tf('O ônibus do clube passa no ponto da avenida às {0}. Não se atrase!', fmt(x.h - ANTES_ONIBUS)));
      } catch (e) { console.warn('[Brasileirão B] mensagem:', e); }
      M.lendo = false; M.tMsg = 2.5; gravar();
    }
    // ================================================================ (8.0.57, pedido do Herick) A REPERCUSSÃO NAS REDES (redesSociais.js)
    //   redes(c): entra na fila de mensagens e aparece quando ele estiver livre (como as outras mensagens). Uma por vez: se já tem uma
    //   esperando, fica a de assunto maior (grande) ou a mais nova. O tom fica guardado em pro.redes ({ v, dia }: cai 20% por dia) e a
    //   entrevista pergunta das redes quando ele passa de 2 para um lado (imprensa.js: redesCritica / redesViral).
    //   c = { g: 'jogo' | 'entrevista' | 'falta' | 'decisao' | 'ev', s: o detalhe, tom: 1 | 0 | -1, adv, placar, nota, gols, extra, grande }
    function redes(c) {
      try {
        const P = pro(), d = dados(), t = clube(), R0 = (P.redes = P.redes || { v: 0, dia: d.dia | 0 }), dias = Math.max(0, (d.dia | 0) - (R0.dia | 0));
        R0.v = Math.round((R0.v * Math.pow(0.8, dias) + (c.tom || 0) * (c.grande ? 2 : 1)) * 10) / 10; R0.dia = d.dia | 0;
        let seg = 5000; try { if (P.clube) seg = fama.seg(); } catch (e) { /* sem clube */ }
        const x = Object.assign({ nome: nomeJ(), apelido: S().esp ? S().esp.apelido() : '',   /* (8.16.0) o apelido dos espectros */ fem: fem(), clube: t ? t.nome : '', sigla: t ? t.sigla : '', seg }, c);
        const i = M.filaMsg.findIndex((q) => q[0] === 'redes');
        if (i >= 0) { if (!M.filaMsg[i][1].grande || x.grande) M.filaMsg[i] = ['redes', x]; } else M.filaMsg.push(['redes', x]);
        gravar();
      } catch (e) { console.warn('[Brasileirão] redes:', e); }
    }
    async function mostrarRedes(x) {
      let R = null; try { R = await Fases.carregar('redesSociais'); } catch (e) { console.warn('[Brasileirão] redesSociais.js não veio:', e); return; }
      if (!R || !R.feed) return;
      { const mo = S().metro && S().metro._M; if (document.querySelector('#mtCard, #rsFeed, #efPan, #esReg') || (mo && (mo.ocupado || mo.evAgora))) { M.filaMsg.push(['redes', x]); return; } }   // um cartão abriu, a viagem ou um evento da cidade grande está rodando: o feed espera a vez (com o mapa parado)
      const s = S(), m0 = s.modo; let ctl = null; try { ctl = api.UI && api.UI() ? api.UI().ctl : null; } catch (e) { ctl = null; }
      const h0 = ctl ? ctl.hidden : null; s.modo = 'cena'; if (ctl) ctl.hidden = true;   // (o direcional some enquanto o feed está na tela e volta como estava)
      let segTxt = ''; try { if (pro().clube) segTxt = fama.segTxt(); } catch (e) { segTxt = ''; }
      if (x && !x.pais) { const T0 = temp(); x.pais = (T0 && T0.pais) || 'BR'; }   // (8.1.2) quem comenta fora do Brasil é, na maioria, de lá
      try { await R.feed(x, { T, segTxt, som: () => { try { api.som(); } catch (e) { /* sem som */ } } }); }
      finally { const q = S(); if (q && q.modo === 'cena') q.modo = m0; if (ctl) ctl.hidden = h0; }
    }
    // o jogo nas redes: 45% dos jogos, mas sempre o que deu o que falar (hat-trick, golaço, expulsão, nota muito alta ou muito baixa, clássico,
    //   final, decisão). A entrevista polêmica de depois do jogo (estiloEnt) toma o lugar do jogo: o assunto passa a ser a fala.
    function redesDoJogo(res, st, cx, estiloEnt) {
      if (!res || res.semJogo) return;
      const gols = res.gols | 0, nota = Math.round((+res.nota || 0) * 10) / 10, tipos = (st && st.golTipos) || [], adv = res.adv ? nomeT(res.adv) : '';
      const plc = res.nos + ' x ' + res.eles, base = { adv, placar: plc, nota: nota.toFixed(1), gols, venceu: !!res.venceu };
      if (estiloEnt === 'problematico' || estiloEnt === 'bocal') { redes(Object.assign(base, { g: 'entrevista', s: estiloEnt, tom: -1, grande: estiloEnt === 'bocal' })); return; }
      const golaco = gols > 0 && tipos.some((g) => ['bicicleta', 'voleio', 'longe', 'cavadinha', 'calcanhar'].includes(g));
      let sub = null, tom = 0, grande = false;
      if (res.expulso) { sub = 'expulso'; tom = -1; grande = true; }
      else if (gols >= 3) { sub = gols >= 5 ? 'manita' : gols >= 4 ? 'poker' : 'hat'; tom = 1; grande = true; }   // (8.1.1) 4 e 5 gols têm os posts deles
      else if (golaco) { sub = 'golaco'; tom = 1; grande = true; }
      else if (res.gk && window.GoleiroVida && window.GoleiroVida.detalhe(res)) { sub = window.GoleiroVida.detalhe(res); tom = sub === 'gkFrango' ? -1 : 1; grande = sub === 'gkPen' || nota >= 8.5 || nota <= 5; base.gols = res.df | 0; }   // (8.14.0) o que o goleiro fez
      else if ((res.min | 0) === 0 && res.min != null) { sub = 'banco'; tom = -1; }
      else if (nota >= 8.5) { sub = 'nota'; tom = 1; grande = true; }
      else if (nota > 0 && nota <= 5) { sub = 'notaBaixa'; tom = -1; grande = true; }
      else if (gols > 0) { sub = 'gol'; tom = 1; }
      else if ((res.ass | 0) > 0) { sub = 'assist'; tom = 1; base.gols = res.ass | 0; }
      else if (res.venceu) { sub = nota >= 7.5 ? 'nota' : 'vitoria'; tom = 1; }
      else if (res.empate) { sub = 'empate'; tom = 0; }
      else { sub = nota < 6 ? 'notaBaixa' : (((st && st.chutes) | 0) >= 3 ? 'semGol' : 'derrota'); tom = -1; }
      const forte = grande || !!(cx && (cx.classico || cx.final || cx.decisao));
      if (!forte && Math.random() >= 0.45) { if (estiloEnt && Math.random() < 0.25) redes(Object.assign(base, { g: 'entrevista', s: estiloEnt, tom: 1 })); return; }
      redes(Object.assign(base, { g: 'jogo', s: sub, tom, grande: forte }));
    }
    function avisarJogoDeHoje() {
      const d = dados(), P = pro(), pv = proximaVaga(); if (!pv || pv.v.dia !== d.dia || d.hora < 6.5) return;
      if (P.avisouDia === d.dia || foraDoJogo()) return; P.avisouDia = d.dia;
      const jn = jogoNosso(temp(), pv.v);
      M.filaMsg.push(['hoje', { comp: nomeComp(temp(), pv.v), adv: jn.c === P.clube ? jn.f : jn.c, h: pv.v.h }]);
    }

    // ================================================================ O ÔNIBUS DO CLUBE
    //   Vem do oeste pela pista sul (a mão de quem vai para o leste, a do ponto), para com a porta da frente na frente do ponto e
    //   espera; os carros de trás freiam (S.atoresExtra) e ele freia para o carro da frente. Sai para o leste.
    const PISTA_Z = 4.6, PORTA_X = 3.7, X_ENTRA = -180, X_SAI = 290;
    const xParada = () => api.PONTO.x - PORTA_X;
    function texLateral(t) {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.fillStyle = t.uni[0]; g.fillRect(0, 0, 256, 64);
      g.fillStyle = t.uni[1]; g.beginPath(); g.moveTo(0, 46); g.lineTo(256, 26); g.lineTo(256, 40); g.lineTo(0, 60); g.closePath(); g.fill();
      g.fillStyle = t.uni[2] === t.uni[0] ? t.uni[3] : t.uni[2]; g.fillRect(0, 60, 256, 4);
      g.drawImage(arte(t.k), 8, 6, 44, 44);
      g.textBaseline = 'middle'; g.fillStyle = corDist2(t.uni[0], '#ffffff') < 160 ? '#1c1c1f' : '#ffffff';
      if (typeof textoQueCabe === 'function') textoQueCabe(g, t.nome.toUpperCase(), 60, 20, 190, 15, { familia: 'monospace' });   // (7.4.19) nome grande: fonte menor
      else { g.font = 'bold 15px monospace'; g.fillText(t.nome.toUpperCase(), 60, 20, 190); }
      g.font = 'bold 9px monospace'; g.fillText(T('DELEGAÇÃO OFICIAL'), 60, 36, 190);
      const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      return tex;
    }
    function corDist2(a, b) { const h = (c) => [1, 3, 5].map((i) => parseInt(String(c).slice(i, i + 2), 16)); const A = h(a), B = h(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); }
    function modeloOnibus(t) {
      const G = new api.Geo(), c0 = t.uni[0], c1 = t.uni[1], vid = '#22303c', L = 11, W = 2.5;
      if (G.porCor) G.porCor((c) => (c === vid ? 8 : c === '#1c1c1f' || c === '#2a2a30' || c === '#3a3a3e' ? 22 : c === '#9a9a9a' || c === '#9aa1ab' || c === '#d8d8d0' ? 10 : c === '#fff6c8' || c === '#c8302a' || c === '#f2a020' ? 23 : 11));   // (8.1.15) lataria, vidro, metal e borracha
      G.box(L - 0.3, 0.4, W - 0.1, '#2a2a30', 0, 0.3, 0);                          // chassi
      G.box(L, 1.15, W, c0, 0, 0.55, 0);                                           // lataria de baixo (0,55 a 1,7)
      G.box(L - 0.4, 0.92, W + 0.02, vid, -0.2, 1.7, 0);                           // faixa das janelas
      for (let x = -L / 2 + 0.4; x < L / 2 - 1.2; x += 1.55) G.box(0.12, 0.92, W + 0.04, c0, x, 1.7, 0);   // colunas
      G.box(L, 0.32, W, c0, 0, 2.62, 0);                                           // teto
      G.box(2.6, 0.26, 1.5, '#d8d8d0', -1.4, 2.94, 0);                             // ar-condicionado
      G.box(L + 0.02, 0.18, W + 0.03, c1, 0, 1.36, 0);                             // a faixa da segunda cor
      G.box(0.06, 1.25, W - 0.24, vid, L / 2 + 0.01, 1.45, 0);                     // para-brisa
      G.box(0.06, 0.3, 1.9, '#1c1c1f', L / 2 + 0.02, 2.63, 0);                     // letreiro
      G.box(0.06, 0.12, 1.5, '#f2a020', L / 2 + 0.05, 2.72, 0);
      for (const z of [-0.85, 0.85]) { G.box(0.06, 0.18, 0.42, '#fff6c8', L / 2 + 0.03, 0.78, z); G.box(0.06, 0.2, 0.3, '#c8302a', -L / 2 - 0.03, 0.85, z); }
      G.box(0.16, 0.26, W + 0.06, '#3a3a3e', L / 2 + 0.06, 0.42, 0); G.box(0.16, 0.26, W + 0.06, '#3a3a3e', -L / 2 - 0.06, 0.42, 0);   // para-choques
      G.box(1.05, 2.05, 0.04, vid, PORTA_X, 0.5, W / 2 + 0.02);                    // a porta da frente (lado do meio-fio)
      G.box(0.06, 2.05, 0.05, '#9aa1ab', PORTA_X, 0.5, W / 2 + 0.03);
      for (const [x, z] of [[3.5, 1.1], [3.5, -1.1], [-3.4, 1.1], [-3.4, -1.1]]) { G.box(0.95, 0.95, 0.32, '#1c1c1f', x, 0, z); G.box(0.42, 0.42, 0.34, '#9a9a9a', x, 0.27, z); }
      const raiz = new THREE.Group(), corpo = G.malha(api.MAT); raiz.add(corpo);
      const tex = texLateral(t), mat = new THREE.MeshLambertMaterial({ map: tex });
      for (const s of [1, -1]) {
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.1), mat);
        pl.position.set(s > 0 ? -1.6 : -1.6, 1.12, s * (W / 2 + 0.03)); pl.rotation.y = s > 0 ? 0 : Math.PI;
        if (s < 0) pl.scale.x = 1;
        raiz.add(pl);
      }
      const sombra = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.6, W + 0.4), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
      sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.03; raiz.add(sombra);
      raiz.userData.descartar = () => { raiz.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== api.MAT) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); };
      return raiz;
    }
    function criarOnibus(estado, x) {
      const s = S(), t = clube(); if (!t || !s.grupo) return null;
      const m = modeloOnibus(t); s.grupo.add(m);
      const O = { m, x: x != null ? x : X_ENTRA, v: estado === 'parado' ? 0 : 11, estado, t: 0, obst: [{ x: 0, z: PISTA_Z, veiculo: true }, { x: 0, z: PISTA_Z, veiculo: true }, { x: 0, z: PISTA_Z, veiculo: true }] };   // (7.6.18) veiculo: os carros não param na faixa por ele
      s.atoresExtra = s.atoresExtra || []; for (const o of O.obst) s.atoresExtra.push(o);
      posOnibus(O); M.onibus = O; return O;
    }
    function tirarOnibus() {
      const O = M.onibus; if (!O) return; const s = S();
      if (O.m.parent) O.m.parent.remove(O.m); O.m.userData.descartar();
      if (s.atoresExtra) s.atoresExtra = s.atoresExtra.filter((a) => !O.obst.includes(a));
      M.onibus = null;
    }
    function posOnibus(O) {
      O.m.position.set(O.x, api.altura ? 0 : 0, PISTA_Z);
      O.obst[0].x = O.x - 5.2; O.obst[1].x = O.x; O.obst[2].x = O.x + 5.2;
    }
    function tickOnibus(dt) {
      const O = M.onibus; if (!O) return; const s = S();
      O.t += dt;
      let folga = 1e9;                                                      // o carro da frente na mesma pista
      for (const c of s.carros || []) if (c.ativo && Math.abs(c.z - PISTA_Z) < 0.5 && c.x > O.x) folga = Math.min(folga, c.x - O.x - 5.5 - 2.3);
      if (O.estado === 'chegando') {
        const resta = xParada() - O.x;
        let alvo = Math.min(11, Math.sqrt(Math.max(0, resta) * 2 * 1.6) + 0.4);
        if (folga < 8) alvo = Math.min(alvo, Math.max(0, folga - 2));
        O.v += clampN(alvo - O.v, -4 * dt, 2.5 * dt); O.x += O.v * dt;
        if (resta <= 0.05 || (resta < 0.6 && O.v < 0.5)) { O.x = xParada(); O.v = 0; O.estado = 'parado'; O.t = 0; }
      } else if (O.estado === 'saindo') {
        let alvo = 12; if (folga < 10) alvo = Math.max(0, folga - 3);
        O.v += clampN(alvo - O.v, -5 * dt, 2.2 * dt); O.x += O.v * dt;
        if (O.x > X_SAI) { tirarOnibus(); return; }
      }
      posOnibus(O);
      // no ponto: espera até 20 min depois do horário (mais um pouco se o jogador estiver chegando); sem ele, vai embora
      if (O.estado === 'parado' && !O.levando && !M.cena) {
        const pv = proximaVaga(), d = dados(), J = s.jog;
        const hb = pv && pv.v.dia === d.dia ? pv.v.h - ANTES_ONIBUS : -99, perto = J && Math.hypot(J.x - api.PONTO.x, J.z - api.PONTO.z) < 14;
        if (!pv || d.hora > hb + (perto ? 0.55 : 0.33)) { O.estado = 'saindo'; O.v = 0; }
      }
    }
    function controlarOnibus() {
      const d = dados(), pv = proximaVaga(); if (M.cena || !contratado()) return;
      if (naMetro()) return;                                           // (8.0.0) na cidade grande ele vai ao estádio pelo mapa
      if (!pv || pv.v.dia !== d.dia || foraDoJogo()) return;
      const hb = pv.v.h - ANTES_ONIBUS;
      if (api.linhaNoPonto && api.linhaNoPonto()) return;              // (7.6.18) o ônibus da linha está no ponto: espera ele sair
      if (!M.onibus && d.hora >= hb - 0.4 && d.hora < hb + 0.2) criarOnibus('chegando');
    }
    // ---- os alvos: esperar o ônibus no ponto e entrar nele
    function alvos(v) {
      const s = S(); if (s.dentro || M.cena || !contratado() || naMetro()) return;
      const d = dados(), pv = proximaVaga(), O = M.onibus;
      if (O && O.estado === 'parado' && pv && pv.v.dia === d.dia) {
        v.push({ x: api.PONTO.x, z: api.PONTO.z - 1.4, r: 3.2, txt: Tf('Entrar no ônibus do {0}', clube().nome), fn: () => embarcar(pv), y: 2.6, pri: true });
        return;
      }
      if (pv && pv.v.dia === d.dia) {
        const hb = pv.v.h - ANTES_ONIBUS;
        if (d.hora >= hb - 2.5 && d.hora < hb - 0.45) v.push({ x: api.PONTO.x, z: api.PONTO.z, r: 2.4, txt: Tf('Esperar o ônibus do clube (passa às {0})', fmt(hb)), fn: () => esperarOnibus(hb), y: 2.6, pri: true });
      }
    }
    async function esperarOnibus(hb) {
      const s = S(), d = dados(), h = hb - 0.42 - d.hora; if (h <= 0) return;
      await api.preto(true, 500);
      try { api.tickHorario(h / api.H_POR_S); } catch (e) { d.hora = hb - 0.42; }
      await api.preto(false, 500);
      void s;
    }

    // ================================================================ O DIA DE JOGO: ônibus → pré-jogo → (banco) → partida → pós-jogo → volta
    async function embarcar(pv) {
      const s = S(), J = s.jog, O = M.onibus; if (!O || M.cena) return;
      M.cena = true; O.levando = true;
      const trava = travar(); api.definirMarca(null);
      if (/^Missão do clube|^Club mission|^Misión del club|^Missione del club|^Mission du club/.test(s.missao || '')) { s.missao = ''; ultMissao = ''; }
      let res = null;
      try {
        if (J.sentado && api.levantar) { try { api.levantar(); } catch (e) { /* nada */ } }
        api.camCena({ px: api.PONTO.x + 6.5, py: 2.6, pz: api.PONTO.z + 4.2, tx: api.PONTO.x - 1.5, ty: 1.1, tz: PISTA_Z });
        const rota = [];                                                   // atrás do abrigo: dá a volta por fora (sem atravessar o vidro nem o poste)
        if (J.z > 9.2) rota.push([J.x < api.PONTO.x ? api.PONTO.x - 2.3 : api.PONTO.x + 2.9, J.z], [J.x < api.PONTO.x ? api.PONTO.x - 2.3 : api.PONTO.x + 2.9, 7.6]);
        rota.push([api.PONTO.x + 0.2, 7.2], [api.PONTO.x, 6.55]);
        const atrasa = !!(S().esp && S().esp.vaiAtrasar(!!((jogoNosso(temp(), pv.v) || {}).c === pro().clube))); M.noPonto = atrasa;   // (8.16.0) dormiu no ponto: ele não embarca, a cena dos catorze telefonemas vem no lugar
        if (!atrasa) {
        await api.andar(J, rota, 1.7);
        J.yawAlvo = -Math.PI / 2; await api.esperar(350);
        s.meus.delete(J.m); J.m.raiz.visible = false;
        await api.esperar(700);
        O.estado = 'saindo'; O.v = 0;
        await api.esperar(2600);
        }
        await api.preto(true, 800);
        tirarOnibus();
        res = await partidaDoDia(pv);
      } catch (e) {
        console.error('[Brasileirão B] dia de jogo:', e);
        try { Historia.abortar(); } catch (e2) { /* nada */ }
      } finally {
        tirarOnibus();
        try { api.voltarDaPartida(); } catch (e) { /* nada */ }
        const d = dados(); d.hora = Math.max(d.hora, pv.v.h + VOLTA_DEPOIS);
        // a volta: o ônibus deixa o jogador no ponto, à noite, e vai embora
        J.sentado = false; J.rota = null; J.x = api.PONTO.x + 0.3; J.z = 6.75; J.y = 0; J.yaw = J.yawAlvo = Math.PI / 2;
        s.meus.add(J.m); J.m.raiz.visible = true;
        if (res && (M.cena = false, fimTemporadaAgora())) {                // (8.2.0) foi o último jogo do ano: a festa vem direto, sem a volta de ônibus no meio
          clearInterval(trava); s.camCena = null; gravar(); if (res.pagamento) try { api.mostrarDinheiro(); } catch (e) { /* nada */ }
          await cenaFimTemporada(); return res;
        }
        M.cena = true;
        const O2 = criarOnibus('parado', xParada()); if (O2) O2.levando = true;
        api.camCena({ px: api.PONTO.x + 6.5, py: 2.6, pz: api.PONTO.z + 4.2, tx: api.PONTO.x - 1.5, ty: 1.1, tz: PISTA_Z });
        clearInterval(trava);
        await api.preto(false, 700);
        await api.andar(J, [[api.PONTO.x + 0.6, 7.6]], 1.5);
        if (O2) { O2.estado = 'saindo'; O2.v = 0; }
        await api.esperar(1400);
        s.camCena = null; M.cena = false;
        gravar();
        if (res && res.pagamento) { try { api.somDinheiro(); api.ganhoNaTela(res.pagamento); api.mostrarDinheiro(); } catch (e) { /* nada */ } }
      }
    }
    // (8.0.29) o clima: NEVE só onde neva, no inverno de lá (mundo.js: a cidade do mandante e o hemisfério); senão chuva às vezes
    // (8.0.51, pedido do Herick: "os horários aparecem corretinhos, mas o clima parece não estar correspondendo em cenas e nem na
    //   abertura dos jogos") Antes o tempo era SORTEADO a cada vez que a partida era montada: a chegada, a abertura e o jogo podiam sair
    //   cada um com um tempo, e nenhum tinha a ver com a chuva que ele via no mapa. Agora o tempo de um jogo é decidido UMA vez
    //   (M.climaJogo, por dia e mandante) e vale para tudo daquele jogo:
    //     · jogo NA CIDADE onde ele está: é o tempo que está fazendo lá fora agora (TempoCidade); e ele fica fixo até o fim do jogo;
    //     · jogo em OUTRA cidade: o tempo de lá, que não depende do daqui (sai da cidade e do dia: sempre o mesmo para aquele jogo).
    function climaDoJogo(mand, dia) {
      const G = M.climaJogo || (M.climaJogo = {}), ch = (dia | 0) + '|' + mand; if (G[ch]) return G[ch];
      const r = rndDe(semDe('clima|' + mand + '|' + (dia | 0))); let c = 'seco';
      try { if (MUg && r() < MUg.chanceNeve(mand, Calendario.data(dados(), dia).mes)) c = 'neve'; } catch (e) { /* sem calendário */ }
      if (c !== 'neve') {
        let aqui = false; try { aqui = (dia | 0) === (dados().dia | 0) && cidadeDoClube(mand) === cidadeDoClube(pro().clube) && !!window.TempoCidade; } catch (e) { aqui = false; }
        if (aqui) { c = window.TempoCidade.chovendo() ? 'chuva' : window.TempoCidade.nevando && window.TempoCidade.nevando() ? 'neve' : 'seco'; try { window.TempoCidade.fixar(c === 'chuva', 1500); } catch (e) { /* nada */ } }
        else c = r() < 0.15 ? 'chuva' : 'seco';
      }
      G[ch] = c; return c;
    }
    // (8.0.29) a continental no mata-mata: a ida e a volta (agregado, os pênaltis no motor quando empata); o placar da ida para o jogo de volta [nós, eles]
    function idaDoNosso(T0, v, nosso) {
      const C0 = T0.copas[v.comp]; if (!C0 || !MUg) return null;
      if (C0.po) { const g = (C0.fases[v.fase] || []).find((x) => x.c === nosso || x.f === nosso); if (!g || g.t !== 2) return null; const a = C0.fases[v.fase - 1][g.ida]; return a && a.gc >= 0 ? (a.c === nosso ? [a.gc, a.gf] : [a.gf, a.gc]) : null; }   // (8.1.14) os playoffs
      if (!C0.cont || !MUg.ehVoltaF(C0, v.fase)) return null;
      const C = T0.copas[v.comp], g2 = C && (C.fases[v.fase] || []).find((g) => g.c === nosso || g.f === nosso), g1 = g2 && (C.fases[v.fase - 1] || [])[g2.ida];
      return g1 && g1.gc >= 0 ? (g1.c === nosso ? [g1.gc, g1.gf] : [g1.gf, g1.gc]) : null;
    }
    // (8.1.14) este jogo é uma final? (nos playoffs: o jogo que decide a vaga na final, a volta ou o jogo único)
    function ehFinalDe(C, v, g) { if (!C || (g && g.t3)) return false; if (C.po) { const j = MUg && g && MUg.jogoAcesso(C, g); return !!(j && (j.n === 'f' || j.n === 'fz' || j.n === 'tf') && g.t !== 1); } return v.fase === nFases(C) - 1; }
    // este jogo, com este placar, precisa de pênaltis? (copa: empate; continental: a final ou o agregado empatado na volta; playoffs: o mesmo, menos onde o empate já classifica o melhor colocado)
    function empataMata(T0, v, nosso, nos, eles) {                       // (9.10.0) o confronto está empatado e se decide hoje? (nos playoffs com vantagem também: pode ter prorrogação antes de valer a campanha)
      const C = T0.copas && T0.copas[v.comp]; if (!C || !C.po) return pedePenaltis(T0, v, nosso, nos, eles); const g = (C.fases[v.fase] || []).find((x) => x.c === nosso || x.f === nosso); if (!g || g.t === 1) return false; const ida = idaDoNosso(T0, v, nosso); return ida ? ida[0] + nos === ida[1] + eles : nos === eles;
    }
    // (9.10.0) quem passou no mata-mata de hoje, contando a ida: true, false ou null (jogo de ida, liga, ou empate que valeu para o melhor colocado)
    function passouHoje(T0, v, nosso, nos, eles, pen) {
      const C = T0.copas && T0.copas[v.comp]; if (v.comp === 'liga' || !C) return null; if (pen) return pen[0] > pen[1]; const ida = C.cont || C.po ? idaDoNosso(T0, v, nosso) : null;
      if (!ida && C.po) { const g = (C.fases[v.fase] || []).find((x) => x.c === nosso || x.f === nosso); if (!g || g.t === 1) return null; } if (!ida && C.cont && MUg && !(MUg.ehFinalF(C, v.fase) || MUg.ehUnicoF(C, v.fase))) return null;
      const a = (ida ? ida[0] : 0) + nos, b = (ida ? ida[1] : 0) + eles; return a === b ? null : a > b;
    }
    function pedePenaltis(T0, v, nosso, nos, eles) {
      if (v.comp === 'liga') return false; const C = T0.copas && T0.copas[v.comp], ida = C && (C.cont || C.po) ? idaDoNosso(T0, v, nosso) : null;
      if (C && C.po) { const g = (C.fases[v.fase] || []).find((x) => x.c === nosso || x.f === nosso), j = g && MUg.jogoAcesso(C, g); if (!g || g.t === 1 || (j && j.vant)) return false; return ida ? ida[0] + nos === ida[1] + eles : nos === eles; }
      if (C && C.cont) return MUg && (MUg.ehFinalF(C, v.fase) || MUg.ehUnicoF(C, v.fase)) ? nos === eles : ida ? ida[0] + nos === ida[1] + eles : false;
      return nos === eles;
    }
    // (9.10.0) esta fase desta copa tem prorrogação? (as regras moram em Prorroga, no jogo.js). g: o jogo (os playoffs precisam dele)
    function temProrroga(T0, v, g) {
      const PR = window.Prorroga, C = v && v.comp !== 'liga' && T0.copas && T0.copas[v.comp]; if (!PR || !C) return false; const pais = T0.pais || 'BR';
      if (C.mund) return PR.tem('mc'); if (C.cont) return !!MUg && PR.tem((MUg.CONT[v.comp] || {}).conf, { fase: MUg.ehFinalF(C, v.fase) ? 'f' : '' });
      if (C.po) { const j = MUg && g && MUg.jogoAcesso(C, g); return !!j && PR.tem('acs', { pais: C.pais || pais, vant: !!j.vant, titulo: /^t/.test(j.n) }); }
      const n = nFases(C) - 1; return PR.tem(C.tipo === 'cl' || v.comp === 'cl' ? 'cl' : 'cn', { pais: v.comp === 'cdb' ? 'BR' : pais, fase: v.fase === n ? 'f' : v.fase === n - 1 ? 's' : '' });
    }
    // o estádio neutro das finais (nunca o de um dos dois)
    const NEUTROS = { eu: ['bowl', 'castellana', 'olas', 'arenaIsar', 'scala', 'masts'], sa: ['anel', 'pista', 'concha', 'cordillera', 'caribe'], EN: ['bowl'], AR: ['kempes', 'pista'] };
    function estadioNeutro(p, a, b, sem) { const E = window.EstadiosA; if (!E) return ''; const meus = [E.modeloDoClube(a), E.modeloDoClube(b)], L = (NEUTROS[p] || NEUTROS[MUg ? MUg.confDe(p) : 'sa']).filter((m) => E.modelos().includes(m) && !meus.includes(m)); return L.length ? L[(sem | 0) % L.length] : 'bowl'; }
    // (8.23.0) a Libertadores feminina é toda numa sede só: um país por ano e dois estádios dele (a final no primeiro)
    function sedeUnicaDe(ano, i) { const E = window.EstadiosA, L = [TIMES_AR, TIMES_CO, TIMES_CL, TIMES_A][((ano % 4) + 4) % 4], S0 = []; for (const t of L) { const m = E.modeloDoClube(t.k); if (m && E.modelos().includes(m) && !S0.includes(m)) S0.push(m); if (S0.length > 1) break; } return S0.length ? S0[i % S0.length] : 'anel'; }
    function cfgJogo(v, jn, o) {
      const jg = jn.g || {};                                              // (8.23.0) a festa guardada só tem os dois times
      const P = pro(), nosso = P.clube, adv = jn.c === nosso ? jn.f : jn.c, casa = jn.c === nosso;
      const eu = { nome: nomeJ(), posicao: posJ(), numero: numJ(), aparencia: api.aparenciaNaPartida(), confianca: P.conf == null ? CONF0 : P.conf, capitao: !!P.capitao, lugar: P.lugar || null };   // (8.1.4) lugar: a vaga dele na formação (posicaoTime.js)   // (8.0.17) a confiança decide quantas vezes o time te atende; o capitão usa a braçadeira e mexe na tática
      { const d0 = dados(), Pt = d0.metro && d0.metro.patro; if (Pt && Pt.id && (d0.dia | 0) <= (Pt.ate | 0)) eu.patro = Pt.id; }   // (8.0.8) o patrocinador da cidade grande vai no peito da camisa
      const tA = timeMotor(TIME_DE[nosso], { voce: posJ() }), tB = timeMotor(TIME_DE[adv]);
      const mand = casa ? nosso : adv, T0 = garantirLiga(temp()), Cj = T0.copas[v.comp] || null, contJ = !!(Cj && Cj.cont), poJ = !!(Cj && Cj.po), casaB = !!(window.EstadiosA && window.EstadiosA.temCasa && window.EstadiosA.temCasa(mand)), estadioA = divDe(T0, mand) === 'A' || casaB || (contJ && !divDe(T0, mand)) || (typeof Edicoes !== 'undefined' && !!Edicoes.estadio(mand));   // (8.1.9) o estádio escolhido no Editar vale em qualquer divisão
        // (8.0.29) o adversário da continental joga no estádio grande dele   // (7.3.0) mandante do Brasileirão A: o estádio grande
      if (!estadioA) (casa ? tA : tB).torcidaB = popularidade.ocupacao(mand);
      else (casa ? tA : tB).torcidaA = divDe(T0, mand) === 'A' || contJ || poJ ? 0.86 : clampN(popularidade.ocupacao(mand), 0.2, 0.86);   // (8.1.14) na 2ª divisão o estádio do clube também enche conforme a popularidade
      void 0;                               // (7.6.20) a lotação só muda com a popularidade na Série B
      tA.popularidade = popularidade.valor(nosso) / 100; tB.popularidade = popularidade.valor(adv) / 100;
      const h = v.h, horario = h < 15.5 ? 'dia' : h < 18.4 ? 'tarde' : 'noite';
      const copa = v.comp !== 'liga';
      // (7.4.0) jogo GRANDE (a final de uma copa ou a última rodada da liga): a cena do estádio por fora com os fogos antes de começar,
      //   fogos nos gols do mandante e na festa do título. A final da Copa do Brasil é no campo neutro: a Arena da Floresta.
      const final = copa && ehFinalDe(Cj, v, jn.g), grande = final || (!copa && v.r >= T0.vagas.filter((x) => x.comp === 'liga').length - 1);   // (8.0.29) a última rodada em qualquer liga (29, 30, 34 ou 38 rodadas)
      const neutroBR = final && v.comp === 'cdb' && window.EstadiosA && window.EstadiosA.modelos().includes('floresta'), nm = sedeMundial(T0, v, jn), neutroF = nm ? nm.m : !neutroBR && window.EstadiosA && contJ && Cj.mund ? '' : !neutroBR && window.EstadiosA && contJ && Cj.sedeUnica ? sedeUnicaDe(T0.ano | 0, final ? 0 : v.fase) : !neutroBR && window.EstadiosA && ((final && contJ) || (poJ && jg.final)) ? estadioNeutro(T0.pais || 'BR', nosso, adv, (T0.ano | 0) + (T0.n | 0)) : '', neutro = neutroBR || !!neutroF;   // (8.1.14) as finais continentais e a dos playoffs de jogo único: campo neutro
      const campoA = () => Object.assign({}, CAMPOS.serieA, { modelo: neutroF || (neutroBR ? 'floresta' : window.EstadiosA ? window.EstadiosA.modeloDoClube(mand) : '') });   // os estádios do estadiosA.js
      const temA = typeof CAMPOS !== 'undefined' && CAMPOS.serieA;
      return { genero: mundoG, neutro, mund: Cj && Cj.mund ? (v.comp === 'ic' ? 'inter' : 'mclub') : null,   /* (9.4.0) o tema da abertura: a vinheta, o hino e o pano */ eventosRaros: { final, rival: !!classicoEntre(nosso, adv) }, campo: (estadioA || neutro) ? (temA ? campoA() : 'oficial') : 'serieB', fogos: grande && !!temA && (estadioA || neutro), times: [tA, tB], mandante: casa ? 0 : 1,
        competicao: { tipo: copa ? 'copa' : 'liga', nome: copa ? nomeComp(temp(), v).split(' · ')[0] : MUg && T0.pais && T0.pais !== 'BR' ? MUg.nomeLiga(T0.pais, T0.divNosso) : T(T0.divNosso === 'A' ? 'Brasileirão A' : 'Brasileirão B'), rodada: copa ? 0 : rodDe(T0, T0.divNosso, v.r) + 1, fase: copa ? nomeFase(temp().copas[v.comp], v.fase, nosso) : '', mataMata: copa && !(contJ && MUg && MUg.ehGrupoF(Cj, v.fase)), prorroga: temProrroga(T0, v, jn.g) /* (9.10.0) */, jogo: contJ && MUg ? (MUg.ehIdaF(Cj, v.fase) ? 'ida' : MUg.ehVoltaF(Cj, v.fase) ? 'volta' : 'unico') : poJ && jg.t ? (jg.t === 1 ? 'ida' : 'volta') : 'unico', placarIda: contJ || poJ ? idaDoNosso(T0, v, nosso) : null, vantagem: poJ && (MUg.jogoAcesso(Cj, jg) || {}).vant && jg.t !== 1 ? (jn.c === nosso ? 0 : 1) : null },
        dificuldade: difPorEstrelas(T0, nosso, adv), difEstrelas: true, clima: climaDoJogo(nm ? nm.k : mand, v.dia), gramado: 'auto', gramaSem: Math.floor((v.dia | 0) / 30) /* (9.6.2) a grama do mandante */, horario, duracao: o.duracao, usuario: eu, atributos: api.atributosJogador(), taticas: [null, null], formacoes: [null, null] };   // (8.0.32) a dificuldade pelas estrelas dos dois
    }
    // ---- A FESTA: o título no gramado (copas e Brasileirão B) e a noite dos prêmios do Brasileirão B
    const vozJog = () => (typeof PERSONAGEM !== 'undefined' && typeof PERSONAGEM.voz === 'number' ? PERSONAGEM.voz : 2);
    function jogadoresDaFesta(k, num) {                                 // os 11 do nosso time, com o jogador no lugar do titular da posição dele · (8.0.39) k e num: a seleção (a festa da Copa do Mundo)
      const t = TIME_DE[k || pro().clube], E = elencoB(t).slice(0, 11), pos = posJ(), meu = num || numJ();
      let iu = E.findIndex((j) => j.pos === pos); if (iu < 0) iu = E.length - 1;
      const livres = [2, 3, 4, 5, 6, 7, 8, 10, 11, 9, 14, 15].filter((n) => n !== meu);
      return E.map((j, i) => (i === iu ? Object.assign({}, api.aparenciaNaPartida(), { numero: meu, nomeCamisa: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || '', voce: true, gk: j.pos === 'GK' })
        : Object.assign({}, j, { numero: j.pos === 'GK' ? 1 : livres.shift(), gk: j.pos === 'GK' })));
    }
    // (8.4.0, pedido do Herick) o PESO e o nome da conquista (titulo.js): a Libertadores e a Liga dos Campeões com a taça e o palco delas; as outras copas com o nome certo
    const PESO_COPA = { lib: 4, cha: 4, sul: 3, eur: 3, con: 3, cn: 2, cl: 2, ic: 4, mc: 5 };   // (9.4.0) os Mundiais de clubes
    async function festaTitulo(trofeu, cfg, comp) {                           // a tela já está preta e a cidade escondida
      let F = null; try { F = await Fases.carregar('festa'); M.festaMod = true; } catch (e) { console.warn('[Brasileirão] festa.js não veio (sem internet?): a cena do título fica guardada:', e); }
      if (!F) { const P = pro(), g = M.jogoFesta; if (g) { (P.festas = P.festas || []).push({ trofeu, k: P.clube, v: g.v, jn: g.jn, dia: dados().dia | 0 }); gravar(); } return; }   // (8.1.4) antes a cena do título sumia calada; agora ela roda depois (festaGuardada)
      try {
        const t = TIME_DE[pro().clube], tm = timeMotor(t);
        await F.campeao({ cfg, lado: -1, uni: Object.assign({}, tm.uniforme, { emblema: tm.emblema }), jogadores: jogadoresDaFesta(), trofeu, filho: window.FilhosFJS ? window.FilhosFJS.festa() : null, cores: [t.uni[0], t.uni[1]], nomeTime: T(t.nome), peso: PESO_COPA[comp], povo: comp === 'sul' || comp === 'eur' || comp === 'con' ? 2 : undefined, conquista: PESO_COPA[comp] && !['lib', 'cha', 'ic', 'mc'].includes(comp) ? Tf('{0}: CAMPEÕES', nomeCopa(comp)) : '', lugar: Object.assign({}, lugarDe(pro().clube), { cidade: ((c) => (c === t.nome ? '' : c))(cidadeDoClube(pro().clube)) }), io: { preto: api.preto, esperar: api.esperar } });
      } catch (e) { console.error('[Brasileirão B] festa do título:', e); }
    }
    // (8.0.39, pedido do Herick) A COPA DO MUNDO NO MODO HISTÓRIA: a abertura do livre.js com o tema da Copa (copaMundo.js: a vinheta, o
    //   hino e o pano do círculo central) antes de cada jogo da Copa, e a festa própria (festa.js, trofeu 'mundo': a taça, o palco, as
    //   medalhas) quando a seleção dele ganha a final jogando. Qualquer erro: o jeito de antes (o jogo começa direto; sem festa).
    async function aberturaSelecao(cfg, o) {
      const LV = await Fases.carregar('livre'); if (!LV || !LV._t || typeof LV._t.abertura !== 'function') return false;
      if (LV._t.prepararLeve || LV._t.preparar) await (LV._t.prepararLeve || LV._t.preparar)();
      if (LV._t.prepararMundial) await LV._t.prepararMundial();
      const u = cfg.usuario || {};
      const J = { a: o.nosso, b: o.adv, casa: !!o.casa, comp: cfg.competicao, campo: typeof cfg.campo === 'string' ? cfg.campo : 'oficial', cfg: { abertura: 'completa' }, tema: 'mundial', mundial: true, info: o.fase || '',
        fogos: !!cfg.fogos, neutro: true, S: null, voce: Object.assign({}, u.aparencia || {}, { nome: u.nome, apelido: S().esp ? S().esp.apelido() : '', pos: u.posicao, numero: u.numero }) };
      J.antesDeEntrar = () => bonecoEfeitos(cfg);                      // (8.16.0) na seleção também
      await LV._t.preto(true, 0); await api.preto(false, 0);           // a tela preta passa para a do livre.js (é ela que a abertura abre e fecha)
      if (PARTIDA && PARTIDA.usuario) PARTIDA.usuario.mdo = mdoAgora();   // (8.5.2) os cartazes e a faixa do melhor do mundo (arquibancada.js)
      try { await LV._t.abertura(J, cfg); } catch (e) { try { await LV._t.preto(false, 300); } catch (e2) { /* nada */ } throw e; }
      return true;
    }
    async function festaSelecao(k, cfg, num, trofeu) {                          // a tela já está preta e a partida ainda montada
      try {
        const F = await Fases.carregar('festa'), t = TIME_DE[k], tm = timeMotor(t);
        try { const LV = await Fases.carregar('livre'); if (LV && LV._t && LV._t.prepararMundial) await LV._t.prepararMundial(); } catch (e) { /* o painel fica sem o escudo */ }
        await F.campeao({ cfg: Object.assign({}, cfg, { fogos: true, horario: 'noite', clima: 'seco' }), lado: -1, uni: Object.assign({}, tm.uniforme, { emblema: tm.emblema }), jogadores: jogadoresDaFesta(k, num), trofeu: trofeu || 'mundo', mundial: !trofeu, cores: [t.uni[0], t.uni[1]], nomeTime: T(t.nome), selecao: t.bandeira || null, io: { preto: api.preto, esperar: api.esperar } });
      } catch (e) { console.error('[Seleção] festa da Copa do Mundo:', e); }
    }
    // (8.5.2) os três indicados de cada prêmio (quem ganha e os dois seguintes), para o telão e a primeira fila da cerimônia (premiacao.js)
    function indicadosDe(T0, tipo, x) {
      const minJ = mundoG === 'F' ? Math.ceil(ligaDe(T0, garantirLiga(T0).divNosso).length / 2) : 19;   // (8.23.0) as ligas femininas têm menos rodadas
      const L = Object.entries(estDe(T0, garantirLiga(T0).divNosso)).map(([key, e]) => { const i = key.indexOf('|'); return { k: key.slice(0, i), n: key.slice(i + 1), g: e[0] | 0, a: e[1] | 0, j: e[2] | 0, s: e[3] || 0 }; }), v = (q) => (tipo === 'art' ? q.g : tipo === 'ass' ? q.a : tipo === 'gol' ? q.sg : q.j >= minJ ? r1(q.s / q.j) : 0);
      if (tipo === 'gol') { L.length = 0; for (const q of goleirosDe(estDe(T0, garantirLiga(T0).divNosso), minJ, 4)) L.push(q); }   // (8.14.0) os goleiros já vêm na ordem do prêmio
      return [L.find((q) => q.k === x.k && q.n === x.n)].concat(L.filter((q) => q.k !== x.k || q.n !== x.n).sort((a, b) => (tipo === 'gol' ? 0 : v(b) - v(a))).slice(0, 2)).filter((q) => q && (v(q) > 0 || tipo === 'gol') && TIME_DE[q.k]).map((q) => { const voce = q.n === '__voce', t = TIME_DE[q.k]; return { nome: voce ? nomeJ() : q.n, time: t.nome, v: v(q), voce, ap: voce ? Object.assign({ genero: fem() ? 'F' : 'M' }, PERSONAGEM.aparencia || {}) : Object.assign({ genero: mundoG }, (t.pequeno ? [] : elencoB(t)).find((j) => j.nome === q.n) || {}) }; });
    }
    function premiosDaFesta(T0) {
      const P = premiosSerieB(T0, garantirLiga(T0).divNosso), out = [];
      for (const tipo of ['art', 'ass', 'gol', 'melhor']) {
        const x = P[tipo]; if (!x || !TIME_DE[x.k]) continue;
        const voce = x.n === '__voce', t = TIME_DE[x.k];
        const ap = voce ? Object.assign({ genero: PERSONAGEM.genero === 'F' ? 'F' : 'M' }, PERSONAGEM.aparencia || {}) : Object.assign({}, (t.pequeno ? [] : elencoB(t)).find((j) => j.nome === x.n) || (typeof gerarAparencia === 'function' ? gerarAparencia(semDe('sb|' + x.k + '|' + x.n), mundoG) : {}));
        out.push({ tipo, nome: voce ? nomeJ() : x.n, time: t.nome, ap, voce, v: x.v, voz: voce ? vozJog() : mundoG === 'F' ? 0 : 3, indicados: indicadosDe(T0, tipo, x) });
      }
      return out;
    }
    const faltaDecidir = () => { const P = pro(), T0 = temp(); return P.etapa === 'fimTemporada' && (P.idade | 0) >= 33 && !!T0 && !(P.apos && (P.apos.passo || P.apos.dec === T0.n)); };   // (9.13.0) dos 33 em diante, a conversa do fim do ano ainda não aconteceu
    async function cenaFimTemporada() {                                 // fim da liga: a festa do título (se não teve no último jogo), a noite dos prêmios e a temporada seguinte
      const P = pro(), T0 = garantirLiga(temp()), d = dados(); if (M.cena || !T0) return; if (P.apos && P.apos.passo) return fimDaCarreira();   // (9.13.0) parou de jogar: a despedida continua de onde estava
      if (P.galaVista && faltaDecidir()) {                                // fechou o jogo no meio da conversa sobre parar: a festa e os prêmios já foram, só a conversa volta
        M.cena = true; const tv = travar(); let pr = false; try { await api.preto(true, 500); pr = await (await aposMod()).fimDoAno(); } catch (e) { console.warn('[Brasileirão B] a conversa sobre parar:', e); pr = !!(P.apos && P.apos.passo); if (!pr) P.apos = Object.assign({}, P.apos, { dec: T0.n }); }
        if (!pr) try { novaTemporadaDoClube(); } catch (e) { console.error('[Brasileirão B] temporada nova:', e); }
        clearInterval(tv); M.cena = false; gravar(); return pr ? fimDaCarreira() : abrirDepoisDaCena(700);
      }
      const div = T0.divNosso; let parou = false;
      M.cena = true; const trava = travar(); P.galaVista = true;
      try {
        await api.preto(true, 700);
        api.sairParaPartida();
        if (campeaoDiv(T0, div) === T0.nosso && !P.comemorou) {
          P.comemorou = true;
          const v = T0.vagas.filter((x) => x.comp === 'liga').pop(), jn = v && jogoNosso(T0, v);
          M.jogoFesta = jn ? { v, jn: { c: jn.c, f: jn.f } } : null; if (jn) await festaTitulo(div === 'A' ? 'seriea' : 'serieb', cfgJogo(v, jn, {}));
        }
        const lista = premiosDaFesta(T0), meus = lista.filter((x) => x.voce).length;
        const valor = div === 'A' ? PREMIO_IND_B * 2 : PREMIO_IND_B;
        if (lista.some((x) => x.voce && x.tipo === 'gol')) guardarLuva('liga', MUg ? MUg.nomeLiga(T0.pais || 'BR', div) : T(div === 'A' ? 'Brasileirão A' : 'Brasileirão B'), T0.n, T0.nosso);   // (8.14.0)
        if (meus && !P.pagoPremios) { P.pagoPremios = true; d.fakes = (d.fakes | 0) + meus * valor; }
        if (lista.length) {
          const F = await Fases.carregar('festa');
          await F.gala({ nivel: div === 'A' ? 'seriea' : 'serieb', titulo: MUg && T0.pais && T0.pais !== 'BR' ? Tf('PRÊMIOS · {0}', MUg.nomeLiga(T0.pais, div).toUpperCase()) : div === 'A' ? T('PRÊMIOS DO BRASILEIRÃO A') : T('PRÊMIOS DO BRASILEIRÃO B'), premios: lista, par: meus ? parGala() : null,   // (8.0.29) a liga de fora; (8.5.2) par: quem namora ou mora com ele senta ao lado
            io: { preto: api.preto, esperar: api.esperar, ganho: () => { try { api.somDinheiro(); api.ganhoNaTela(valor); } catch (e) { /* nada */ } } } });
        }
        try {                                                              // (7.6.20) a coletiva do fim da temporada (título, acesso, rebaixamento, os números)
          api.voltarDaPartida();
          const campeao = campeaoDiv(T0, div) === T0.nosso;
          await coletivaImprensa({ titulos: campeao ? [MUg && temp() && temp().pais && temp().pais !== 'BR' ? MUg.nomeLiga(temp().pais, div) : mundoG === 'F' ? T(div === 'A' ? 'Brasileirão A' : 'Brasileirão B') : div === 'A' ? T('Série A') : T('Série B')] : [] });   // (8.0.29) a liga de fora pelo nome
        } catch (e) { console.warn('[Brasileirão B] coletiva:', e); }
        if ((P.idade | 0) >= 33) try { parou = await (await aposMod()).fimDoAno(); } catch (e) { console.warn('[Brasileirão B] a conversa sobre parar:', e); parou = !!(P.apos && P.apos.passo); }   // (9.13.0)
      } catch (e) { console.error('[Brasileirão B] fim da temporada:', e); }
      finally {
        try { api.voltarDaPartida(); if (P.pagoPremios) api.mostrarDinheiro(); } catch (e) { /* nada */ }
        if (!parou) try { novaTemporadaDoClube(); } catch (e) { console.error('[Brasileirão B] temporada nova:', e); }
        clearInterval(trava); M.cena = false; try { Dialogo.esconder(); } catch (e) { /* nada */ }
        gravar();
        if (!parou) await abrirDepoisDaCena(700);
      }
      if (parou) await fimDaCarreira();
    }
    // (8.2.0) acabou o último jogo do ano? Então a festa e os prêmios vêm direto depois dele (a mensagem "a temporada acabou" sai da fila: a festa já conta)
    function fimTemporadaAgora() {
      try { const P = pro(); if (!M.cena) fecharVagas(); if (P.etapa !== 'fimTemporada' || P.galaVista) return false; M.filaMsg = M.filaMsg.filter((m) => m[0] !== 'fim'); return true; } catch (e) { return false; }
    }
    // (8.14.0, pedido do Herick) A LUVA DE OURO: o melhor goleiro de cada competição. As que ele ganha ficam em P.luvas ([{ n (a temporada), c (a competição), nome, k (o clube) }]) e vão para a
    //   estante de troféus. Na copa sai na mensagem do campeão; na liga, na noite dos prêmios; na Copa do Mundo e na Copa América, no fim do torneio (selecao.js).
    function guardarLuva(c, nome, n, k, ano) { const P = pro(), L = (P.luvas = P.luvas || []); if (L.some((x) => x.c === c && x.n === n && x.k === k)) return false; L.push(ano ? { c, nome, n, k, ano } : { c, nome, n, k }); try { fama.evento(c === 'liga' || c === 'copa' ? 2 : 3, 'melhor goleiro'); redes({ g: 'gk', s: 'luva', tom: 1, grande: true, extra: nome }); Espectros.mover('confiante', 4, 'luva de ouro'); } catch (e) { /* nada */ } return true; }
    function luvaDaCopa(C, comp) {
      try {
        const g = goleirosDe(C && C.est, null, 1)[0]; if (!g || !TIME_DE[g.k]) return null; const eu = g.n === '__voce', v = PREMIO_IND_B; if (eu) { const T0 = temp(); if (guardarLuva(comp, nomeCopaDe(comp), T0.n, pro().clube)) { const d = dados(); d.fakes = (d.fakes | 0) + v; } }
        return { n: eu ? '' : g.n, sig: TIME_DE[g.k].sigla, sg: g.sg, df: g.df, eu, v };
      } catch (e) { console.warn('[Brasileirão] luva da copa:', e); return null; }
    }
    const nomeCopaDe = (c) => (c === 'est' ? T('Copa Estadual') : c === 'reg' ? T('Copa Regional') : MUg ? MUg.nomeComp(temp(), c) : T('Copa do Brasil'));
    // (8.5.2) o que o presidente sabe da temporada que acabou: a posição, os números do jogador na liga e nas copas do clube
    function resumoPres(T0) {
      const div = T0.divNosso, cl = classificacao(T0, div), pos = cl.findIndex((x) => x.k === T0.nosso) + 1, s = { g: 0, a: 0, j: 0, n: 0, sg: 0, df: 0 }; for (const O of [estDe(T0, div)].concat(Object.values(T0.copas || {}).map((c) => (c && c.est) || {}))) { const e = O[T0.nosso + '|__voce']; if (e) { s.g += e[0] | 0; s.a += e[1] | 0; s.j += e[2] | 0; s.n += e[3] || 0; s.sg += e[4] | 0; s.df += e[6] | 0; } }
      return { n: T0.n, pos, campeao: campeaoDiv(T0, div) === T0.nosso, j: s.j, ...numPos(s), nota: s.j ? r1(s.n / s.j) : 0, de: div, pais: T0.pais || 'BR' };
    }
    // (8.5.2) uma cena de partida chamada pela cidade grande (a cerimônia, a sala do presidente): começa e termina no preto
    async function palcoDe(fn) {
      if (M.cena) return null; M.cena = true; const trava = travar(); let r = null;
      try { await api.preto(true, 500); api.sairParaPartida(); r = await fn({ preto: api.preto, esperar: api.esperar }); } catch (e) { console.error('[Brasileirão] cena:', e); }
      finally { try { await api.preto(true, 10); api.voltarDaPartida(); } catch (e) { /* nada */ } clearInterval(trava); M.cena = false; try { Dialogo.esconder(); } catch (e) { /* nada */ } gravar(); }
      return r;
    }
    const parGala = () => { const p = api.parAtual && api.parAtual(); return p ? { nome: String(p.nome).split(' ')[0], ap: Object.assign({ genero: p.fem ? 'F' : 'M' }, p.ap), cor: { lucia: '#c2457a', julia: '#1d4fa0', carla: '#5b2a86', rosa: '#126b4a', violeta: '#1c1c1f', indigo: '#2c3a5c', breno: '#3a1f24' }[p.id] || (p.fem ? '#7a1f3d' : '#2a3a5a'), voz: p.fem ? 0 : 3 } : null; };
    // a cena do presidente. K = { temCasa (já tem a casa com quintal ou a maior), cidade, fora }. Devolve { casa: true } (ganhou a casa) ou { bonus }
    async function cenaPresidente(K) {
      const P = pro(), n = P.presCasa; if (!n) return null; P.presCasa = null; gravar(); if (!contratado() || n.k !== P.clube) return null;
      const t = clube(), tm = timeMotor(t), pr = presidenteDoClube(), ja = !!K.temCasa, bonus = ja ? 15000 : 0, d = dados(); if (bonus) d.fakes = (d.fakes | 0) + bonus;
      const PM = await Fases.carregar('presidente'), par = parGala(), res = PM && PM.cena ? await palcoDe((io) => PM.cena({ eu: { nome: nomeJ(), ap: Object.assign({ genero: fem() ? 'F' : 'M' }, api.aparenciaNaPartida()), voz: vozJog() }, pres: { nome: pr.nome, fem: pr.fem, ap: Object.assign({ genero: pr.fem ? 'F' : 'M' }, pr.ap), voz: pr.fem ? 0 : 3 }, clube: { nome: t.nome, cores: t.uni.slice(0, 2), emblema: tm.emblema }, escudo: metroApi.escudo(), cidade: K.cidade || '', n, par, mora: !!K.mora, num: numJ(), ja, bonus, fora: !!K.fora, io })) : null;
      try { if (res && res.r === 0) Espectros.mover('humilde', 4, 'agradeceu ao presidente'); else if (res && res.r === 1) Espectros.mover('tranquilo', 3, 'brincou com o presidente'); else if (res) Espectros.mover('humilde', -4, 'queria uma mansão'); Espectros.mover('confiante', 3, 'o presidente reconheceu o ano'); } catch (e) { /* nada */ }
      try { fama.evento(1, 'reconhecido pela presidência'); redes({ g: 'mdo', s: 'casa', tom: 1, grande: true }); } catch (e) { /* nada */ } gravar();
      return ja ? { bonus } : { casa: true, pulou: !!(res && res.pulou) };
    }
    // (9.13.0, pedido do Herick) A IDADE NO CORPO: a cada ano, a partir dos 31, a velocidade e o fôlego perdem um pouco, mesmo treinando (jogo.js: Atributos.perdaIdade e tetoIdade).
    //   O passe, a visão e o domínio ficam. O preparador avisa aos 31, 33, 35, 37 e 40 (quem joga no gol, três anos depois)
    function declinioFisico() {
      const P = pro(), i = P.idade | 0, gk = souGoleiro(); if (i < 31 || typeof Atributos === 'undefined' || !Atributos.perdaIdade) return; const at = api.atributosJogador(), antes = +at.velocidade || 5; for (const n of ['velocidade', 'resistencia', 'recuperacao', 'forca', 'drible']) { const v = +at[n] || 5; at[n] = Math.max(Math.min(v, 3), Math.round(Math.min(v - Atributos.perdaIdade(n, i, gk), Atributos.tetoIdade(n, i, gk)) * 100) / 100); }
      P.idadeAviso = i; if (typeof PERSONAGEM !== 'undefined') PERSONAGEM.atributos = Object.assign({}, at); const a = i - (gk ? 3 : 0); if ([31, 33, 35, 37].includes(a) || i === 40) M.filaMsg.push(['idade', { a, i, caiu: Math.round((antes - at.velocidade) * 10) / 10 }]);
    }
    // save de antes da 9.13.0 com jogador de mais idade: a perna pesa aos poucos (cidade.js: limitarIdade) e a preparação física explica uma vez
    function avisoIdadeAntigo() { const P = pro(), i = P.idade | 0, a = i - (souGoleiro() ? 3 : 0); P.idadeAviso = i; const k = [37, 35, 33, 31].find((x) => a >= x); if (k) M.filaMsg.push(['idade', { a: k, i, caiu: 0 }]); }
    // ---- (9.13.0) O FIM DA CARREIRA (aposentadoria.js): o que o módulo usa daqui
    let AP = null;
    async function aposMod() {
      if (AP) return AP; const m = await Fases.carregar('aposentadoria'), outroClube = () => { const T0 = garantirLiga(temp()), L = (T0.times[T0.divNosso] || []).filter((k) => k !== pro().clube && TIME_DE[k]); return L[Math.floor(Math.random() * L.length)] || (TIMES_B.find((x) => x.k !== pro().clube) || {}).k; };
      return (AP = m.criar({ api, pro, dados, nomeJ, fem, gk: souGoleiro, gravar, trofeus: (f) => metroApi.trofeus(f), time: (k) => TIME_DE[k], nomeT, escudo: (k) => metroApi.escudo(k), outroClube, estDo: (k) => estDoClube(pro(), k),
        fora: () => { const f = fichaVoce(), s = f && f.suspenso > 0; if (s) return lesaoNoDia(dados().dia | 0) ? foraDoJogo() : ''; return foraDoJogo(); },   // (a suspensão não vale num amistoso; a lesão e a licença, sim)
        fecharAno: async () => { if (!MDOg) return; MDOg.foto(temp()); await MDOg.fecharAno(); },
        conversa: async (fn) => { await api.preto(true, 400); api.sairParaPartida(); try { await cenaTecnico(fn, { h: 16, comp: 'liga', r: 0 }, { c: pro().clube, f: outroClube() }, false); } finally { try { api.voltarDaPartida(); } catch (e) { /* nada */ } } },
        coletiva: async (sits, ids, cenario, vars) => { const mod = await Fases.carregar('imprensa'); if (!mod || !mod.addSits) return null; mod.addSits(sits); const P = pro(), ctx = Object.assign(ctxImprensa({ v: { h: 15, comp: 'liga', r: 0 } }, { c: P.clube, f: P.clube }, 'convite', null), { forcarCenario: cenario, forcarSit: ids, forcarVars: vars || {}, conf: 100, adeus: cenario === 'coletivaGrande' }), r = await cenaImprensa(ctx); if (r) aplicarImprensa(r, ctx, 'e', false); return r; },
        card: (o) => new Promise((ok) => { cssAp(); const f = document.createElement('div'); f.id = 'apCard'; const c = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'); h.textContent = o.tit; p.textContent = o.txt; c.append(h, p); o.ops.forEach((q, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q.t; if (q.pri) b.className = 'pri'; b.onclick = () => { f.remove(); ok(i); }; c.append(b); }); f.append(c); (document.getElementById('raizJogo') || document.body).append(f); }),
        palco: () => { const P = pro(), t = clube(), tm = timeMotor(t), g = parGala(), cfg = cfgJogo({ h: 17, comp: 'liga', r: 0 }, { c: P.clube, f: outroClube() }, { duracao: DUR_JOGO }); cfg.fogos = false; cfg.clima = 'seco'; cfg.horario = 'tarde'; let el = []; try { el = elencoB(t).slice(0, 10); } catch (e) { el = []; }
          return { cfg, uni: Object.assign({}, tm.uniforme, { emblema: tm.emblema }), jog: Object.assign({}, api.aparenciaNaPartida(), { nome: nomeJ() }), num: numJ(), nomeCamisa: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || nomeJ(), elenco: el, tec: apTecnico(t), tecF: /^(Dona|Doña|Ms\.|Madame|Frau|Signora) /.test(t.tecnico), par: g }; },
        noEstadio: async (fn) => { await api.preto(true, 400); api.sairParaPartida(); try { await fn(); } finally { try { await api.preto(true, 10); api.voltarDaPartida(); } catch (e) { /* nada */ } } },
        partida: partidaDespedida, aparenciaFilho: (c) => (window.FilhosFJS && window.FilhosFJS.ap ? window.FilhosFJS.ap(c) : gerarAparencia(c.sem || 4321, c.sexo)), sairParaFilho: (fn) => api.irParaFilho(fn), menu: async () => { gravar(); await api.preto(true, 300); VoltarMenu.ir(); } }));
    }
    function cssAp() { if (document.getElementById('apCardCss')) return; const s = document.createElement('style'); s.id = 'apCardCss'; s.textContent = '#apCard{position:absolute;inset:0;z-index:64;background:rgba(6,8,14,.72);display:grid;place-items:center;padding:12px;box-sizing:border-box}#apCard>div{width:min(460px,100%);max-height:100%;overflow-y:auto;touch-action:pan-y;box-sizing:border-box;background:#14202e;border:3px solid #f2c230;color:#f4f4ec;padding:12px 14px;display:flex;flex-direction:column;gap:8px}#apCard h3{margin:0;font:700 15px/1.2 var(--font-display,monospace);color:#f2c230}#apCard p{margin:0;font:600 13px/1.4 var(--font-body,sans-serif)}#apCard button{min-height:44px;padding:6px 10px;font:700 13px/1.2 var(--font-display,monospace);background:#22364c;color:#f4f4ec;border:2px solid #3c5a7c;text-align:left}#apCard button.pri{background:#f2c230;color:#14202e;border-color:#b88a10}'; document.head.appendChild(s); }
    // o jogo de despedida: um amistoso em casa, com a abertura inteira. Não conta para nada (nem gols, nem nota, nem salário)
    async function partidaDespedida(adv, nome, filho) {
      const P = pro(), cfg = cfgJogo({ h: 17, comp: 'liga', r: 0 }, { c: P.clube, f: adv }, { duracao: DUR_JOGO }); cfg.competicao = { tipo: 'amistoso', nome, rodada: 0, fase: '', mataMata: false }; cfg.eventosRaros = null; cfg.clima = 'seco'; cfg.horario = 'tarde'; cfg.fogos = true; if (cfg.usuario) cfg.usuario.capitao = true;
      await api.preto(true, 500); api.sairParaPartida(); M.filhoJogo = filho || null;
      try {
        await Historia.partida({ sorteio: 'abertura', cfg, aviso: '', aoPronto: async () => { let ok = false; try { ok = await aberturaHistoria(cfg, { c: P.clube, f: adv }); } catch (e) { console.warn('[Brasileirão] abertura da despedida:', e); } if (!ok) return api.preto(false, 500); } }).catch((e) => { console.error(e); try { Historia.abortar(); } catch (e2) { /* nada */ } });
        await api.preto(true, 600); limparHudPartida();
      } finally { M.filhoJogo = null; try { await api.preto(true, 10); api.voltarDaPartida(); } catch (e) { /* nada */ } }
    }
    // os passos da despedida, do começo ou de onde pararam. No fim, a carreira é do filho ou o jogo volta ao menu
    async function fimDaCarreira() {
      if (M.cena) return; M.cena = true; const trava = travar(); let r = null; try { await api.preto(true, 500); r = await (await aposMod()).passos(); } catch (e) { console.error('[Brasileirão] fim da carreira:', e); }
      finally { clearInterval(trava); if (r !== 'filho') { M.cena = false; gravar(); if (r !== 'menu') await abrirDepoisDaCena(600); } }
    }
    // (7.3.0) A TEMPORADA SEGUINTE: sobem 4, caem 4, os níveis novos; o contrato continua (subiu para o Brasileirão A: +50% em tudo)
    function novaTemporadaDoClube() {
      const P = pro(), d = dados(), T0 = garantirLiga(temp()); if (!T0 || P.etapa !== 'fimTemporada') return;
      // (7.4.6) a próxima temporada começa no 1º de janeiro seguinte (dezembro é de férias). Saves de antes da 7.4.6 (a temporada
      //   antiga acabava lá por maio): o calendário é acertado para hoje ser 1º de dezembro, sem 7 meses de espera.
      let j1 = (d.dia | 0) + 3;
      if (MUg && T0.pais && T0.pais !== 'BR') j1 = T0.j1 + 360;           // (8.0.29) país de fora: 360 dias depois (na Europa, 1º de julho)
      else if (typeof Calendario !== 'undefined') {
        const x = Calendario.data(d); j1 = x.jan1 + 360;
        if (j1 - (d.dia | 0) > 40) { Calendario.acertar(d, d.dia | 0, 12, 1, x.ano); j1 = (d.dia | 0) + 30; }
      }
      let fotoP = null; try { if (MDOg) MDOg.foto(T0); fotoP = resumoPres(T0); } catch (e) { console.warn('[Brasileirão] foto da temporada:', e); }   // (8.5.2) o ano para a eleição do Melhor do Mundo (melhorMundo.js) e os números para o presidente (presidente.js), antes de virar
      const R = virarTemporada(P, j1), T1 = temp(), C = P.contrato || {};
      P.idade = (P.idade || 18) + 1; declinioFisico();                 // (8.0.0) um ano a mais · (9.13.0) também quando o clube cai para a C (antes esse ano não contava), e com a queda física da idade
      if (R.nossoCaiuC) {                                               // (7.6.21) caímos para a C: o contrato é cancelado e chegam propostas de outros clubes
        C.fim = hoje();
        Object.assign(P, { etapa: 'semClube', galaVista: false, comemorou: false, pagoPremios: false, caiuC: { k: P.clube, n: T1.n, avisou: false, ofertas: null, R: { n: T1.n, sobem: R.sobem, caem: R.caem, caemC: R.caemC, voltamC: R.voltamC } } });
        return;
      }
      const subimos = R.div === 'B' && T1.divNosso === 'A', caimos = R.div === 'A' && T1.divNosso === 'B';
      if (subimos) { for (const k of ['base', 'gol', 'ass', 'vit']) C[k] = Math.round((C[k] | 0) * 1.5); }
      P.presCasa = subimos && fotoP && T1.nosso === R.nosso ? Object.assign(fotoP, { k: P.clube }) : null;   // (8.5.2, pedido do Herick) subiu com o clube: o presidente chama (metropole.js: ativar ou o mapa)
      Object.assign(P, { etapa: 'contratado', galaVista: false, comemorou: false, pagoPremios: false });
      M.filaMsg.push(['nova', { n: T1.n, sobem: R.sobem, caem: R.caem, caemC: R.caemC, voltamC: R.voltamC, subimos, caimos, div: T1.divNosso, base: (C.base | 0) + (C.extra | 0) }]);
    }
    // (7.6.21) O CLUBE CAIU PARA A SÉRIE C: a mensagem do clube (contrato cancelado), as propostas (pelo menos 3: os clubes ligam; com
    //   empresário, mais) e a escolha. Sem "ficar no clube". Fica salvo em P.caiuC até escolher (fechou o jogo no meio: volta aqui).
    function gerarPropostasRebaixado() {
      const P = pro(), T0 = temp(), e = empAtivo() ? EMP_DE(P.emp.id) : null, score = desempenhoJanela(), pers = personalidade();
      const R = rankingTimes(T0), n = R.length, usados = new Set([P.clube]), out = [], hum = Espectros.virou('humildeP') ? 0.95 : 1;
      const pega = (l) => l[Math.floor(Math.random() * l.length)];
      const pos0 = Math.round(n * 0.72), off = score >= 8 ? [-14, -3] : score >= 7 ? [-9, 1] : score >= 6 ? [-5, 4] : [-2, 7], sh = pers === 'problematico' ? 3 : pers === 'tranquilo' ? -1 : 0;
      const escolher = () => {
        let pool = R.filter((k, i) => !usados.has(k) && i >= pos0 + off[0] + sh && i <= pos0 + off[1] + sh);
        if (!pool.length) pool = R.filter((k) => !usados.has(k)).slice(-8);
        const k = pega(pool); usados.add(k); return k;
      };
      const oferta = (k, emp) => {
        const r = R.indexOf(k), m = clampN(0.85 + (score - 6) * 0.12, 0.8, 1.2), kG = 1 - 0.3 * ganancia(), sb = emp ? emp.sal : 0;
        const base = Math.round(tetoSal(tetoProposta((MUg && MUg.paisDe(k) !== 'BR' ? MUg.salarioFora(k) : salarioDoClube(r)) * fatorTopo(k) * m * kG) * (1 + sb)) * hum / 5) * 5;   // (8.0.29) clube de fora: o salário pelo nível e pelo país   // (8.1.1) até 2 mil pela proposta; com o empresário, até 3 mil
        return { k, base, gol: Math.round(base * 0.04), ass: Math.round(base * 0.02), vit: Math.round(base * 0.12), luvas: Math.round(base * 1.2 / 10) * 10,
          extra: pers === 'problematico' ? EXTRA_PROBLEMATICO : 0, meses: emp ? pega(emp.meses) : 12, emp: emp ? emp.id : 0, melhor: false };
      };
      for (let i = 0; i < 3; i++) out.push(oferta(escolher(), null));
      if (e) for (let i = 0; i < Math.min(2, e.times); i++) out.push(oferta(escolher(), e));
      return out;
    }
    async function fluxoRebaixado() {
      const P = pro(), X = P.caiuC; if (!X || M.cena || M.lendo) return;
      M.lendo = true;
      try {
        const velho = TIME_DE[X.k] || clube();
        if (!X.avisou) {
          await api.mensagemCelular(velho.nome, T(velho.pais && velho.pais !== 'BR' ? 'Caímos para a terceira divisão. O clube não tem como manter o elenco, e o seu contrato foi cancelado.' : 'Caímos para a Série C. O clube não tem como manter o elenco, e o seu contrato foi cancelado.'), T('Obrigado por tudo. Outros clubes já estão ligando: as propostas chegaram.'));
          X.avisou = true; gravar();
        }
        if (!X.ofertas) { X.ofertas = gerarPropostasRebaixado(); gravar(); }
        const J = { tipo: 'rebaixado', k: X.k, res: { ofertas: X.ofertas, vence: true, emp: X.ofertas.some((o) => o.emp) ? X.ofertas.find((o) => o.emp).emp : 0 } };
        const i = await comTrava(() => telaPropostas(J));
        if (i < 0 || !X.ofertas[i]) return;                               // (não tem "ficar": a tela só fecha escolhendo)
        const o = X.ofertas[i]; aceitarProposta(o, 'fim'); if (P.apresentar) P.apresentar.motivo = 'rebaixado';
        if (P.clubes && P.clubes.length) P.clubes[P.clubes.length - 1].caiuC = true;   // (o histórico: saiu porque o clube caiu)
        const T1 = temp(), C = P.contrato;
        P.etapa = 'contratado'; P.estJ = Object.assign({}, P.est || {}); const Rr = X.R; delete P.caiuC;
        try { const x = Calendario.data(dados()); P.janela = { id: x.ano + '-fim', tipo: 'fim', ini: hoje(), etapa: 'decidido', escolha: o.k }; } catch (er) { /* sem calendário */ }   // a janela de dezembro já foi esta
        gravar();
        await api.mensagemCelular(TIME_DE[o.k].nome, Tgf('Bem-vindo ao {0}! O seu contrato vai até {1}.', TIME_DE[o.k].nome, dataTxt(C.fim)), '');
        if (Rr && Rr.sobem) M.filaMsg.push(['nova', { n: Rr.n, sobem: Rr.sobem, caem: Rr.caem, caemC: Rr.caemC, voltamC: Rr.voltamC, subimos: false, caimos: false, novoClube: true, div: garantirLiga(T1).divNosso, base: (C.base | 0) + (C.extra | 0) }]);
      } catch (e) { console.warn('[Brasileirão B] rebaixamento:', e); } finally { M.lendo = false; M.tMsg = 2.5; }
    }
    // ---- (7.6.19) A CHEGADA NO ESTÁDIO: de vez em quando (4 em 10 jogos; logo depois de um, 1,5 em 10) um torcedor no gradil pede
    //   autógrafo e o jogador assina a camisa com o dedo (autografos.js, baixado só quando acontece). O torcedor fala do que viu de
    //   verdade nos últimos jogos (os gols e como foram, as assistências, a derrota, a nota, a seca). A resposta mexe na popularidade.
    // (8.1.1, pedido do Herick) a continental de quem joga no país da temporada: Libertadores (América do Sul) ou Liga dos Campeões (Europa)
    function contNome() { try { const p = (temp() && temp().pais) || 'BR'; return MUg ? T(MUg.CONT[MUg.confDe(p) === 'eu' ? 'cha' : 'lib'].nome) : T('Libertadores'); } catch (e) { return 'Libertadores'; } }
    function autSerieA(pv) { try { if (pv && pv.v && pv.v.comp && pv.v.comp !== 'liga') return { serie: 'copa' }; const T0 = garantirLiga(temp()), div = T0.divNosso, cl = classificacao(T0, div), i = cl.findIndex((x) => x.k === pro().clube); return { serie: div, aG6: div === 'A' && i >= 0 && i < 6 && (cl[i].j | 0) >= 5 }; } catch (e) { return { serie: 'B' }; } }
    function ctxAutografo(pv, jn) {
      const P = pro(), d = dados(), t = clube(), tm = timeMotor(t), adv = jn.c === P.clube ? jn.f : jn.c, H = (P.hist || []).filter((x) => !x.nj), h = H[H.length - 1] || null;   // (8.1.1) o jogo inteiro no banco não é o último jogo dele
      const nomeT = (k) => (TIME_DE[k] ? TIME_DE[k].nome : '');
      const tipoAdv = {};
      for (const x of H.slice(-3)) for (const g of String(x.gt || '').split(',')) if (g && g !== 'normal') tipoAdv[g] = nomeT(x.adv);
      const ult = h ? { g: h.g | 0, a: h.a | 0, df: h.df | 0, sg: h.sg | 0, pd: h.pd | 0, sf: h.eles | 0, nota: Math.round((+h.nota || 6) * 10) / 10, perdeu: h.pen ? h.pen[0] < h.pen[1] : h.nos < h.eles, adv: nomeT(h.adv) } : null;
      const Ec = estClube(), ult3 = H.slice(-3);
      const par = parDe(d);   // (8.1.8) o par oficial (antes faltava o Cadu)
      const tAdv = TIME_DE[adv], uniAdv = tAdv ? timeMotor(tAdv).uniforme : null;
      return { nome: nomeJ(), fem: typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F', h: pv.v.h,
        clube: { nome: t.nome, sigla: t.sigla, uni: tm.uniforme, emb: tm.emblema }, adv: { nome: nomeT(adv), uni: uniAdv },
        ult, tipoAdv, temp: { j: Ec.j | 0, g: Ec.g | 0, a: Ec.a | 0, sg: Ec.sg | 0, df: Ec.df | 0 }, gk: souGoleiro(), seca: !souGoleiro() && ult3.length >= 3 && ult3.every((x) => !(x.g > 0)), parceiro: par,
        vistos: ((P.autog && P.autog.vistos) || []).slice(), mdo: mdoAgora(), onibus: () => modeloOnibus(t), ...autSerieA(pv), cont: contNome(),   // (8.0.10) serie e aG6: os torcedores da Série A
        numero: numJ(), nomeCamisa: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || nomeJ() };
    }
    // (8.0.7) QUEM FAZ A CHEGADA DE HOJE, decidido uma vez: o autógrafo ou a imprensa de antes (os dois mostram o ônibus chegando) ou
    //   ninguém (aí o metropole.js mostra a torcida com as plaquinhas). Antes a torcida rodava e depois o ônibus chegava de novo.
    function chegadaHoje() {
      const pv = proximaVaga(), d = dados(); if (!pv || pv.v.dia !== d.dia) return null;
      if (M.chegPre && M.chegPre.dia === d.dia && M.chegPre.h === pv.v.h) return M.chegPre.tipo;
      if (M.viagemFora && M.viagemFora.dia === d.dia) { M.chegPre = { dia: d.dia, h: pv.v.h, aut: false, im: 'antes', tipo: 'imprensa' }; return 'imprensa'; }   // (8.0.46) veio de avião com o time: a chegada é a do aeroporto
      const P = pro(), A = (P.autog = P.autog || { vistos: [], ult: -9, n: 0 }), nJ = (P.est && P.est.j) | 0;
      const aut = !!(api.entrarLugarExtra && clube()) && Math.random() < (A.ult === nJ - 1 ? 0.15 : 0.4);
      let im = null; try { im = decidirImprensa(pv, jogoNosso(temp(), pv.v)); } catch (e) { im = null; }
      if (im === 'antes' && aut) im = 'depois';
      M.chegPre = { dia: d.dia, h: pv.v.h, aut, im, tipo: aut ? 'autografo' : im === 'antes' ? 'imprensa' : null };
      return M.chegPre.tipo;
    }
    async function chegadaEstadio(pv, jn, forcar) {
      const P = pro(), A = (P.autog = P.autog || { vistos: [], ult: -9, n: 0 }), nJ = (P.est && P.est.j) | 0;
      if (!forcar && Math.random() >= (A.ult === nJ - 1 ? 0.15 : 0.4)) return null;
      if (!api.entrarLugarExtra || !clube()) return null;
      let mod = null; try { mod = await Fases.carregar('autografos'); } catch (e) { console.warn('[Brasileirão B] autografos.js não veio:', e); return null; }
      if (!mod || !mod.cena) return null;
      const r = await mod.cena(Object.assign({}, api, { T: (k) => T(k), Dialogo, Escolha }), typeof forcar === 'object' ? Object.assign(ctxAutografo(pv, jn), forcar) : ctxAutografo(pv, jn));
      if (!r) return null;
      A.ult = nJ; A.n = (A.n | 0) + 1; A.vistos.push(r.id); if (A.vistos.length > 12) A.vistos.shift();
      if (r.pop) popularidade.somar(P.clube, Math.round(r.pop * POP_REGRAS.autografo * popularidade.escala(P.clube) * 100) / 100, r.pop > 0 ? 'autógrafo com carinho' : 'autógrafo com pressa');   // (7.6.20) na escala nova
      gravar();
      return r;
    }
    // ---- (7.6.20) A IMPRENSA (imprensa.js): antes do jogo (chegada do ônibus), depois (zona mista) e a coletiva (fim da temporada e
    //   títulos). O contexto (a tabela, as sequências, o clássico, o resultado) sai daqui; os efeitos das respostas também:
    //   Espectros (Humilde +3 humilde · Tranquilo +3 tranquilo · Problemático −4 tranquilo · Boçal −8 tranquilo), a confiança do técnico
    //   (+1, +1, −2, −4) e a popularidade (bonusEntrevista: na hora, ou depois do jogo para a entrevista de antes).
    const imp = () => { const P = pro(); return (P.imp = P.imp || { vistos: [], polemica: null, n: 0, log: [], aposta: null }); };
    const EFEITO_ESTILO = { humilde: ['humilde', 3, 1], tranquilo: ['tranquilo', 3, 1], problematico: ['tranquilo', -4, -2], bocal: ['tranquilo', -8, -4] };
    function infoVaga(T0, v, jn) {
      const C = v.comp !== 'liga' ? T0.copas[v.comp] : null, final = !!(C && ehFinalDe(C, v, jn.g));
      const div = garantirLiga(T0).divNosso, cl = classificacao(T0, div), idx = cl.findIndex((x) => x.k === T0.nosso), n = cl.length, eu = cl[idx] || { p: 0, j: 0 };
      const nR = ligaDe(T0, div).length, rN = v.comp === 'liga' ? rodDe(T0, div, v.r) : 0, ult = v.comp === 'liga' && rN === nR - 1;   // (8.1.14) a última rodada em qualquer liga
      const adv = jn.c === T0.nosso ? jn.f : jn.c, ia = cl.findIndex((x) => x.k === adv);
      const briga = v.comp === 'liga' && rN >= nR - 10 && idx >= 0 && ia >= 0 && ((div === 'B' && idx < 6 && ia < 6) || (idx >= n - 6 && ia >= n - 6));   // (7.6.21) e a briga contra a queda
      return { C, final, decisao: !final && (!!C || ult || briga), ult, div, pos: idx + 1, n, eu, cl, adv };
    }
    // (7.6.21) a viagem: jogo fora, num estado diferente (o aeroporto da capital de lá); o painel de chegadas com o voo do clube
    const CAPITAL = { AC: 'Rio Branco', AL: 'Maceió', AM: 'Manaus', AP: 'Macapá', BA: 'Salvador', CE: 'Fortaleza', DF: 'Brasília', ES: 'Vitória', GO: 'Goiânia', MA: 'São Luís', MG: 'Belo Horizonte',
      MS: 'Campo Grande', MT: 'Cuiabá', PA: 'Belém', PB: 'João Pessoa', PE: 'Recife', PI: 'Teresina', PR: 'Curitiba', RJ: 'Rio de Janeiro', RN: 'Natal', RO: 'Porto Velho', RR: 'Boa Vista', RS: 'Porto Alegre',
      SC: 'Florianópolis', SE: 'Aracaju', SP: 'São Paulo', TO: 'Palmas' };
    function viagemDe(nosso, casa, h, sempre) {
      const a = TIME_DE[nosso], b = TIME_DE[casa]; if (!a || !b || casa === nosso) return null;
      if (!sempre && (!a.uf || !b.uf || a.uf === b.uf)) return null;
      if (sempre && (!a.uf || !b.uf || a.uf === b.uf)) {                 // (8.0.46) a viagem da delegação (cidade grande): outra cidade do mesmo estado ou de outro país
        const cb = cidadeDoClube(casa), ca = cidadeDoClube(nosso), hh2 = (x) => { const t = ((x % 24) + 24) % 24; return String(Math.floor(t)).padStart(2, '0') + ':' + String(Math.floor((t % 1) * 60 / 5) * 5).padStart(2, '0'); };
        const r2 = rndDe(semDe('voo|' + nosso + '|' + casa + '|' + Math.round(h * 10))), ufs2 = Object.keys(CAPITAL), voos2 = [];
        for (let i = 0; i < 5; i++) { const n1 = i === 1; voos2.push({ cod: (n1 ? 'FJ ' : ['AZ', 'GL', 'LA', 'TP', 'VB'][Math.floor(r2() * 5)] + ' ') + (1000 + Math.floor(r2() * 8999)), de: n1 ? ca : CAPITAL[ufs2[Math.floor(r2() * ufs2.length)]], h: hh2(Math.max(0, h - 5.2) - 0.7 + i * 0.35), nosso: n1, st: n1 ? 'DESEMBARCANDO' : i === 0 ? 'POUSOU' : r2() < 0.3 ? 'ATRASADO' : 'NO HORÁRIO' }); }
        return { uf: b.uf || '', cidade: cb, voo: voos2[1].cod, voos: voos2 };
      }
      const r = rndDe(semDe('voo|' + nosso + '|' + casa + '|' + Math.round(h * 10))), cods = ['AZ', 'GL', 'LA', 'TP', 'VB'], ufs = Object.keys(CAPITAL).filter((u) => u !== b.uf && u !== a.uf);
      const hh = (x) => { const t = ((x % 24) + 24) % 24; return String(Math.floor(t)).padStart(2, '0') + ':' + String(Math.floor((t % 1) * 60 / 5) * 5).padStart(2, '0'); };
      const hc = Math.max(0, h - 5.2), voos = [];
      for (let i = 0; i < 5; i++) {
        const nosso1 = i === 1, de = nosso1 ? CAPITAL[a.uf] : CAPITAL[ufs[Math.floor(r() * ufs.length)]];
        voos.push({ cod: nosso1 ? 'FJ ' + (1000 + Math.floor(r() * 8999)) : cods[Math.floor(r() * cods.length)] + ' ' + (1000 + Math.floor(r() * 8999)), de, h: hh(hc - 0.7 + i * 0.35), nosso: nosso1,
          st: nosso1 ? 'DESEMBARCANDO' : i === 0 ? 'POUSOU' : r() < 0.3 ? 'ATRASADO' : 'NO HORÁRIO' });
      }
      return { uf: b.uf, cidade: CAPITAL[b.uf], voo: voos[1].cod, voos };
    }
    // (8.0.46) a cidade de um clube (o registro do mundo.js; sem ele, a capital do estado; sem estado, o nome do clube)
    // (8.0.46, adendo do Herick) "Se for um jogo fora de casa no mesmo estado, cidade... o ideal seria ter apenas a cena de ônibus e a
    //   entrevista ser a da gente descendo do ônibus." Tem voo só para outro estado (Brasil) ou outro país; no exterior, onde não há
    //   estado, para outra cidade.
    function vooEntre(a, b) { const ta = TIME_DE[a] || {}, tb = TIME_DE[b] || {}; let la = {}, lb = {}; try { la = lugarDe(a) || {}; lb = lugarDe(b) || {}; } catch (e) { /* nada */ } if ((la.pais || 'BR') !== (lb.pais || 'BR')) return true; const ua = ta.uf || la.uf, ub = tb.uf || lb.uf; if (ua && ub) return ua !== ub; return cidadeDoClube(a) !== cidadeDoClube(b); }
    function cidadeDoClube(k) { const t = TIME_DE[k] || {}; let L = null; try { L = lugarDe(k); } catch (e) { L = null; } return (L && L.cidade) || (t.uf && CAPITAL[t.uf]) || t.nome || ''; }
    // (8.0.46, pedido do Herick) AS PERGUNTAS DO AEROPORTO (imprensa.js, AERO: 6 temas x 5 perguntas) escolhidas pelo que está acontecendo:
    //   m = o mercado (pediu para sair, emprestado, contrato no fim, janela perto), r = vem de derrota, b = vem de vitória ou boa nota,
    //   f = a fama (100 mil seguidores ou mais), c = o cansaço da viagem, t = a torcida de lá. Uma pergunta (às vezes duas, de temas
    //   diferentes); as 10 últimas não se repetem enquanto houver outra.
    function aeroSits(cx, semVoo, mesmaCidade) {
      const P = pro(), I = imp(), vistos = (I.aeroV = I.aeroV || []), H = (P.hist || []).filter((h) => !h.cl || h.cl === P.clube), u = H[H.length - 1], u2 = H[H.length - 2];
      const G = {}, add = (k, idx) => { G[k] = (G[k] || []).concat(idx.map((i) => 'aero_' + k + i)); };
      const jan = inicioJanela(hoje(), true) - hoje(), fimC = P.contrato ? (P.contrato.fim | 0) - hoje() : 999;
      if (P.saida) add('m', [0, 4]); if (P.emprestado) add('m', [1]); if (fimC <= 45) add('m', [2]); if (jan >= 0 && jan <= 20) add('m', [3]);
      const ganhou = u && !u.faltou && (u.pen ? u.pen[0] > u.pen[1] : u.nos > u.eles), perdeu = u && !u.faltou && (u.pen ? u.pen[0] < u.pen[1] : u.nos < u.eles);
      if (perdeu) add('r', cx.seqD >= 2 ? [0, 1, 2, 3, 4] : [0, 1, 3, 4]);
      if (ganhou) add('b', [2].concat(cx.seqV >= 2 ? [0, 3] : []).concat(cx.forca === 'fraco' ? [4] : []));
      if (u && (+u.nota || 0) >= 7 && (u.min | 0) > 0) add('b', [1]);   // (8.0.48) a nota do histórico vai de 0 a 10 (estava comparando com 70 e a pergunta nunca saía)
      let F = null; try { F = fama.info(); } catch (e) { F = null; }
      if (F && F.seg >= 100000 && Math.random() < 0.6) add('f', [0, 1, 2, 4].concat(P.capitao || F.v >= F.teto * 0.7 ? [3] : []));
      if (!semVoo) add('c', [0, 1, 3, 4].concat(u && u.casa === false && u2 && u2.casa === false ? [2] : [])); add('t', [0, 1, 2, 3, 4]);   // (o tema c é o do voo)
      if (mesmaCidade) { for (const k of Object.keys(G)) G[k] = G[k].filter((x) => !['aero_f0', 'aero_f1', 'aero_f4', 'aero_t1', 'aero_t4'].includes(x)); for (const k of Object.keys(G)) if (!G[k].length) delete G[k]; }   // (clássico da cidade: ninguém viajou nem está "longe de casa")
      if (cx.mund && MCg) { delete G.t; for (const k of Object.keys(G)) { G[k] = G[k].filter((x) => x !== 'aero_c4' && x !== 'aero_b0'); if (!G[k].length) delete G[k]; } const w = []; window.MundialCarreira.perguntas(cx, (id) => w.push(id)); if (w.length) G.w = w; }   // (9.4.0) campo neutro: ninguém é o dono da casa (nada de "torcida deles"), e a pergunta é a do Mundial
      const pega = (ks) => { let L = []; for (const k of ks) L = L.concat(G[k] || []); const novos = L.filter((x) => !vistos.includes(x)); const de = novos.length ? novos : L; return de.length ? de[Math.floor(Math.random() * de.length)] : null; };
      const esp = ['w', 'm', 'r', 'b', 'f'].filter((k) => G[k]), out = [];
      const p1 = (esp.length && Math.random() < (G.w ? 0.9 : 0.7) ? pega([esp[0]].concat(Math.random() < 0.4 ? esp.slice(1) : [])) : null) || pega(['c', 't']); out.push(p1);
      if (Math.random() < 0.4) { const tema = G.w && G.w.includes(p1) ? 'w' : p1.charAt(5), p2 = pega(['c', 't'].concat(esp).filter((k) => k !== tema)); if (p2) out.push(p2); }
      for (const x of out) vistos.push(x); while (vistos.length > 10) vistos.shift();
      return out;
    }
    // (8.0.10) A SÉRIE A: as primeiras vezes. Jogou na A antes? (os jogos novos guardam dv, a divisão; os de saves antigos, sem dv,
    //   contam se foram de liga contra um time que está na A agora). As marcas P.aEstreia / P.aTemp1 / P.aGol1 ficam no registrarJogo.
    function jogouNaA(P, T0, f) { const A = (T0.times && T0.times.A) || []; return (P.hist || []).some((h) => h.comp === 'liga' && !h.faltou && (h.min == null || h.min > 0) && (h.dv ? h.dv === 'A' : A.includes(h.adv)) && (!f || f(h))); }   // só jogo de liga em que ele entrou   // só jogo de liga (a copa não é Série A)
    // (8.0.57) o que a semana dele deu para perguntar: faltou ao último jogo, o tom das redes, o bicho novo de casa, o evento de rua (10 dias)
    function ctx57(P, d, H) {
      const ult = H.length ? H[H.length - 1] : null, R0 = P.redes, dia = d.dia | 0, Rv = R0 && dia - (R0.dia | 0) <= 7 ? R0.v : 0;
      const b = (d.bichos || []).slice(-1)[0] || (d.metro && d.metro.bicho), ev = P.evSit && dia - (P.evSit.dia | 0) <= 10 ? P.evSit : null;
      return { faltouUlt: !!(ult && ult.faltou), redesTom: Rv <= -2 ? -1 : Rv >= 2 ? 1 : 0, pet: b && b.nome ? { nome: b.nome, novo: dia - (b.desde | 0) <= 14 } : null, evSit: ev ? { id: ev.id, x: ev.x || '' } : null };
    }
    function ctxImprensa(pv, jn, quando, res) {
      const P = pro(), d = dados(), T0 = garantirLiga(temp()), t = clube(), tm = timeMotor(t), v = pv.v, I = imp();
      const iv = infoVaga(T0, v, jn), adv = iv.adv, tA = TIME_DE[adv], nm = sedeMundial(T0, v, jn), sedeK = nm ? nm.k : jn.c, longe = !!nm && nm.pais !== MUg.paisDe(P.clube);   // (9.4.0) a sede
      const H = (P.hist || []).filter((h) => !h.cl || h.cl === P.clube), venc = (h) => (h.pen ? h.pen[0] > h.pen[1] : h.nos > h.eles);
      const conta = (f) => { let k = 0; for (let i = H.length - 1; i >= 0 && f(H[i]); i--) k++; return k; };
      const efEst = (k, o) => { const tt = TIME_DE[k]; if (!tt) return 1; const e = tt.estrelas || tt.estrelas0 || 1; return e * (divDe(T0, k) === 'A' && divDe(T0, o) !== 'A' ? 2 : 1); };
      const dif = efEst(adv, P.clube) - efEst(P.clube, adv);
      const p17 = iv.cl[iv.n - 4] ? iv.cl[iv.n - 4].p : 0;
      const par = parDe(d);
      return { quando, mdo: mdoAgora(), pais: (T0 && T0.pais) || 'BR', metro: !!(d.metro && d.metro.ativa),   /* (8.1.2) as emissoras do país onde ele joga (imprensa.js) */ nome: nomeJ(), fem: fem(), h: v.h, serie: iv.div, cont: contNome(),   // (8.1.1) cont: a continental do país (as perguntas do G6)
        clube: { k: P.clube, nome: t.nome, sigla: t.sigla, uni: tm.uniforme, emb: tm.emblema }, adv: { k: adv, nome: tA ? tA.nome : '', sigla: tA ? tA.sigla : '' },
        mund: MCg ? MCg.ctx(T0, v, P.clube, adv, longe) : null,   /* (9.4.0) */ viagem: quando === 'antes' ? viagemDe(P.clube, sedeK, v.h || 18) : null,
        chuva: quando === 'antes' && v.dia != null && climaDoJogo(sedeK, v.dia) === 'chuva',   // (8.0.51) o tempo onde a entrevista acontece (o estádio ou o aeroporto de lá): o mesmo da partida

        compNome: nomeComp(T0, v).split(' · ')[0], final: iv.final, decisao: iv.decisao, classico: classicoEntre(P.clube, adv),
        zona: iv.eu.j >= 3 && iv.eu.p - p17 <= 3,   /* (7.6.21) a B também tem rebaixamento (para a C) */ g4: iv.div === 'B' && iv.pos <= 4 && iv.eu.j >= 3, lider: iv.pos === 1 && iv.eu.j >= 3,
        seqV: conta(venc), seqD: conta((h) => !venc(h) && h.nos !== h.eles), semVencer: conta((h) => !venc(h)),
        jogosSemGol: souGoleiro() ? 0 : conta((h) => !(h.g > 0) && (h.min | 0) > 0), gk: souGoleiro(), semSofrer: conta((h) => (h.sg | 0) > 0), vazado: conta((h) => (h.eles | 0) >= 2 && (h.min | 0) > 0), ultDf: H.length ? H[H.length - 1].df | 0 : 0, banco: conta((h) => !h.tit), voltaExpulsao: !!(H.length && H[H.length - 1].ex),
        estreia: !H.length, forca: dif >= 2 ? 'forte' : dif <= -2 ? 'fraco' : null, parceiro: par,
        polemica: I.polemica ? { sit: I.polemica.sit, i: I.polemica.i, v: I.polemica.v } : null, vistosRep: I.vistos.slice(),
        tecnico: { nome: t.tecnico, ap: apTecnico(t), fem: /^(Dona|Doña|Ms\.|Madame|Frau|Signora) /.test(t.tecnico) }, conf: P.conf == null ? CONF0 : P.conf,
        res: res || null, onibus: () => modeloOnibus(t), ...ctxSerieA(P, T0, iv, pv, H), ...ctx57(P, d, H), ...ctxSerieB(P, d, iv, H, res) };
    }
    // (8.1.2, pedido do Herick) o que só existe na Série B: o emprego de antes (nos 60 primeiros dias de clube, até ser perguntado) e o primeiro gol
    const LUGAR_EX = { cafeteria: 'na cafeteria', mercado: 'no Mercadinho Bom Preço', pizzaria: 'na pizzaria' };
    function ctxSerieB(P, d, iv, H, res) {
      if (iv.div !== 'B') return {};
      const E = d.exEmprego, ja = (P.imp && P.imp.log || []).some((l) => (l.sits || []).some((x) => String(x).indexOf('bEmprego:') === 0)), gols = (P.hist || []).reduce((a, h) => a + (h.g | 0), 0);
      return { bEx: E && E.feito && d.trabalhouAlgumDia && !ja && (d.dia | 0) - (P.contratoDia | 0) <= 60 && LUGAR_EX[E.k] ? T(LUGAR_EX[E.k]) : '', bGol1: !!(res && (res.gols | 0) > 0 && gols <= (res.gols | 0)) };
    }
    // (8.0.10) o que só existe na Série A: a estreia, o G6, a artilharia, a seleção, a Europa, o primeiro gol e a primeira temporada
    function ctxSerieA(P, T0, iv, pv, H) {
      if (iv.div !== 'A' || iv.C) return {};                              // só nos jogos da liga (no Estadual e nas copas, nada de Série A)
      const EA = estDe(T0, 'A')[P.clube + '|__voce'] || [0, 0, 0, 0], art = artilheiros(T0, 3, 'A').findIndex((x) => x.nome === '__voce' && x.k === P.clube) + 1;
      const ult = H.filter((h) => (h.min | 0) > 0 && h.nota).slice(-5), media = ult.length ? ult.reduce((a, h) => a + (+h.nota || 0), 0) / ult.length : 0;
      return { aEstreia: !P.aEstreia && !jogouNaA(P, T0), aG6: iv.pos >= 2 && iv.pos <= 6 && iv.eu.j >= 5, aArt: art > 0 && (EA[0] | 0) >= 3, aGols: EA[0] | 0,
        aLiga: true, aAdvTopo: ((ia) => ia >= 0 && ia < 6)(iv.cl.findIndex((x) => x.k === iv.adv)), aSelecao: ult.length >= 4 && media >= 7.3, aExterior: (!T0.pais || T0.pais === 'BR') && ((EA[0] | 0) >= 8 || ((EA[2] | 0) >= 10 && EA[3] / EA[2] >= 7.4)),   /* (8.1.1) quem já joga fora não ouve 'clubes da Europa perguntam por você' */
        aGol1: pv.i != null && P.aGol1 === (T0.j1 | 0) + ':' + pv.i, aTemp1: P.aTemp1 === (T0.j1 | 0) };
    }
    async function cenaImprensa(ctx) {
      let mod = null; try { mod = await Fases.carregar('imprensa'); } catch (e) { console.warn('[Brasileirão B] imprensa.js não veio:', e); return null; }
      if (!mod || !mod.cena || !api.entrarLugarExtra) return null;
      if (ctx && ctx.mdo && MDOg && mod.addSits) mod.addSits(MDOg.SITS);   // (8.5.2) as perguntas do melhor do mundo
      IMP_FX = mod.fxSit || null;                                         // (8.0.57) o efeito de cada resposta (aplicarImprensa)
      return mod.cena(Object.assign({}, api, { T: (k) => T(k), Dialogo, Escolha }), ctx);
    }
    let IMP_FX = null;
    // (8.0.57) a resposta mais atravessada da entrevista (o que as redes vão comentar)
    function piorEstilo(r) { const L = ((r && r.respostas) || []).map((x) => x.estilo).filter(Boolean); for (const e of ['bocal', 'problematico', 'humilde', 'tranquilo']) if (L.includes(e)) return e; return null; }
    // os efeitos (resultado: 'v' | 'e' | 'd' | null = ainda não jogou: vira aposta)
    function aplicarImprensa(r, ctx, resultado, coletiva) {
      if (!r) return;
      const P = pro(), I = imp();
      for (const x of r.respostas || []) {
        if (!x.estilo) continue;
        const E = EFEITO_ESTILO[x.estilo];
        try { Espectros.mover(E[0], E[1], 'entrevista (' + x.estilo + ')'); } catch (e) { /* nada */ }
        mudarConf(E[2], 'entrevista');
        if (resultado) { const b = bonusEntrevista(x.estilo, resultado, coletiva, popularidade.escala(P.clube)); if (b) popularidade.somar(P.clube, b, (coletiva ? 'coletiva' : 'entrevista') + ' (' + x.estilo + ')'); }
        else (I.aposta = I.aposta || []).push(x.estilo);
      }
      try {                                                              // (8.0.57) o efeito da RESPOSTA na situação (imprensa.js: fx), além do do estilo
        for (const x of r.respostas || []) {
          if (!x.estilo || !x.sit) continue;
          const F = IMP_FX ? IMP_FX(x.sit, x.i) : null;
          if (F) { if (F[0]) { const pts = Math.round(F[0] * popularidade.escala(P.clube) * 100) / 100; popularidade.somar(P.clube, pts, 'entrevista: ' + x.sit); } if (F[1] && F[2]) { try { Espectros.mover(F[1], F[2], 'entrevista: ' + x.sit); } catch (e) { /* nada */ } } }
          if (/^ev_/.test(x.sit) && P.evSit && P.evSit.id === x.sit) P.evSit = null;   // o evento de rua já foi perguntado
          if ((x.sit === 'redesCritica' || x.sit === 'redesViral') && P.redes) P.redes.v = 0;   // o assunto das redes foi respondido
        }
      } catch (e) { console.warn('[Brasileirão] efeito da resposta:', e); }
      const resp = (r.respostas || []).filter((x) => x.estilo), pol = resp.filter((x) => (x.estilo === 'problematico' || x.estilo === 'bocal') && x.sit !== 'polemica' && x.sit !== '__tec').pop();
      if (resp.some((x) => x.sit === 'polemica')) I.polemica = null;
      if (pol) I.polemica = { sit: pol.sit, i: pol.i, v: pol.v, dia: dados().dia | 0 };
      for (const id of [r.rep].concat(r.reps || [])) if (id) { I.vistos.push(id); if (I.vistos.length > 12) I.vistos.shift(); }
      if (ctx && ctx.quando !== 'depois') {                              // (8.0.57) a entrevista de antes do jogo, a coletiva, a TV: a fala polêmica vai para as redes (70%); a boa, às vezes (20%)
        const e = piorEstilo(r), adv = ctx.adv && ctx.adv.nome ? ctx.adv.nome : '';
        if ((e === 'bocal' || e === 'problematico') && Math.random() < 0.7) redes({ g: 'entrevista', s: e, tom: -1, adv, grande: e === 'bocal' });
        else if ((e === 'humilde' || e === 'tranquilo') && Math.random() < 0.2) redes({ g: 'entrevista', s: e, tom: 1, adv });
      }
      I.n = (I.n | 0) + 1; I.log.push({ dia: dados().dia | 0, quando: ctx.quando, cen: r.cenario, pedido: r.pedido, rep: r.rep || (r.reps || []).join(','), sits: resp.map((x) => x.sit + ':' + x.estilo) });
      if (I.log.length > 40) I.log.shift();
      gravar();
    }
    // um momento por jogo: antes ou depois (50%); garantida em final, decisão e última rodada
    function decidirImprensa(pv, jn) {
      const iv = infoVaga(garantirLiga(temp()), pv.v, jn), garantida = iv.final || iv.decisao || iv.ult;
      if (!garantida && Math.random() >= 0.5) return null;
      return Math.random() < 0.5 ? 'antes' : 'depois';
    }
    // a coletiva (o fim da temporada ou um título de copa)
    async function coletivaImprensa(o) {
      const P = pro(), T0 = garantirLiga(temp()), t = clube(), I = imp(), E = P.est || { j: 0, g: 0, nota: 0 };
      const div = T0.divNosso, cl = classificacao(T0, div), pos = cl.findIndex((x) => x.k === P.clube) + 1;
      const H = (P.hist || []).filter((h) => !h.cl || h.cl === P.clube), Hs = H.filter((h) => h.i != null && T0.vagas[h.i]);
      const Hj = Hs.filter((h) => !h.nj), j = o.copa ? 0 : Hj.length, g = Hj.reduce((a, h) => a + ((souGoleiro() ? h.sg : h.g) | 0), 0), nm = j ? Hj.reduce((a, h) => a + (+h.nota || 0), 0) / j : 0;   // (8.1.1) o jogo no banco não entra na média
      const pg = P.popAc && P.popAc.t === (T0.j1 || 0) ? P.popAc.v : 0;      // o ganho de popularidade da temporada (acumulado no somar)
      const temp0 = o.copa ? { titulos: [o.copa], j: 0, mund: !!o.mund } : { titulos: o.titulos || [], subiu: div === 'B' && pos <= 4, caiu: pos > cl.length - 4, pos, j, g, notaMedia: nm, popGanho: pg, aTemp1: div === 'A' && P.aTemp1 === (T0.j1 | 0) };
      const ctx = Object.assign(ctxImprensa({ v: { h: 20, comp: 'liga', r: 0 } }, { c: P.clube, f: P.clube }, 'coletiva', null), { temp: temp0, classico: null });
      const r = await cenaImprensa(ctx);
      const res = temp0.titulos.length || temp0.subiu || (pos && pos <= 4) ? 'v' : temp0.caiu || (pos && pos > cl.length - 4) ? 'd' : 'e';
      aplicarImprensa(r, ctx, o.copa ? 'v' : res, true);
      return r;
    }
    // ---- (8.0.25, pedido do Herick) A APRESENTAÇÃO NO CLUBE NOVO: a cena no estádio (apresentacao.js) e a coletiva de apresentação
    //   (imprensa.js, cenário 'apresentacao'). Marcada em P.apresentar ao assinar (o primeiro contrato, a janela, o rebaixamento); roda
    //   uma vez, na rua da cidadezinha (tick) ou pelo mapa da cidade grande (metroApi.apresentacao).
    const presDe = (k) => { const g = semDe('pres|' + k) % 5 === 0 ? 'F' : 'M'; return Object.assign({ genero: g }, typeof gerarAparencia === 'function' ? gerarAparencia(semDe('presidente|' + k), g) : {}); };
    function presidenteDoClube(P2) { const P = pro(), T0 = temp(); P2 = P2 || presDe(P.clube); return { nome: presDeFora((T0 && T0.pais) || 'BR', P2.genero === 'F', P.clube) || (P2.genero === 'F' ? ['Célia', 'Marta', 'Teresa', 'Lourdes', 'Regina', 'Vera'] : ['Augusto', 'Rubens', 'Valter', 'Otávio', 'Nelson', 'Gilberto'])[semDe('pn|' + P.clube) % 6] + ' ' + ['Bastos', 'Moreira', 'Arantes', 'Figueira', 'Sampaio', 'Lacerda', 'Viana'][semDe('ps|' + P.clube) % 7], fem: P2.genero === 'F', ap: P2 }; }   // (8.1.4) o mesmo presidente na imprensa e no vestiário (intervalo.js)
    function gruposApresentacao(A0) {
      const P = pro(), T0 = garantirLiga(temp()), novo = TIME_DE[P.clube], velho = A0.de ? TIME_DE[A0.de] : null, divN = T0.divNosso, g = [];
      const forca = (t, div) => (t ? (t.estrelas || t.estrelas0 || 1) * (div === 'A' ? 2 : 1) : 0);
      if (A0.motivo === 'rebaixado') g.push('rebaixado');
      if (velho && classicoEntre(A0.de, P.clube)) g.push('rival');
      if (A0.motivo === 'meio') g.push('meio');
      if (!velho) g.push('primeiro');
      if (velho && A0.volta) g.push('volta');
      if (velho && A0.divAnt === 'B' && divN === 'A') g.push('subiu');
      else if (velho && A0.divAnt === 'A' && divN === 'B') g.push('desceu');
      else if (velho) { const fv = forca(velho, A0.divAnt || divN), fn = forca(novo, divN); if (fn > fv) g.push('maior'); else if (fn < fv) g.push('menor'); }
      if ((A0.baseAnt && A0.base >= A0.baseAnt * 1.3) || (A0.luvas | 0) >= Math.max(1, A0.base | 0) * 1.5) g.push('dinheiro');
      if (A0.emp) g.push('empresario');
      if (souGoleiro()) g.push('goleiro');                                  // (8.14.0) as perguntas de quem chega para o gol
      if ((A0.est.g | 0) >= 8) g.push('artilheiro');
      if (velho && ((A0.est.j | 0) < 6 || (A0.est.tit | 0) < (A0.est.j | 0) * 0.4)) g.push('banco');
      try { const a = velho ? lugarDe(A0.de) : null, b = lugarDe(P.clube); if (a && b && (a.uf !== b.uf || a.pais !== b.pais)) g.push('cidade'); } catch (e) { /* nada */ }
      const idade = P.idade || 18; if (idade <= 19) g.push('jovem'); else if (idade >= 30) g.push('veterano');
      if (novo && (novo.estrelas || novo.estrelas0 || 1) >= 4) g.push('grande'); else if (novo && (novo.estrelas || novo.estrelas0 || 1) <= 2) g.push('pequeno');
      return g;
    }
    function ctxApresentacao(A0) {
      const P = pro(), T0 = garantirLiga(temp()), I = imp(), velho = A0.de ? TIME_DE[A0.de] : null, divN = T0.divNosso;
      const ctx = ctxImprensa({ v: { h: 11, comp: 'liga', r: 0 } }, { c: P.clube, f: P.clube }, 'apresentacao', null);
      const P2 = presDe(P.clube);
      return Object.assign(ctx, { cont: contNome(), classico: null, serie: divN, camisa: { nome: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || nomeJ(), numero: numJ() }, compNome: (MUg && T0.pais && T0.pais !== 'BR' ? MUg.nomeLiga(T0.pais, divN) : T(divN === 'A' ? 'Série A' : 'Série B')), adv: { k: A0.de || '', nome: velho ? velho.nome : '', sigla: velho ? velho.sigla : '' },
        apres: { grupos: gruposApresentacao(A0), vistos: (I.apVistos || []).concat(dados().modoCarreira && (dados().modoCarreira.comeco | 0) >= 1 ? ['ap_pri2', 'ap_pri4'] : []),   /* (9.11.0) quem não passou pela várzea não responde sobre ela */ v: { 3: A0.est.g | 0, 4: (MUg && T0.pais && T0.pais !== 'BR' ? MUg.nomeLiga(T0.pais, divN) : T(divN === 'A' ? 'Série A' : 'Série B')) }, motivo: A0.motivo, luvas: A0.luvas | 0 },
        presidente: presidenteDoClube(P2) });
    }
    async function cenaApresentacao(A0) {
      const P = pro(), t = clube(), tm = timeMotor(t), T0 = garantirLiga(temp()), nosso = P.clube;
      const outro = ((T0.times[T0.divNosso] || []).find((k) => k !== nosso)) || (TIMES_B.find((x) => x.k !== nosso) || {}).k;
      const cfg = cfgJogo({ h: 16.5, comp: 'liga', r: 0 }, { c: nosso, f: outro }, { duracao: DUR_JOGO }); cfg.fogos = false; cfg.clima = 'seco'; cfg.horario = 'tarde';
      const Ap = await Fases.carregar('apresentacao');
      return Ap.cena({ cfg, uni: Object.assign({}, tm.uniforme, { emblema: tm.emblema }), clube: { nome: t.nome, sigla: t.sigla },
        jog: Object.assign({}, api.aparenciaNaPartida(), { numero: numJ(), nomeCamisa: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || nomeJ(), nome: nomeJ() }),
        pres: presDe(nosso), estadioA: divDe(T0, nosso) === 'A', forcar: M.forcarApres || null, io: { preto: api.preto, esperar: api.esperar } });
    }
    async function coletivaApresentacao(A0) {
      const ctx = ctxApresentacao(A0); let r = null;
      try { const Ap = await Fases.carregar('apresentacao'), mod = await Fases.carregar('imprensa'); if (mod && mod.addSits && Ap && Ap.SITS) mod.addSits(Ap.SITS);
        if (A0.motivo === 'cadeia') { const PM = await Fases.carregar('pensaoMetro'); if (mod && PM && PM.SITS) { mod.addSits(PM.SITS); if (ctx.apres) { ctx.apres.cadeia = true; ctx.apres.grupos = ['desceu'].concat((ctx.apres.grupos || []).filter((g) => g !== 'primeiro' && g !== 'desceu')); } pro().evSit = null; } }   // (8.1.11) a primeira pergunta é a prisão
        const Q = dados().pais; if (Q && !Q.q && mod && mod.addSits) { Q.q = 1; const AM = await Fases.carregar('aposentadoria'); mod.addSits(AM.SITS); ctx.antesSit = { id: 'apos_heranca', v: { 3: Q.nome } }; }   // (9.13.0) a primeira pergunta para o filho é sobre quem veio antes
        r = await cenaImprensa(ctx); }
      catch (e) { console.warn('[Brasileirão] coletiva de apresentação:', e); }
      if (r) { aplicarImprensa(r, ctx, 'e', true); const I = imp(); I.apVistos = (I.apVistos || []).concat((r.respostas || []).map((x) => x.sit).filter((id) => /^ap_/.test(id || ''))).slice(-40); gravar(); }
      return r;
    }
    // (8.1.2, pedido do Herick) o presidente do clube de fora tem nome do país: { país: [nomes de homem, nomes de mulher, sobrenomes] }
    const PRES_FORA = {
      AR: [['Horacio', 'Osvaldo', 'Néstor'], ['Graciela', 'Mirta', 'Beatriz'], ['Ferrari', 'Quiroga', 'Sosa']], CO: [['Hernando', 'Álvaro', 'Jairo'], ['Gloria', 'Amparo', 'Luz'], ['Restrepo', 'Ospina', 'Cárdenas']],
      CL: [['Arturo', 'Patricio', 'Germán'], ['Ximena', 'Isabel', 'Marcela'], ['Undurraga', 'Tapia', 'Sepúlveda']], BO: [['Wálter', 'Gonzalo', 'Ramiro'], ['Elsa', 'Nancy', 'Teresa'], ['Mamani', 'Quispe', 'Arce']],
      ES: [['Ramón', 'Ignacio', 'Joaquín'], ['Carmen', 'Pilar', 'Mercedes'], ['Olmedo', 'Villalba', 'Serrano']], EN: [['Edward', 'Geoffrey', 'Harold'], ['Margaret', 'Judith', 'Helen'], ['Whitlock', 'Barnes', 'Ashworth']],
      FR: [['Philippe', 'Gérard', 'Bernard'], ['Hélène', 'Martine', 'Odile'], ['Marchand', 'Delorme', 'Rousseau']], DE: [['Karl', 'Dieter', 'Jürgen'], ['Ursula', 'Ingrid', 'Petra'], ['Vogel', 'Brandt', 'Hoffmann']],
      IT: [['Alberto', 'Renzo', 'Gianni'], ['Lucia', 'Paola', 'Carla'], ['Bellini', 'Moretti', 'Galli']],
    };
    const presDeFora = (p, f, k) => { const q = PRES_FORA[p]; return q ? q[f ? 1 : 0][semDe('pn|' + k) % 3] + ' ' + q[2][semDe('ps|' + k) % 3] : ''; };
    const festaGuardada = () => { const P = pro(); return !!(M.festaMod && P.festas && P.festas.length && contratado()); };   // (8.1.4) o título ganho sem internet, com o festa.js já no aparelho: passa na próxima ida ao mapa, pelo mesmo caminho da apresentação
    // (8.2.0) a chegada: no dia marcado (P.apresentar.desde). Em dia de jogo, só de manhã, com folga para ele chegar ao estádio; senão, depois da
    //   partida (antes ela nunca rodava em dia de jogo e, como o "ir para o dia do jogo" cai num, a cena só vinha depois da estreia)
    const apresentacaoAgora = () => {
      const P = pro(), d = dados(); if (!contratado()) return false; const A = P.apresentar, vem = !!A && !A.despedir && !(A.desde != null && d.dia < A.desde), fg = festaGuardada(); if (!vem && !fg) return false;
      let pv = null; try { pv = proximaVaga(); } catch (e) { pv = null; }
      if (!(pv && pv.v && pv.v.dia === d.dia)) return true;
      return vem && !fg && A.desde != null && (d.hora || 0) < pv.v.h - 4;
    };
    const despedidaPendente = () => { const A = pro().apresentar; return !!(A && A.despedir && contratado()); };
    // a tela no fim de uma cena de clube. Na cidade grande fica preta (o metropole.js abre o mapa). Na cidadezinha abre a rua; se a mudança
    //   para a cidade grande vem em seguida, a rua nem aparece: fica preto até o metropole.js assumir (no máximo uns 3 s, por garantia)
    async function abrirDepoisDaCena(ms) {
      if (naMetro()) return; const s = S();
      if (despedidaPendente() && !M.cena && !M.filaMsg.length) { await despedidaClube(); return; }   // assinou nesta cena: a despedida vem em seguida
      try {
        if (vaiProMetro(s) && !despedidaPendente()) {
          if (s.modo === 'cena') api.liberar();
          for (let i = 0; i < 30; i++) { await new Promise((r) => setTimeout(r, 100)); if (S() !== s || s.modo === 'cena' || s.dentro) return; }
        }
        await api.preto(false, ms || 600); if (S() === s && s.ativo && s.modo === 'cena' && !s.dentro) api.liberar();
      } catch (e) { /* nada */ }
    }
    async function despedidaClube() {                                    // (8.2.0) a despedida no estádio do clube antigo, logo depois de assinar. Começa e termina com a tela preta (na cidadezinha, abre a rua)
      const P = pro(), A0 = P.apresentar; if (!A0 || !A0.despedir || M.cena) return false; A0.despedir = false; gravar();
      if (!A0.de || !A0.tom || !TIME_DE[A0.de] || A0.k !== P.clube) return false;
      M.cena = true; const trava = travar();
      try { await api.preto(true, 600); api.sairParaPartida(); await cenaDespedida(A0); await api.preto(true, 10); }
      catch (e) { console.warn('[Brasileirão] despedida:', e); }
      finally { try { await api.preto(true, 10); api.voltarDaPartida(); } catch (e) { /* nada */ } clearInterval(trava); M.cena = false; gravar(); await abrirDepoisDaCena(600); }
      return true;
    }
    async function festaAtrasada() {                                    // (8.1.4) a cena do título que ficou para trás
      const P = pro(), q = P.festas.shift(); gravar(); if (!q || !TIME_DE[q.k] || q.k !== P.clube) return false;
      M.cena = true; const trava = travar();
      try { await api.preto(true, 600); api.sairParaPartida(); M.jogoFesta = null; await festaTitulo(q.trofeu, cfgJogo(q.v, q.jn, {}), q.v && q.v.comp); }
      catch (e) { console.error('[Brasileirão] festa guardada:', e); }
      finally {
        try { api.voltarDaPartida(); } catch (e) { /* nada */ } clearInterval(trava); M.cena = false; gravar();
        await abrirDepoisDaCena(600);
      }
      return true;
    }
    async function apresentacaoClube() {
      if (!M.cena && festaGuardada()) return festaAtrasada();
      const P = pro(), A0 = P.apresentar, d = dados(); if (!A0 || M.cena || !contratado()) return false;
      if (A0.k !== P.clube) { P.apresentar = null; gravar(); return false; }   // (trocou de novo antes de ser apresentado)
      M.cena = true; const trava = travar(); P.apresentar = null; gravar();
      let res = null, voltou = false;
      const volta = () => { if (voltou) return; voltou = true; try { api.voltarDaPartida(); } catch (e) { /* nada */ } };
      try {
        await api.preto(true, 600); api.sairParaPartida();
        if (A0.desde == null && A0.de && A0.tom && TIME_DE[A0.de]) { try { await cenaDespedida(A0); }   /* (8.2.0) sem o 'desde': save de antes, as duas cenas juntas como era */ catch (e) { console.warn('[Brasileirão] despedida:', e); } try { await api.preto(true, 10); } catch (e) { /* nada */ } }   // (8.0.46, pedido do Herick) antes da apresentação no clube novo, a despedida no estádio do antigo
        try { res = await cenaApresentacao(A0); } catch (e) { console.error('[Brasileirão] apresentação:', e); }
        volta();
        await coletivaApresentacao(A0);
        d.hora = Math.min(22, (d.hora || 10) + 2);
      } catch (e) { console.error('[Brasileirão] apresentação:', e); }
      finally {
        volta(); clearInterval(trava); M.cena = false; gravar();
        await abrirDepoisDaCena(600);   // (na cidadezinha: a tela volta e ele anda; na cidade grande, o metropole abre o mapa)
      }
      return res || true;
    }
    // (8.0.32) a abertura do livre.js (as cenas antes do apito) com os dados do modo história; true = rodou (até o fim ou pulada)
    // (8.16.0) o boneco com os efeitos (efeitos.js): uma cópia do jogador com o uniforme desta partida, fotografada uma vez e descartada
    async function bonecoEfeitos(cfg) {
      const EF = await Fases.carregar('efeitos').catch(() => null); if (!EF || !EF.boneco) return null; const u = (cfg && cfg.usuario) || {};
      return EF.boneco({ boneco: () => bonecoDoBanco(PARTIDA, 0, Object.assign({ pele: '#946042', cabelo: '#1C140F' }, u.aparencia || {}, { capitao: !!pro().capitao }), u.posicao || posJ(), u.numero, true, false), descarta: (m) => descartarBoneco(m.raiz) });
    }
    async function aberturaHistoria(cfg, jn) {
      const LV = await Fases.carregar('livre'); if (!LV || !LV._t || typeof LV._t.abertura !== 'function') return false;
      if (LV._t.prepararLeve || LV._t.preparar) await (LV._t.prepararLeve || LV._t.preparar)();
      if (cfg.mund && LV._t.prepararTemaM) await LV._t.prepararTemaM();   // (9.4.0) o tema dos Mundiais de clubes
      const nosso = pro().clube, casa = jn.c === nosso, u = cfg.usuario || {};
      const J = { a: nosso, b: casa ? jn.f : jn.c, casa, comp: cfg.competicao, campo: typeof cfg.campo === 'string' ? cfg.campo : 'oficial', cfg: { abertura: 'completa' },
        tema: cfg.mund || null, fogos: !!cfg.fogos, semOnibus: casa ? Math.random() < 0.5 : !!M.desceuDoOnibus, chegada: casa && !cfg.neutro ? 'vaiado' : null, neutro: !!cfg.neutro, filho: M.filhoJogo || (casa && window.FilhosFJS ? window.FilhosFJS.doJogo() : null), /* (9.12.0) quem ele levou ao jogo de hoje (filhos.js) */ S: null, voce: Object.assign({}, u.aparencia || {}, { nome: u.nome, apelido: S().esp ? S().esp.apelido() : '', pos: u.posicao, numero: u.numero }) };
      J.antesDeEntrar = () => bonecoEfeitos(cfg);                      // (8.16.0, pedido do Herick) o vestiário congela e o boneco mostra o que ajuda e o que atrapalha
      M.desceuDoOnibus = false;                                        // (8.4.0) fora de casa, a chegada com a delegação (você está no ônibus), a não ser que a descida dele já tenha passado com a imprensa; em casa, de vez em quando, quem chega é o adversário
      await LV._t.preto(true, 0); await api.preto(false, 0);           // a tela preta passa para a do livre.js (é ela que a abertura abre e fecha)
      if (PARTIDA && PARTIDA.usuario) PARTIDA.usuario.mdo = mdoAgora();   // (8.5.2) os cartazes e a faixa do melhor do mundo (arquibancada.js)
      try { await LV._t.abertura(J, cfg); } catch (e) { try { await LV._t.preto(false, 300); } catch (e2) { /* nada */ } throw e; }   // (deu erro: a tela do livre.js não fica preta por cima)
      return true;
    }
    // (8.1.4, pedido do Herick) O INTERVALO NO VESTIÁRIO (intervalo.js): roda a conversa, guarda o que ficou para depois do jogo (M.intRes) e
    //   lembra os últimos cenários (P.intv). Os efeitos do 2º tempo já ficam no motor (jogo.js: G.intEf). Devolve as linhas para a tela.
    async function vestiarioIntervalo(cfg, op) {
      const IV = await Fases.carregar('intervalo'), P = pro(), C = P.contrato || {}, pr = op ? null : presidenteDoClube(), rec = Array.isArray(P.intv) ? P.intv : [];
      const R = await IV.rodar(Object.assign({ final: cfg.eventosRaros && cfg.eventosRaros.final, rival: cfg.eventosRaros && cfg.eventosRaros.rival, base: (C.base | 0) + (C.extra | 0), escudo: urlArte(P.clube), recentes: rec, presidente: pr && pr.nome, apPres: pr && pr.ap, forca: M.forcarIntervalo || null }, op || {})); M.forcarIntervalo = null;
      if (R) { P.intv = [R.id].concat(rec.filter((x) => x !== R.id)).slice(0, 9); if (!op) M.intRes = R; }
      return R ? R.notas : null;
    }
    // depois do jogo: a promessa cobrada, o bicho pago, a confiança e a vaga nova (a mensagem chega quando ele estiver livre)
    async function cobrarIntervalo(r) {
      const R = M.intRes; M.intRes = null; if (!R || !r) return;
      const IV = await Fases.carregar('intervalo'), F = IV.fechar(R, r), P = pro(); if (!F) return;
      if (F.bicho) { dados().fakes = (dados().fakes | 0) + F.bicho; P.ganhos = (P.ganhos | 0) + F.bicho; }
      if (F.lugar) { P.lugar = F.lugar; P.posPed = null; }
      const [c0, c1] = F.conf ? mudarConf(F.conf, 'intervalo') : [0, 0];
      if (F.txt.length) M.filaMsg.push(['intMsg', { txt: F.txt.join(' '), pe: c0 !== c1 ? IV.linhaConf(Math.round(c0), Math.round(c1)) : '' }]);
      gravar();
    }
    // (8.1.6, pedido do Herick) DEPOIS DE UMA DISPUTA DE PÊNALTIS: o técnico lembra do que você pediu na conversa (penaltis.js, fechar): pediu e fez
    // rende confiança (mais ainda na decisiva), errou custa pouco, não quis bater custa mais. A mensagem chega como a do intervalo.
    async function cobrarPenaltis(r) {
      if (!r || !r.disputa) return; const PN = await Fases.carregar('penaltis'), IV = await Fases.carregar('intervalo'), F = PN && PN.fechar ? PN.fechar(r.disputa) : null; if (!F) return;
      const [c0, c1] = F.conf ? mudarConf(F.conf, 'penaltis') : [0, 0]; M.filaMsg.push(['intMsg', { txt: F.txt, pe: c0 !== c1 ? IV.linhaConf(Math.round(c0), Math.round(c1)) : '' }]); gravar();
    }
    async function partidaDoDia(pv) {
      const v = pv.v, T0 = temp(), jn = jogoNosso(T0, v), P = pro(), d = dados(), nosso = P.clube, adv = jn.c === nosso ? jn.f : jn.c;
      const ESP = S().esp || null, classico = !!classicoEntre(nosso, adv); let atrasou = false; if (ESP) try { atrasou = await ESP.antesDeChegar({ casa: jn.c === nosso, classico, ponto: !!M.noPonto }); M.noPonto = false; } catch (e) { console.warn('[Brasileirão B] espectros (antes de chegar):', e); }   // (8.16.0) os catorze telefonemas: a cena toma o lugar da chegada
      try { Fases.carregar('livre').then((LV) => LV && LV._t && LV._t.prepararLeve && LV._t.prepararLeve()).catch(() => {}); } catch (e) { /* nada */ }   // (8.0.32) o livre.js (encarada, uniformes, abertura) baixa enquanto ele chega ao estádio
      d.hora = Math.max(d.hora, v.h - 0.3);
      imp().aposta = null;                                                 // (7.6.20) uma entrevista de antes que ficou de um dia que quebrou não vale para este
      const pre = M.chegPre && M.chegPre.dia === dados().dia && M.chegPre.h === v.h ? M.chegPre : null; M.chegPre = null;   // (8.0.7) o que o chegadaHoje já decidiu
      let autog = null; if (!atrasou && (!pre || pre.aut)) try { autog = await chegadaEstadio(pv, jn, pre ? true : undefined); } catch (e) { console.warn('[Brasileirão B] chegada no estádio:', e); }   // (7.6.19) às vezes um torcedor pede autógrafo
      let momento = null; try { momento = M.forcarImprensa || (pre ? pre.im : decidirImprensa(pv, jn)); M.forcarImprensa = null; } catch (e) { momento = null; }   // (7.6.20) a imprensa: antes ou depois
      if (momento === 'antes' && (autog || atrasou)) momento = 'depois';                // nunca junto com o autógrafo
      const nmS = sedeMundial(T0, v, jn), sedeK = nmS ? nmS.k : jn.c;       // (9.4.0) onde é o jogo (no Mundial de clubes, a cidade de um terceiro)
      const vf = !!(M.viagemFora && M.viagemFora.dia === d.dia && sedeK !== nosso); M.viagemFora = null;   // (8.0.46) veio de avião com a delegação (metropole.js: viagemJogo)
      if (vf) momento = 'antes';                                           // a chegada no aeroporto de lá é sempre com a imprensa
      if (momento === 'antes') try { const cx = ctxImprensa(pv, jn, 'antes', null); if (vf) { const voo = vooEntre(nosso, sedeK) && !jaNaSede(T0, v), ca = cidadeDoClube(nosso), cb = cidadeDoClube(sedeK); cx.viagem = cx.viagem || viagemDe(nosso, sedeK, v.h || 18, true); if (cx.viagem) { cx.forcarCenario = voo ? 'aeroporto' : 'chegada'; M.desceuDoOnibus = !voo; cx.forcarSit = aeroSits(cx, !voo, ca === cb); } }   /* (8.0.46) outro estado ou país: o aeroporto; mesmo estado ou cidade: a descida do ônibus no estádio */ aplicarImprensa(await cenaImprensa(cx), cx, null, false); } catch (e) { console.warn('[Brasileirão B] imprensa (antes):', e); }
      api.sairParaPartida();
      let esc = escalacao(); if (ESP) try { esc = await ESP.antesDoJogo(esc, { classico, grande: classico || /final/i.test(nomeComp(T0, v)) || (v.comp !== 'liga' && v.fase >= 1), goleiro: souGoleiro(), adv: nomeT(adv), vest: (def) => cenaTecnico(Object.assign({ antes: true }, def), v, jn, false, 'e') }) || esc; } catch (e) { console.warn('[Brasileirão B] espectros (antes do jogo):', e); }   // (8.16.0) o veto da médica, o reserva que começa e o porquê (esc.causa)
      await telaPreJogo(v, jn, esc);
      let sim = { placar: [0, 0], gols: [], min: 0 };
      // (8.0.7) do banco: a partida tem a duração inteira e começa no tempo e no minuto em que ele entra (no 2º tempo não roda o 1º);
      //   o relógio que sobra é proporcional ao que falta do tempo, com o mínimo de 30 s
      const duracao = DUR_JOGO, meio = DUR_JOGO / 2, inicio = esc.titular ? null : esc.entra >= 45 ? { tempo: 2, clock: Math.max(30, Math.round(meio * (90 - esc.entra) / 45)) } : { tempo: 1, clock: Math.max(30, Math.round(meio * (45 - esc.entra) / 45)) };
      const avisoTxt = esc.titular ? Tf('{0} x {1}: você começa jogando!', TIME_DE[jn.c].sigla, TIME_DE[jn.f].sigla) : Tf('Substituição: você entra aos {0}\'!', esc.entra);
      // (8.0.17, pedido do Herick) A PARTIDA É MONTADA POR TRÁS DA TELA DE ENFRENTAMENTO (o "carregando" fica escondido nela): o motor
      //   monta com os uniformes escolhidos e fica PARADO (G.state 'paused') até o botão; trocou o uniforme depois de montar: monta de novo,
      //   ainda por trás da tela. Do banco: a cena do banco é montada por trás; a partida de verdade, por trás do aviso da substituição.
      let esp0 = null; try { esp0 = JSON.stringify(Espectros._ler()); } catch (e) { esp0 = null; }   // (8.0.17, revisão) cada montagem consome o efeito do prato e as condições de uma partida: a remontagem (trocou o uniforme) volta o estado de antes
      let montagens = 0;
      const montarJogo = (kits) => {
        if (montagens++ && esp0) try { Espectros._gravar(JSON.parse(esp0)); } catch (e) { /* nada */ }
        const cfg = cfgJogo(v, jn, { duracao }); cfg.kits = kits; if (montagens > 1) cfg.mesmoEstadio = true;   // (8.0.53) a remontagem (trocou o uniforme) não refaz o estádio
        if (!esc.titular) cfg.competicao.nome = cfg.competicao.nome + ' · ' + Tf('você entra aos {0}\'', esc.entra);
        let solta = null; const H = { cfg, kits, antes: null, liberado: new Promise((ok) => { solta = ok; }) }; H.solta = () => solta();
        M.intRes = null; cfg.usuario.cobra = true;                        // (8.16.0) neste jogo o técnico cobra depois o que você prometeu (cobrarIntervalo, cobrarPenaltis): a mariposa avisa
        H.p = Historia.partida({ sorteio: 'abertura',   /* (9.2.0) o sorteio da saída é a última cena da abertura */ cfg, espectros: 'clube', inicio, aviso: '', aoIntervalo: () => vestiarioIntervalo(cfg),   // (8.1.4) a conversa do vestiário no intervalo
          aoPronto: async () => {
            const st0 = G.state; G.state = 'paused';                       // parado até o jogador sair da tela de enfrentamento
            await H.liberado; G.state = st0 === 'paused' ? 'play' : st0;
            if (H.antes) try { H.antes(); } catch (e) { /* nada */ }
            if (!esc.titular) { G.score[0] = sim.placar[0]; G.score[1] = sim.placar[1]; }
            // (8.0.32, pedido do Herick) A ABERTURA DA PARTIDA LIVRE NO MODO HISTÓRIA: o estádio, o vestiário (com você), a torcida, a
            //   entrada, o hino e o extra, com as variações de sempre; SEM o ônibus (você já chegou sozinho, chegadaEstadio). No jogo
            //   grande o estádio já vem com os fogos. Do banco: não (a cena do banco é a abertura dele). Deu erro: o jeito de antes.
            if (esc.titular) { let ok = false; try { ok = await aberturaHistoria(cfg, jn); } catch (e) { console.warn('[Brasileirão B] abertura:', e); }
              if (ok) { setTimeout(() => { try { showToast(avisoTxt); } catch (e) { /* nada */ } }, 600); return; } }
            setTimeout(() => { try { showToast(avisoTxt); } catch (e) { /* nada */ } }, 900);
            // (7.4.0) jogo grande: o estádio por fora, com a queima de fogos, antes do apito inicial (um toque pula)
            const EA = window.EstadiosA, A = cfg.fogos && esc.titular && EA && EA.atual && EA.atual();
            if (!A) return api.preto(false, 500);   // (8.0.32) era 800 ms
            const c = EA.cena({ fogos: true, dur: 7.5, texto: A.nome + ' · ' + (cfg.competicao.fase ? cfg.competicao.nome + ' · ' + cfg.competicao.fase : cfg.competicao.nome) });
            await api.preto(false, 800); await c;
          } }).catch((e) => { console.error(e); try { Historia.abortar(); } catch (e2) { /* nada */ } return null; });
        return H;
      };
      let r = null, H = null;
      try {
        if (esc.fora) { r = await telaSimulacao(v, jn, esc, simularPartida(v, jn, esc)); if (r) sim = { placar: r.placar.slice(), min: 0, pen: r.penaltis || null, pr: !!r.prorrogacao }; r = null; }   // (8.16.0) fora do jogo de hoje: só o placar
        else if (esc.titular) {
          const E = await telaEnfrentamento(v, jn, esc, (kits) => { if (H) { try { Historia.abortar(); } catch (e) { /* nada */ } } H = montarJogo(kits); });
          if (E.simular) { if (H) try { Historia.abortar(); } catch (e) { /* nada */ } H = null; await E.fechar(); r = await telaSimulacao(v, jn, esc, simularPartida(v, jn, esc)); }   // (8.0.54) simulou: o resultado vem da simulação, o resto do dia segue igual
          else {
          if (!H || String(H.kits) !== String(E.kits)) { if (H) try { Historia.abortar(); } catch (e) { /* nada */ } H = montarJogo(E.kits); }
          await E.fechar(); H.solta(); r = await H.p;
          }
        } else {
          let B = null; M.bancoMontado = false;   // (8.0.53) a primeira montagem do banco deste jogo monta o estádio inteiro
          const E = await telaEnfrentamento(v, jn, esc, (kits) => { if (B) desmontarBanco(B); B = prepararBanco(v, jn, kits); });
          if (E.simular) { if (B) try { desmontarBanco(B); } catch (e) { /* nada */ } B = null; await E.fechar(); r = await telaSimulacao(v, jn, esc, simularPartida(v, jn, esc)); if (esc.naoEntra && r) { sim = { placar: r.placar.slice(), min: 0, pen: r.penaltis || null, pr: !!r.prorrogacao }; r = null; } }   // (8.1.1) simulou e ele não entrou: só o placar   // (8.0.54) do banco também: a simulação conta os minutos depois da entrada
          else {
          if (!B || String(B.kits) !== String(E.kits)) { if (B) desmontarBanco(B); B = prepararBanco(v, jn, E.kits); }
          await E.fechar();
          if (esc.naoEntra) { sim = await rodarBanco(B, v, jn, 90, { fim: true, prev: esc.entra }); r = null; }   // (8.1.1) o jogo inteiro no banco: nada de partida
          else {
          sim = await rodarBanco(B, v, jn, esc.entra);
          const aviso = avisoTroca(esc.entra);                             // o aviso da troca cobre a montagem da partida (a tela já está preta)
          await esperarPintar();
          H = montarJogo(E.kits); H.antes = () => aviso.remove(); H.solta(); r = await H.p;
          }
          }
        }
      } catch (e) { console.error(e); try { Historia.abortar(); } catch (e2) { /* nada */ } try { if (typeof pausarRender === 'function') pausarRender(false); } catch (e3) { /* nada */ } for (const t of document.querySelectorAll('.sbEnf')) t.remove(); }   // (8.0.17, revisão) deu erro com a tela aberta: solta o 3D e tira a tela
      await api.preto(true, 800);
      try { Historia.confirmarResultado(); } catch (e) { /* nada */ }
      limparHudPartida();
      const res = registrarJogo(pv, jn, esc, sim, r);
      try { await cobrarIntervalo(r); } catch (e) { console.warn('[Brasileirão B] intervalo:', e); }   // (8.1.4)
      try { await cobrarPenaltis(r); } catch (e) { console.warn('[Brasileirão B] pênaltis:', e); }   // (8.1.6)
      let copaGanha = null;
      const Cb = !r && v.comp !== 'liga' ? temp().copas[v.comp] : null, tacaDoBanco = !!(Cb && Cb.campeao === nosso && v.fase === nFases(Cb) - 1);   // (9.4.0) quem ficou no banco o jogo inteiro também levanta a taça
      if (r || tacaDoBanco) {                                            // título decidido neste jogo: a festa no gramado antes da tela do pós-jogo
        const T1 = temp(), C = v.comp !== 'liga' ? T1.copas[v.comp] : null; M.jogoFesta = { v, jn: { c: jn.c, f: jn.f } };   // (8.1.4) o que a festa guardada precisa para rodar depois
        if (C && C.campeao === nosso && v.fase === nFases(C) - 1) { await festaTitulo(v.comp === 'est' ? 'estadual' : v.comp === 'reg' || v.comp === 'cn' || v.comp === 'cl' ? 'regional' : v.comp === 'cdb' ? 'cdb' : v.comp === 'lib' ? 'liberta' : v.comp === 'cha' ? 'europa' : v.comp === 'ic' ? 'inter' : v.comp === 'mc' ? 'mclub' : 'seriea', cfgJogo(v, jn, {}), v.comp);   // (8.4.0) a Libertadores e a Liga dos Campeões com a taça delas (8.1.4: as continentais entravam com a taça da Copa Regional: agora é a taça grande
          copaGanha = nomeCopa(v.comp); }
        else if ((T1.v27 ? (v.comp === 'liga' && !T1.zB && MUg && MUg.ligaAcabou(T1)) || ((T1.zB || (T1.tit && T1.divNosso === 'A') || (T1.fem && T1.divNosso === 'B')) && C && C.po) : !C && T1.fechadas >= T1.vagas.length) && campeaoDiv(T1, T1.divNosso) === nosso && !P.comemorou) { P.comemorou = true; await festaTitulo(T1.divNosso === 'A' ? 'seriea' : 'serieb', cfgJogo(v, jn, {})); }
        limparHudPartida();
      }
      // (7.6.20) a imprensa depois do jogo: a zona mista (ou a coletiva, se ganhou uma copa agora)
      let cidadeAMostra = false;                                         // (8.0.17) a cena do técnico só tira a cidade da tela se ela voltou aqui
      if ((r && momento === 'depois') || copaGanha) try {
        api.voltarDaPartida(); cidadeAMostra = true;
        // (8.0.45, pedido do Herick) a conversa do VESTIÁRIO (o colega que elogia e às vezes passa o contato) vem ANTES da entrevista: ele sai do campo,
        //   passa no vestiário e só depois encontra a imprensa. Quem monta a cena é a cidade grande (metropole.js registra em definirVestiario).
        if (ganchoVestiario && !copaGanha) { try { await ganchoVestiario(res); } catch (e) { console.warn('[Brasileirão] vestiário antes da imprensa:', e); } try { await api.preto(true, 10); } catch (e) { /* nada */ } }
        if (copaGanha) await coletivaImprensa({ copa: copaGanha, mund: MUg && MUg.ehMund(v) });
        else {
          const cx = ctxImprensa(pv, jn, 'depois', { nos: res.nos, eles: res.eles, venceu: res.venceu, empate: res.empate, gols: res.gols, nota: res.nota, expulso: res.expulso, ass: res.ass | 0, df: res.df | 0, pd: res.pd | 0, pen: res.pen, pr: res.pr, passou: res.passou,
            chutes: ((r.estatisticas || {}).chutes) | 0, golTipos: ((r.estatisticas || {}).golTipos || []).slice() });
          const rEnt = await cenaImprensa(cx); aplicarImprensa(rEnt, cx, res.venceu ? 'v' : res.empate ? 'e' : 'd', false);
          res.estiloEnt = piorEstilo(rEnt);                                // (8.0.57) a entrevista polêmica vira o assunto das redes
          res.c1 = P.conf;                                                 // a tela do pós-jogo já mostra a confiança com a entrevista
        }
      } catch (e) { console.warn('[Brasileirão B] imprensa (depois):', e); }
      try { tvGatilho(pv, res, r); } catch (e) { console.warn('[Brasileirão] TV (gatilho):', e); }   // (8.0.11) o jogo deu o que falar: uma produção quer o jogador no programa
      try { if (r || res.naoEntrou) redesDoJogo(res, (r && r.estatisticas) || {}, ctxImprensa(pv, jn, 'depois', null), res.estiloEnt); } catch (e) { console.warn('[Brasileirão] redes do jogo:', e); }   // (8.0.57) o jogo nas redes   // (8.1.1) o jogo inteiro no banco também (os posts do 'banco')
      try { const CM = temp().copas[v.comp], lt = CM && CM.mund ? MUg.MC.cod(CM, v.fase) : 'g', gm = CM && (CM.fases[v.fase] || []).find((x) => x.c === nosso || x.f === nosso); if (CM && CM.mund && lt !== 'g' && (CM.campeao === nosso || (!res.venceu && gm && !gm.t3))) { const ti = CM.campeao === nosso; redes({ g: 'jogo', s: ti ? 'mundTit' : 'mundFora', tom: ti ? 1 : -1, adv: nomeT(res.adv), placar: res.nos + ' x ' + res.eles, extra: MUg.nomeComp(temp(), v.comp), grande: true }); } } catch (e) { console.warn('[Brasileirão] redes do Mundial de clubes:', e); }   // (9.4.0)
      await telaPosJogo(res);
      try {                                                              // (8.0.17) a conversa com o técnico: o número favorito (80 de confiança) ou a faixa de capitão (100 e uma temporada)
        const cf = P.conf == null ? CONF0 : P.conf; numJ();
        if (!P.numFav && cf >= 80) await cenaTecnico('numero', v, jn, cidadeAMostra, res.venceu ? 'v' : res.empate ? 'e' : 'd');
        else if (P.cap100 && !P.capitao && temporadasNoClube() >= 1) await cenaTecnico('capitao', v, jn, cidadeAMostra, res.venceu ? 'v' : res.empate ? 'e' : 'd');
        else if (ESP && ESP.depoisDoJogo) await ESP.depoisDoJogo(res, (def) => cenaTecnico(def, v, jn, cidadeAMostra, res.venceu ? 'v' : res.empate ? 'e' : 'd'));   // (8.18.0) os espectros na história: só depois de um jogo de verdade, falando dele
      } catch (e) { console.warn('[Brasileirão] conversa com o técnico:', e); GANCHO_RENDER = null; }
      return res;
    }
    // (8.4.2, defeito do Herick: "entrei nesse time agora e mostra mais jogos do que eu tenho nele") OS NÚMEROS DESTE CLUBE. O P.est soma a
    //   carreira inteira (não zera na troca de clube); aqui fica P.estK[clube] = { j, tit, g, a, nota }, somado a cada jogo. Save de antes: sai
    //   do histórico dos jogos (que guarda o clube) ou, se ele nunca trocou de clube, do próprio P.est.
    const estClube = (k) => estDoClube(pro(), k);
    // o que fica do jogo: placar, nota, confiança, pagamento, a rodada fechada
    function registrarJogo(pv, jn, esc, sim, r) {
      const v = pv.v, T0 = temp(), P = pro(), d = dados(), nosso = P.clube, adv = jn.c === nosso ? jn.f : jn.c, casa = jn.c === nosso;
      const pl = r && r.placar ? r.placar : sim.placar, nos = pl[0], eles = pl[1];
      const nj = !r && !!esc.naoEntra;                                   // (8.1.1) ficou no banco o jogo inteiro
      const st = (r && r.estatisticas) || {}, gols = r ? r.gols | 0 : 0, ass = st.assist | 0, nota = r ? +r.nota || 6 : nj ? 0 : 5;
      const gkEu = posJ() === 'GK', df = gkEu ? st.defesas | 0 : 0, sg = gkEu && r && esc.titular && !r.expulso && eles === 0 ? 1 : 0;   // (8.14.0) você no gol: as defesas e o jogo sem sofrer gol
      let pen = r && r.penaltis ? r.penaltis.slice() : sim && sim.pen ? sim.pen.slice() : null;   // (8.16.0) simulou sem entrar: os pênaltis que apareceram na tela são os que valem
      const cj = !!(T0.copas[v.comp] && (T0.copas[v.comp].cont || T0.copas[v.comp].po)), empatou = pedePenaltis(T0, v, nosso, nos, eles);   // (8.0.29) continental: pênaltis só na final empatada ou no agregado empatado da volta · (8.1.14) e os playoffs
      if (cj && !empatou) pen = null;
      if (!pen && v.comp !== 'liga' && empatou) { const p = penaltis(nosso, adv); pen = p; }   // mata-mata empatado que acabou sem os pênaltis no motor: decide aqui
      const R = { gc: casa ? nos : eles, gf: casa ? eles : nos, pen: pen ? (casa ? pen : [pen[1], pen[0]]) : null, golsNPC: Math.max(0, nos - gols), gkMeu: gkEu && !!r && !!esc.titular };
      // (8.14.0) os seus números entram ANTES de fechar a vaga: a luva de ouro de uma copa é decidida lá dentro e a final também conta
      const EV = estDe(garantirLiga(T0), T0.divNosso), k = nosso + '|__voce', ek = (EV[k] = EV[k] || [0, 0, 0, 0]);   // (7.3.0) na estatística da série em que o time joga
      if (v.comp === 'liga') { ek[0] += gols; ek[1] += ass; if (r) { ek[2] = (ek[2] | 0) + 1; ek[3] = r1((ek[3] || 0) + nota); if (gkEu) somaGk(ek, eles, df, sg); } }
      else if (T0.copas && T0.copas[v.comp]) { const Ec = (T0.copas[v.comp].est = T0.copas[v.comp].est || {}), ec = (Ec[k] = Ec[k] || [0, 0, 0, 0]); ec[0] += gols; ec[1] += ass; if (r) { ec[2] = (ec[2] | 0) + 1; ec[3] = r1((ec[3] || 0) + nota); if (gkEu) somaGk(ec, eles, df, sg); } }   // (8.0.48) os números dele em cada copa
      for (let k0 = T0.fechadas; k0 < pv.i; k0++) fecharVaga(T0, k0, null);   // vagas de antes sem jogo nosso (copa em que já caímos)
      fecharVaga(T0, pv.i, R);
      if (T0.divNosso === 'A' && v.comp === 'liga') {                     // (8.0.10) as primeiras vezes na Série A (só a liga: o Estadual e as copas não contam) (antes do hist.push: 'antigo' = já tinha jogado/marcado)
        const id = (T0.j1 | 0) + ':' + pv.i, antes = jogouNaA(P, T0);
        if (P.aEstreia == null && r) P.aEstreia = antes ? 'antigo' : id;   // (só quando ele entra em campo)
        if (P.aTemp1 == null) P.aTemp1 = antes ? 'antigo' : (T0.j1 | 0);
        if (gols > 0 && !P.aGol1) P.aGol1 = jogouNaA(P, T0, (h) => (h.g | 0) > 0) ? 'antigo' : id;
      }
      const venceu = pen ? pen[0] > pen[1] : nos > eles, empate = !pen && nos === eles;
      const M90 = r && r.prorrogacao ? 120 : 90, minJogados = nj ? 0 : esc.titular ? M90 : M90 - esc.entra, bom = !nj && nota >= (minJogados >= 45 ? 7 : 6.5) && !(r && r.expulso);   // quem entrou no fim tem pouco tempo: 6,5 já é um jogo bom
      const [c0, c1] = nj ? mudarConf(-1, 'não entrou') : mudarConf(bom ? 3 : -3, bom ? 'jogo bom' : 'jogo ruim');   // (8.1.1) não entrar pesa pouco (não foi culpa de uma atuação)
      if (esc.titular) { P.chance = false; P.manter = c1 < 80 ? nota >= 8 : true; }
      else if (c1 >= 50 && nota >= 8) P.chance = true;
      const C = P.contrato || {}, pag = { base: (C.base | 0) + (C.extra | 0), gol: (gkEu ? sg : gols) * (C.gol | 0), ass: (gkEu ? df : ass) * (C.ass | 0), vit: venceu ? (C.vit | 0) : 0 };   // (8.14.0) o goleiro ganha por jogo sem sofrer gol (no lugar do gol) e por defesa (no lugar da assistência)
      { const Pt = d.metro && d.metro.patro; if (Pt && (d.dia | 0) <= (Pt.ate | 0)) { pag.patro = (gkEu ? sg : gols) * (Pt.gol | 0) + (gkEu ? df : ass) * (Pt.ass | 0); Pt.ganho = (Pt.ganho | 0) + pag.patro; } }   // (8.0.0) o patrocinador paga por gol e por assistência
      pag.total = pag.base + pag.gol + pag.ass + pag.vit + (pag.patro | 0); d.fakes = (d.fakes | 0) + pag.total; P.ganhos = (P.ganhos | 0) + pag.total;
      const E = (P.est = P.est || { j: 0, tit: 0, g: 0, a: 0, nota: 0, bons: 0, min: 0, v: 0 });
      const min = minJogados;   // (9.10.0) com a prorrogação, até 120
      { const Ek = Object.assign({}, estClube(nosso)); if (!nj) { Ek.j++; if (esc.titular) Ek.tit++; Ek.g += gols; Ek.a += ass; Ek.sg = (Ek.sg | 0) + sg; Ek.df = (Ek.df | 0) + df; Ek.nota = r1(Ek.nota + nota); } (P.estK = P.estK || {})[nosso] = Ek; }   // (8.4.2) os números só deste clube
      if (!nj) E.j++; if (esc.titular) E.tit++; E.g += gols; E.a += ass; E.sg = (E.sg | 0) + sg; E.df = (E.df | 0) + df; E.nota = r1(E.nota + nota); if (bom) E.bons++; E.min += min; if (venceu) E.v++;
      (P.hist = P.hist || []).push({ i: pv.i, comp: v.comp, adv, casa, nos, eles, pen, nota, g: gols, a: ass, tit: esc.titular, min, gt: ((st.golTipos || []).join(',')) || undefined,   // (7.6.19) gt: como foram os gols (os torcedores lembram)
        sg: sg || undefined, df: df || undefined, pd: gkEu ? (st.penDefendidos | 0) || undefined : undefined, cl: nosso, ch: r ? (st.chutes | 0) : undefined, ex: r && r.expulso ? 1 : undefined, dv: T0.divNosso, nj: nj ? 1 : undefined });   // (8.1.1) nj: ficou no banco   // (8.0.10) dv: a divisão do time nesse jogo   // (7.6.20) o clube, os chutes e a expulsão (a imprensa pergunta)
      if (P.hist.length > 60) P.hist.shift();
      if (!nj) anotarCopa(T0, v.comp, nosso);                            // (9.7.0) entrou em campo nesta copa por este clube
      if (!nj) try { const K = api.carreira(); K.pro = K.pro || { j: 0, g: 0, a: 0, bons: 0 }; K.pro.j++; K.pro.g += gols; K.pro.a += ass; if (nota >= 8) K.pro.bons++; } catch (e) { /* nada */ }
      if (!r && P.imp) P.imp.aposta = null;                                // (7.6.20) sem jogo, a entrevista de antes não vira nada
      if (r && !r.simulado) try { if (api.evoluirPartida) api.evoluirPartida(r); } catch (e) { console.warn('[Brasileirão B] evolução:', e); }   // (7.1.14) as habilidades e os espectros, como nas outras partidas
      if (r) try {                                                          // (7.1.14) a POPULARIDADE do clube (a lotação do estádio) com os seus jogos · (7.6.20) as regras novas
        const cls = classicoEntre(nosso, adv), perf = popularidade.perfil();
        const pp = deltaPopJogo({ venceu, empate, gols: gkEu ? sg * 2 + (st.penDefendidos | 0) + (df >= 6 ? 1 : 0) : gols, nota, expulso: !!r.expulso, classico: cls, perfil: perf, escala: popularidade.escala(nosso) });
        if (pp) popularidade.somar(nosso, pp, (venceu ? 'vitória' : empate ? 'empate' : 'derrota') + (cls ? ' no clássico' : '') + ' (' + perf + ')');
        if (venceu) popularidade.somar(adv, POP_REGRAS.jogo.advPerde, 'derrota para nós');
        const I = P.imp; if (I && I.aposta && I.aposta.length) {           // a entrevista de antes do jogo: o que foi dito pesa agora, com o resultado
          const resu = venceu ? 'v' : empate ? 'e' : 'd';
          for (const est of I.aposta) { const b = bonusEntrevista(est, resu, false, popularidade.escala(nosso)); if (b) popularidade.somar(nosso, b, 'entrevista antes do jogo (' + est + ')'); }
          I.aposta = null;
        }
        popularidade.decair();
        try { fama.aoJogar(nota); } catch (e) { /* nada */ }   // (8.0.46) cada jogo traz seguidores, mesmo com a popularidade no teto
      } catch (e) { console.warn('[Brasileirão B] popularidade:', e); }
      if (gkEu && r && window.GoleiroVida) try { for (const [q, t] of window.GoleiroVida.marcos(P, { eles, df, pd: st.penDefendidos | 0, gato: !!(d.alcimar && d.alcimar.cena60), novo: ((d.modoCarreira || {}).comeco | 0) >= 1, joao: !!(d.futebol && d.futebol.ligou) })) M.filaMsg.push(['gk', { q, t }]); } catch (e) { console.warn('[Goleiro] marcos:', e); }   // (8.14.0)
      gravar();
      return { v, jn, adv, casa, nos, eles, pen, pr: !!((r && r.prorrogacao) || (sim && sim.pr)), passou: passouHoje(T0, v, nosso, nos, eles, pen), /* (9.10.0) */ nota, gols, ass, df, sg, gk: gkEu, pd: st.penDefendidos | 0, venceu, empate, bom, c0, c1, esc, pag, pagamento: pag.total, min, expulso: !!(r && r.expulso), semJogo: !r && !nj, naoEntrou: nj, lesao: r && r.lesao ? r.lesao : null };   // (8.0.28) lesao: saiu machucado (o metropole.js chama o médico)
    }

    // ================================================================ AS TELAS (pré-jogo, banco, pós-jogo)
    function cssSb() {
      if (document.getElementById('sbCss')) return;
      const st = document.createElement('style'); st.id = 'sbCss';
      st.textContent = `
.sbTela{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#1d2a1c,#0c120b);color:#f4efe2;font:600 12px/1.3 var(--font-body,monospace);padding:calc(8px + env(safe-area-inset-top,0px)) max(14px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(14px,env(safe-area-inset-left,0px));box-sizing:border-box}
.sbCaixa{width:min(720px,100%);max-height:100%;overflow:auto;background:#1a1410;border:3px solid #f2c230;box-shadow:0 6px 0 rgba(0,0,0,.5);padding:10px 14px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px}
.sbComp{font:700 12px/1 var(--font-display,monospace);letter-spacing:.08em;color:#f2c230;text-transform:uppercase;text-align:center}
.sbIda{font:700 12px/1.25 var(--font-display,monospace);color:#fff;text-align:center;letter-spacing:.03em;flex:none}
.sbVs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px}
.sbLado{display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;min-width:0}
.sbLado img{width:64px;height:64px;image-rendering:pixelated}.sbLado b{font:700 13px/1.1 var(--font-display,monospace)}
.sbLado small{opacity:.8;font-size:10px}.sbEst{color:#f2c230;letter-spacing:1px}
.sbPlacar{font:700 34px/1 var(--font-display,monospace);letter-spacing:.06em;color:#fff}.sbX{font:700 16px/1 var(--font-display,monospace);color:#f2c230}
.sbInfo{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sbCard{background:#241b12;border:2px solid #4a3622;padding:7px 9px;display:flex;flex-direction:column;gap:4px;min-width:0}
.sbCard h4{margin:0;font:700 11px/1.1 var(--font-display,monospace);color:#f2c230;letter-spacing:.05em;text-transform:uppercase}
.sbCard p{margin:0;font-size:12px}.sbTag{display:inline-block;font:700 11px/1 var(--font-display,monospace);padding:4px 7px;border:2px solid #000;background:#8fd16a;color:#10200a}
.sbTag.banco{background:#c9d2e6;color:#1a1f2c}.sbCausa{min-width:46px;min-height:44px;margin-left:8px;padding:0;border:2px solid #5ab0e8;background:#14233c;display:inline-grid;place-items:center;vertical-align:middle;cursor:pointer;touch-action:none}
.sbBarra{position:relative;height:12px;background:#3a2c1e;border:2px solid #000}.sbBarra b{position:absolute;left:0;top:0;bottom:0;background:#f2c230}
.sbBarra i{position:absolute;top:-3px;bottom:-3px;width:2px;background:#fff;opacity:.7}
.sbLeg{display:flex;justify-content:space-between;font-size:9px;opacity:.75}
.sbBtn{align-self:center;min-width:180px;height:40px;font:700 13px/1 var(--font-display,monospace);letter-spacing:.06em;background:#f2c230;color:#2a1206;border:3px solid #2a1206;box-shadow:0 3px 0 #000;cursor:pointer;text-transform:uppercase}
.sbLista{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:1px;font-size:10.5px}
.sbLista.duas{display:grid;grid-template-columns:1fr 1fr;column-gap:10px}.sbLista li{display:flex;justify-content:space-between;gap:6px}
.sbLista li.nos{color:#f2c230;font-weight:700}
.sbBtns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.sbBtns .sbBtn{align-self:auto}.sbBtn.sec{background:#3a2c1e;color:#f4efe2;border-color:#000}
.sbAbas{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}.sbAba{font:700 11px/1 var(--font-display,monospace);padding:7px 10px;background:#241b12;color:#f4efe2;border:2px solid #4a3622;cursor:pointer;text-transform:uppercase}
.sbAba.on{background:#f2c230;color:#2a1206;border-color:#2a1206}.sbClass{width:min(820px,100%)}.sbClCorpo{overflow:auto;max-height:calc(var(--avh,1vh)*100 - 170px);min-height:0}
.sbClCorpo .crTab{width:100%;border-collapse:collapse;font-size:10.5px}.sbClCorpo .crTab th{color:#f2c230;text-align:left;padding:2px 4px;border-bottom:2px solid #4a3622}
.sbClCorpo .crTab td{padding:2px 4px;border-bottom:1px solid #2e2318}.sbClCorpo .crTab tr.nos td{color:#f2c230;font-weight:700}
.sbClCorpo .crCard{background:#241b12;border:2px solid #4a3622;padding:6px 9px;margin-bottom:6px}.sbClCorpo .crCard h4{margin:0 0 4px;font:700 11px/1.1 var(--font-display,monospace);color:#f2c230;text-transform:uppercase}
.sbClCorpo .crCard p{margin:1px 0;font-size:10.5px}
` + CSS_TABELAS + `
.sbTicker{position:fixed;z-index:39;left:0;right:0;margin:0 auto;bottom:calc(8px + env(safe-area-inset-bottom,0px));width:min(500px,calc(100% - 28px));background:rgba(20,16,12,.88);border:3px solid #f2c230;color:#f4efe2;padding:6px 10px;box-sizing:border-box;font:600 12px/1.3 var(--font-body,monospace)}
.sbTicker .t1{display:flex;justify-content:space-between;align-items:center;gap:8px;font:700 13px/1 var(--font-display,monospace)}
.sbTicker .t1 img{width:22px;height:22px;image-rendering:pixelated;vertical-align:middle}
.sbTicker .t2{margin-top:4px;min-height:15px;font-size:12px;color:#f2c230;overflow-wrap:anywhere}.sbTicker .t3{font:700 12px/1.2 var(--font-display,monospace);color:#fff;min-height:14px;overflow-wrap:anywhere}
@media (max-height:420px){.sbTicker{padding:4px 8px}.sbTicker .t2{margin-top:2px}}
@media (max-height:420px){.sbLado img{width:40px;height:40px}.sbLado small{display:none}.sbPlacar{font-size:26px}.sbCaixa{gap:5px;padding:7px 12px}.sbCard{padding:5px 8px;gap:2px}.sbBtn{height:34px}.sbComp{font-size:11px}}
`;
      document.head.appendChild(st);
    }
    function barraConf(c) {
      return '<div class="sbBarra"><b style="width:' + c + '%"></b><i style="left:50%"></i><i style="left:80%"></i></div><div class="sbLeg"><span>0</span><span>' + escH(T('50: chance de titular')) + '</span><span>' + escH(T('80: sempre titular')) + '</span></div>';
    }
    const ladoHtml = (k, etq, outro) => '<div class="sbLado"><img src="' + urlArte(k) + '" alt=""><b>' + escH(nomeT(k)) + '</b><span class="sbEst">' + (outro ? estrelasNoJogo(temp(), k, outro) : estrelasTxt(TIME_DE[k].estrelas || 1)) + '</span><small>' + escH(etq) + (outro && TIME_DE[k] && !TIME_DE[k].pequeno ? ' · ' + escH(((dv) => (MUg && temp().pais && temp().pais !== 'BR' ? MUg.nomeLiga(temp().pais, dv) : Tf('Brasileirão {0}', letraDiv(dv) || '-')))(divDe(garantirLiga(temp()), k))) : '') + '</small></div>';   // (8.1.1) fora do Brasil, a liga do país (estava escrito Brasileirão A na Inglaterra)
    // (7.3.0) A CLASSIFICAÇÃO: Brasileirão A, Brasileirão B, as copas e a artilharia (antes do jogo; o computador tem a mesma coisa)
    function telaClassificacao(aba) {
      cssSb();
      return new Promise((ok) => {
        const T0 = garantirLiga(temp()), nosso = pro().clube, el = document.createElement('div'); el.className = 'sbTela'; el.style.zIndex = '41';
        let a = aba || T0.divNosso;
        const foraT = !!(MUg && T0.pais && T0.pais !== 'BR'), ABAS = [['A', foraT ? MUg.nomeLiga(T0.pais, 'A') : T('Brasileirão A')], ['B', foraT ? MUg.nomeLiga(T0.pais, 'B') : T('Brasileirão B')], ['copas', T('Copas')]].concat(MCg ? [['mund', MCg.nomeAba()]] : [], [['art', T('Artilharia')]]);   // (9.4.0) a aba dos Mundiais de clubes
        const pinta = () => {
          const corpo = a === 'A' || a === 'B' ? htmlTabela(T0, a, nosso, escH) : a === 'copas' ? htmlCopas(T0, nosso, escH) : a === 'mund' ? MCg.html(T0, nosso, escH) : htmlArtilharia(T0, nosso, escH, nomeJ);
          el.innerHTML = '<div class="sbCaixa sbClass"><div class="sbComp">' + escH(Tf('Temporada {0} · Classificação', T0.n)) + '</div><div class="sbAbas">'
            + ABAS.map(([k, t]) => '<button type="button" class="sbAba' + (k === a ? ' on' : '') + '" data-a="' + k + '">' + escH(t) + '</button>').join('') + '</div><div class="sbClCorpo">' + corpo + '</div>'
            + '<button type="button" class="sbBtn" data-fechar="1">' + escH(T('Voltar')) + '</button></div>';
        };
        el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.fechar) { el.remove(); ok(); return; } if (b.dataset.a) { a = b.dataset.a; pinta(); } };
        pinta(); (document.getElementById('raizJogo') || document.body).appendChild(el);
      });
    }
    const TX_CAUSA = ['Hoje você assiste. No próximo eu quero contar com você.', 'Começa no banco. No segundo tempo eu vou precisar de você.'], t0Causa = (esc) => T(!esc.fora && souGoleiro() ? 'Fica no banco e presta atenção no jogo. Se precisar, eu te chamo no fim.' : TX_CAUSA[esc.fora ? 0 : 1]);   // (8.16.0) a fala do técnico quando o banco é por causa dos espectros
    // (9.2.0, pedido do Herick) o jogo de volta: o placar da ida e o que o nosso time precisa hoje (textoDaIda, jogo.js)
    function linhaIda(v, jn) {
      try { const nosso = pro().clube, T0 = garantirLiga(temp()), Cj = T0.copas[v.comp], ida = Cj && (Cj.cont || Cj.po) ? idaDoNosso(T0, v, nosso) : null; if (!ida) return ''; const adv = jn.c === nosso ? jn.f : jn.c, j = Cj.po && jn.g && MUg.jogoAcesso(Cj, jn.g);
        return '<div class="sbIda">' + escH(textoDaIda({ placarIda: ida, vantagem: j && j.vant ? (jn.c === nosso ? 0 : 1) : null }, TIME_DE[nosso].sigla, TIME_DE[adv].sigla, jn.c === nosso)) + '</div>'; } catch (e) { console.warn('[Brasileirão] ida:', e); return ''; }
    }
    function telaPreJogo(v, jn, esc) {
      cssSb();
      return new Promise((ok) => {
        const P = pro(), c = P.conf == null ? CONF0 : P.conf, T0 = temp(), tec = clube().tecnico;
        const fala = esc.causa ? t0Causa(esc) : esc.titular ? (esc.motivo === 'sempre' ? T('Você é peça fundamental. Vai pra cima deles!') : esc.motivo === 'manteve' ? Tg('Você foi muito bem no último jogo: continua no time titular.') : T('Eu estou de olho no seu esforço: hoje você começa jogando. Não me decepcione!'))
          : c < 35 ? T('Fica no banco e presta atenção no jogo. Se precisar, eu te chamo no fim.') : T('Começa no banco. No segundo tempo eu vou precisar de você.');
        const el = document.createElement('div'); el.className = 'sbTela';
        el.innerHTML = '<div class="sbCaixa"><div class="sbComp">' + escH(nomeComp(T0, v)) + ' · ' + escH(T(DIAS[semanaDe(v.dia)])) + ' ' + escH(fmt(v.h)) + '</div>'
          + linhaIda(v, jn) + '<div class="sbVs">' + ladoHtml(jn.c, T('CASA'), jn.f) + '<span class="sbX">X</span>' + ladoHtml(jn.f, T('FORA'), jn.c) + '</div>'
          + '<div class="sbInfo"><div class="sbCard"><h4>' + escH(T('Você')) + '</h4><p><span class="sbTag' + (esc.titular ? '' : ' banco') + '">' + escH(esc.titular ? T('TITULAR') : esc.fora ? T('FORA DO JOGO') : T('NO BANCO')) + '</span>' + (esc.causa ? '<button type="button" class="sbCausa" data-causa="1" aria-label="' + escH(S().esp ? S().esp.tit() : '') + '"></button>' : '') + '</p>'
          + '<p>' + escH(esc.titular ? T('Você joga os 90 minutos.') : esc.causa ? esc.causa.txt : souGoleiro() ? T('Você só entra se o goleiro titular se machucar.') : Tf('O técnico deve te colocar por volta dos {0} minutos.', esc.entra)) + '</p></div>'
          + '<div class="sbCard"><h4>' + escH(Tf('Confiança do técnico: {0}/100', c)) + '</h4>' + barraConf(c) + '</div></div>'
          + '<div class="sbCard"><h4>' + escH(tec) + '</h4><p>“' + escH(fala) + '”</p></div>'
          + '<div class="sbBtns"><button type="button" class="sbBtn sec" data-cl="1">' + escH(T('Classificação')) + '</button><button type="button" class="sbBtn" data-ir="1">' + escH(T('Continuar')) + '</button></div></div>';   // (8.0.17) a seguir vem a tela de enfrentamento
        (document.getElementById('raizJogo') || document.body).appendChild(el);
        api.preto(false, 300);
        { const bc = el.querySelector('[data-causa]'); if (bc) { const EF = window.FutebolJS._efeitos; bc.innerHTML = EF ? EF.ico('mascara', 22) : ''; bc.onclick = () => { if (S().esp) S().esp.registro(esc.causa.eixo); }; } }   // (8.16.0, pedido do Herick) a máscara: o banco de hoje é por causa dos espectros
        el.querySelector('[data-cl]').onclick = () => telaClassificacao();
        el.querySelector('[data-ir]').onclick = async () => { el.querySelector('[data-ir]').disabled = true; if (S().esp) S().esp.fecharReg(); await api.preto(true, 250); el.remove(); ok(); };   // (8.0.32) era 400 ms
      });
    }
    // (8.0.53, pedido do Herick: "para passar de uma tela para outra tá demorando, e fica travado numa tela que eu não consigo interagir")
    //   Enquanto a partida é montada, o botão diz PREPARANDO A PARTIDA com uma faixa andando; tocou antes de terminar: aparece
    //   "Entrando em campo, só um instante" e os uniformes travam. A troca de uniforme não refaz mais o estádio (só a torcida), e os
    //   shaders são preparados por trás desta tela (renderer.compile), para o primeiro quadro da abertura não travar.
    // ---- (8.0.17) A TELA DE ENFRENTAMENTO (pedido do Herick): um jogador de cada time se encarando, como na partida livre, e os dois
    //   uniformes de cada time para escolher (os times podiam entrar com camisas iguais). preparar(kits) monta a partida (ou o banco)
    //   por trás desta tela, uns instantes depois dela aparecer; o botão só fecha quando já está tudo montado.
    function cssEnf() {
      if (document.getElementById('sbEnfCss')) return;
      const st = document.createElement('style'); st.id = 'sbEnfCss';
      st.textContent = `
.sbEnf{z-index:60}.sbEnf .sbCaixa{width:min(760px,100%)}
.sbPalco{position:relative;height:clamp(150px,calc(44 * var(--avh,1vh)),300px);background:linear-gradient(180deg,#0f1a2a 0%,#13243a 55%,#1e4a1e 56%,#173a17 100%);border:2px solid #000;overflow:hidden}
.sbPalco canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.sbPalco .ld{position:absolute;top:8px;display:flex;flex-direction:column;align-items:center;gap:2px;max-width:34%;text-align:center;text-shadow:0 2px 0 #000}
.sbPalco .ld.a{left:8px}.sbPalco .ld.b{right:8px}.sbPalco .ld img{width:44px;height:44px;image-rendering:pixelated}
.sbPalco .ld b{font:700 12px/1.1 var(--font-display,monospace)}.sbPalco .ld small{font-size:10px;opacity:.85}
.sbPalco .xx{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);font:700 18px/1 var(--font-display,monospace);color:#f2c230;text-shadow:0 2px 0 #000;letter-spacing:.08em}
.sbKitsL{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}
.sbKitsL>span{font:700 10px/1 var(--font-display,monospace);color:#f2c230;letter-spacing:.06em;text-transform:uppercase}
.sbKitsL .k{display:flex;gap:6px}.sbKitsL .k.b{justify-content:flex-end}
.sbKit{min-width:48px;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:#241b12;border:2px solid #4a3622;color:#f4efe2;cursor:pointer;padding:3px}
.sbKit.on{border-color:#f2c230;background:#3a2c14}.sbKit small{font-size:9px}.sbKit:focus-visible{outline:2px solid #fff;outline-offset:2px}
.sbBtn[aria-busy="true"]{opacity:1}.sbBtn[data-ir]{position:relative;overflow:hidden}.sbBtn[data-ir] .bz{display:none}.sbBtn[data-ir][aria-busy="true"] .lb{display:none}.sbBtn[data-ir][aria-busy="true"] .bz{display:inline}.sbBtn[data-ir][aria-busy="true"]{background:#5a4a1c;color:#f4f4ec;cursor:progress}.sbBtn[data-ir][aria-busy="true"]::after{content:"";position:absolute;left:0;bottom:0;height:4px;width:40%;background:#f2c230;animation:sbCarrega 1.1s linear infinite;will-change:transform}@keyframes sbCarrega{from{transform:translateX(-100%)}to{transform:translateX(250%)}}.sbEnf .sbAvisoCar{flex:none;text-align:center;font-size:11px;color:#d8dee6;min-height:14px;margin-top:4px}@media (prefers-reduced-motion:reduce){.sbBtn[data-ir][aria-busy="true"]::after{animation:none;width:100%}}
@media (max-height:420px){.sbPalco{height:clamp(120px,calc(40 * var(--avh,1vh)),190px)}.sbPalco .ld img{width:30px;height:30px}.sbKit{min-width:44px;min-height:44px}}
`;
      document.head.appendChild(st);
    }
    const esperarPintar = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 30))));
    // ================================================================ (8.0.54, pedido do Herick) SIMULAR A PARTIDA
    //   "Adicione uma opção de simular partidas, precisa ver apenas um anúncio de 15s para isso. A simulação vai de acordo com força dos
    //   times, posição na tabela naquele campeonato e o nosso rendimento na partida vai de acordo com os últimos jogos (para decidir se
    //   fizemos gol, se demos assistência)."
    //   · O botão fica na tela de enfrentamento, ao lado do Jogar. O anúncio (Anuncios.filme, 15 s) é opcional: fechou antes do fim, volta
    //     para a tela e nada muda.
    //   · O placar: a mesma conta das outras partidas do campeonato (simularPlacar: ataque contra defesa, mando de campo), com um fator
    //     pela posição na tabela da liga (do 1º ao último: +4% a -4%, a partir da 3ª rodada; nas copas não há tabela) e, no nosso time,
    //     a fase do jogador (a nota média dos 5 últimos jogos, proporcional aos minutos em campo).
    //   · Os gols e as assistências dele: cada gol do time é dele com a chance da fase (gols por jogo dos 5 últimos, misturado com a base
    //     da posição); o que não é gol dele pode ser assistência dele. Do banco: só os gols depois da entrada. A nota vem da fase, mais o
    //     gol, a assistência e o resultado.
    //   · O resultado volta como o de uma partida jogada (r.simulado): salário, confiança, popularidade, imprensa e tabela iguais. Só as
    //     habilidades não evoluem (registrarJogo: quem treina é quem joga).
    function simularPartida(v, jn, esc) {
      const P = pro(), T0 = temp(), nosso = P.clube, casa = jn.c === nosso, adv = casa ? jn.f : jn.c;
      const posTab = (k) => { if (v.comp !== 'liga') return 0; try { const div = divDe(T0, k); if (!div) return 0; const cl = classificacao(T0, div), i = cl.findIndex((x) => x.k === k); if (i < 0 || (cl[i].j | 0) < 3) return 0; return (0.5 - i / Math.max(1, cl.length - 1)) * 0.08; } catch (e) { return 0; } };
      const H = (P.hist || []).filter((x) => !x.nj).slice(-5), nH = H.length, media = (f) => (nH ? H.reduce((s, h) => s + f(h), 0) / nH : 0);
      const notaM = nH ? media((h) => +h.nota || 6) : 6.5, gpj = media((h) => h.g | 0), apj = media((h) => h.a | 0);
      const entra = esc.titular ? 0 : esc.naoEntra ? 91 : clampN(esc.entra | 0, 1, 89), minFrac = Math.max(0, (90 - entra) / 90);   // (8.1.1) naoEntra: o jogo inteiro no banco (nenhum gol dele)
      const fN = (1 + posTab(nosso)) * (1 + clampN((notaM - 6.5) * 0.015, -0.03, 0.04) * minFrac), fA = 1 + posTab(adv);
      const p = simularPlacar(jn.c, jn.f, casa ? fN : fA, casa ? fA : fN); let nos = casa ? p[0] : p[1], eles = casa ? p[1] : p[0];
      const n90 = [nos, eles], pror = empataMata(T0, v, nosso, nos, eles) && temProrroga(T0, v, jn.g); if (pror) { const e = window.Prorroga.gols(null, fN, fA); nos += e[0]; eles += e[1]; }   // (9.10.0) empatou no mata-mata: os 30 minutos a mais
      const pos = posJ(), BASE = { FWD: [0.38, 0.18], MID: [0.16, 0.26], DEF: [0.05, 0.07], GK: [0, 0.01] }[pos] || [0.2, 0.2];
      const rg = nH ? 0.6 * gpj + 0.4 * BASE[0] : BASE[0], ra = nH ? 0.6 * apj + 0.4 * BASE[1] : BASE[1];
      const pG = clampN(rg / 1.4, 0, 0.6), pA = clampN(ra / 1.4, 0, 0.5);
      const minuto = (extra) => (extra ? 91 + Math.floor(Math.random() * 30) : 1 + Math.floor(Math.random() * 90)), ev = [];
      const dfS = pos === 'GK' && !esc.naoEntra ? Math.max(0, Math.round((2 + Math.random() * 4 + (notaM - 6.5) * 0.8) * minFrac)) : 0;   // (8.14.0) as defesas de quem joga no gol
      let g = 0, a = 0;
      for (let i = 0; i < nos; i++) { const m = minuto(i >= n90[0]), dele = m >= entra && Math.random() < pG, ass = !dele && m >= entra && Math.random() < pA; if (dele) g++; if (ass) a++; ev.push({ m, nos: true, eu: dele, ass }); }
      for (let i = 0; i < eles; i++) ev.push({ m: minuto(i >= n90[1]), nos: false });
      if (!esc.titular && !esc.naoEntra) ev.push({ m: entra, entra: true });
      ev.sort((x, y) => x.m - y.m || (x.entra ? -1 : 1));
      const res = Math.sign(nos - eles), defesa = pos === 'GK' || pos === 'DEF';
      const dn = (Math.random() + Math.random() + Math.random() - 1.5) * 0.6 + 0.75 * g + 0.4 * a + (dfS ? (dfS - 3.6) * 0.12 : 0) + res * 0.3 + (defesa ? (eles === 0 ? 0.5 : -0.15 * Math.max(0, eles - 1)) : 0);
      const nota = r1(clampN(clampN(notaM, 5.5, 8) * minFrac + 6.2 * (1 - minFrac) + dn * Math.max(0.5, minFrac), 4, 10));
      const chutes = g + Math.floor(Math.random() * (pos === 'FWD' ? 4 : pos === 'MID' ? 3 : 2) * minFrac);
      let pen = null;                                                      // mata-mata empatado: os pênaltis já saem aqui (a regra do registrarJogo: na continental, só na final ou no agregado da volta)
      if (pedePenaltis(T0, v, nosso, nos, eles)) pen = penaltis(nosso, adv);   // (8.1.14)
      return { placar: [nos, eles], gols: g, nota, estatisticas: { assist: a, chutes, golTipos: [], defesas: dfS }, penaltis: pen, prorrogacao: pror, expulso: false, lesao: null, simulado: true, eventos: ev };
    }
    // a tela da simulação: o relógio corre de 0 a 90 em uns 7 s, o placar sobe a cada gol e os lances aparecem na lista (Pular vai direto
    //   para o fim; Continuar só aparece no fim). Tudo dentro da caixa (a lista rola por dentro), botões de 44 px.
    function telaSimulacao(v, jn, esc, r) {
      cssSb();
      if (!document.getElementById('sbSimCss')) { const st = document.createElement('style'); st.id = 'sbSimCss';
        st.textContent = '.sbSim{z-index:60}.sbSim .sbCaixa{width:min(640px,100%);max-height:100%;overflow:hidden}.sbSim .sbVs{flex:none}.sbSim .rel{flex:none;text-align:center;font:700 13px/1.2 var(--font-display,monospace);color:#f2c230;letter-spacing:.06em}'
          + '.sbSim .sbSimBar{position:static;flex:none;height:8px;background:#000;border:2px solid #3a2c1e}.sbSim .sbSimBar i{display:block;height:100%;width:0;background:#f2c230}'
          + '.sbSim ul{flex:1 1 auto;min-height:0;overflow-y:auto;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:3px}.sbSim li{font:600 12px/1.3 var(--font-body,monospace);padding:3px 8px;background:#2a2018;border-left:4px solid #6a5a48}'
          + '.sbSim li.nos{border-left-color:#3fa36a}.sbSim li.eles{border-left-color:#c8352b}.sbSim li.eu{background:#3a3010;border-left-color:#f2c230;color:#fff4c8}.sbSim .sbBtns{flex:none}.sbSim .sbBtn{height:44px}';
        document.head.appendChild(st); }
      return new Promise((ok) => {
        const P = pro(), nosso = P.clube, casa = jn.c === nosso, sig = (k) => (TIME_DE[k] ? TIME_DE[k].sigla : ''), el = document.createElement('div'); el.className = 'sbTela sbSim';
        const lado = (k) => '<div class="sbLado"><img src="' + urlArte(k) + '" alt=""><b>' + escH(nomeT(k)) + '</b></div>';
        el.innerHTML = '<div class="sbCaixa"><div class="sbComp">' + escH(nomeComp(temp(), v)) + ' · ' + escH(T('Simulação')) + '</div>'
          + '<div class="sbVs">' + lado(jn.c) + '<span class="sbPlacar">0 x 0</span>' + lado(jn.f) + '</div><div class="rel">0\'</div><div class="sbSimBar"><i></i></div><ul></ul>'
          + '<div class="sbBtns"><button type="button" class="sbBtn sec" data-p="1">' + escH(T('Pular')) + '</button></div></div>';
        (document.getElementById('raizJogo') || document.body).appendChild(el);
        const pl = el.querySelector('.sbPlacar'), rel = el.querySelector('.rel'), bar = el.querySelector('.sbSimBar i'), ul = el.querySelector('ul'), bts = el.querySelector('.sbBtns');
        const ev = r.eventos || [], nomeEu = nomeJ(); let i = 0, gc = 0, gf = 0, fim = false, t0 = performance.now(), iv = 0;
        const linha = (e) => {
          const li = document.createElement('li'), quem = e.nos ? nosso : casa ? jn.f : jn.c;
          if (e.entra) { li.textContent = Tf('{0}\' · Você entra em campo', e.m); li.className = 'eu'; }
          else { li.className = e.nos ? (e.eu || e.ass ? 'nos eu' : 'nos') : 'eles'; li.textContent = e.m + '\' · ' + Tf('Gol do {0}', sig(quem)) + (e.eu ? ' · ' + Tf('{0} marca!', nomeEu) : e.ass ? ' · ' + Tf('assistência de {0}', nomeEu) : ''); }
          ul.appendChild(li); ul.scrollTop = ul.scrollHeight;
          if (!e.entra) { const daCasa = e.nos ? casa : !casa; if (daCasa) gc++; else gf++; pl.textContent = gc + ' x ' + gf; }
        };
        const acabar = () => {
          if (fim) return; fim = true; clearInterval(iv); while (i < ev.length) linha(ev[i++]); rel.textContent = T('Fim de jogo'); bar.style.width = '100%';
          if (r.prorrogacao) { const lp = document.createElement('li'); lp.textContent = T('Depois da prorrogação.'); ul.appendChild(lp); }   // (9.10.0)
          if (r.penaltis) { const lp = document.createElement('li'); lp.textContent = Tf('Pênaltis: {0} x {1}', casa ? r.penaltis[0] : r.penaltis[1], casa ? r.penaltis[1] : r.penaltis[0]); ul.appendChild(lp); }   // (o placar da casa primeiro, como no pós-jogo)
          const li = document.createElement('li'); li.className = 'eu'; li.textContent = esc.fora ? T('Fora do jogo') : esc.naoEntra ? T('Ficou no banco o jogo inteiro') : Tf('Sua nota: {0}', r.nota.toFixed(1)); ul.appendChild(li); ul.scrollTop = ul.scrollHeight;   // (8.1.1) quem não entrou não tem nota   // (8.1.2) a linha "Sua nota" não aparecia: o comando que a põe na lista tinha ficado dentro do comentário
          bts.innerHTML = '<button type="button" class="sbBtn" data-c="1">' + escH(T('Continuar')) + '</button>';
          bts.querySelector('[data-c]').onclick = async (e2) => { e2.currentTarget.disabled = true; try { await api.preto(true, 250); } catch (er) { /* nada */ } el.remove(); ok(r); };
        };
        bts.querySelector('[data-p]').onclick = acabar;
        const mF = r.prorrogacao ? 120 : 90; iv = setInterval(() => { const m = Math.min(mF, Math.floor((performance.now() - t0) / 7000 * 90)); rel.textContent = m + '\''; bar.style.width = (m / mF * 100) + '%'; while (i < ev.length && ev[i].m <= m) linha(ev[i++]); if (m >= mF) acabar(); }, 100);
        try { api.preto(false, 300); } catch (e) { /* nada */ }
      });
    }
    async function telaEnfrentamento(v, jn, esc, preparar) {
      cssSb(); cssEnf();
      const P = pro(), nosso = P.clube, adv = jn.c === nosso ? jn.f : jn.c, casa = jn.c === nosso, T0 = temp();
      let Lt = null; try { const LV = await Fases.carregar('livre'); Lt = LV && LV._t; if (Lt && (Lt.prepararLeve || Lt.preparar)) await (Lt.prepararLeve || Lt.preparar)(); } catch (e) { Lt = null; }   // (8.0.32) só os times (o resto do livre.js não é usado aqui)
      let kits = { [nosso]: 0, [adv]: 0 }; try { if (Lt) kits = Lt.kitsAuto(nosso, adv, casa); } catch (e) { /* o 1 de cada */ }
      const unis = (k) => { try { return Lt ? Lt.unisDe(k) : null; } catch (e) { return null; } };
      const arr = () => [kits[nosso] | 0, kits[adv] | 0];
      const kitsHtml = (k) => { const U = unis(k); if (!U || !Lt) return ''; return U.map((u, i) => '<button type="button" class="sbKit' + (kits[k] === i ? ' on' : '') + '" data-kit="' + escH(k) + ':' + i + '" aria-pressed="' + (kits[k] === i) + '" aria-label="' + escH(nomeT(k) + ' · ' + Tf('Uniforme {0}', i + 1)) + '">' + Lt.svgCamisa(u) + '<small>' + (i + 1) + '</small></button>').join(''); };
      const ld = (k, etq, lado) => '<div class="ld ' + lado + '"><img src="' + urlArte(k) + '" alt=""><b>' + escH(nomeT(k)) + '</b><small>' + escH(etq) + '</small></div>';
      const nmE = sedeMundial(T0, v, jn), contN = (k) => { try { return T(MUg.MCL.CONT_NOME[MUg.confDe(MUg.paisDe(k))]); } catch (e) { return ''; } };   // (9.4.0) no Mundial de clubes o campo é neutro: no lugar de CASA e FORA, o continente de cada um
      const el = document.createElement('div'); el.className = 'sbTela sbEnf';
      el.innerHTML = '<div class="sbCaixa"><div class="sbComp">' + escH(nomeComp(T0, v)) + ' · ' + escH(T(DIAS[semanaDe(v.dia)])) + ' ' + escH(fmt(v.h)) + '</div>'
        + linhaIda(v, jn) + '<div class="sbPalco"><canvas></canvas>' + ld(jn.c, nmE ? contN(jn.c) : T('CASA'), 'a') + ld(jn.f, nmE ? contN(jn.f) : T('FORA'), 'b') + '<div class="xx">' + escH(TIME_DE[jn.c].sigla + '  X  ' + TIME_DE[jn.f].sigla) + '</div></div>'
        + (Lt ? '<div class="sbKitsL"><div class="k a">' + kitsHtml(jn.c) + '</div><span>' + escH(T('Uniformes')) + '</span><div class="k b">' + kitsHtml(jn.f) + '</div></div>' : '')
        + '<div class="sbBtns"><button type="button" class="sbBtn" data-ir="1" aria-busy="true"><span class="lb">' + escH(esc.titular ? T('Jogar') : T('Ir para o banco')) + '</span><span class="bz">' + escH(T('Preparando a partida')) + '</span></button><button type="button" class="sbBtn sec" data-sim="1">' + escH(T('Simular (anúncio de 15 s)')) + '</button></div><div class="sbAvisoCar" aria-live="polite"></div></div>';   /* (8.0.53) enquanto monta, o botão diz que está preparando, com a faixa andando (a animação é do navegador: continua mesmo com o jogo ocupado) */
      (document.getElementById('raizJogo') || document.body).appendChild(el);
      const voce = { nome: nomeJ(), numero: numJ(), aparencia: Object.assign({}, api.aparenciaNaPartida(), { nomeCamisa: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || '' }) };
      const mPalco = () => ({ a: nosso, b: adv, casa, S: null, cfg: { pos: posJ() }, voce, uni: { a: (unis(nosso) || [])[kits[nosso]] || null, b: (unis(adv) || [])[kits[adv]] || null } });
      let palco = null; const abrirPalco = () => { try { if (palco) palco.parar(); const cv = el.querySelector('.sbPalco canvas'), novo = cv.cloneNode(); cv.replaceWith(novo); palco = Lt ? Lt.encarada(novo, mPalco()) : null; } catch (e) { console.warn('[Brasileirão] enfrentamento:', e); palco = null; } };
      abrirPalco();
      await api.preto(false, 300);
      const soltar = () => { try { if (typeof pausarRender === 'function') pausarRender(false); } catch (e) { /* nada */ } };
      try { if (typeof pausarRender === 'function') pausarRender(true); } catch (e) { /* nada */ }   // (8.0.17, revisão de desempenho) a tela é opaca: o estádio atrás dela não precisa ser desenhado
      // a montagem por trás: depois que a tela já pintou e o palco começou a se mexer
      let montado = null, montando = false;
      const aquecer = () => { try { if (typeof renderer !== 'undefined' && renderer.compile && typeof scene !== 'undefined' && typeof camera !== 'undefined') renderer.compile(scene, camera); } catch (e) { /* nada */ } };   // (8.0.53) os shaders do estádio e dos jogadores são preparados AQUI, por trás da tela (antes travava o primeiro quadro da abertura)
      const montar = async () => { montando = true; await esperarPintar(); await api.esperar(350); try { preparar(arr()); montado = String(arr()); aquecer(); } catch (e) { console.error('[Brasileirão] montar a partida:', e); montado = 'erro'; } montando = false; const b = el.querySelector('[data-ir]'); if (b) b.setAttribute('aria-busy', 'false'); };
      let pM = montar(), tKit = null;
      // (8.0.32) trocou o uniforme: a partida é montada de novo LOGO (0,9 s depois do último toque), por trás desta tela; antes era só no
      //   "Jogar", e o jogador esperava a montagem inteira depois de escolher
      const remontar = async () => { if (String(arr()) === montado) return; montando = true; const b0 = el.querySelector('[data-ir]'); if (b0) b0.setAttribute('aria-busy', 'true'); await esperarPintar(); try { preparar(arr()); montado = String(arr()); aquecer(); } catch (e) { console.error('[Brasileirão] montar a partida:', e); montado = 'erro'; } montando = false; if (b0) b0.setAttribute('aria-busy', 'false'); };
      const pedirRemontar = () => { clearTimeout(tKit); tKit = setTimeout(() => { pM = pM.then(remontar); }, 900); };
      for (const b of el.querySelectorAll('[data-kit]')) b.onclick = () => { const [k, n] = b.dataset.kit.split(':'); kits[k] = Number(n); for (const x of el.querySelectorAll('[data-kit]')) { const [k2, n2] = x.dataset.kit.split(':'); const on = kits[k2] === Number(n2); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); } abrirPalco(); pedirRemontar(); };
      let simular = false;
      await new Promise((ok) => { const b = el.querySelector('[data-ir]'); b.onclick = () => { b.disabled = true; ok(); };
        const bs = el.querySelector('[data-sim]'); if (bs) bs.onclick = async () => {   // (8.0.54) simular: o anúncio de 15 s (opcional) por cima desta tela; fechou antes do fim, volta para cá
          if (bs.disabled || b.disabled) return; bs.disabled = true; el.style.visibility = 'hidden'; let visto = false;
          try { visto = typeof Anuncios !== 'undefined' && !!(await Anuncios.filme(15, { nome: 'simular-partida', tit: T('Simular a partida'), txt: T('Assista até o fim para simular a partida.'), fim: T('Pronto! Simulando a partida.') })); } catch (e) { console.warn('[Brasileirão] anúncio da simulação:', e); visto = false; }
          el.style.visibility = ''; bs.disabled = false; if (visto && !b.disabled) { simular = true; b.disabled = true; bs.disabled = true; ok(); } };
      });
      if (simular) { clearTimeout(tKit); await pM; return { kits: arr(), simular: true, fechar: async () => { try { await api.preto(true, 250); } finally { soltar(); try { if (palco) palco.parar(); } catch (e) { /* nada */ } el.remove(); } } }; }   // (8.0.54) a partida montada por trás não é usada (quem chamou aborta)
      clearTimeout(tKit); if (montado !== 'erro' && montado !== null && String(arr()) !== montado) pM = pM.then(remontar);
      { const b = el.querySelector('[data-ir]'), av = el.querySelector('.sbAvisoCar'); if (montando || (montado !== 'erro' && String(arr()) !== montado)) { if (b) b.setAttribute('aria-busy', 'true'); if (av) av.textContent = T('Entrando em campo, só um instante'); for (const x of el.querySelectorAll('[data-kit]')) x.disabled = true; await esperarPintar(); } }   // (8.0.53) tocou antes de terminar: fica claro que está carregando (e os uniformes travam, para não remontar de novo)   // (8.0.32) tocou no Jogar logo depois de trocar
      await pM;
      return { kits: arr(), fechar: async () => { try { await api.preto(true, 250); } finally { soltar(); try { if (palco) palco.parar(); } catch (e) { /* nada */ } el.remove(); } } };   // (8.0.32) o preto era 400 ms
    }
    // ---- O BANCO: o estádio de verdade, a câmera nos reservas (o jogador sentado entre eles), o placar correndo em cima e (8.0.17) os
    //   LANCES narrados (ataque, chute de longe, escanteio, falta, pênalti, cartão) com as reações do banco: tenso no ataque, as mãos na
    //   cabeça no quase, de pé comemorando o gol, cabeça baixa no gol sofrido, reclamando do cartão. Entre os lances o jogo acelera.
    function prepararBanco(v, jn, kits) {                               // por trás da tela de enfrentamento (a parte pesada)
      const cfg = cfgJogo(v, jn, { duracao: DUR_JOGO }); cfg.kits = kits; if (M.bancoMontado) cfg.mesmoEstadio = true; M.bancoMontado = true;   // (8.0.53) idem no banco
      const semApito0 = window.__semApito; window.__semApito = true;
      try { montarPartida(cfg); kickoff(0); } finally { window.__semApito = semApito0; window.__apitoPendente = false; }   // (8.2.0) a saída de bola apitava com a tela preta, entre uma cena e outra
      G.state = 'menu'; snapCamera();
      let eu = null;
      try {
        const i = reservasBanco.findIndex((x) => x.team === 0 && x.assento === 2);
        if (i >= 0) { descartarBoneco(reservasBanco[i].mesh.raiz); reservasBanco.splice(i, 1); }
        const a = assentoBanco(0, 2), ap = api.aparenciaNaPartida();
        eu = { team: 0, j: ap, assento: 2, saiu: true, mesh: bonecoDoBanco(PARTIDA, 0, Object.assign({ nome: nomeJ(), nomeCamisa: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || '' }, ap), posJ(), numJ(), true), x: a.x, z: a.z, ang: Math.PI / 2, sentado: 1, pose: 'joelhos', anim: 0, fase: Math.random() * 6 };
        reservasBanco.push(eu);
        if (eu.mesh.etiqueta) eu.mesh.etiqueta.visible = true;            // o nome em cima: dá para achar o jogador no meio dos reservas
      } catch (e) { console.warn('[Brasileirão B] banco:', e); }
      BANCO_REACAO.r = ['sentado', 'sentado']; BANCO_REACAO.t0 = performance.now() / 1000;
      for (const d of reservasBanco) { const q = assentoBanco(d.team, d.assento); d.x = q.x; d.z = q.z; }   // (os lugares mais espaçados da cena)
      return { kits, eu };
    }
    function desmontarBanco(B) {
      BANCO_REACAO.r = null;
      if (B && B.eu) { try { const i = reservasBanco.indexOf(B.eu); if (i >= 0) { descartarBoneco(B.eu.mesh.raiz); reservasBanco.splice(i, 1); } } catch (e) { /* nada */ } }
    }
    // o aviso da substituição, por cima da tela preta, enquanto a partida de verdade é montada
    function avisoTroca(entra) {
      const el = document.createElement('div'); el.className = 'sbTela'; el.style.zIndex = '120'; el.style.background = '#000';
      el.innerHTML = '<div class="sbCaixa" style="width:min(420px,100%);text-align:center"><div class="sbComp">' + escH(T('Substituição')) + '</div><p style="margin:0;font-size:13px">' + escH(Tf('Substituição: você entra aos {0}\'!', entra)) + '</p></div>';
      (document.getElementById('raizJogo') || document.body).appendChild(el); return el;
    }
    async function rodarBanco(B, v, jn, entra, o) {   // (8.1.1) o = { fim: true (ele não entra: o jogo inteiro no banco), prev: o minuto que o técnico tinha falado }
      o = o || {};
      cssSb();
      const P = pro(), nosso = P.clube, casa = jn.c === nosso, ladoNosso = casa ? 0 : 1;
      const a = assentoBanco(0, 2), noBanco = new Set(reservasBanco.map((x) => x.mesh));
      const cam = { zoom: 0 };   // (a câmera um pouco mais aberta: os cinco cabem com o espaço novo)
      GANCHO_RENDER = () => {
        for (const A of ATLETAS) A.raiz.visible = noBanco.has(A);
        ball.mesh.visible = ball.shadow.visible = false; userRing.visible = targetRing.visible = dribbleRing.visible = aimArrow.visible = false;
        const t = performance.now() / 1000, z = cam.zoom;
        camera.position.set(a.x + 0.8 - z * 0.5 + Math.sin(t * 0.15) * 0.3, 1.55 - z * 0.1, a.z + 5.6 - z * 1.7); camera.lookAt(a.x - 0.1, 0.62, a.z);   // (8.1.1, pedido do Herick) o placar foi para baixo e a câmera mira mais baixo: os rostos ficam livres
      };
      const reage = (r0, r1) => { BANCO_REACAO.r = [r0, r1]; BANCO_REACAO.t0 = performance.now() / 1000; };
      // o placar: lances por minuto pela força dos dois times (o nosso sem o jogador); o gol é um dos desfechos do lance
      const el = document.createElement('div'); el.className = 'sbTicker';
      const sig = (k) => TIME_DE[k].sigla, img = (k) => '<img src="' + urlArte(k) + '" alt="">';
      el.innerHTML = '<div class="t1"><span>' + img(jn.c) + ' ' + escH(sig(jn.c)) + '</span><span class="pl">0 x 0</span><span>' + escH(sig(jn.f)) + ' ' + img(jn.f) + '</span><span class="mn">0\'</span></div><div class="t2">' + escH(T('Você está no banco. Acompanhe o jogo...')) + '</div><div class="t3"></div>'
        ;   // (8.1.1, pedido do Herick) sem o botão de pular para a entrada: o banco é assistido até o técnico chamar (ou até o apito final)
      (document.getElementById('raizJogo') || document.body).appendChild(el);
      const pular = false;
      await api.preto(false, 500);
      const pc = poder(jn.c, jn.c === nosso ? 0.95 : 1), pf = poder(jn.f, jn.f === nosso ? 0.95 : 1);
      const lg = [lambda(pc.at, pf.df, true) / 90, lambda(pf.at, pc.df, false) / 90];      // gols por minuto (casa, fora)
      const pl = [0, 0], t2 = el.querySelector('.t2'), t3 = el.querySelector('.t3'), plE = el.querySelector('.pl'), mnE = el.querySelector('.mn');
      const autor = (k) => { const t = TIME_DE[k]; if (t.pequeno) return ''; const L = elencoB(t).slice(0, 11); return sorteiaPeso(L, (x) => PESO_GOL[x.pos] * Math.pow((x.hab.finalizacao || 5) / 7, 2)).nome; };
      const esp = (ms) => (pular ? Promise.resolve() : api.esperar(ms));
      // quem reage: o lado 0/1 do lance (casa/fora) visto pelo time do banco (time 0 do motor = o nosso)
      const R = (bom, ruim, lado) => (lado === ladoNosso ? reage(bom, ruim) : reage(ruim, bom));
      const LANCES = [['ataque', 0.42], ['longe', 0.2], ['escanteio', 0.16], ['falta', 0.14], ['penalti', 0.08]];
      const sorteia = () => { let x = Math.random(); for (const [k, p] of LANCES) { if ((x -= p) <= 0) return k; } return 'ataque'; };
      async function lance(m, lado) {
        const k = lado ? jn.f : jn.c, nm = nomeT(k), tipo = sorteia(), pGol = Math.min(0.85, CHANCE_MIN / 1.096 * (tipo === 'longe' ? 0.6 : tipo === 'penalti' ? 3.2 : 1));   // (1,096: a média do modificador pelos pesos dos lances, para a média de gols ficar a do lambda)
        const abre = { ataque: Tf('{0} no ataque...', nm), longe: Tf('{0} arrisca de longe...', nm), escanteio: Tf('Escanteio para {0}...', nm), falta: Tf('Falta perigosa para {0}...', nm), penalti: Tf('Pênalti para {0}!', nm) }[tipo];
        t2.textContent = m + '\' · ' + abre; t3.textContent = ''; R('tenso', 'tenso', lado); cam.zoom = 0.4;
        await esp(tipo === 'penalti' ? 1500 : 1150);
        const x = Math.random(), gol = x < pGol;
        if (gol) {
          pl[lado]++; plE.textContent = pl[0] + ' x ' + pl[1]; const n = autor(k);
          const txt = tipo === 'longe' || Math.random() < 0.18 ? T('GOLAÇO!') : tipo === 'penalti' && Math.random() < 0.25 ? T('Cavadinha... GOL!') : T('GOOOL!');
          t3.textContent = txt + ' ' + nm + (n ? ' (' + n + ')' : ''); R('gol', 'triste', lado); cam.zoom = 1;
          try { if (typeof Som !== 'undefined' && Som.apito) Som.apito(); } catch (e) { /* nada */ }
          await esp(2600);
        } else {
          const y = Math.random(), sai = tipo === 'penalti' ? (y < 0.55 ? T('O goleiro defendeu o pênalti!') : T('Perdeu o pênalti! Para fora.')) : y < 0.38 ? T('DEFESA DO GOLEIRO!') : y < 0.58 ? T('NA TRAVE!') : y < 0.82 ? T('ERROU! Para fora.') : T('A zaga afastou.');
          t3.textContent = sai; const quase = y >= 0.38 && y < 0.58; R(quase || tipo === 'penalti' ? 'quase' : 'tenso', quase || tipo === 'penalti' ? 'aplaude' : 'sentado', lado);
          await esp(quase ? 1900 : 1400);
        }
        cam.zoom = 0; reage('sentado', 'sentado');
      }
      const T0b = temp(), nosEles = () => (casa ? [pl[0], pl[1]] : [pl[1], pl[0]]); let fimM = entra, pro120 = false;   // (9.10.0) o jogo inteiro no banco também pode ir para a prorrogação
      for (let m = 1; m <= fimM && !pular; m++) {
        await esp(70);
        mnE.textContent = m + '\'';
        for (const lado of [0, 1]) if (!pular && Math.random() < lg[lado] * CHANCES_GOL) await lance(m, lado);   // um lance a cada 4 ou 5 gols esperados
        if (!pular && Math.random() < 0.012) { const lado = Math.random() < 0.5 ? 0 : 1, k = lado ? jn.f : jn.c; t2.textContent = m + '\' · ' + Tf('Cartão amarelo para {0}.', nomeT(k)); t3.textContent = ''; R('reclama', 'aplaude', lado); await esp(1500); reage('sentado', 'sentado'); }
        if (m === 45 && !pular) { t2.textContent = T('Fim do primeiro tempo.'); t3.textContent = ''; await esp(900); t2.textContent = T('Começa o segundo tempo.'); await esp(600); }
        if (o.fim && m === 90 && empataMata(T0b, v, nosso, nosEles()[0], nosEles()[1]) && temProrroga(T0b, v, jn.g)) { fimM = 120; pro120 = true; t2.textContent = '90\' · ' + T('Fim do tempo normal') + '. ' + T('Começa a prorrogação') + '.'; t3.textContent = ''; reage('sentado', 'sentado'); await esp(2000); }   // (9.10.0)
        if (m === 105 && !pular) { t2.textContent = '105\' · ' + T('Começa o 2º tempo da prorrogação') + '.'; t3.textContent = ''; await esp(1100); }
        if (o.fim && o.prev && m === o.prev) { t2.textContent = m + '\' · ' + T('O técnico olhou para o banco... e chamou outro jogador.'); t3.textContent = ''; reage('sentado', 'sentado'); await esp(1900); }   // (8.1.1) a troca que era dele foi para outro
      }
      if (o.fim) {                                                     // (8.1.1) o apito final com ele no banco
        reage('sentado', 'sentado'); t2.textContent = fimM + '\' · ' + T('Fim de jogo. Você não saiu do banco.'); t3.textContent = '';
        await api.esperar(2600); await api.preto(true, 600);
        el.remove(); GANCHO_RENDER = null; desmontarBanco(B);
        return { placar: nosEles(), min: 0, naoEntrou: true, pr: pro120 };
      }
      if (pular) {                                                     // pulou: os lances que faltavam, só no placar
        const m0 = parseInt(mnE.textContent, 10) || 0; for (let m = m0 + 1; m <= entra; m++) for (const lado of [0, 1]) if (Math.random() < lg[lado]) pl[lado]++;
        plE.textContent = pl[0] + ' x ' + pl[1]; mnE.textContent = entra + '\'';
      }
      reage('aplaude', 'sentado'); t2.textContent = Tf('{0}\' — O técnico te chamou: você vai entrar!', entra); t3.textContent = '';
      await api.esperar(1500);
      await api.preto(true, 600);
      el.remove(); GANCHO_RENDER = null; desmontarBanco(B);
      // o placar no ponto de vista do nosso time (time 0 no motor)
      return { placar: casa ? [pl[0], pl[1]] : [pl[1], pl[0]], min: entra };
    }
    const CHANCES_GOL = 4.5, CHANCE_MIN = 1 / CHANCES_GOL;              // lances por gol esperado (o gol sai em ~1 de cada 4,5 lances)
    // ---- (8.0.17, pedido do Herick) A CONVERSA COM O TÉCNICO depois do jogo, tipo 'numero'
    //   (a camisa com o número favorito) ou 'capitao' (a faixa). A tela começa e termina preta (o dia de jogo segue igual depois).
    //   (8.4.2, pedido do Herick) as duas agora acontecem no VESTIÁRIO, com o time (vestDepois.js). Na beira do campo ficou só a conversa que vem
    //   de fora (tipo = função: saida.js). resu: 'v', 'e' ou 'd' (o jogo que acabou).
    async function cenaTecnico(tipo, v, jn, sairDaCidade, resu) {
      const P = pro(), t = TIME_DE[P.clube], adv = jn.c === P.clube ? jn.f : jn.c, fav = favJ(), femT = /^(Dona|Doña|Ms\.|Madame|Frau|Signora) /.test(t.tecnico);
      if (sairDaCidade !== false) api.sairParaPartida();   // chamar de novo com a cidade já guardada trocava S.visCidade pelo estádio (a cidade sumia na volta)
      const cfg = cfgJogo(v, { c: P.clube, f: adv }, {}); cfg.horario = 'dia'; cfg.clima = 'seco';
      const semApito0 = window.__semApito; window.__semApito = true;
      try { montarPartida(cfg); kickoff(0); } finally { window.__semApito = semApito0; window.__apitoPendente = false; }   // (8.2.0) a saída de bola apitava com a tela preta, entre uma cena e outra
      G.state = 'menu'; snapCamera();
      if (tipo && tipo.falas) {                                          // (8.18.0) uma conversa dos espectros, na sala de verdade, com quem jogou (vestDepois.js: conversa). Devolve { op, colega } ou { semColega } ou null
        try { const VD = await Fases.carregar('vestDepois'); return await VD.conversa(Object.assign({ res: resu || 'e', escudo: urlArte(P.clube), nome: nomeJ(), femT, voz: vozJ(), abrir: () => api.preto(false, 400), fechar: () => api.preto(true, 300) }, tipo)); }
        catch (e) { console.warn('[Brasileirão] conversa no vestiário:', e); GANCHO_RENDER = null; document.body.classList.remove('vestDepois'); return null; }
      }
      if (typeof tipo === 'string') {
        const num = tipo === 'numero', vestir = () => { if (num) P.numFav = true; else P.capitao = true; gravar(); };
        try {
          const VD = await Fases.carregar('vestDepois');
          const q = await VD.rodar({ tipo, num: num ? fav : numJ(), res: resu || 'e', escudo: urlArte(P.clube), nome: nomeJ(), nomeCamisa: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || nomeJ(), femT, voz: vozJ(), aoVestir: vestir, abrir: () => api.preto(false, 400), fechar: () => api.preto(true, 300) });
          mudarConf([1, 2, -1][q.op] || 0, num ? 'a camisa nova' : 'a faixa de capitão');
          try { Espectros.mover('humilde', [1, 4, -4][q.op], num ? 'a camisa nova' : 'a faixa'); if (q.op === 2) Espectros.mover('confiante', 3, 'a camisa nova'); } catch (e) { /* nada */ }
          gravar();
        } catch (e) { console.warn('[Brasileirão] vestiário depois do jogo:', e); vestir(); GANCHO_RENDER = null; }
        return;
      }
      const a = assentoBanco(0, 2), X = a.x, Z = a.z + 2.6, ap = api.aparenciaNaPartida(), base = { nome: nomeJ(), nomeCamisa: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nomeCamisa) || '' };
      const fazerEu = (num, cap) => { const m = bonecoDoBanco(PARTIDA, 0, Object.assign({}, base, ap, { capitao: cap }), posJ(), num, true); m.raiz.position.set(X + 0.85, 0, Z); m.raiz.rotation.y = Math.PI + 0.45; return m; };   // um pouco virados para a câmera
      let eu = fazerEu(numJ(), !!P.capitao);
      let tec = null;
      try { const obj = PARTIDA.timesObj[0]; tec = bonecoTecnico(PARTIDA.tecnicos[0], Object.assign({}, obj, { uniforme: PARTIDA.uniformes ? PARTIDA.uniformes[0] : obj.uniforme })); tec.etiqueta.visible = false; ATLETAS.delete(tec); scene.add(tec.raiz); tec.raiz.position.set(X - 0.85, 0, Z); tec.raiz.rotation.y = -0.45; } catch (e) { tec = null; }   // (8.4.2) o mesmo boneco da beira do campo
      document.body.classList.add('vestDepois'); if (!document.getElementById('vestDepoisCss')) { const st = document.createElement('style'); st.id = 'vestDepoisCss'; st.textContent = 'body.vestDepois #hud,body.vestDepois #touch{visibility:hidden!important}'; document.head.appendChild(st); }   // (8.4.2) sem o placar, o relógio e o direcional da partida
      const C = { fala: null, cam: 'lado', t0: performance.now() / 1000 }, sk = document.getElementById('skipBtn'); if (sk) sk.style.visibility = 'hidden';   // a conversa não se pula (o #cenaPular nasce na 1a fala: escondido a cada quadro no gancho; o Cena só mexe em hidden)
      try {
      GANCHO_RENDER = () => {
        for (const A of ATLETAS) if (A !== eu && A !== tec) A.raiz.visible = false;
        for (const q of tecnicos) if (q.mesh) q.mesh.raiz.visible = false;
        ball.mesh.visible = ball.shadow.visible = false; userRing.visible = targetRing.visible = dribbleRing.visible = aimArrow.visible = false;
        { const cp = document.getElementById('cenaPular'); if (cp && cp.style.visibility !== 'hidden') cp.style.visibility = 'hidden'; }
        const tt = performance.now() / 1000 - C.t0;
        if (tec) { const f = C.fala === 'tec'; tec.bracoD.rotation.z = f ? 0.45 + Math.sin(tt * 5) * 0.25 : 0.1; tec.bracoE.rotation.z = f ? 0.3 + Math.sin(tt * 4 + 1) * 0.15 : 0.1; }
        if (eu) { const f = C.fala === 'eu'; eu.bracoD.rotation.z = f ? 0.35 + Math.sin(tt * 5) * 0.2 : 0.08; eu.bracoE.rotation.z = f ? 0.25 + Math.sin(tt * 4 + 2) * 0.12 : 0.08; }
        if (C.cam === 'costas') { camera.position.set(X + 3.4, 1.65, Z + 0.35); camera.lookAt(X + 0.85, 1.25, Z); }
        else { camera.position.set(X + Math.sin(tt * 0.12) * 0.3, 1.6, Z + 3.4); camera.lookAt(X, 1.35, Z); }
      };
      const tecDiz = async (L) => { C.fala = 'tec'; await Dialogo.mostrar(L, { nome: t.tecnico, voz: femT ? 0 : 1 }); C.fala = null; };
      const euDigo = async (L) => { C.fala = 'eu'; await Dialogo.mostrar(L, { nome: nomeJ(), voz: vozJ() }); C.fala = null; };
      await api.preto(false, 600); await api.esperar(500);
      await tipo({ tecDiz, euDigo, C, femT, tecnico: t.tecnico });         // (8.0.46) a conversa vem de fora (saida.js): o pedido de saída, o empréstimo, a renovação recusada
      gravar();
      await api.preto(true, 700);
      } finally { document.body.classList.remove('vestDepois'); GANCHO_RENDER = null; descartarBoneco(eu.raiz); if (tec) { scene.remove(tec.raiz); descartarBoneco(tec.raiz); } if (sk) sk.style.visibility = ''; const cp = document.getElementById('cenaPular'); if (cp) cp.style.visibility = ''; }
    }
    // (testes antigos) a cena do banco inteira de uma vez, sem a tela de enfrentamento
    async function assistirDoBanco(v, jn, entra, o) { const B = prepararBanco(v, jn, null); return rodarBanco(B, v, jn, entra, o); }
    // (8.0.46, pedido do Herick: "deixando claro se a nossa popularidade está subindo ou descendo") a linha da popularidade no pós-jogo
    function famaHtml() {
      let I = null; try { I = fama.info(); } catch (e) { I = null; } if (!I) return '';
      const h = I.hoje, cor = h > 0 ? '#2f7a3a' : h < 0 ? '#a8321e' : '#6b6f78', sinal = (h > 0 ? '+' : '') + String(h).replace('.', ',');
      const txt = h > 0 ? Tf('Popularidade subindo: {0} hoje ({1} de {2})', sinal, String(I.v).replace('.', ','), I.teto) : h < 0 ? Tf('Popularidade caindo: {0} hoje ({1} de {2})', sinal, String(I.v).replace('.', ','), I.teto) : Tf('Popularidade estável ({0} de {1})', String(I.v).replace('.', ','), I.teto);
      return '<p style="color:' + cor + ';font-weight:700">' + escH(txt) + '</p><p>' + escH(Tf('{0} seguidores · {1}', I.segTxt, I.nome)) + '</p>';
    }
    function telaPosJogo(R) {
      cssSb();
      return new Promise((ok) => {
        const T0 = temp(), P = pro(), v = R.v, nosso = P.clube;
        const gc = R.casa ? R.nos : R.eles, gf = R.casa ? R.eles : R.nos;
        let outros = '';
        if (v.comp === 'liga') {
          const div = garantirLiga(T0).divNosso, K = T0.times[div];
          outros = jogosDaRod(T0, div, v.r).filter((g) => !(K[g[0]] === nosso || K[g[1]] === nosso)).map((g) => '<li><span>' + escH(TIME_DE[K[g[0]]].sigla + ' ' + g[2] + ' x ' + g[3] + ' ' + TIME_DE[K[g[1]]].sigla) + '</span></li>').join('');
          const cl = classificacao(T0, div), me = cl.find((x) => x.k === nosso), pos = me.ps;
          outros = '<div class="sbCard"><h4>' + escH(Tf('A rodada · {0}º lugar ({1} pts)', pos, me.p)) + '</h4><ul class="sbLista duas">' + outros + '</ul></div>';
        } else {
          const C = T0.copas[v.comp];
          outros = '<div class="sbCard"><h4>' + escH(nomeComp(T0, v)) + '</h4><p>' + escH(txtMataMata(T0, v, nosso) ? txtMataMata(T0, v, nosso) : C.campeao ? (C.campeao === nosso ? T('CAMPEÕES!') : Tf('Campeão: {0}', nomeT(C.campeao))) : C.fases[v.fase + 1] && C.fases[v.fase + 1].some((g) => g.c === nosso || g.f === nosso) ? T('Classificados para a próxima fase!') : T('Eliminados da copa.')) + '</p></div>';
        }
        const res = R.venceu ? T('VITÓRIA') : R.empate ? T('EMPATE') : T('DERROTA');
        const tec = clube().tecnico, falaTecGk = (q) => T(q.pd ? 'Pênalti defendido vale por um gol. Hoje valeu o jogo.' : q.sg && q.df >= 4 ? 'Ninguém passou por você hoje. Isso começa aí atrás.' : q.sg ? 'Jogo sem sofrer gol. É assim que se dorme bem.' : q.df >= 6 ? 'Sem você no gol, eu nem queria ver esse placar.' : q.bom ? 'Bom jogo no gol. A defesa inteira joga mais calma com você.' : q.eles >= 4 ? 'Tantas bolas na rede doem em todo mundo. A culpa não é só sua: amanhã a gente arruma a zaga também.' : 'Hoje não foi o seu dia no gol. Esfria a cabeça, que goleiro tem memória curta.');   // (8.14.0)
        const fala = R.esc && R.esc.fora ? T('Hoje você assiste. No próximo eu quero contar com você.') : R.naoEntrou ? Tg('Não foi dessa vez. Fica pronto, que a chance vem.') : R.gk && !R.expulso && !R.semJogo ? falaTecGk(R) : (R.gols | 0) >= 5 ? T('Cinco gols. Eu nunca treinei ninguém que fizesse isso. Obrigado.') : (R.gols | 0) >= 4 ? T('Quatro gols! Hoje você jogou por três.') : R.semJogo ? T('O jogo não aconteceu como devia...') : R.bom ? (R.nota >= 8 ? T('Que jogo! É disso que eu preciso.') : T('Bom jogo. Continua assim.')) : R.expulso ? Tg('Expulso?! Assim você complica o time inteiro.') : Tg('Hoje não foi o seu dia. Treina, cuida do corpo e volta melhor.');
        const el = document.createElement('div'); el.className = 'sbTela';
        el.innerHTML = '<div class="sbCaixa"><div class="sbComp">' + escH(nomeComp(T0, v)) + ' · ' + escH(res) + (R.pr ? ' · ' + escH(T('Depois da prorrogação.').replace(/\.$/, '')) : '') + (R.pen ? ' · ' + escH(Tf('Pênaltis: {0} x {1}', R.casa ? R.pen[0] : R.pen[1], R.casa ? R.pen[1] : R.pen[0])) : '') + '</div>'
          + '<div class="sbVs">' + ladoHtml(R.jn.c, R.jn.c === nosso ? T('NÓS') : '', R.jn.f) + '<span class="sbPlacar">' + gc + ' x ' + gf + '</span>' + ladoHtml(R.jn.f, R.jn.f === nosso ? T('NÓS') : '', R.jn.c) + '</div>'
          + '<div class="sbInfo"><div class="sbCard"><h4>' + escH(T('Sua partida')) + '</h4><p>' + escH(R.naoEntrou ? T('Sem nota') : Tf('Nota {0} · {1} gol(s) · {2} assistência(s)', R.nota.toFixed(1), R.gk ? R.df : R.gols, R.gk ? R.eles : R.ass)) + '</p><p>' + escH(R.esc.titular ? T('Titular, 90 minutos') : R.esc.fora ? T('Fora do jogo') : R.naoEntrou ? T('Ficou no banco o jogo inteiro') : Tf('Entrou aos {0}\' ({1} minutos)', R.esc.entra, R.min)) + '</p>'
          + '<p>' + escH(Tf('{0}: confiança de {1} para {2}', R.bom ? T('Jogo bom') : R.naoEntrou ? T('Não entrou') : T('Jogo abaixo'), R.c0, R.c1)) + '</p>' + barraConf(R.c1) + famaHtml() + '</div>'
          + '<div class="sbCard"><h4>' + escH(T('Pagamento')) + '</h4><ul class="sbLista"><li><span>' + escH(T('Por jogo')) + '</span><span>' + R.pag.base + '</span></li>'
          + '<li><span>' + escH(R.gk ? T('Sem sofrer gol') : Tf('Gols ({0})', R.gols)) + '</span><span>' + R.pag.gol + '</span></li><li><span>' + escH(Tf(R.gk ? 'Defesas ({0})' : 'Assistências ({0})', R.gk ? R.df : R.ass)) + '</span><span>' + R.pag.ass + '</span></li>'
          + '<li><span>' + escH(T('Bônus de vitória')) + '</span><span>' + R.pag.vit + '</span></li><li class="nos"><span>' + escH(T('Total')) + '</span><span>' + R.pag.total + ' ' + escH(T('fakes')) + '</span></li></ul></div></div>'
          + '<div class="sbInfo">' + outros + '<div class="sbCard"><h4>' + escH(tec) + '</h4><p>“' + escH(fala) + '”</p></div></div>'
          + '<button type="button" class="sbBtn">' + escH(T('Voltar para casa ▶')) + '</button></div>';
        (document.getElementById('raizJogo') || document.body).appendChild(el);
        api.preto(false, 300);
        el.querySelector('button').onclick = async () => { el.querySelector('button').disabled = true; await api.preto(true, 400); el.remove(); ok(); };
      });
    }

    // ================================================================ tick, alvos e o que os outros arquivos usam
    // ================================================================ (7.4.6) EMPRESÁRIO, CALENDÁRIO DA TEMPORADA E AS JANELAS
    const hoje = () => dados().dia | 0;
    const dataTxt = (dia) => (typeof Calendario !== 'undefined' ? Calendario.comAno(dados(), dia) : String(dia));
    // a janela de transferências de um dia: 'meio' (junho, a pausa) ou 'fim' (dezembro, as férias) ou null
    const janelaDe = (dia) => { if (typeof Calendario === 'undefined') return null; const m = Calendario.data(dados(), dia).mes, T0 = pro().temporada; if (MUg && T0 && T0.pais && T0.pais !== 'BR') return MUg.janelaTipo(T0.pais, m); return m === 6 ? 'meio' : m === 12 ? 'fim' : null; };   // (8.0.29) na Europa a janela do meio é dezembro e a do fim é junho
    const alcimarOk = () => { try { const vm = S().vizMod; return vm && vm.agenteOk ? vm.agenteOk() : !!(dados().alcimar && dados().alcimar.agente); } catch (e) { return false; } };   // (7.6.23)
    const nomeEmp = (e) => (e && e.id === 6 ? T('Seu Alcimar') : e ? e.nome : '');
    const empAtivo = () => { const E = pro().emp; if (E && E.id === 6) return alcimarOk() ? E : null; return E && hoje() < E.desde + PACOTE_MESES * 30 ? E : null; };
    // o começo (1º de junho ou 1º de dezembro) da janela de um dia, ou da próxima
    function inicioJanela(dia, proxima) {
      const x = Calendario.data(dados(), dia);
      const cands = [x.jan1 - 30, x.jan1 + 150, x.jan1 + 330, x.jan1 + 510];
      if (!proxima) for (const w of cands) if (dia >= w && dia < w + 30) return w;
      return cands.find((w) => w > dia);
    }
    // a janela que o empresário "trabalha": a próxima depois da contratação (ou a de agora, se as propostas ainda não chegaram).
    //   Vale mesmo que o pacote de 5 meses acabe antes dela: ele procurou clubes durante o pacote.
    function alvoDoEmpresario() {
      const J = pro().janela, w = janelaDe(hoje()) ? inicioJanela(hoje()) : null;
      if (w != null && (!J || J.ini == null || inicioJanela(J.ini) !== w || J.etapa === 'aberta')) return w;
      return inicioJanela(hoje(), true);
    }
    const empDaJanela = (w) => { const E = pro().emp; if (!E) return null; if (E.id === 6) return alcimarOk() ? EMP_DE(6) : null; return (hoje() < E.desde + PACOTE_MESES * 30 || E.alvo === w) ? EMP_DE(E.id) : null; };
    async function comTrava(fn) {
      const s = S(), trava = travar();
      try { return await fn(); } finally { clearInterval(trava); if (s.ativo && s.modo === 'cena') api.liberar(); }
    }
    // o contrato de saves antigos (sem fim): vai até a próxima janela de dezembro
    function garantirContrato() {
      const P = pro(), C = P.contrato; if (!C || C.fim) return;
      const x = Calendario.data(dados()); let f = x.jan1 + 330; if (hoje() >= f) f += 360;
      C.fim = f; C.desde = C.desde || (P.contratoDia | 0); C.meses = C.meses || 12;
    }
    // ---- a mensalidade do empresário (mesmo sem dinheiro: fica no vermelho)
    function cobrarEmpresario() {
      const P = pro(), E = P.emp, d = dados(); if (!E || E.id === 6) return;   // (o Seu Alcimar não cobra mensalidade)
      while (E.pagas < PACOTE_MESES && hoje() >= E.prox) {
        const e = EMP_DE(E.id); d.fakes = (d.fakes | 0) - e.preco; E.pagas++; E.prox += 30; E.total = (E.total | 0) + e.preco;
        M.filaMsg.push(['empCobra', { nome: e.nome, preco: e.preco, k: E.pagas, saldo: d.fakes | 0 }]);
        try { api.somDinheiro(); api.mostrarDinheiro(false); api.gastoNaTela(e.preco); } catch (er) { /* sem hud */ }
      }
      if (!E.avisouFim && hoje() >= E.desde + PACOTE_MESES * 30) { E.avisouFim = true; M.filaMsg.push(['empFim', { nome: EMP_DE(E.id).nome }]); }
    }
    // (7.6.23) o Seu Alcimar vira (ou deixa de ser) o empresário do jogador: o vizinho.js chama
    function contratarAlcimar() {
      const P = pro(); if (!P) return;
      if (P.emp && P.emp.id !== 6) (P.empHist = P.empHist || []).push({ id: P.emp.id, desde: P.emp.desde, pagas: P.emp.pagas });
      let alvo = null; try { alvo = alvoDoEmpresario(); } catch (e) { alvo = null; }
      P.emp = { id: 6, desde: hoje(), pagas: 0, prox: hoje(), alvo }; P.empRec = true; gravar();
    }
    function demitirAlcimar() { const P = pro(); if (P && P.emp && P.emp.id === 6) { (P.empHist = P.empHist || []).push({ id: 6, desde: P.emp.desde, pagas: 0 }); P.emp = null; gravar(); } }
    function contratarEmpresario(id) {
      const P = pro(), e = EMP_DE(id); if (!e) return;
      if (P.emp) (P.empHist = P.empHist || []).push({ id: P.emp.id, desde: P.emp.desde, pagas: P.emp.pagas });
      P.emp = { id, desde: hoje(), pagas: 0, prox: hoje(), alvo: alvoDoEmpresario() };
      cobrarEmpresario(); gravar();
    }
    // ---- o desempenho desde a última janela (ou desde a contratação): a nota média mais um pouco pelos gols e assistências
    function desempenhoJanela() {
      const P = pro(), E = P.est || {}, B = P.estJ || {}, j = (E.j | 0) - (B.j | 0);
      if (j < 3) return r1(6 + clampN(((P.conf == null ? CONF0 : P.conf) - 50) / 100, -0.5, 0.5));
      const nota = (E.nota || 0) - (B.nota || 0), nE = numPos(E), nB = numPos(B), g = nE.g - nB.g, a = nE.a - nB.a;
      return r1(clampN(nota / j + Math.min(1.2, g * 0.06 + a * (souGoleiro() ? 0.01 : 0.04)), 4, 10));
    }
    // ---- as PROPOSTAS de uma janela: as que os clubes mandam sozinhos (0 a 2, pelo desempenho e pela personalidade), as que o
    //   empresário consegue (1 a 3) e, se o contrato acaba nesta janela, a renovação com o clube atual
    function gerarPropostasJanela(tipo) {
      const P = pro(), T0 = temp(), d = dados(), e = empDaJanela(inicioJanela(hoje())), score = desempenhoJanela(), pers = personalidade();
      const R = rankingTimes(T0), pos0 = Math.max(0, R.indexOf(P.clube)), usados = new Set([P.clube]), out = [], hum = Espectros.virou('humildeP') ? 0.95 : 1;   // (8.16.0) Muito humilde: não faz leilão, as propostas vêm 5% menores
      const pega = (l) => l[Math.floor(Math.random() * l.length)];
      const escolher = (pMelhor) => {
        let pool = [];
        if (pMelhor > 0 && Math.random() < pMelhor) { const melhores = R.slice(0, pos0).filter((k) => !usados.has(k)); pool = melhores.slice(-8); }
        if (!pool.length) {
          const off = score >= 8 ? [-4, 2] : score >= 7 ? [-2, 4] : score >= 6 ? [0, 6] : [2, 9], sh = pers === 'problematico' ? 3 : pers === 'tranquilo' ? -1 : 0;
          pool = R.filter((k, i) => !usados.has(k) && i >= pos0 + off[0] + sh && i <= pos0 + off[1] + sh);
          if (!pool.length) pool = R.filter((k) => !usados.has(k)).slice(-10);
        }
        const k = pega(pool); usados.add(k); return k;
      };
      const rBR = (k) => { try { const e = MUg.garantirPais('BR', MUg.anoDoDia(hoje())), L = e.times.A.concat(e.times.B).sort((a, b) => forcaNum(b) - forcaNum(a)), i = L.indexOf(k); return i >= 0 ? i : 20; } catch (er) { return 20; } };   // (8.0.29) jogando fora: a posição do clube do Brasil entre os do Brasil
      const oferta = (k, emp) => {
        let r = R.indexOf(k); if (r < 0 && MUg && MUg.paisDe(k) === 'BR') r = rBR(k);
        const m = clampN(0.85 + (score - 6) * 0.12, 0.8, 1.25), kG = 1 - 0.3 * ganancia(), sb = emp ? emp.sal : 0;
        const base = Math.round(tetoSal(tetoProposta((MUg && MUg.paisDe(k) !== 'BR' ? MUg.salarioFora(k) : salarioDoClube(r)) * fatorTopo(k) * m * kG) * (1 + sb)) * hum / 5) * 5;   // (8.0.29) clube de fora: o salário pelo nível e pelo país   // (8.1.1) até 2 mil pela proposta; com o empresário, até 3 mil
        return { k, base, gol: Math.round(base * 0.04), ass: Math.round(base * 0.02), vit: Math.round(base * 0.12), luvas: Math.round(base * 1.8 / 10) * 10,
          extra: pers === 'problematico' ? EXTRA_PROBLEMATICO : 0, meses: emp ? pega(emp.meses) : pega([6, 12]), emp: emp ? emp.id : 0, melhor: r < pos0 };
      };
      const lim = pers === 'tranquilo' ? 6.8 : pers === 'problematico' ? 7.8 : 7.2, nNat = (score >= lim + 1 ? 2 : score >= lim ? 1 : 0) + (P.saida && !P.saida.emprestado ? 2 : 0);   // (8.0.46) pediu para sair: o clube avisou o mercado, chegam 2 propostas a mais
      for (let i = 0; i < nNat; i++) out.push(oferta(escolher(0), null));
      if (e) for (let i = 0; i < e.times; i++) out.push(oferta(escolher(e.melhor), e));
      if (MUg && out.length) try {                                       // (8.0.29) o mesmo número de propostas de OUTROS países (pelo nível do jogo e do empresário)
        const nCasa = out.length, ks = MUg.escolherFora(nCasa, { clube: P.clube, score, pMelhor: e ? e.melhor : 0, pers });
        ks.forEach((k, i) => { const o = oferta(k, i < nCasa - (e ? e.times : 0) ? null : e); o.fora = true; o.melhor = forcaNum(k) > forcaNum(P.clube); out.push(o); });
      } catch (er) { console.warn('[Brasileirão B] propostas de fora:', er); }
      if (MUg && Espectros.virou('humildeN')) try { const kx = MUg.escolherFora(3, { clube: P.clube, score, pMelhor: 0.6, pers }).find((k) => !out.some((o) => o.k === k)); if (kx) { const o = oferta(kx, null); o.fora = true; o.melhor = forcaNum(kx) > forcaNum(P.clube); out.push(o); } } catch (er) { console.warn('[Brasileirão B] proposta da mala:', er); }   // (8.16.0) o empresário da mala lembrou dele
      if ((P.contrato.fim | 0) <= hoje() + 31) {                          // o contrato acaba nesta janela: o clube oferece renovar
        const C = P.contrato, mR = score >= 7.5 ? 1.15 : score >= 6.5 ? 1.05 : 0.97, sb = e ? e.sal : 0, base = Math.round(tetoSal((C.base | 0) * mR * (1 + sb)) / 5) * 5;   /* (8.1.1) renovar nunca passa dos 3 mil */
        out.unshift({ k: P.clube, renova: true, base, gol: Math.round((C.gol | 0) * mR), ass: Math.round((C.ass | 0) * mR), vit: Math.round((C.vit | 0) * mR), luvas: Math.round(base * 0.8 / 10) * 10,
          extra: C.extra | 0, meses: e ? pega(e.meses) : 12, emp: e ? e.id : 0 });
      }
      return { score, pers, ofertas: out, vence: (P.contrato.fim | 0) <= hoje() + 31, emp: e ? e.id : 0 };
    }
    // ---- trocar de clube: no meio da temporada (junho) o jogador passa a jogar pelo novo já em julho (as copas em que o clube novo
    //   não está ficam para trás); em dezembro a temporada seguinte é montada de novo com o clube novo
    function trocarTimeNaTemporada(k) {
      const T0 = temp(); if (!T0) return;
      if (MUg && MUg.paisDe(k) !== (T0.pais || 'BR')) {                   // (8.0.29) outro país: o resto da temporada daqui é simulado e a de lá entra
        MUg.sairDoPais(T0, agora()); P0().temporada = MUg.temporadaAoChegar(k, T0.n, hoje(), agora()); nivelAplicado = null; aplicarNiveis(P0()); return;
      }
      if (T0.j1 != null && T0.j1 > hoje() && !T0.vagas.some((v) => v.feito && !(MUg && MUg.ehMund(v)))) {
        const T1 = MUg && (T0.pais || 'BR') !== 'BR' ? MUg.novaTemporadaPais(T0.pais, k, T0.j1, T0.n, T0.times, T0.ano) : novaTemporada(k, T0.j1, T0.n, T0.times); P0().temporada = MUg ? MUg.levarMundiais(T0, T1) : T1; return;   /* (9.4.0) um Mundial de clubes em andamento continua o mesmo */   // (8.0.29) a temporada de fora vem do mundo (a liga, a copa e a continental de lá)
      }
      T0.nosso = k; T0.divNosso = T0.times.A.includes(k) ? 'A' : 'B';
    }
    const P0 = () => pro();
    function diaDaChegada() {                                            // (8.2.0) o primeiro dia que já não é férias (a mesma conta do feriasPeriodo, no calendário do clube novo)
      const T0 = temp(), h = hoje(); let f = h + 1; if (typeof Calendario === 'undefined' || !janelaDe(h) || mundPend()) return f;   // (9.4.0) o clube novo está no Mundial de clubes: ele se apresenta no dia seguinte
     
      while (f < h + 75 && janelaDe(f)) f++;
      return T0 && T0.j1 > h && T0.j1 < f ? T0.j1 : f;
    }
    function aceitarProposta(o, tipo) {
      const P = pro(), d = dados(), antigo = P.clube;
      const novo = { base: o.base, gol: o.gol, ass: o.ass, vit: o.vit, extra: o.extra | 0, luvas: o.luvas, meses: o.meses, desde: hoje(), fim: fimDoContrato(d, hoje(), o.meses), emp: o.emp | 0 };
      if (o.renova) P.contrato = Object.assign({}, P.contrato, novo);
      else {
        anotarDoHist();                                                    // (9.7.0) antes de P.clube mudar
        const quebrou = (P.contrato.fim | 0) > hoje() + 31;                 // ainda tinha contrato: saiu antes do fim
        let divAnt = null; try { divAnt = divDe(temp(), antigo); } catch (e) { divAnt = null; }
        let tom = 'bem'; try { tom = (o.emprestimo && !o.pedido) || (P.saida && P.saida.chamar) ? 'raiva' : desempenhoJanela() < 5.8 ? 'frio' : 'bem'; } catch (e) { tom = 'bem'; }   // (8.0.46) a despedida: forçou a saída = raiva; desempenho ruim = frio; o resto = bons termos
        const E0 = estClube(antigo), ap0 = { tom, k: o.k, de: antigo, motivo: tipo === 'meio' ? 'meio' : 'fim', quebrou, divAnt, est: { j: E0.j | 0, g: numPos(E0).g, tit: E0.tit | 0 }, emp: o.emp | 0, luvas: o.luvas | 0, base: o.base | 0, baseAnt: (P.contrato && P.contrato.base) | 0, volta: (P.clubes || []).some((x) => x.k === o.k), dia: hoje() };   // (8.0.25) a apresentação no clube novo
        if (tipo === 'meio') try { Espectros.mover('tranquilo', quebrou ? -20 : -12, 'trocou de clube no meio da temporada'); } catch (e) { /* nada */ }
        (P.clubes = P.clubes || []).push({ k: antigo, ate: hoje(), quebrou });
        try { fama.F(); fama.herdar(antigo, o.k); } catch (e) { /* sem a herança: começa do normal do clube */ }   // (8.0.46) a popularidade não começa do zero no clube novo
        Object.assign(P, { clube: o.k, contrato: Object.assign({ faixa: 'medio' }, novo), conf: CONF0, chance: false, manter: false, habAval: hoje(), contratoDia: hoje() }, novoNoClube());   // (8.0.17) clube novo: número qualquer, sem faixa
        const Ta = temp(); levarSuspensao(antigo, o.k, !MUg || !Ta || MUg.paisDe(o.k) === (Ta.pais || 'BR'));   // (9.7.0)
        trocarTimeNaTemporada(o.k);
        // (8.2.0, pedido do Herick) A DESPEDIDA é na hora em que ele assina com o clube novo; A CHEGADA, no primeiro dia depois das férias
        //   (ap0.desde). Fora de uma janela (o empréstimo no meio da temporada): a chegada é no dia seguinte. Se ele nem chegou a ser
        //   apresentado no clube que está deixando, não tem despedida.
        ap0.desde = diaDaChegada(); ap0.despedir = !(P.apresentar && P.apresentar.k === antigo);
        try { Mariposa.mostrar('historia'); } catch (e) { /* sem o aviso */ }   // (8.16.0) clube novo
        P.apresentar = ap0; P.saida = null; P.saidaConv = null; P.emprestado = o.emprestimo ? { de: antigo, dia: hoje() } : null;   // (8.0.46)
      }
      d.fakes = (d.fakes | 0) + (o.luvas | 0);
      try { api.somDinheiro(); api.ganhoNaTela(o.luvas | 0); api.mostrarDinheiro(true); } catch (e) { /* sem hud */ }
      if (o.emp === 6) { const com = Math.round((o.luvas | 0) * 0.1); d.fakes -= com; M.filaMsg.push(['alcimarCom', { v: com }]); try { api.gastoNaTela(com); } catch (e) { /* sem hud */ } }   // (7.6.23) os 10% do Seu Alcimar
    }
    // ================================================================ (8.0.54, pedido do Herick) O MERCADO DA JANELA (meio e fim da temporada)
    //   "No final e meio da temporada, trabalhe em cima de um sistema de transferência, alguns jogadores saem e outros entram. A tendência
    //   é que isso ocorra mais com os jogadores que não são tão usados, com pouca nota e pouco tempo de jogo (isso pode ocorrer com o
    //   player). Daí as opções são vendas ou empréstimos, o time decide e ele avisa, comunica quem veio ou saiu."
    //   · Roda UMA vez por janela, quando a janela do jogador fica decidida (prepararMercado: J.merc). A fila ganha o 'mercado'.
    //   · Quem sai (mercadoDaJanela): sorteio com peso. Reserva, poucos jogos, nota baixa e nível abaixo do time pesam mais; o craque
    //     (titular bem acima da média do time) quase nunca sai e, quando sai, vai para um clube maior. Venda ou empréstimo.
    //   · Quem chega: no lugar de quem saiu (mesma posição). Às vezes um REFORÇO DE PESO (bem acima do nível do time). Saiu emprestado:
    //     chega alguém emprestado e, na janela seguinte, os dois voltam para os clubes de origem (out.volta).
    //   · O JOGADOR também pode sair (decidirSaidaJogador): a chance cresce com pouca confiança, pouco tempo de jogo e nota baixa desde
    //     a última janela; quem está voando quase nunca sai e, se sai, é para um clube maior. O clube decide, avisa e vem a repercussão
    //     (transferencias.js: as 5 cenas de jornal, site e redes), que mexe na popularidade e na confiança do técnico do clube novo.
    const sortearDe = (l) => l[Math.floor(Math.random() * l.length)];
    function destinoPara(R, pos0, nosso, melhor) {
      const pool = (melhor ? R.slice(Math.max(0, pos0 - 10), pos0) : R.slice(pos0 + 1, pos0 + 14)).filter((k) => k !== nosso && TIME_DE[k] && !TIME_DE[k].pequeno);
      return pool.length ? sortearDe(pool) : sortearDe(R.filter((k) => k !== nosso));
    }
    function mercadoDaJanela(J) {
      const P = pro(), T0 = garantirLiga(temp()), k = P.clube, t = TIME_DE[k]; if (!t || t.pequeno || !T0) return null;
      const ALL = (P.elencoMov = P.elencoMov || {}), MV = (ALL[k] = ALL[k] || { v: 0, jan: 0, s: {} });
      const E = elencoB(t), est = estDe(T0, divDe(T0, k) || T0.divNosso), R = rankingTimes(T0), pos0 = Math.max(0, R.indexOf(k)), pais = t.pais || 'BR';
      const med = E.slice(0, 11).reduce((s, j) => s + j.media, 0) / 11, out = { tipo: J.tipo, clube: k, saiu: [], veio: [], volta: [] }, mexidos = new Set();
      MV.jan = (MV.jan | 0) + 1;
      for (const i of Object.keys(MV.s)) {                                  // 1) os empréstimos da janela passada acabam
        const o = MV.s[i]; if (o.tipo !== 'emp' || !o.ateN || o.ateN > MV.jan) continue;
        out.volta.push({ nome: o.volta ? o.volta.nome : '', de: o.volta ? o.volta.para : '', pos: E[i] ? E[i].pos : '', sai: o.nome, para: o.de });
        if (o.volta && o.volta.ov) MV.s[i] = o.volta.ov; else delete MV.s[i]; mexidos.add(+i);
      }
      const sx = (x) => { const e = est[k + '|' + x.nome] || [0, 0, 0, 0]; return { j: e[2] | 0, nota: e[2] ? e[3] / e[2] : 0, g: e[0] | 0, a: e[1] | 0 }; };
      const craqueDe = (x) => x.titular && x.media >= med + 0.6;
      const peso = (x) => { if (craqueDe(x)) return 0.05; const q = sx(x); return 0.06 + (x.titular ? 0 : 0.24) + (q.j < 4 ? 0.12 : 0) + (q.j >= 3 && q.nota < 6.3 ? 0.14 : 0) + (x.media < med - 0.5 ? 0.08 : 0); };
      let n = J.tipo === 'fim' ? 2 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 3), reforco = Math.random() < (J.tipo === 'fim' ? 0.22 : 0.14);
      const cands = E.map((x, i) => ({ x, i })).filter((c) => !mexidos.has(c.i) && !(MV.s[c.i] && MV.s[c.i].tipo === 'emp'));
      while (n-- > 0 && cands.length) {                                      // 2) quem sai e quem chega no lugar
        const c = sorteiaPeso(cands, (y) => peso(y.x)); cands.splice(cands.indexOf(c), 1);
        const x = c.x, i = c.i, q = sx(x), craque = craqueDe(x), emp = !craque && Math.random() < (x.titular ? 0.25 : 0.45);
        const para = destinoPara(R, pos0, k, craque || Math.random() < 0.15), forte = reforco && x.titular; if (forte) reforco = false;
        const off = forte ? 0.95 + Math.random() * 0.7 : x.titular ? -0.25 + Math.random() * 0.6 : -0.9 + Math.random() * 0.6;
        const de = destinoPara(R, pos0, k, forte || Math.random() < (emp ? 0.5 : 0.35));
        const rr = rndDe(semDe('mov|' + k + '|' + MV.jan + '|' + i + '|' + hoje())), nome = nomeNovo(rr, (TIME_DE[de] && TIME_DE[de].pais) || pais);
        const o = { nome, sem: semDe('sbm|' + k + '|' + nome), off: r1(off), de, tipo: emp ? 'emp' : 'compra', desde: hoje() };
        if (emp) { o.ateN = MV.jan + 1; o.volta = { nome: x.nome, para, ov: MV.s[i] || null }; }
        MV.s[i] = o; mexidos.add(i);
        out.saiu.push({ nome: x.nome, pos: x.pos, para, emp, craque, j: q.j, g: q.g, tit: !!x.titular });
        out.veio.push({ nome, pos: x.pos, de, emp, craque: jogadorMov(t, x, o).media >= med + 0.6, tit: !!x.titular });
      }
      if (out.saiu.length || out.volta.length) MV.v = (MV.v | 0) + 1;      // o elencoB troca os donos dos lugares na próxima leitura
      return out;
    }
    function decidirSaidaJogador(J) {
      const P = pro(), T0 = garantirLiga(temp()); if (!P.contrato || P.apresentar || P.emprestado || !T0) return null;
      if ((J.res && J.res.vence) || hoje() - (P.contratoDia | 0) < 90) return null;   // contrato no fim (ele decide) ou recém-chegado: o clube não mexe
      const E = P.est || {}, B = P.estJ || {}, j = (E.j | 0) - (B.j | 0), tit = (E.tit | 0) - (B.tit | 0), min = (E.min | 0) - (B.min | 0), nE = numPos(E), nB = numPos(B), g = nE.g - nB.g, a = nE.a - nB.a, ga = souGoleiro() ? g * 1.4 + a * 0.05 : g + a;   // (8.14.0) no gol: jogos sem sofrer gol e defesas
      const nota = j ? ((E.nota || 0) - (B.nota || 0)) / j : 0, conf = P.conf == null ? CONF0 : P.conf;
      const ruim = (conf < 40 ? 0.14 : 0) + (j >= 3 && tit / j < 0.4 ? 0.12 : 0) + (j >= 3 && nota < 6.3 ? 0.1 : 0) + (j >= 3 && min / j < 45 ? 0.08 : 0) + (j < 3 ? 0.06 : 0);
      const estrela = j >= 6 && nota >= 7.6 && ga >= j * 0.5;
      let p = estrela ? 0.07 : 0.02 + ruim; if (P.capitao) p *= 0.4;
      if (M.forcarSaida) { p = 1; }                                        // (testes)
      if (Math.random() >= p) return null;
      const R = rankingTimes(T0), pos0 = Math.max(0, R.indexOf(P.clube)), F = M.forcarSaida || {}; M.forcarSaida = null;
      const emp = F.emp != null ? !!F.emp : !estrela && Math.random() < 0.55, para = F.para || destinoPara(R, pos0, P.clube, F.melhor != null ? F.melhor : estrela || (ruim < 0.1 && Math.random() < 0.35));
      const sc = j >= 3 ? nota + Math.min(1.2, g * 0.06 + a * (souGoleiro() ? 0.01 : 0.04)) : 6 + clampN((conf - 50) / 100, -0.5, 0.5);
      const temporada = F.temporada || (sc < 6.2 ? 'ruim' : sc < 6.9 ? 'media' : sc < 7.6 ? 'boa' : 'incrivel');
      const tom = F.tom || (estrela || (ruim < 0.14 && (temporada === 'boa' || temporada === 'incrivel')) ? 'bem' : 'mal');
      return { para, emp, estrela, tom, temporada, j, g, a, nota: j ? r1(nota) : 0, tit, min, tipoJ: J.tipo };
    }
    function prepararMercado(J) {                                           // chamado quando a janela do jogador fica decidida
      if (!J || J.merc) return; let m = null;
      try { m = { eu: decidirSaidaJogador(J), time: mercadoDaJanela(J) }; } catch (e) { console.warn('[Brasileirão] mercado:', e); m = null; }
      J.merc = m || { vazio: true }; if (m && (m.eu || (m.time && (m.time.saiu.length || m.time.volta.length)))) M.filaMsg.unshift(['mercado', null]);
    }
    // a transferência do jogador decidida pelo clube: o contrato com o clube novo (aceitarProposta, como numa proposta aceita), a
    //   repercussão (as 5 cenas) e os pontos: o tom da saída, a temporada e o tamanho do clube novo mexem na popularidade (no clube
    //   novo) e na confiança do técnico de lá (que começa no normal de quem chega e anda daí)
    async function transferirJogador(x) {
      const P = pro(), antigo = P.clube, T0 = garantirLiga(temp()), R = rankingTimes(T0), r = Math.max(0, R.indexOf(x.para)), melhor = forcaNum(x.para) > forcaNum(antigo);
      const base = Math.round(salarioDoClube(r) * (x.emp ? 0.85 : 1) / 5) * 5, prox = inicioJanela(hoje(), true);
      const o = { k: x.para, base, gol: Math.round(base * 0.04), ass: Math.round(base * 0.02), vit: Math.round(base * 0.12), luvas: x.emp ? 0 : Math.round(base * 1.2 / 10) * 10, extra: 0, meses: x.emp ? Math.max(1, Math.round((prox + 20 - hoje()) / 30)) : 12, emp: 0, emprestimo: !!x.emp, pedido: false };
      const pts = (x.tom === 'bem' ? 2 : -2) + ({ ruim: -2, media: 0, boa: 1.5, incrivel: 3 }[x.temporada] || 0) + (melhor ? 1 : -1) + (x.estrela ? 1 : 0);
      const pop0 = popularidade.valor(antigo), E0 = Object.assign({}, P.est || {});
      aceitarProposta(o, x.tipoJ); if (x.emp) P.contrato.fim = prox + 20;
      if (P.apresentar) P.apresentar.tom = x.tom === 'bem' ? 'bem' : x.emp ? 'raiva' : 'frio';   // a despedida no estádio do antigo combina com a repercussão
      const dPop = r1(pts * 0.8 * popularidade.escala(x.para)), dConf = clampN(Math.round(pts * 3), -10, 18);
      popularidade.somar(x.para, dPop, 'repercussão da transferência'); const [c0, c1] = mudarConf(dConf, 'a repercussão da transferência'); gravar();
      const cor = (k) => (TIME_DE[k] && TIME_DE[k].uni) || ['#c8202e', '#f4f4f0'];
      const ctx = { nome: nomeJ(), fem: typeof ehFeminina === 'function' && !!ehFeminina(), num: numJ(), pos: posJ(), emp: !!x.emp, tom: x.tom, temporada: x.temporada, melhor, estrela: !!x.estrela,
        de: { k: antigo, nome: nomeT(antigo), sigla: TIME_DE[antigo].sigla, cor: cor(antigo), escudo: urlArte(antigo) }, para: { k: x.para, nome: nomeT(x.para), sigla: TIME_DE[x.para].sigla, cor: cor(x.para), escudo: urlArte(x.para) },
        est: { j: x.j | 0, g: x.g | 0, a: x.a | 0, nota: x.nota || 0, jt: E0.j | 0 }, pop: { de: pop0, dPop, valor: popularidade.valor(x.para) }, conf: { c0, c1, d: dConf }, tecnico: TIME_DE[x.para].tecnico || '', data: dataTxt(hoje()) };
      return ctx;
    }
    async function mensagemMercado() {
      const P = pro(), J = P.janela, m = J && J.merc; if (!m || m.visto) return; m.visto = true; gravar();
      let TR = null; try { TR = await Fases.carregar('transferencias'); } catch (e) { TR = null; }
      const nomeK = (k) => nomeT(k), sigK = (k) => (TIME_DE[k] ? TIME_DE[k].sigla : ''), k0 = (m.time && m.time.clube) || P.clube;
      const tela = { tipo: J.tipo, clube: { nome: nomeK(k0), sigla: sigK(k0), escudo: urlArte(k0), cor: (TIME_DE[k0] && TIME_DE[k0].uni) || ['#c8202e', '#f4f4f0'] }, nome: nomeJ(),
        saiu: ((m.time && m.time.saiu) || []).map((y) => Object.assign({}, y, { paraN: nomeK(y.para) })), veio: ((m.time && m.time.veio) || []).map((y) => Object.assign({}, y, { deN: nomeK(y.de) })),
        volta: ((m.time && m.time.volta) || []).map((y) => Object.assign({}, y, { deN: nomeK(y.de), paraN: nomeK(y.para) })), eu: m.eu ? { paraN: nomeK(m.eu.para), emp: m.eu.emp, estrela: m.eu.estrela, pos: posJ() } : null };
      const tec = clube() ? clube().tecnico : T('Técnico');
      await api.mensagemCelular(tela.clube.nome, m.eu ? Tgf(m.eu.emp ? 'O clube decidiu te emprestar ao {0}.' : 'O clube aceitou uma proposta e você foi vendido ao {0}.', tela.eu.paraN) : Tf('Mercado fechado: {0} saíram e {1} chegaram.', tela.saiu.length + tela.volta.length, tela.veio.length + tela.volta.length), T('Veja quem saiu e quem chegou.'));
      if (TR && TR.telaMercado) await comTrava(() => TR.telaMercado(tela));
      if (m.eu) {
        let ctx = null; try { ctx = await transferirJogador(m.eu); } catch (e) { console.error('[Brasileirão] transferência do jogador:', e); }
        if (ctx && TR && TR.repercussao) { try { await comTrava(() => TR.repercussao(ctx)); } catch (e) { console.warn('[Brasileirão] repercussão:', e); } }
        if (ctx) await api.mensagemCelular(ctx.para.nome, Tgf(ctx.emp ? 'Bem-vindo ao {0}! Você chega por empréstimo até a próxima janela.' : 'Bem-vindo ao {0}! O seu contrato vai até {1}.', ctx.para.nome, dataTxt(P.contrato.fim)), Tf('Confiança do técnico: {0}. Popularidade no clube: {1}.', Math.round(ctx.conf.c1), Math.round(ctx.pop.valor)));
      } else if (tela.saiu.some((y) => y.craque) || tela.veio.some((y) => y.craque)) {
        const y1 = tela.veio.find((y) => y.craque), y0 = tela.saiu.find((y) => y.craque);
        await api.mensagemCelular(tec, y1 ? Tf('Chegou o {0}. Jogador de outro nível: vai brigar com todo mundo por posição.', y1.nome) : Tf('Perdemos o {0}. Vai fazer falta, agora é com quem ficou.', y0.nome), '');
      }
    }
    // ================================================================ (8.0.46, pedido do Herick) PEDIR PARA SAIR DO CLUBE
    //   O estado fica em pro.saida = { dia, imp (o peso dele no time na hora do pedido), faltas, semTreino, chamar, porFalta }.
    //   · PEDIR (saidaApi.pedir, pela cidade grande: o cartão do CT): a cena do técnico no banco (saida.js). Com peso no time
    //     (importancia() >= 0,6: confiança, faixa de capitão, nota e gols da temporada) o técnico aconselha a ficar e oferece de
    //     10 a 30% de aumento. Ficou: o contrato sobe na hora e ele só pode pedir de novo em 60 dias. Manteve o pedido (ou não
    //     tinha peso): a confiança cai (10 ou 5), a popularidade cai e, na janela seguinte, chegam 2 propostas a mais.
    //   · FORÇAR: depois do pedido, 2 faltas a jogo, 5 dias sem treinar, ou 1 falta e 3 dias sem treino (saidaConta) marcam
    //     pro.saida.chamar. A cidade pergunta saidaApi.pendente() e roda saidaApi.chamada(): o técnico diz que sabe o motivo e o
    //     clube EMPRESTA ele (3 clubes mais fracos do mesmo país, 80% do salário, sem luvas) até a próxima janela; depois, livre.
    //   · A DESPEDIDA (cenaDespedida, antes da apresentação no clube novo): o tom guardado em pro.apresentar.tom.
    //   · RECUSAR A RENOVAÇÃO (ficouNaJanela): o vínculo é estendido por 6 meses com 10% a menos, a confiança cai 15, ele perde a
    //     faixa e a popularidade cai; o técnico chama para a conversa (pro.saidaConv = 'renovacao').
    //   · Pediu para sair e continuou depois da janela: o pedido acaba e o técnico fecha o assunto (pro.saidaConv = 'ficou').
    function saidaImportancia() {
      const P = pro(), E = estClube(), j = E.j | 0, nm = j ? (E.nota || 0) / j : 6;
      return Math.round(clampN((P.conf == null ? CONF0 : P.conf) / 100 * 0.4 + (P.capitao ? 0.2 : 0) + 0.25 * clampN((nm - 6) / 2, 0, 1) + 0.15 * clampN(j ? numPos(E).g / j / (souGoleiro() ? 0.35 : 0.5) : 0, 0, 1), 0, 1) * 100) / 100;
    }
    function saidaConta(q) {
      const P = pro(), sd = P.saida; if (!sd || sd.chamar) return;
      if (q === 'falta') sd.faltas = (sd.faltas | 0) + 1; else sd.semTreino = (sd.semTreino | 0) + 1;
      if ((sd.faltas | 0) >= 2 || (sd.semTreino | 0) >= 5 || ((sd.faltas | 0) >= 1 && (sd.semTreino | 0) >= 3)) { sd.chamar = true; sd.porFalta = (sd.faltas | 0) >= 1; }
    }
    function saidaPode() {
      const P = pro(); if (!contratado() || !P.contrato) return { ok: false, m: 'sem' };
      if (P.saida) return { ok: false, m: 'ja' };
      if (P.emprestado) return { ok: false, m: 'emprestado' };
      if ((P.saidaAte | 0) > hoje()) return { ok: false, m: 'cedo', dia: P.saidaAte | 0 };
      if (hoje() - (P.contratoDia | 0) < 20) return { ok: false, m: 'novo' };
      if (janelaDe(hoje())) return { ok: false, m: 'janela' };
      return { ok: true };
    }
    // a cena do técnico fora do dia de jogo (o mesmo banco de reservas), como a apresentação: monta a partida, conversa e devolve a cidade
    async function conversaSaida(tipo, extra) {
      const P = pro(); if (M.cena || !contratado()) return null;
      M.cena = true; const trava = travar(); let r = null, voltou = false;
      const volta = () => { if (voltou) return; voltou = true; try { api.voltarDaPartida(); } catch (e) { /* nada */ } };
      try {
        const Sd = await Fases.carregar('saida'), t = clube(), T0 = garantirLiga(temp());
        const outro = ((T0.times[T0.divNosso] || []).find((k) => k !== P.clube)) || (TIMES_B.find((x) => x.k !== P.clube) || {}).k;
        await api.preto(true, 500); api.sairParaPartida();
        await cenaTecnico(async (K) => { r = await Sd.conversa(tipo, Object.assign({ tec: K.tecDiz, eu: K.euDigo, escolher: (tit, ops) => Escolha.mostrar(tit, ops), nome: nomeJ(), femT: K.femT, clube: t.nome, capitao: !!P.capitao }, extra || {})); }, { h: 16, comp: 'liga', r: 0 }, { c: P.clube, f: outro }, false);
        volta();
      } catch (e) { console.error('[Brasileirão] conversa da saída:', e); }
      finally {
        volta(); clearInterval(trava); M.cena = false; gravar();
        await abrirDepoisDaCena(600);
      }
      return r;
    }
    async function saidaPedir() {
      const P = pro(), pd = saidaPode(); if (!pd.ok) return null;
      const imp = saidaImportancia(), pct = imp >= 0.6 ? Math.round((10 + 20 * clampN((imp - 0.6) / 0.4, 0, 1)) / 5) * 5 : 0, capit = !!P.capitao;
      const r = await conversaSaida('pedir', { pct, fraco: imp < 0.25 });
      if (r === 'fica') {
        const C = P.contrato, m = 1 + pct / 100; for (const k of ['base', 'gol', 'ass', 'vit']) C[k] = Math.round((C[k] | 0) * m); C.base = tetoSal(C.base);   // (8.1.1) o aumento também para nos 3 mil
        P.saidaAte = hoje() + 60; mudarConf(3, 'ficou no clube'); popularidade.somar(P.clube, Math.round(0.6 * popularidade.escala(P.clube) * 100) / 100, 'recusou sair do clube');
        M.filaMsg.push(['saidaMsg', { q: 'fica', pct, base: C.base | 0 }]);
      } else if (r === 'sai') {
        P.saida = { dia: hoje(), imp, faltas: 0, semTreino: 0, pct }; mudarConf(pct ? -10 : -5, 'pediu para sair');
        popularidade.somar(P.clube, -Math.round((pct ? 1.5 : 0.6) * popularidade.escala(P.clube) * 100) / 100, 'pediu para sair do clube');
        M.filaMsg.push(['saidaMsg', { q: 'sai', dia: inicioJanela(hoje(), true) }]);
      }
      gravar(); return r ? { r, pct, capitao: capit } : null;
    }
    function ficouNaJanela(J) {
      const P = pro(), d = dados();
      if (J.res && J.res.vence) {                                        // recusou a renovação e todas as propostas
        const C = P.contrato; C.base = Math.round((C.base | 0) * 0.9 / 5) * 5; C.fim = fimDoContrato(d, hoje(), 6); C.meses = 6; C.desde = hoje();
        const capit = !!P.capitao; mudarConf(-15, 'recusou a renovação'); P.capitao = false; P.cap100 = false; P.manter = false; P.chance = false;
        popularidade.somar(P.clube, -Math.round(1.5 * popularidade.escala(P.clube) * 100) / 100, 'recusou a renovação');
        try { Espectros.mover('tranquilo', -8, 'recusou a renovação'); } catch (e) { /* nada */ }
        P.saidaConv = { tipo: 'renovacao', capitao: capit }; P.saida = null;
      } else if (P.saida) { P.saida = null; P.saidaConv = { tipo: 'ficou' }; }
    }
    const saidaPendente = () => { const P = pro(); return contratado() && !M.cena && !!((P.saida && P.saida.chamar) || P.saidaConv); };
    async function saidaChamada() {
      const P = pro(), d = dados(); if (!saidaPendente()) return false;
      if (P.saidaConv) { const q = P.saidaConv; P.saidaConv = null; gravar(); await conversaSaida(q.tipo, { capitao: !!q.capitao }); return true; }
      const sd = P.saida;
      await conversaSaida('emprestimo', { faltou: !!sd.porFalta });
      await telaEmprestimo(true);
      return true;
    }
    // a escolha do clube do empréstimo (3 clubes mais fracos, do mesmo país; 80% do salário, sem luvas; até 20 dias depois da próxima janela).
    //   forcado = o técnico mandou (forçou a saída: a torcida fica com raiva); senão foi ele que pediu (8.0.48) e sai em bons termos.
    async function telaEmprestimo(forcado) {
      const P = pro(), antigo = P.clube, C = P.contrato;
      const T0 = garantirLiga(temp()), R = rankingTimes(T0), pos0 = Math.max(0, R.indexOf(antigo));
      let pool = R.filter((k, i) => k !== antigo && i > pos0).slice(0, 12); if (pool.length < 3) pool = R.filter((k) => k !== antigo).slice(-6);
      const ks = []; while (ks.length < 3 && pool.length) ks.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      const prox = inicioJanela(hoje(), true), meses = Math.max(1, Math.round((prox + 20 - hoje()) / 30)), b = Math.round((C.base | 0) * 0.8 / 5) * 5;
      const Jf = { tipo: 'meio', emprestimo: true, res: { ofertas: ks.map((k) => ({ k, emprestimo: true, pedido: !forcado, base: b, gol: Math.round((C.gol | 0) * 0.8), ass: Math.round((C.ass | 0) * 0.8), vit: Math.round((C.vit | 0) * 0.8), luvas: 0, extra: 0, meses, emp: 0 })), vence: false, emp: 0 } };
      let i = -1; const trava = travar(); M.cena = true;
      try {
        try { await api.preto(false, 300); } catch (e) { /* nada */ }
        while (i < 0) i = await telaPropostas(Jf);
        popularidade.somar(antigo, -Math.round((forcado ? 3 : 0.5) * popularidade.escala(antigo) * 100) / 100, forcado ? 'forçou a saída do clube' : 'pediu para ser emprestado');   // (antes da troca: a herança da popularidade já sai menor)
        const o = Jf.res.ofertas[i]; aceitarProposta(o, 'meio'); P.contrato.fim = prox + 20;
        try { await api.preto(true, 300); } catch (e) { /* nada */ }
        await api.mensagemCelular(TIME_DE[o.k].nome, Tgf('Bem-vindo ao {0}! O seu contrato vai até {1}.', TIME_DE[o.k].nome, dataTxt(P.contrato.fim)), Tf('Empréstimo do {0}. Na janela de {1} você pode assinar com qualquer clube.', TIME_DE[antigo].nome, dataTxt(prox)));
      } finally { clearInterval(trava); M.cena = false; gravar(); await abrirDepoisDaCena(600); }
      return true;
    }
    // (8.0.48, pedido do Herick: "negociar com o time: pedir para sair do time, pedir para ser emprestado") O PEDIDO DE EMPRÉSTIMO: quem é
    //   peça do time (importância de 0,5 para cima) ouve um não e perde um pouco de confiança; os outros ouvem que o técnico libera, e
    //   escolhem entre aceitar (abre a tela dos 3 clubes, em bons termos) e desistir. Vale a mesma trava do pedido de saída (saidaPode).
    async function saidaPedirEmp() {
      const P = pro(), pd = saidaPode(); if (!pd.ok || P.emprestado) return null;
      const imp = saidaImportancia(), nega = imp >= 0.5;
      const r = await conversaSaida('pedirEmp', { nega });
      if (r === 'nao') { mudarConf(-3, 'pediu para ser emprestado'); P.saidaAte = hoje() + 30; gravar(); return { r }; }
      if (r === 'emprestimo') { mudarConf(-2, 'pediu para ser emprestado'); await telaEmprestimo(false); return { r }; }
      P.saidaAte = hoje() + 10; gravar(); return { r: 'desistiu' };
    }
    async function cenaDespedida(A0) {
      const tA = TIME_DE[A0.de], tm = timeMotor(tA), outro = (TIMES_B.find((x) => x.k !== A0.de) || {}).k;
      const cfg = cfgJogo({ h: 17, comp: 'liga', r: 0 }, { c: A0.de, f: outro }, { duracao: DUR_JOGO }); cfg.fogos = false; cfg.clima = 'seco'; cfg.horario = 'tarde';
      const Sd = await Fases.carregar('saida');
      return Sd.cena({ cfg, uni: Object.assign({}, tm.uniforme, { emblema: tm.emblema }), clube: { nome: tA.nome }, tom: A0.tom, tec: apTecnico(tA), tecF: /^(Dona|Doña|Ms\.|Madame|Frau|Signora) /.test(tA.tecnico), genero: fem() ? 'F' : 'M',
        jog: Object.assign({}, api.aparenciaNaPartida(), { nome: nomeJ() }), io: { preto: api.preto, esperar: api.esperar } });
    }
    // ---- (8.0.48, pedido do Herick) OS DADOS DO MENU DO CLUBE (clubeMetro.js, aberto pelo escudo na barra do mapa): a agenda (os próximos
    //   jogos), e para cada competição que o clube disputa: a classificação (liga), o grupo ou os confrontos da fase (copas) e os três
    //   primeiros em gols, assistências e nota. Só leitura; nada é salvo aqui.
    function clubeDados() {
      const P = pro(), T0 = temp(); if (!contratado() || !T0) return null; garantirLiga(T0);
      const nosso = P.clube, fora = !!(MUg && T0.pais && T0.pais !== 'BR'), div = T0.divNosso;
      const sig = (k) => (TIME_DE[k] ? TIME_DE[k].sigla : '?'), nm = (k) => (TIME_DE[k] ? TIME_DE[k].nome : String(k));
      const lideres = (E) => {
        const L = Object.entries(E || {}).map(([key, e]) => { const i = key.indexOf('|'); return { k: key.slice(0, i), n: key.slice(i + 1), g: e[0] | 0, a: e[1] | 0, j: e[2] | 0, s: e[3] || 0 }; });
        const mj = L.reduce((m, x) => Math.max(m, x.j), 0), minJ = Math.max(1, Math.ceil(mj / 2));
        const top = (arr, v) => arr.slice(0, 3).filter((x) => v(x) > 0).map((x) => ({ nome: x.n === '__voce' ? nomeJ() : x.n, sig: sig(x.k), k: x.k, v: v(x), eu: x.n === '__voce' }));
        return { gols: top(L.slice().sort((a, b) => b.g - a.g || b.a - a.a || a.j - b.j), (x) => x.g), ass: top(L.slice().sort((a, b) => b.a - a.a || b.g - a.g || a.j - b.j), (x) => x.a), nota: top(L.filter((x) => x.j >= minJ).sort((a, b) => b.s / b.j - a.s / a.j || b.j - a.j), (x) => r1(x.s / x.j)), gk: goleirosDe(E, null, 3).map((x) => ({ nome: x.n === '__voce' ? nomeJ() : x.n, sig: sig(x.k), k: x.k, v: x.sg, df: x.df, eu: x.n === '__voce' })) };   // (8.14.0) gk: os melhores goleiros (jogos sem sofrer gol e defesas)
      };
      const linha = (x, i) => ({ pos: x.ps || i + 1, k: x.k, sig: sig(x.k), p: x.p, j: x.j, sg: x.gp - x.gc, nos: x.k === nosso });
      const comps = [];
      { const L = classificacao(T0, div), rod = L.reduce((m, x) => Math.max(m, x.j), 0);
        comps.push({ id: 'liga', nome: fora ? MUg.nomeLiga(T0.pais, div) : Tf('Brasileirão {0}', div), tipo: 'liga', tabela: (T0.zB && div === 'B' ? L.filter((x) => x.zn === (L.find((y) => y.k === nosso) || {}).zn) : L).map(linha), rod, de: ligaDe(T0, div).length, lid: lideres(estDe(T0, div)) }); }
      for (const id of Object.keys(T0.copas || {})) {
        const C = T0.copas[id]; if (!C || !C.fases) continue;
        let fiN = -1; for (let fi = C.fases.length - 1; fi >= 0 && fiN < 0; fi--) if ((C.fases[fi] || []).some((g) => g.c === nosso || g.f === nosso)) fiN = fi;
        const giN = C.cont && C.grupos ? C.grupos.findIndex((G) => G.includes(nosso)) : -1;
        if (fiN < 0 && giN < 0) continue;                                // o clube não está nesta copa
        const ult = C.fases.length - 1, fiV = Math.max(0, ult), nosGrupos = !!(C.cont && C.grupos && MUg && MUg.ehGrupoF(C, fiV));
        const o = { id, nome: nomeCopa(id), tipo: 'copa', fase: nomeFase(C, fiV, nosso), lid: lideres(C.est), campeao: C.campeao ? nm(C.campeao) : '', nosCampeao: C.campeao === nosso, fora: !C.campeao && fiN >= 0 && fiN < ult && !nosGrupos };
        if (nosGrupos && giN >= 0 && MUg) { o.grupo = 'ABCDEFGH'[giN]; o.tabela = MUg.tabelaGrupo(C, giN).map(linha); }
        else o.jogos = (C.fases[fiV] || []).slice(0, 8).map((g) => ({ c: sig(g.c), f: sig(g.f), kc: g.c, kf: g.f, gc: g.gc, gf: g.gf, pen: g.pen || null, nos: g.c === nosso || g.f === nosso }));
        comps.push(o);
      }
      const agenda = [];
      for (let i = T0.fechadas; i < T0.vagas.length && agenda.length < 6; i++) { const v = T0.vagas[i]; if (v.feito) continue; const jn = jogoNosso(T0, v); if (!jn) continue; const adv = jn.c === nosso ? jn.f : jn.c;
        agenda.push({ sem: !!copaPresa(T0, v), dia: v.dia, h: v.h, data: typeof Calendario !== 'undefined' && Calendario.curto ? Calendario.curto(dados(), v.dia) : String(v.dia), adv: nm(adv), sig: sig(adv), k: adv, casa: jn.c === nosso && !sedeMundial(T0, v, jn), comp: v.comp === 'liga' ? comps[0].nome : nomeCopa(v.comp), fase: v.comp === 'liga' ? Tf('Rodada {0}', rodDe(T0, div, v.r) + 1) : nomeFase(T0.copas[v.comp], v.fase, nosso), hoje: v.dia === hoje() }); }
      const EU = estClube();                                              // (8.4.2) só os jogos por este clube
      return { k: nosso, nome: nm(nosso), sigla: sig(nosso), cores: [TIME_DE[nosso].uni[0], TIME_DE[nosso].uni[1]], agenda, comps, eu: { j: EU.j | 0, ...numPos(EU), nota: (EU.j | 0) > 0 ? r1((EU.nota || 0) / EU.j) : 0, conf: Math.round(P.conf == null ? CONF0 : P.conf), capitao: !!P.capitao },
        saida: P.saida ? { janela: dataTxt(inicioJanela(hoje(), true)) } : null, emprestado: !!P.emprestado, contrato: P.contrato ? dataTxt(P.contrato.fim) : '' };
    }
    const saidaApi = { estado: () => pro().saida || null, pode: saidaPode, importancia: saidaImportancia, pedir: saidaPedir, pedirEmp: saidaPedirEmp, emprestado: () => !!pro().emprestado, pendente: saidaPendente, chamada: saidaChamada, despedida: cenaDespedida, _conta: saidaConta };
    // ---- (8.1.4, pedido do Herick) A POSIÇÃO NA FORMAÇÃO (posicaoTime.js): o painel GERENCIAR TIME pede, e no dia seguinte o técnico
    //   responde por mensagem (tickPosicao). A vaga aceita fica em P.lugar e vale a partir do próximo jogo (cfgJogo: usuario.lugar).
    let PTm = null; const P0lugar = () => (pro() || {}).lugar || null;
    const dadosPos = () => ({ formacao: clube().formacao, posicao: posJ(), elenco: timeMotor(clube(), { voce: posJ() }).elenco, hoje: hoje(), conf: pro().conf == null ? CONF0 : pro().conf });
    const posicaoApi = {
      preparar: async () => { PTm = PTm || await Fases.carregar('posicaoTime'); return PTm; },
      cores: () => [clube().uni[0], clube().uni[1]],
      estado: () => (PTm && contratado() ? PTm.estado(pro(), dadosPos()) : null),
      pedir: (i) => { const D = posicaoApi.estado(); if (!D || !PTm.pedir(pro(), D, i, hoje())) return null; gravar(); return posicaoApi.estado(); },
    };
    function tickPosicao() {
      const P = pro(); if (!P.posPed || hoje() <= (P.posPed.dia | 0) || (dados().hora || 0) < 8 || !contratado()) return;
      if (!PTm) { if (!M.carregaPos) { M.carregaPos = true; posicaoApi.preparar().catch((e) => console.warn('[Brasileirão B] posição:', e)); } return; }
      const R = PTm.decidir(P, dadosPos()); M.filaMsg.push(['posResp', R]); gravar();
    }
    // ---- a janela do dia (junho ou dezembro): abre, as propostas chegam 2 dias depois e o jogador decide
    function tickJanela() {
      const P = pro(), T0 = temp(); if (!contratado() || !T0 || !P.contrato) return;
      garantirContrato();
      const tipo = janelaDe(hoje()); if (!tipo) return;
      if (tipo === 'fim' && !(T0.j1 > hoje())) return;                      // dezembro: só depois da festa (a temporada nova já existe)
      const x = Calendario.data(dados()), id = x.ano + '-' + tipo; if (x.mes === 12 && mundPend()) return;   // (9.4.0) a Copa Intercontinental é em dezembro: a janela abre depois dela (em junho de Mundial ela abre antes, como na vida real)
      let J = P.janela;
      const mesmaJ = J && (J.id === id || (J.ini != null && (() => { const y = Calendario.data(dados(), J.ini); return y.ano === x.ano && y.mes === x.mes; })()));   // (8.0.29) a mesma janela: trocar para um país de outro calendário muda o tipo dela no mesmo mês (não abre outra)
      if (!mesmaJ) { J = P.janela = { id, tipo, ini: hoje(), etapa: 'aberta' }; M.filaMsg.push(['janelaAbre', { tipo }]); }
      if (J.etapa === 'aberta' && hoje() >= J.ini + 2) { J.etapa = 'ofertas'; J.res = gerarPropostasJanela(tipo); M.filaMsg.push(['janelaOfertas', null]); }
    }
    // ---- (8.0.29) AS FÉRIAS (feriasMetro.js): o intervalo do meio do ano (junho) e o do fim do ano (dezembro, depois da festa).
    //   O ÚNICO lugar que diz quando são as férias: com o calendário novo (europeu, brasileiro...) é aqui que muda (janelaDe e o fim).
    //   pronto: a janela de transferências já foi decidida (as propostas chegam no 2º dia e o jogador responde antes de viajar).
    //   fim: o primeiro dia que já não é férias (o calendário volta a ter jogo ou missão do clube).
    function feriasPeriodo() {
      const P = pro(), T0 = temp(), h = hoje(); if (!contratado() || !T0 || typeof Calendario === 'undefined') return null;
      const tipo = janelaDe(h); if (!tipo || mundPend()) return null;       // (9.4.0) as férias esperam o Mundial de clubes
      if (tipo === 'fim' && !(T0.j1 > h)) return null;                      // dezembro: só depois da festa (a temporada nova já existe)
      const id = Calendario.data(dados()).ano + '-' + tipo, J = P.janela;
      let fim = h + 1; while (fim < h + 75 && janelaDe(fim) === tipo) fim++;
      if (tipo === 'fim' && T0.j1 > h && T0.j1 < fim) fim = T0.j1;
      const x = Calendario.data(dados()), mesmaJ = !!J && (J.id === id || (J.ini != null && (() => { const y = Calendario.data(dados(), J.ini); return y.ano === x.ano && y.mes === x.mes; })()));   // (a mesma janela, como no abrir da janela: a troca de país muda o tipo)
      const pronto = !P.contrato || (mesmaJ && J.etapa === 'decidido');
      return { tipo, id, ini: h, fim, pronto, livre: !M.filaMsg.length && !M.cena && !M.lendo && !despedidaPendente() };   // (8.2.0) a despedida do clube antigo vem antes da viagem de férias
    }
    // ---- a recomendação do técnico (uma vez, no dia seguinte à contratação)
    function tickEmpresario() {
      const P = pro(); if (!contratado()) return;
      if (!P.empRec && hoje() > (P.contratoDia | 0) && (dados().hora || 0) >= 9) { P.empRec = true; if (!(P.emp && P.emp.id === 6)) M.filaMsg.push(['empRec', null]); }
      cobrarEmpresario();
    }

    // ---- as telas: a lista dos empresários e as propostas da janela (no estilo da carta da peneira)
    function telaEmpresarios(motivo) {
      cssCarta();
      return new Promise((ok) => {
        const d = dados(), P = pro(), atual = empAtivo(), el = document.createElement('div'); el.className = 'sbCarta';
        const efeitos = (e) => [Tf(e.times === 1 ? 'Leva a sua proposta para {0} clube' : 'Leva a sua proposta para {0} clubes', e.times),
          e.melhor ? Tf('+{0}% de chance de ser um time melhor que o atual', Math.round(e.melhor * 100)) : '', e.sal ? Tf('Salário +{0}%', Math.round(e.sal * 100)) : '',
          Tf('Contratos mais longos: {0} meses', e.meses.join(' / '))].filter(Boolean);
        const card = (e) => '<div class="sbOf"><div class="cab"><div style="font-size:30px;line-height:1;color:#f2c230">' + ICO.pasta + '</div><div><b>' + escH(e.nome) + '</b><span class="est">' + escH(Tf('{0} fakes por mês', e.preco)) + '</span></div></div>'
          + '<p><i>' + escH(T(e.txt)) + '</i></p><h5>' + escH(T('O que faz')) + '</h5>' + efeitos(e).map((t) => '<p>· ' + escH(t) + '</p>').join('')
          + '<h5>' + escH(T('Pacote de 5 meses')) + '</h5><p class="din">' + escH(Tf('{0} fakes no total', e.preco * PACOTE_MESES)) + '</p>'
          + '<button type="button" data-i="' + e.id + '">' + escH(atual && atual.id === e.id ? T('Renovar') : T('Contratar')) + '</button></div>';
        const sub = motivo === 'rec' ? T('O técnico te passou o contato destes empresários. Eles levam você para outros clubes, conseguem salários maiores e contratos mais longos.')
          : motivo === 'fim' ? T('O pacote do seu empresário acabou. Você pode renovar, trocar de empresário ou ficar sem.')
          : T('Com um empresário chegam mais propostas na próxima janela de transferências.');
        const lista = () => {
          el.innerHTML = '<div class="sbFolha"><h2>' + escH(T('EMPRESÁRIOS')) + '</h2><p class="sub">' + escH(sub) + '</p><p class="sub">' + escH(Tf('Seu saldo: {0} fakes', d.fakes | 0)) + '</p>'
            + '<div class="sbOfs">' + EMPRESARIOS.filter((e) => !e.secreto).map(card).join('') + '</div><div class="sbConf"><button type="button" class="nao" data-c="x">' + escH(T('Agora não')) + '</button></div></div>';
          carrossel(el, Math.max(0, EMPRESARIOS.filter((e) => !e.secreto).findIndex((e) => String(e.id) === String(el.dataset.sel))));   // (8.1.1) o carrossel (volta no que estava aberto)
        };
        const confirmar = (id) => {
          const e = EMP_DE(id), tot = e.preco * PACOTE_MESES, sobra = (d.fakes | 0) - tot;
          el.innerHTML = '<div class="sbFolha" style="width:min(520px,100%)"><h2>' + escH(Tf('Contratar {0}?', e.nome)) + '</h2>'
            + '<p class="sub">' + escH(Tf('{0} fakes por mês durante 5 meses ({1} no total). A 1ª mensalidade é descontada hoje.', e.preco, tot)) + '</p>'
            + '<p class="sub" style="color:#a8321e;opacity:1"><b>' + escH(T('Atenção: as mensalidades são descontadas mesmo sem dinheiro, e o seu saldo pode ficar negativo. Ele começa a procurar clubes já na assinatura.')) + '</b></p>'
            + '<p class="sub">' + escH(Tf('Ele traz as propostas na janela de transferências de {0}.', dataTxt(alvoDoEmpresario()))) + '</p>'
            + (sobra < 0 ? '<p class="sub" style="color:#a8321e;opacity:1">' + escH(Tf('Com o seu saldo de hoje, você termina o pacote com {0} fakes.', sobra)) + '</p>' : '')
            + '<div class="sbConf"><button type="button" class="sim" data-c="1">' + escH(T('Contratar')) + '</button><button type="button" class="nao" data-c="0">' + escH(T('Voltar')) + '</button></div></div>';
          el.dataset.sel = id;
        };
        el.onclick = (ev) => {
          const b = ev.target.closest('button'); if (!b) return;
          if (b.dataset.i != null) { confirmar(+b.dataset.i); return; }
          if (b.dataset.c === '1') { el.remove(); ok(+el.dataset.sel); return; }
          if (b.dataset.c === '0') { lista(); return; }
          if (b.dataset.c === 'x') { el.remove(); ok(null); }
        };
        lista(); (document.getElementById('raizJogo') || document.body).appendChild(el);
      });
    }
    // (8.0.29) "Liga Espanhola · Madri · Espanha" / "Brasileirão A · Rio de Janeiro (RJ)": a liga do clube no mundo e a cidade
    function ligaDoClube(k) {
      if (!MUg) return ''; const T0 = temp(), p = MUg.paisDe(k), L = MUg.lugar(k);
      const div = T0 && (T0.pais || 'BR') === p && T0.times && (T0.times.A.includes(k) || T0.times.B.includes(k)) ? (T0.times.A.includes(k) ? 'A' : 'B') : MUg.divNoMundo(k);
      return MUg.nomeLiga(p, div) + (L.cidade ? ' · ' + T(L.cidade) + (L.uf ? ' (' + L.uf + ')' : '') : '') + (p !== 'BR' ? ' · ' + MUg.nomePais(p) : '');
    }
    function telaPropostas(J) {
      cssCarta();
      return new Promise((ok) => {
        const P = pro(), R = J.res, el = document.createElement('div'); el.className = 'sbCarta';
        const card = (o, i) => {
          const t = TIME_DE[o.k], div = temp().times.A.includes(o.k) ? 'A' : 'B', ondeTxt = ligaDoClube(o.k);   // (8.0.29) a liga e a cidade (com a bandeira)
          const tag = o.emprestimo ? T('Empréstimo') : o.renova ? T('Renovação') : o.emp ? Tf('Pelo empresário ({0})', nomeEmp(EMP_DE(o.emp))) : T('Proposta direta do clube');
          const vm = S().vizMod, RK = rankingTimes(temp()), alc = P.emp && P.emp.id === 6 && vm && vm.opiniao ? vm.opiniao(Object.assign({ pior: RK.indexOf(o.k) > RK.indexOf(P.clube) + 3 }, o)) : '';   // (7.6.23) a opinião do Seu Alcimar
          return '<div class="sbOf"><div class="cab"><img src="' + urlArte(t.k) + '" alt=""><div><b>' + escH(t.nome) + '</b><span class="est">' + estrelasTxt(t.estrelas) + '</span> <small>' + (MUg ? '<img src="' + MUg.bandeiraURL(MUg.paisDe(o.k)) + '" alt="" style="width:18px;height:12px;image-rendering:pixelated;vertical-align:middle;margin-right:3px">' + escH(ondeTxt) : escH(Tf('Brasileirão {0}', letraDiv(div)))) + '</small></div></div>'
            + '<p><b>' + escH(tag) + '</b>' + (o.melhor ? ' · <span style="color:#1f6a2a">' + escH(T('time melhor que o seu')) + '</span>' : '') + '</p>'
            + (alc ? '<p style="color:#5a3a1a"><i>' + escH(alc) + '</i></p>' : '')
            + '<h5>' + escH(T('Contrato')) + '</h5><p class="din">' + escH(Tf('{0} fakes por jogo', o.base + (o.extra | 0))) + '</p>'
            + '<p>' + escH(Tf('+{0} por gol · +{1} por assistência', o.gol, o.ass)) + '</p><p>' + escH(Tf('Bônus por vitória: {0} fakes', o.vit)) + '</p><p>' + escH(Tf('Luvas (na assinatura): {0} fakes', o.luvas)) + '</p>'
            + '<p>' + escH(Tf('Duração: {0} meses (até {1})', o.meses, dataTxt(fimDoContrato(dados(), hoje(), o.meses)))) + '</p>'
            + '<p>' + escH(Tf('Técnico: {0}', t.tecnico)) + ' · ' + escH(t.formacao) + '</p>'
            + '<button type="button" data-i="' + i + '">' + escH(o.renova ? T('Renovar') : T('Aceitar')) + '</button></div>';
        };
        const ficar = () => (J.emprestimo ? '' : R.vence ? '<div class="sbOf"><div class="cab"><img src="' + urlArte(P.clube) + '" alt=""><div><b>' + escH(T('Não assinar nada')) + '</b></div></div><p>' + escH(T('Recusar a renovação e todas as propostas.')) + '</p><p style="color:#a8321e">' + escH(T('O clube estende o seu vínculo por 6 meses com o salário 10% menor, o técnico perde a confiança em você e a torcida não gosta.')) + '</p><button type="button" data-i="-1">' + escH(T('Recusar tudo')) + '</button></div>'   // (8.0.46, pedido do Herick) recusar a renovação agora é uma escolha, com consequência
          : '<div class="sbOf"><div class="cab"><img src="' + urlArte(P.clube) + '" alt=""><div><b>' + escH(TIME_DE[P.clube].nome) + '</b></div></div>'
          + '<p>' + escH(Tf('Seu contrato atual vai até {0}.', dataTxt(P.contrato.fim))) + '</p><p>' + escH(Tf('{0} fakes por jogo', (P.contrato.base | 0) + (P.contrato.extra | 0))) + '</p>'
          + '<button type="button" data-i="-1">' + escH(T('Ficar no clube')) + '</button></div>');
        const aviso = J.tipo === 'meio' ? '<p class="sub" style="color:#a8321e;opacity:1">' + escH(T('Trocar de clube no meio da temporada deixa você mais Problemático, e aí fica mais difícil receber propostas de times bons.')) + '</p>' : '';
        const lista = () => {
          el.innerHTML = '<div class="sbFolha"><h2>' + escH(J.emprestimo ? T('EMPRÉSTIMO ATÉ A PRÓXIMA JANELA') : J.tipo === 'rebaixado' ? T((TIME_DE[J.k] || clube() || {}).pais && (TIME_DE[J.k] || clube()).pais !== 'BR' ? 'O CLUBE CAIU PARA A 3ª DIVISÃO' : 'O CLUBE CAIU PARA A SÉRIE C') : J.tipo === 'meio' ? T('JANELA DO MEIO DA TEMPORADA') : T('JANELA DE FIM DE TEMPORADA')) + '</h2>'
            + (J.emprestimo ? '<p class="sub" style="color:#a8321e;opacity:1">' + escH(T('O clube vai emprestar você. Escolha para onde vai; depois do empréstimo, você fica livre.')) + '</p>' : J.tipo === 'rebaixado' ? '<p class="sub" style="color:#a8321e;opacity:1">' + escH(T('O seu contrato foi cancelado. Para continuar jogando, escolha um destes clubes:')) + '</p>'
              : '<p class="sub">' + escH(R.ofertas.filter((o) => !o.renova).length ? T('Chegaram propostas de outros clubes. Escolha o seu futuro:') : T('Nenhum outro clube mandou proposta desta vez.')) + '</p>') + aviso
            + '<div class="sbOfs">' + R.ofertas.map(card).join('') + ficar() + '</div></div>';
          carrossel(el, el.dataset.sel != null ? +el.dataset.sel : 0);   // (8.1.1) o carrossel (volta no que estava aberto)
        };
        const confirmar = (i) => {
          const o = R.ofertas[i], t = TIME_DE[o.k];
          el.innerHTML = '<div class="sbFolha" style="width:min(460px,100%)"><h2>' + escH(o.renova ? Tf('Renovar com o {0}?', t.nome) : Tf('Aceitar a proposta do {0}?', t.nome)) + '</h2><div style="text-align:center"><img src="' + urlArte(t.k) + '" alt="" style="width:72px;height:72px;image-rendering:pixelated"></div>'
            + (!o.renova && copasPresas(o.k).length ? '<p style="color:#a8321e;text-align:center;margin:6px 0 0">' + escH(Tf('Você já jogou nesta temporada: {0}. Por este clube, não pode jogar de novo.', copasPresas(o.k).join(', '))) + '</p>' : '')   // (9.7.0)
            + '<div class="sbConf"><button type="button" class="sim" data-c="1">' + escH(o.renova ? T('Renovar') : T('Aceitar')) + '</button><button type="button" class="nao" data-c="0">' + escH(T('Ver as outras')) + '</button></div></div>';
          el.dataset.sel = i;
        };
        el.onclick = (ev) => {
          const b = ev.target.closest('button'); if (!b) return;
          if (b.dataset.i === '-1') { el.remove(); ok(-1); return; }
          if (b.dataset.i != null) { confirmar(+b.dataset.i); return; }
          if (b.dataset.c === '1') { el.remove(); ok(+el.dataset.sel); return; }
          if (b.dataset.c === '0') lista();
        };
        lista(); (document.getElementById('raizJogo') || document.body).appendChild(el);
      });
    }
    // ---- as mensagens novas (chamadas pelo tickMensagens)
    async function mensagemCarreira(tipo, x) {
      const P = pro(), tec = clube() ? clube().tecnico : T('Técnico');
      if (tipo === 'empRec') {
        await api.mensagemCelular(tec, T('Agora que você é profissional, precisa de um empresário. Ele leva o seu nome para outros clubes e consegue salários maiores e contratos mais longos.'),
          T('Vou te passar o contato de alguns que eu conheço. O pacote deles é de 5 meses, metade do campeonato.'));
        const id = await comTrava(() => telaEmpresarios('rec')); if (id) { contratarEmpresario(id); M.filaMsg.unshift(['empOk', { id }]); }
      } else if (tipo === 'empOk') {
        const e = EMP_DE(x.id), d = dados();
        await api.mensagemCelular(e.nome, T('Fechado! Já estou ligando para os clubes. Na próxima janela de transferências eu te trago as propostas.'),
          (d.fakes | 0) < 0 ? Tf('A 1ª mensalidade ({0} fakes) já foi descontada. Seu saldo ficou negativo: {1} fakes.', e.preco, d.fakes | 0) : Tf('A 1ª mensalidade ({0} fakes) já foi descontada.', e.preco));
      } else if (tipo === 'alcimarCom') {                                // (7.6.23) a comissão do Seu Alcimar
        await api.mensagemCelular(T('Seu Alcimar'), S().vizMod ? S().vizMod.msgComissao(x.v) : Tf('{0} fakes', x.v), '');
      } else if (tipo === 'empCobra') {
        if (x.k === 1) return;                                              // a 1ª já foi avisada na contratação
        await api.mensagemCelular(x.nome, Tf('Mensalidade do empresário: {0} fakes ({1} de 5).', x.preco, x.k), x.saldo < 0 ? Tf('Atenção: o seu saldo está negativo ({0} fakes).', x.saldo) : '');
      } else if (tipo === 'empFim') {
        await api.mensagemCelular(x.nome, T('O nosso pacote de 5 meses terminou. Se quiser continuar comigo (ou com outro empresário), é só escolher.'), '');
        const id = await comTrava(() => telaEmpresarios('fim')); if (id) { contratarEmpresario(id); M.filaMsg.unshift(['empOk', { id }]); }
      } else if (tipo === 'janelaAbre') {
        const C = P.contrato, vence = (C.fim | 0) <= hoje() + 31;
        let t1 = x.tipo === 'meio' ? T('Pausa do meio da temporada! Junho é livre: sem jogos e sem as missões do clube. A janela de transferências está aberta até 30 de junho.')
          : Tf('Férias! Dezembro é todo seu. A janela de transferências está aberta e a próxima temporada começa em {0}.', dataTxt(primVaga().dia));
        const mp = mundPend() ? proximaVaga() : null; if (mp && MCg && MUg.ehMund(mp.v)) t1 = Tf(window.MundialCarreira.TX.janelaMc, MUg.nomeComp(temp(), mp.v.comp), dataTxt(mp.v.dia));   // (9.4.0) junho de Mundial de clubes: a janela abre antes do torneio
        await api.mensagemCelular(clube().nome, t1, vence ? T('O seu contrato termina nesta janela: renove ou escolha outro clube.') : Tf('O seu contrato vai até {0}.', dataTxt(C.fim)));
        if (P.emp && P.emp.id === 6 && alcimarOk() && S().vizMod) await api.mensagemCelular(T('Seu Alcimar'), S().vizMod.msgJanela(), '');   // (7.6.23)
      } else if (tipo === 'saidaMsg') {                                   // (8.0.46) o clube confirma o que ficou combinado na conversa do pedido de saída
        if (x.q === 'fica') await api.mensagemCelular(clube().nome, Tf('O seu aumento de {0}% já está no contrato.', x.pct), Tf('Novo valor: {0} fakes por jogo.', x.base));
        else await api.mensagemCelular(clube().nome, Tf('O seu pedido de saída foi registrado. A próxima janela abre em {0}.', dataTxt(x.dia)), T('Até lá: faltar a jogo ou parar de treinar faz o clube emprestar você.'));
      } else if (tipo === 'janelaOfertas') {
        const J = P.janela; if (!J || !J.res) return;
        const n = J.res.ofertas.filter((o) => !o.renova).length, e = J.res.emp ? EMP_DE(J.res.emp) : null;
        await api.mensagemCelular(e ? nomeEmp(e) : clube().nome, n ? Tf(n === 1 ? 'Chegou {0} proposta de outro clube!' : 'Chegaram {0} propostas de outros clubes!', n) : T('Nenhum clube mandou proposta nesta janela.'),
          e ? '' : T('Sem empresário, só chegam as propostas que os clubes mandam direto (e só para quem está jogando muito bem).'));
        if (!n && !J.res.vence) { J.etapa = 'decidido'; prepararMercado(J); P.estJ = Object.assign({}, P.est || {}); }   // (8.0.54) o mercado do clube (antes do retrato da janela: conta o que ele fez desde a anterior)
        else {
          const i = await comTrava(() => telaPropostas(J));
          if (i >= 0) {
            const o = J.res.ofertas[i]; aceitarProposta(o, J.tipo);
            await api.mensagemCelular(TIME_DE[o.k].nome, o.renova ? Tf('Contrato renovado até {0}!', dataTxt(P.contrato.fim)) : Tgf('Bem-vindo ao {0}! O seu contrato vai até {1}.', TIME_DE[o.k].nome, dataTxt(P.contrato.fim)),
              !o.renova && J.tipo === 'meio' ? T('Você já joga pelo clube novo depois da pausa.') : '');
          }
          J.etapa = 'decidido'; prepararMercado(J); P.estJ = Object.assign({}, P.est || {}); J.escolha = i >= 0 ? J.res.ofertas[i].k : P.clube;
          if (i < 0) { try { ficouNaJanela(J); } catch (e) { console.warn('[Brasileirão] ficou na janela:', e); } } else if (J.res.ofertas[i].renova) { P.saida = null; }   // (8.0.46) recusou a renovação, ou pediu para sair e ficou
        }
        if (!empDaJanela(inicioJanela(hoje(), true))) {                    // sem empresário para a próxima janela: a lista de novo
          const id = await comTrava(() => telaEmpresarios('janela')); if (id) { contratarEmpresario(id); M.filaMsg.unshift(['empOk', { id }]); }
        }
      }
      gravar();
    }

    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      tickOnibus(dt);
      if ((M.tLento -= dt) <= 0) {
        M.tLento = 0.5;
        const P = pro(), vz = s.dados.varzea;
        if (!M.cena && s.modo === 'livre') {
          if ((P.etapa === 'nada' || !P.etapa) && vz && vz.peneira === 'convidado') presente();
          else if (P.etapa === 'peneira') presente();
          else if (P.etapa === 'carta') { M.cena = true; api.irParaFase2({ cartaPeneira: true, par: api.parAtual ? api.parAtual() : null }); }
        }
        if (P.nivelAviso && contratado() && !M.cena) { P.nivelAviso = null; M.filaMsg.push(['nivel', null]); }   // (8.0.0)
        if (contratado() || P.etapa === 'fimTemporada') {
          try { aplicarNiveis(P); garantirLiga(temp()); } catch (e) { console.warn('[Brasileirão B] liga:', e); }   // (7.3.0) os níveis da temporada e o Brasileirão A (saves antigos)
          if (!M.cena) { mensagensDosPais(); if ((P.idade | 0) >= 32 && !P.idadeAviso) avisoIdadeAntigo(); fecharVagas(); registrarHabitos(); avaliarHabitos(); avisarJogoDeHoje(); controlarOnibus(); missaoDoDia(); try { tickEmpresario(); tickJanela(); tickPosicao(); } catch (e) { console.warn('[Brasileirão B] empresário/janela:', e); } }
          if (P.etapa === 'fimTemporada' && (!P.galaVista || (P.apos && P.apos.passo) || faltaDecidir()) && !M.cena && !M.lendo && !M.filaMsg.length && s.modo === 'livre' && !s.ligando && !s.dentro) cenaFimTemporada();
          else if (P.etapa === 'fimTemporada' && P.galaVista && !(P.apos && P.apos.passo) && !faltaDecidir() && !M.cena) novaTemporadaDoClube();   // (7.3.0) save que acabou a temporada antes da 7.3.0 (a festa já foi): a próxima começa agora
        }
        if (P.etapa === 'semClube' && P.caiuC && !M.cena && !M.lendo && !M.filaMsg.length && s.modo === 'livre' && !s.ligando && !s.dentro && !naMetro()) fluxoRebaixado();   /* (9.8.0) na cidade grande quem chama é o metropole.js (semClubeFluxo) */   // (7.6.21) caiu para a C
        if (saidaPendente() && !M.lendo && !M.filaMsg.length && s.modo === 'livre' && !s.ligando && !s.dentro && !naMetro() && !vaiProMetro(s) && !apresentacaoAgora()) saidaChamada();   // (8.0.46) o técnico chama (o empréstimo, a renovação recusada); na cidade grande é o mapa que chama
        if (!M.festaMod && !M.festaTenta && pro().festas && pro().festas.length) { M.festaTenta = true; Fases.carregar('festa').then(() => { M.festaMod = true; }, () => { setTimeout(() => { M.festaTenta = false; }, 30000); }); }   // (8.1.4) a internet voltou? tenta a cada 30 s
        if (despedidaPendente() && !M.cena && !M.lendo && !M.filaMsg.length && s.modo === 'livre' && !s.ligando && !s.dentro && !naMetro()) despedidaClube();   // (8.2.0) assinou: a despedida (na cidade grande, quem chama é o metropole.js)
        else if (apresentacaoAgora() && !M.cena && !M.lendo && !M.filaMsg.length && s.modo === 'livre' && !s.ligando && !s.dentro && !naMetro() && !vaiProMetro(s)) apresentacaoClube();   // (8.0.29) a cidade grande ainda vai ser ativada (a mudança, o avião): ela apresenta depois   // (8.0.25) a apresentação no clube novo (na cidade grande: pelo mapa, metropole.js)
      }
      tickMensagens(dt);
    }
    // (7.6.21) as horas dos NOSSOS jogos num dia (a cidade usa para os convites e encontros dos NPCs não caírem em dia de jogo)
    function horasNoDia(dia) {
      try { const T0 = temp(); if (!T0 || !contratado()) return []; const out = []; for (let i = T0.fechadas | 0; i < T0.vagas.length; i++) { const v = T0.vagas[i]; if (!v.feito && v.dia === dia && jogoNosso(T0, v)) out.push(v.h); } return out; } catch (e) { return []; }
    }
    // ================================================================ (8.0.0) O QUE O metropole.js (a cidade grande) USA
    //   info(): o clube, a divisão, o próximo jogo e a idade · jogarHoje(): o jogo de hoje sem o ônibus (a tela já está preta) ·
    //   devCarreira(div): o atalho do desenvolvedor (contrata num clube do Brasileirão B ou A, sem peneira) · subirNivel(): o reequilíbrio

    // ================================================================ (8.0.11) A TV CHAMA
    //   Depois de um jogo da LIGA da Série A que deu o que falar, uma produção quer o jogador num programa: o estúdio (mesa-redonda,
    //   pela atuação) ou o auditório (pela fama, pelo gol que viralizou). P.tv = { pend, marcado, n, ult, log }:
    //   pend = { motivo, tipo, emi, rep, adv, dia } (o convite que ainda vai chegar: o metropole.js mostra o aviso no celular e a cena
    //   do produtor na porta do prédio) · marcado = { dia, h, tipo, emi, rep, motivo } (o dia combinado: no dia, o carro da produção).
    //   Um convite por vez, no mínimo 10 dias entre um e outro; faltou = a produção fica chateada (popularidade cai um pouco).
    const TV_EMI = { estudio: ['esferico', 'bandaid', 'espneu', 'esportreva', 'agricultura', 'cnnada', 'velhapanela'], auditorio: ['sobate', 'redepeixe', 'gravacao'] };
    const TV_H = { estudio: 21, auditorio: 19 }, TV_CACHE = { estudio: 600, auditorio: 1200 };
    function tvDe() { const P = pro(); return (P.tv = P.tv || { pend: null, marcado: null, n: 0, ult: -99, log: [] }); }
    function tvGatilho(pv, res, r) {
      const T0 = temp(); if (!r || !T0 || T0.divNosso !== 'A' || pv.v.comp !== 'liga') return;
      const tv = tvDe(), d = dados().dia | 0, P = pro(); if (tv.pend || tv.marcado || d - (tv.ult | 0) < 10) return;
      const gt = ((r.estatisticas || {}).golTipos || []), bonito = gt.some((g) => ['bicicleta', 'voleio', 'longe', 'cavadinha', 'calcanhar'].includes(g));   // (8.0.32) e o de calcanhar
      const jn = jogoNosso(T0, pv.v), adv = jn.c === P.clube ? jn.f : jn.c, iv = infoVaga(T0, pv.v, jn), cl = iv.cl || [], ia = cl.findIndex((x) => x.k === adv);
      let art = 0; try { art = artilheiros(T0, 1, 'A').findIndex((x) => x.nome === '__voce' && x.k === P.clube) + 1; } catch (e) { /* nada */ }
      const rod = T0.vagas.filter((v) => v.comp === 'liga' && v.feito).length;
      const L = [];                                                       // [motivo, tipo, chance] na ordem de força
      if ((res.gols | 0) >= 3) L.push([(res.gols | 0) >= 5 ? 'manita' : (res.gols | 0) >= 4 ? 'poker' : 'hat', 'estudio', 1]);   // (8.1.1) a TV chama pelo motivo certo
      if (P.aGol1 === (T0.j1 | 0) + ':' + pv.i) L.push(['gol1', 'auditorio', 0.5]);
      if (bonito) L.push(['viral', 'auditorio', 0.55]);
      if ((res.nota || 0) >= 9) L.push(['nota', 'estudio', 0.7]);
      if (res.venceu && (res.gols | 0) > 0 && ia >= 0 && ia < 4) L.push(['zebra', 'estudio', 0.4]);
      if (art === 1 && rod >= 10) L.push(['art', 'estudio', 0.35]);
      if (popularidade.valor && popularidade.valor(P.clube) >= popularidade.teto(P.clube) * 0.85 && (tv.n | 0) < 6) L.push(['fama', 'auditorio', 0.2]);
      let nTv = res.gols | 0;
      if (souGoleiro()) {                                                 // (8.14.0) quem joga no gol: a chuva de defesas, o pênalti, a sequência sem sofrer gol e a luva da liga
        const e = r.estatisticas || {}, H = P.hist || [], df = e.defesas | 0; let sf = 0; for (let i = H.length - 1; i >= 0 && (H[i].sg | 0) > 0; i--) sf++;
        let l1 = 0; try { l1 = goleirosDe(estDe(T0, 'A'), 8, 1).findIndex((x) => x.nome === '__voce' && x.k === P.clube) + 1; } catch (er) { /* nada */ }
        const LG = []; if ((e.penDefendidos | 0) > 0) LG.push(['gkPen', 'auditorio', 0.6, 0]); if (df >= 8) LG.push(['gkPar', 'estudio', 0.8, df]); if (sf >= 4) LG.push(['gkZero', 'auditorio', 0.5, sf]); if (l1 === 1 && rod >= 10) LG.push(['gkLuva', 'estudio', 0.35, 0]); L.unshift(...LG);
      }
      for (const [motivo, tipo, ch, num] of L) {
        if (Math.random() >= ch) continue; if (num != null) nTv = num;
        const emis = TV_EMI[tipo], pT = (T0.pais || 'BR').toLowerCase(), emi = pT !== 'br' && Math.random() < 0.7 ? pT + (tipo === 'estudio' ? 1 : 2) : emis[(d + (tv.n | 0) * 3) % emis.length];   // (8.1.2) fora do Brasil, quase sempre a TV de lá (os ids do imprensa.js: 'ar1' é o canal de esportes, 'ar2' a TV aberta)
        tv.pend = { motivo, tipo, emi, adv: nomeT(adv), gols: nTv, dia: d }; gravar(); return;
      }
    }
    // os dias livres para o programa: a partir de amanhã, sem jogo nosso e sem véspera de jogo (até 3 opções em 6 dias)
    function tvDiasLivres() {
      const T0 = temp(), d = dados().dia | 0, jogos = new Set();
      if (T0) for (const v of T0.vagas) if (!v.feito && (v.comp !== 'liga' || jogoNosso(T0, v))) jogos.add(v.dia);   // (as vagas de copa ainda sem sorteio contam como jogo)
      try { if (SELg && SELg.diasDeJogo) for (const ds of SELg.diasDeJogo()) jogos.add(ds); } catch (e) { /* sem seleção */ }   // (8.0.53) os jogos da seleção também tiram o dia do programa de TV
      const out = []; for (let k = 1; k <= 6 && out.length < 3; k++) if (!jogos.has(d + k) && !jogos.has(d + k + 1)) out.push(d + k);
      return out;
    }
    // o programa: a cena do estúdio ou do auditório (imprensa.js), o cachê, a popularidade e o registro
    async function tvPrograma() {
      const tv = tvDe(), mk = tv.marcado; if (!mk) return null;
      const P = pro(), T0 = garantirLiga(temp()), pv = proximaVaga() || { v: { h: 20, comp: 'liga', r: 0 } }, jn = proximaVaga() ? jogoNosso(T0, pv.v) : { c: P.clube, f: P.clube };
      const ctx = Object.assign(ctxImprensa(pv, jn, 'convite', null), { forcarCenario: mk.tipo, forcarRep: mk.rep, motivoTV: mk.motivo, tvAdv: mk.adv, tvGols: mk.gols, h: mk.h });
      let r = null; try { r = await cenaImprensa(ctx); } catch (e) { console.warn('[Brasileirão] TV (programa):', e); }
      tv.marcado = null; tv.ult = dados().dia | 0; tv.n = (tv.n | 0) + 1;
      if (r) {
        aplicarImprensa(r, ctx, 'v', false);
        popularidade.somar(P.clube, Math.round(1.2 * popularidade.escala(P.clube) * 100) / 100, 'programa de TV (' + mk.tipo + ')');
        dados().fakes = (dados().fakes | 0) + TV_CACHE[mk.tipo];
        try { Espectros.mover('confiante', 2, 'foi à TV'); } catch (e) { /* ok */ }
      }
      tv.log.push({ dia: dados().dia | 0, tipo: mk.tipo, emi: mk.emi, motivo: mk.motivo, foi: !!r }); if (tv.log.length > 20) tv.log.shift();
      gravar(); return r ? { cache: TV_CACHE[mk.tipo] } : null;
    }
    function tvFaltou() {
      const tv = tvDe(), mk = tv.marcado; if (!mk) return;
      tv.marcado = null; tv.ult = dados().dia | 0;
      try { popularidade.somar(pro().clube, -Math.round(0.8 * popularidade.escala(pro().clube) * 100) / 100, 'faltou ao programa de TV'); } catch (e) { /* nada */ }
      tv.log.push({ dia: dados().dia | 0, tipo: mk.tipo, emi: mk.emi, motivo: mk.motivo, foi: false }); if (tv.log.length > 20) tv.log.shift(); gravar();
      if (Math.random() < 0.6) Fases.carregar('imprensa').then((imp) => { const E = (imp.EMISSORAS || []).find((e) => e.id === mk.emi); const prog = E ? (((imp.PROGRAMAS || {})[E.id] || {}).nome || E.nome) : ''; if (prog) redes({ g: 'falta', s: 'tv', tom: -1, extra: prog, grande: true }); }, () => {});   // (8.0.57) faltar ao programa também vira assunto (60%): o nome do programa vem do imprensa.js
    }
    const tvApi = {
      estado: () => { const tv = tvDe(), d = dados().dia | 0; if (tv.pend && (d - (tv.pend.dia | 0) > 5 || pro().etapa === 'fimTemporada')) { tv.pend = null; gravar(); } return { pend: tv.pend, marcado: tv.marcado }; },   // (o convite que não chegou em 5 dias expira)
      lembrou: (dia) => { const tv = tvDe(); if (tv.marcado) { tv.marcado.lembrou = dia; gravar(); } },
      remarcar: () => { const tv = tvDe(), mk = tv.marcado; if (!mk) return null; const L = tvDiasLivres(); if (!L.length) { tv.marcado = null; gravar(); return null; } mk.dia = L[0]; mk.lembrou = null; gravar(); return mk; },
      diasLivres: tvDiasLivres,
      aceitar: (dia, rep) => { const tv = tvDe(), p = tv.pend; if (!p) return null; tv.marcado = { dia, h: TV_H[p.tipo], tipo: p.tipo, emi: p.emi, rep, motivo: p.motivo, adv: p.adv, gols: p.gols }; tv.pend = null; gravar(); return tv.marcado; },
      recusar: () => { const tv = tvDe(); if (!tv.pend) return; tv.pend = null; tv.ult = dados().dia | 0; gravar(); },
      programa: tvPrograma, faltou: tvFaltou, cache: TV_CACHE, H: TV_H,
      devConvite: (motivo, tipo) => { const tv = tvDe(); tv.marcado = null; tv.pend = { motivo: motivo || 'hat', tipo: tipo || 'estudio', emi: (TV_EMI[tipo || 'estudio'] || TV_EMI.estudio)[0], adv: 'Rival', gols: 3, dia: dados().dia | 0 }; gravar(); return tv.pend; },
    };
    function infoMetro() {
      const P = pro(), T0 = temp(), ok = contratado(), t = ok ? clube() : (P.clube && TIME_DE[P.clube]) || null, pv = ok ? proximaVaga() : null;   // (9.8.0) time: sem contrato (fim da temporada, clube na C) continua o último clube, para a HUD da ilha não quebrar
      let jogo = null;
      if (pv) { const jn = jogoNosso(T0, pv.v), adv = jn.c === P.clube ? jn.f : jn.c; jogo = { dia: pv.v.dia, h: pv.v.h, adv: nomeT(adv), advK: adv, /* (8.8.0) o escudo dele na HUD da ilha */ advUni: TIME_DE[adv] && TIME_DE[adv].uni ? TIME_DE[adv].uni.slice(0, 2) : null, casa: jn.c === P.clube, comp: nomeComp(T0, pv.v), fora: foraDoJogo() };   // (8.0.57) advUni: as cores do adversário (os torcedores rivais do eventosRua.js)
        const nm = sedeMundial(T0, pv.v, jn); if (nm) { const ca = cidadeDoClube(P.clube); Object.assign(jogo, { casa: false, neutro: true, viaja: true, cidade: cidadeDoClube(nm.k), voo: vooEntre(P.clube, nm.k) && !jaNaSede(T0, pv.v), fica: jaNaSede(T0, pv.v) }); jogo.mesmaCidade = jogo.cidade === ca; }   // (9.4.0) Mundial de clubes: a sede é de um terceiro e a delegação viaja
        else if (!jogo.casa) { const ca = cidadeDoClube(P.clube), cb = cidadeDoClube(jn.c); jogo.cidade = cb; jogo.viaja = true; jogo.voo = vooEntre(P.clube, jn.c); jogo.mesmaCidade = !!cb && cb === ca; } }   // (8.0.46) todo jogo fora sai do CT com a delegação (metropole.js); voo = outro estado ou país (senão é só o ônibus)
      const Hm = ok ? (P.hist || []).filter((h) => (!h.cl || h.cl === P.clube) && !h.faltou) : [], um = Hm[Hm.length - 1];
      return { contratado: ok, etapa: P.etapa, div: ok ? T0.divNosso : null, k: P.clube || null, time: t, lugar: P.clube ? lugarDe(P.clube) : null, jogo, conf: P.conf == null ? CONF0 : P.conf, idade: P.idade || 18, n: T0 ? T0.n : 0,
        ferias: ok && janelaDe(hoje()) === 'fim' && T0.j1 > hoje() && !mundPend(), contrato: P.contrato || null, fila: M.filaMsg.length, gols: (P.est && P.est.g) | 0, jogos: (P.est && P.est.j) | 0, ocupado: !!(M.cena || M.lendo), ult: um ? ((um.pen ? um.pen[0] > um.pen[1] : um.nos > um.eles) ? 'v' : (um.pen ? um.pen[0] < um.pen[1] : um.nos < um.eles) ? 'd' : 'e') : null, saiu: !!(ok && P.saida), capitao: !!(ok && P.capitao), tecnico: t ? t.tecnico : '', /* (8.0.46) para a fala do técnico no ônibus */ cidadeK: P.clube ? (MUg ? MUg.chaveCidade(P.clube) : 'clube|' + P.clube) : '',
        fora: !!(ok && T0 && T0.pais && T0.pais !== 'BR'), pais: (T0 && T0.pais) || 'BR', liga: ok && T0 ? (MUg ? MUg.nomeLiga(T0.pais || 'BR', T0.divNosso) : T(T0.divNosso === 'A' ? 'Brasileirão A' : 'Brasileirão B')) : '' };   // (8.0.29) fora: mora na cidade grande em qualquer divisão
    }
    let ganchoVestiario = null;   // (8.0.45) a cena do vestiário da cidade grande, chamada antes da entrevista do pós-jogo
    async function jogarHoje() {
      const pv = proximaVaga(), d = dados(); if (!pv || pv.v.dia !== d.dia || M.cena || foraDoJogo(d.dia | 0)) return null;
      M.cena = true; const trava = travar(); let res = null;
      try { res = await partidaDoDia(pv); }
      catch (e) { console.error('[Brasileirão] dia de jogo (cidade grande):', e); try { Historia.abortar(); } catch (e2) { /* nada */ } }
      finally { try { api.voltarDaPartida(); } catch (e) { /* nada */ } d.hora = Math.max(d.hora, pv.v.h + VOLTA_DEPOIS); clearInterval(trava); M.cena = false; gravar(); }
      return res;
    }
    // ---- (8.0.33, pedido do Herick) A PARTIDA DA SELEÇÃO (selecao.js chama): o mesmo motor da partida do dia, com as duas seleções,
    //   no estádio que o selecao.js escolher (a casa de uma delas ou o do país-sede do torneio). PROVISÓRIO: sem a tela de enfrentamento
    //   e sem a imprensa do jogo (a entrevista da seleção é a da convocação). (8.0.39) Na COPA DO MUNDO (o.mundial): com a abertura
    //   própria (aberturaSelecao) e, ganhando a final, a festa com a taça (festaSelecao). o = { nosso, adv, casa, modelo, h, comp, fase,
    //   mata, final, fogos, num }. Devolve o resultado do motor (placar do ponto de vista da seleção dele) ou null.
    async function partidaSelecao(o) {
      if (M.cena) return null;
      M.cena = true; const trava = travar(); let r = null;
      try {
        const tA = timeMotor(TIME_DE[o.nosso], { voce: posJ() }), tB = timeMotor(TIME_DE[o.adv]); tA.torcidaA = 0.92; tB.torcidaA = 0.92; tA.popularidade = 0.95; tB.popularidade = 0.75;
        const eu = { nome: nomeJ(), posicao: posJ(), numero: o.num || numJ(), aparencia: api.aparenciaNaPartida(), confianca: 70, capitao: false, lugar: P0lugar() };
        const temA = typeof CAMPOS !== 'undefined' && CAMPOS.serieA, h = o.h || 20, horario = h < 15.5 ? 'dia' : h < 18.4 ? 'tarde' : 'noite';
        const cfg = { neutro: !!o.neutro, eventosRaros: { final: !!o.final, rival: false }, campo: temA ? Object.assign({}, CAMPOS.serieA, { modelo: o.modelo || '' }) : 'oficial', fogos: !!o.fogos && !!temA, times: [tA, tB], mandante: o.casa ? 0 : 1,
          competicao: { tipo: o.mata ? 'copa' : 'liga', nome: o.comp || T('Seleção'), rodada: 0, fase: o.fase || '', mataMata: !!o.mata, prorroga: !!o.prorroga /* (9.10.0) */, jogo: 'unico', placarIda: null },
          dificuldade: difPorEstrelas(null, o.nosso, o.adv), difEstrelas: true, clima: 'seco', gramado: 'auto' /* (9.6.2) */, horario, duracao: DUR_JOGO, usuario: eu, atributos: api.atributosJogador(), taticas: [null, null], formacoes: [null, null] };
        await api.preto(true, 500); api.sairParaPartida();
        if (o.devFesta) { await festaSelecao(o.nosso, cfg, o.num); return null; }   // (8.0.39) testes: direto para a festa da Copa do Mundo (metro.devFestaMundo)
        try { showToast(o.comp + (o.fase ? ' · ' + o.fase : '')); } catch (e) { /* nada */ }
        r = await Historia.partida({ sorteio: o.mundial ? 'abertura' : undefined, cfg, aviso: '', aoIntervalo: () => vestiarioIntervalo(cfg, { final: !!o.final, rival: false, base: 0, escudo: urlArte(o.nosso) }),   // (8.1.4) a seleção também conversa no intervalo
          aoPronto: async () => {
          if (o.mundial) { let ok = false; try { ok = await aberturaSelecao(cfg, o); } catch (e) { console.warn('[Seleção] abertura da Copa do Mundo:', e); } if (ok) return; }   // (8.0.39) a abertura própria da Copa do Mundo
          return api.preto(false, 500);
        } }).catch((e) => { console.error(e); try { Historia.abortar(); } catch (e2) { /* nada */ } return null; });
        await api.preto(true, 600);
        try { Historia.confirmarResultado(); } catch (e) { /* nada */ }
        limparHudPartida();
        if (o.mundial && o.final && r && r.placar && (r.placar[0] > r.placar[1] || (r.placar[0] === r.placar[1] && r.penaltis && r.penaltis[0] > r.penaltis[1]))) await festaSelecao(o.nosso, cfg, o.num);
        else if (o.trofeu && o.final && r && r.placar && (r.placar[0] > r.placar[1] || (r.placar[0] === r.placar[1] && r.penaltis && r.penaltis[0] > r.penaltis[1]))) await festaSelecao(o.nosso, cfg, o.num, o.trofeu);   // (9.9.0) a Eurocopa, a Copa América e a Copa Ouro também têm a festa com a taça
           // (8.0.39) campeão do mundo: a festa com a taça
        if (r) try { if (api.evoluirPartida) api.evoluirPartida(r); } catch (e) { console.warn('[Seleção] evolução:', e); }
      } catch (e) { console.error('[Seleção] partida:', e); try { Historia.abortar(); } catch (e2) { /* nada */ } }
      finally { try { api.voltarDaPartida(); } catch (e) { /* nada */ } clearInterval(trava); M.cena = false; const d = dados(); d.hora = Math.max(d.hora, (o.h || 20) + 2.2); gravar(); }
      return r;
    }
    // (9.11.0, pedido do Herick) COMEÇAR A CARREIRA JÁ NO PROFISSIONAL (carreira.js, a escolha do começo): três clubes modestos da série para escolher e o contrato, sem a várzea nem a peneira
    function opcoesComeco(div, todos) {
      if (todos) return (div === 'A' ? TIMES_A : TIMES_B).slice().sort(() => Math.random() - 0.5).map((t) => ({ k: t.k, nome: nomeT(t.k), base: Math.round(salarioDoClube(18) / 5) * 5, uf: t.uf || '' }));   // (9.13.0) o sorteio do clube do filho
      const L = (div === 'A' ? TIMES_A : TIMES_B).slice().sort((a, b) => forcaNum(a.k) - forcaNum(b.k)).slice(0, 10), o = []; while (o.length < 3 && L.length) o.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]);
      return o.map((t) => ({ k: t.k, nome: nomeT(t.k), base: Math.round(salarioDoClube(div === 'A' ? 18 : 32) / 5) * 5, uf: t.uf || '' }));
    }
    function comecarEm(div, op) {
      const d = dados(), P = pro(), b = op.base, k = op.k; if (contratado()) return false; if (typeof Calendario !== 'undefined') Calendario.acertar(d, d.dia | 0, 1, 11, op.ano);
      P.ofertas = [{ k, base: b, gol: Math.round(b * 0.04), ass: Math.round(b * 0.02), vit: Math.round(b * 0.12), luvas: b * 2, extra: 0, meses: 12, faixa: 'medio' }]; aceitarOferta(d, 0); P.presente = true; P.presenteDia = d.dia | 0; P.idade = op.idade || 18;
      if (div === 'A' && temp().divNosso !== 'A') { const Tn = temp(), tm = { A: Tn.times.A.slice(), B: Tn.times.B.slice() }; if (!tm.A.includes(k)) { const sai = tm.A.pop(); tm.B = tm.B.filter((x) => x !== k).concat(sai); tm.A.push(k); } P.temporada = novaTemporada(k, Tn.j1, Tn.n, tm); }
      P.nivelAviso = null; if (div === 'A') { d.metro = d.metro || {}; d.metro.nivelA = true; } gravar(); return true;
    }
    function devCarreira(div) {
      const d = dados(), P = pro(), lista = (div === 'A' ? TIMES_A : TIMES_B).filter((t) => t.k !== P.clube), T0 = temp();
      const daDiv = T0 && T0.times && T0.times[div] ? T0.times[div].filter((k) => k !== P.clube) : lista.map((t) => t.k);
      const k = daDiv[Math.floor(Math.random() * daDiv.length)], r = div === 'A' ? 8 : 28, base = Math.round(salarioDoClube(r) / 5) * 5;
      const o = { k, base, gol: Math.round(base * 0.04), ass: Math.round(base * 0.02), vit: Math.round(base * 0.12), luvas: 0, extra: 0, meses: 12, faixa: 'medio' };
      if (!contratado()) {
        if (typeof Calendario !== 'undefined' && !P.presente) Calendario.acertar(d, d.dia | 0, 1, 11);
        P.ofertas = [o]; aceitarOferta(d, 0); P.presente = true;
        if (div === 'A' && temp().divNosso !== 'A') { const Tn = temp(), tm = { A: Tn.times.A.slice(), B: Tn.times.B.slice() }; if (!tm.A.includes(k)) { const sai = tm.A.pop(); tm.B = tm.B.filter((x) => x !== k).concat(sai); tm.A.push(k); } P.temporada = novaTemporada(k, Tn.j1, Tn.n, tm); }
      } else aceitarProposta(Object.assign(o, { emp: 0 }), 'fim');
      P.nivelAviso = div === 'B' ? 'B' : null; P.idade = P.idade || 18; if (div === 'B') reequilibrar(d); else { d.metro = d.metro || {}; d.metro.avisarNivel = true; d.metro.nivelA = false; }
      gravar(); return k;
    }
    const metroApi = { _apos: aposMod, _declinio: declinioFisico, opcoesComeco, comecarEm, /* (9.11.0) */ semClubeFluxo: () => (pro().caiuC ? fluxoRebaixado() : null), fama, saida: saidaApi, redes, evSit: (id, x) => { const P = pro(); P.evSit = { id, x: x || '', dia: dados().dia | 0 }; gravar(); },
      despedidaPendente, despedida: () => despedidaClube(), fimTemporada: () => cenaFimTemporada(), fimTemporadaAgora,   // (8.2.0) as cenas em sequência, sem o mapa nem a rua no meio
      apresentacaoPendente: () => apresentacaoAgora(), apresentacao: () => apresentacaoClube(),   // (8.0.25); evSit: (8.0.57) as redes e a pergunta do evento de rua (eventosRua.js); (8.1.2, defeito) estes dois tinham ficado depois de um comentário e a apresentação no clube novo não acontecia mais na cidade grande
      // (8.0.28) o que o lesaoMetro.js usa: a confiança (a exigência da fisioterapia), fechar os jogos que já passaram (o relatório da semana),
      //   limpar a lesão do motor (o histórico de partidas: a carreira passa a contar em dias) e o nome do clube
      lesaoApi: { conf: (n, mot) => (contratado() ? mudarConf(n, mot) : null), fecharVagas: () => { try { fecharVagas(); } catch (e) { console.warn('[Brasileirão] fechar vagas:', e); } },
        limparMotor: () => { try { const H = lerHistorico(), f = fichaDe(H, 'sb_' + pro().clube, CHAVE_VOCE); f.lesao = null; salvo.gravar('futebolJs.historico.v1', H); } catch (e) { /* sem histórico */ } },
        clube: () => (contratado() && clube() ? clube().nome : ''), confAgora: () => { const P = pro(); return P.conf == null ? CONF0 : P.conf; } },
      feriasApi: { periodo: () => feriasPeriodo(), clube: () => (contratado() && clube() ? clube().nome : '') },
      famaEvento: (n, motivo) => (contratado() ? popularidade.somar(pro().clube, n, motivo) : null),   // (8.0.58) o casamento e o bebê mexem na popularidade (e nos seguidores) no clube atual: familia.js   // (8.0.29) as férias (feriasMetro.js): o período de agora e se já dá para escolher
      timeTreino: () => { const t = contratado() ? clube() : null; return t ? timeMotor(t) : null; },
      _climaJogo: (mand, dia) => climaDoJogo(mand, dia),   // (8.0.51) para os testes: o tempo de um jogo (decidido uma vez)
      tecnicoClube: () => { const t = contratado() ? clube() : null; return t ? { nome: t.tecnico, ap: apTecnico(t), fem: /^(Dona|Doña|Ms\.|Madame|Frau|Signora) /.test(t.tecnico) } : null; },   // (8.0.51) o técnico do clube com a MESMA aparência em todo lugar (a partida, a coletiva e o CT usam o apTecnico)   // (8.0.2) o clube no formato do motor (o treino do CT usa o elenco, o uniforme e o escudo)
      emblema: () => { const t = contratado() ? clube() : null; return !t ? null : t.pequeno ? Object.assign({}, t.emblemaSimples) : { forma: 'escudo', cor1: t.uni[0], cor2: t.uni[1], letras: t.sigla.slice(0, 2), arte: arte(t.k) }; },   // (8.0.2) o escudo do clube (as paredes do CT), sem montar o elenco
      // (8.0.50, pedido do Herick) A ESTANTE DE TROFÉUS da casa (casaVida.js): todos os títulos da carreira, em qualquer clube. [{ c (liga A/B ou a
      //   copa), nome, n (a temporada), clube, sigla, cor }]. A temporada em curso entra só com a copa já decidida em que ele jogou pelo clube.
      trofeus: (fim) => {                                                  // (9.13.0) fim: a temporada acabou e ele parou, a liga deste ano também conta (aposentadoria.js)
        const P = pro(); if (!P) return []; const out = [], trocou = (P.clubes || []).length > 0, T0 = temp();
        const nomeT = (k) => (TIME_DE[k] ? TIME_DE[k].nome : k), sig = (k) => (TIME_DE[k] ? TIME_DE[k].sigla : ''), cor = (k) => (TIME_DE[k] && TIME_DE[k].uni ? TIME_DE[k].uni[0] : '#c8202e');
        const nomeTit = (c, r) => (r && r.pais && r.pais !== 'BR' && MUg && (c === 'A' || c === 'B') ? MUg.nomeLiga(r.pais, c) : c === 'A' ? T('Brasileirão A') : c === 'B' ? T('Brasileirão B') : c === 'est' ? T('Copa Estadual') : c === 'reg' ? T('Copa Regional') : (MUg ? MUg.nomeComp(r ? { pais: r.pais || 'BR', divNosso: r.div } : T0, c) : '') || T('Copa do Brasil'));   // (8.1.1) a copa com o nome do PAÍS DAQUELA temporada (a Copa do Brasil virava Copa da Inglaterra depois da mudança)
        for (const r of P.temporadas || []) {
          const cl = r.nosso || (trocou ? null : P.clube); if (!cl) continue;
          if ((r.div === 'A' ? r.campA : r.campB) === cl) out.push({ c: r.div, nome: nomeTit(r.div, r), n: r.n, clube: nomeT(cl), sigla: sig(cl), cor: cor(cl) });
          for (const c of COPAS_TIT) if (c !== 'ic' && c !== 'mc' && r.copas && r.copas[c] === cl && !(r.presas || []).includes(c)) out.push({ c, nome: nomeTit(c, r), n: r.n, clube: nomeT(cl), sigla: sig(cl), cor: cor(cl) });
        }
        if (fim && T0 && T0.divNosso && !(P.temporadas || []).some((r) => r.n === T0.n)) try { if (campeaoDiv(T0, T0.divNosso) === P.clube) out.push({ c: T0.divNosso, nome: nomeTit(T0.divNosso, { pais: T0.pais, div: T0.divNosso }), n: T0.n, clube: nomeT(P.clube), sigla: sig(P.clube), cor: cor(P.clube) }); } catch (e) { /* a liga sem tabela */ }
        if (T0 && T0.copas && (contratado() || P.etapa === 'fimTemporada')) { const nosso = P.clube; for (const c of COPAS_TIT) { const C = T0.copas[c]; if (C && !C.mund && C.campeao === nosso && (P.hist || []).some((h) => h.comp === c && h.cl === nosso) && !out.some((x) => x.c === c && x.n === T0.n)) out.push({ c, nome: nomeTit(c), n: T0.n, clube: nomeT(nosso), sigla: sig(nosso), cor: cor(nosso) }); } }
        for (const x of P.mundTit || []) out.push({ c: x.c, nome: nomeTit(x.c), n: x.n, ano: x.ano, clube: nomeT(x.k), sigla: sig(x.k), cor: cor(x.k) });   // (9.4.0) os Mundiais de clubes (guardados na hora: ele pode trocar de clube logo depois)
        for (const x of P.luvas || []) out.push({ c: 'luva', nome: T('Melhor goleiro') + ' · ' + x.nome, n: x.n, clube: x.k ? nomeT(x.k) : '', sigla: x.k ? sig(x.k) : '', cor: '#e8b830', ano: x.ano });   // (8.14.0)
        try { if (MDOg) out.push(...MDOg.trofeus()); } catch (e) { /* sem o melhor do mundo */ }   // (8.5.2) a Bola do Mundo
        return out;
      },
      // (8.0.6) a RESENHA do CT: o que os colegas comentam (os últimos jogos, o próximo, a tabela, os rivais) e os TÍTULOS com este clube
      resenha: () => {
        if (!contratado()) return null; const P = pro(), T0 = temp(), nosso = P.clube, t = clube(); if (!T0 || !t) return null;
        const nomeT = (k) => (TIME_DE[k] ? TIME_DE[k].nome : k), div = garantirLiga(T0).divNosso, cl = classificacao(T0, div), eu = cl.find((x) => x.k === nosso) || null, pos = eu ? eu.ps : 0, lider = cl[0];
        const hist = (P.hist || []).filter((h) => !h.cl || h.cl === nosso).slice(-8).map((h) => ({ adv: nomeT(h.adv), advK: h.adv, nos: h.nos, eles: h.eles, pen: h.pen || null, casa: !!h.casa, comp: h.comp, g: h.g | 0, a: h.a | 0, df: h.df | 0, sg: h.sg | 0, pd: h.pd | 0, nota: h.nota || 0, jogou: !h.faltou && h.min !== 0, classico: classicoEntre(nosso, h.adv) }));
        let prox = null; const pv = proximaVaga(); if (pv) { const jn = jogoNosso(T0, pv.v); if (jn) { const adv = jn.c === nosso ? jn.f : jn.c; prox = { adv: nomeT(adv), advK: adv, casa: jn.c === nosso, comp: nomeComp(T0, pv.v), dia: pv.v.dia, classico: classicoEntre(nosso, adv) }; } }
        const nomeTit = (c, r) => (r && r.pais && r.pais !== 'BR' && MUg && (c === 'A' || c === 'B') ? MUg.nomeLiga(r.pais, c) : c === 'A' ? T('Brasileirão A') : c === 'B' ? T('Brasileirão B') : nomeCopa(c)), titulos = [];   // (8.0.29) a liga de fora pelo nome
        const trocou = (P.clubes || []).length > 0;   // já passou por outro clube: temporada de save antigo (sem 'nosso') não dá para saber de quem era
        for (const r of P.temporadas || []) { if (r.nosso ? r.nosso !== nosso : trocou) continue; if ((r.div === 'A' ? r.campA : r.campB) === nosso) titulos.push({ c: r.div, nome: nomeTit(r.div, r), n: r.n }); for (const c of COPAS_TIT) if (r.copas && r.copas[c] === nosso && !(r.presas || []).includes(c)) titulos.push({ c, nome: nomeTit(c), n: r.n }); }
        const jogouCopa = (c) => (P.hist || []).some((h) => h.comp === c && h.cl === nosso);   // a copa da temporada em curso só conta se ele jogou por este clube nela (chegou depois do título: não é dele)
        for (const c of COPAS_TIT) { const C = T0.copas && T0.copas[c]; if (C && C.campeao === nosso && jogouCopa(c) && !titulos.some((x) => x.c === c && x.n === T0.n)) titulos.push({ c, nome: nomeTit(c), n: T0.n, agora: true }); }
        const rivais = RIVAIS.filter((r) => r[0] === nosso || r[1] === nosso).map((r) => nomeT(r[0] === nosso ? r[1] : r[0]));
        return { clube: t.nome, sigla: t.sigla, k: nosso, div, pos, pts: eu ? eu.p : 0, jogos: eu ? eu.j : 0, n20: cl.length, lider: lider ? nomeT(lider.k) : '', liderNos: !!lider && lider.k === nosso, ptsLider: lider ? lider.p : 0, temporada: T0.n, hist, prox, titulos, rivais, est: (() => { const E = { j: 0, g: 0, a: 0, sg: 0 }; for (const h of P.hist || []) { if (h.cl !== nosso || h.faltou) continue; if (h.min !== 0) E.j++; E.sg += h.sg | 0; E.g += h.g | 0; E.a += h.a | 0; } return E; })() };   // os números SÓ deste clube (o P.est não zera na troca de clube)
      },
      // (8.0.6) "Ir para o dia do jogo" (metropole.js): o dia pulado conta como treino e comida saudável feitos; o sono vem do dormirAgora.
      //   fecharHabitos avalia os dias que já passaram (a confiança anda) sem encher o celular: as mensagens de hábito desses dias saem da fila.
      // (8.1.1, pedido do Herick) jogo que começou às 20h ou mais tarde (hoje, ou ontem se já passou da meia-noite): ele pode dormir até 1h
      //   sem contar como hábito ruim e acorda mais tarde no outro dia (o metropole.js usa no dormirAgora e na hora de mandar para casa)
      jogoTardeHoje: () => { try { if (!contratado()) return false; const T0 = temp(), d = dados(); if (!T0 || !T0.vagas) return false; const dia = d.dia | 0, h = +d.hora || 0;
        return T0.vagas.some((v) => v && (v.dia === dia || (v.dia === dia - 1 && h < 4)) && (+v.h || 0) >= 19.9 && !!jogoNosso(T0, v) && (v.feito || v.dia < dia || h >= (+v.h || 0))); } catch (e) { return false; } },
      diaPerfeito: (treinou) => { if (!contratado()) return; const d = dados(), P = pro(); if (diaDeHabito(d.dia)) (P.hab = P.hab || {})[d.dia] = { t: treinou === false ? 0 : 1, c: 1 }; },   // (8.0.27) o pulo de 30 s não treina
      fecharHabitos: () => { if (!contratado()) return null; const n0 = M.filaMsg.length; try { avaliarHabitos(); } catch (e) { console.warn('[Brasileirão] hábitos:', e); } for (let i = M.filaMsg.length - 1; i >= n0; i--) if (M.filaMsg[i][0] === 'habitos') M.filaMsg.splice(i, 1); const P = pro(); return P.conf == null ? CONF0 : P.conf; },
      // (8.0.15) um fã reconheceu o jogador num lugar da cidade grande (fasMetro.js): +1 atendeu com carinho, -1 dispensou
      popFa: (sinal) => { if (!contratado()) return; const P = pro(); popularidade.somar(P.clube, Math.round((sinal > 0 ? 1 : -1) * POP_REGRAS.autografo * popularidade.escala(P.clube) * 100) / 100, sinal > 0 ? 'fã na cidade com carinho' : 'fã na cidade dispensado'); },
      // (8.0.42) uma entrevista fora do calendário, com perguntas próprias de outro módulo (o cassinoMetro.js: dirigir bêbado, a batida)
      entrevistaExtra: async (sits, ids, cenario, extra) => { if (!contratado()) return null; const mod = await Fases.carregar('imprensa'); if (!mod || !mod.addSits) return null; mod.addSits(sits); const P = pro(), ctx = Object.assign(ctxImprensa({ v: { h: 11, comp: 'liga', r: 0 } }, { c: P.clube, f: P.clube }, 'convite', null), { forcarCenario: cenario || 'zonaMista', forcarSit: ids }, extra || {}); /* (8.0.51) extra: o que mais a cena precisa saber (o tempo do lugar: chuva) */ const r = await cenaImprensa(ctx); if (r) aplicarImprensa(r, ctx, 'e', false); return r; },
      info: infoMetro, mundo: () => MUg, chaveCidade: (k) => (MUg ? MUg.chaveCidade(k) : 'clube|' + k), tv: tvApi,   /* (8.0.29) o registro das cidades para a mudança */ jogarHoje, chegadaHoje, clubeDados, posicao: posicaoApi, _fecharVaga: fecharVaga, /* (8.0.48) o menu do clube (e, para os testes, fechar uma vaga do calendário) */ escudo: (k) => { try { return arte(k || pro().clube); } catch (e) { return null; } }, /* (8.0.47) o canvas 32 x 32 do escudo, para a barra do mapa */ ficaNaSede: () => { try { const T0 = temp(), pv = contratado() ? proximaVaga() : null, d = dados(); if (!pv || !MUg || !MUg.ehMund(pv.v) || pv.v.dia <= d.dia || !jaNaSede(T0, pv.v) || foraDoJogo(pv.v.dia)) return null; const jn = jogoNosso(T0, pv.v), nm = sedeMundial(T0, pv.v, jn); return { dia: pv.v.dia, h: pv.v.h, cidade: cidadeDoClube(nm.k), pais: MCg ? MCg.pais(nm.pais) : '', adv: nomeT(jn.c === pro().clube ? jn.f : jn.c), comp: nomeComp(T0, pv.v) }; } catch (e) { return null; } },   /* (9.4.0) o próximo jogo do Mundial de clubes é daqui a poucos dias, no mesmo país */ viagemJogo: () => { M.viagemFora = { dia: dados().dia | 0 }; M.chegPre = null; }, onibus: () => { try { return modeloOnibus(clube()); } catch (e) { return null; } }, /* (8.0.46) a viagem da delegação */ definirVestiario: (fn) => { ganchoVestiario = typeof fn === 'function' ? fn : null; }, devCarreira, devFestaMundo: (o) => partidaSelecao(Object.assign({ nosso: 'sel_bra', adv: 'sel_arg', casa: true, modelo: '', h: 20, comp: T('Copa do Mundo'), fase: T('Final'), mata: true, final: true, fogos: true, mundial: true, devFesta: true }, o || {})), subirNivel: () => reequilibrar(dados()), lugarDe, virouAno: () => { const P = pro(); P.idade = (P.idade || 18) + 1; return P.idade; } };
    // (8.0.29) O MUNDO (mundo.js, baixado antes pelo cidade.js): as ligas de fora, as continentais e o registro das cidades
    try {
      if (window.MundoFJS) MUg = window.MundoFJS.criar({ TIME_DE, LISTA: { ES: TIMES_ES, EN: TIMES_EN, FR: TIMES_FR, DE: TIMES_DE, IT: TIMES_IT, AR: TIMES_AR, CL: TIMES_CL, BO: TIMES_BO, CO: TIMES_CO }, LISTA2: LIGAS_B, LISTA3: LIGAS_C, FORA: TIMES_FORA, FINAL_26, divPadrao,   /* (8.1.14) a 2ª divisão, os reservas e os convidados */
        temProrroga /* (9.10.0) */, simularPlacar, marcarJogo, goleirosDe, penaltis, tabelaLiga, simularRodada, proximaFase, classificacao, forcaNum, mediaSet, semDe, rndDe, semanaDe, hAbs, HORAS_JOGO, EMB_B, gerarBrasao, novaTemporada,
        W: () => { const P = pro(); return (P.mundo = P.mundo || {}); }, hoje: () => hoje(), temp: () => pro().temporada || null,   /* (9.4.0) */
        anoDo: (dia) => Calendario.data(dados(), dia).ano, jan1Do: (dia) => Calendario.data(dados(), dia).jan1, mesDo: (dia) => Calendario.data(dados(), dia).mes,
        salvo: () => { const P = pro(); return [P.temporada, P.mundo, P.clube, P.temporadas, P.clubes]; },   /* (8.1.14) para saber se o save tem os times gerados de antes */
        jogador: () => { const T0 = pro().temporada; if (!T0) return null; let ano = T0.ano; if (ano == null) try { ano = Calendario.data(dados(), T0.j1).ano; } catch (e) { ano = 0; } return { pais: T0.pais || 'BR', ano }; } });
    } catch (e) { console.warn('[Brasileirão B] mundo.js:', e); MUg = null; }
    try { MCg = MUg && MUg.MC && window.MundialCarreira ? window.MundialCarreira.criar({ T: (k) => T(k), Tf: (...a) => Tf(...a), MUg, nome: nomeT, existe: (k) => !!TIME_DE[k], url: (k) => urlArte(k), data: (dia) => dataTxt(dia), fila: (x) => M.filaMsg.push(['mundial', x]), hoje: () => hoje(), ano: () => MUg.anoDoDia(hoje()), W: () => pro().mundo || {} }) : null; } catch (e) { console.warn('[Brasileirão B] mundialCarreira.js:', e); MCg = null; }   // (9.4.0)
    // (8.0.33) A SELEÇÃO (selecoes.js: as 48 e o motor; selecao.js: a convocação, os jogos e os torneios do modo história)
    let SELg = null; const SELsits = () => (SELg && SELg.SITS) || [];
    try {
      Fases.carregar('selecoes').then((SM) => { if (!SM) return; SM.registrar({ registrarExtras });
        return Fases.carregar('selecao').then((SL) => { if (SL && SL.criar) SELg = SL.criar({ api, pro, dados, gravar, TIME_DE, timeMotor, elencoB, simularPlacar, penaltis, popularidade, nomeJ, posJ, numJ, contratado, temp, SM, nomeNovo, rndDe, semDe, guardarLuva, marcarJogo, goleirosDe,
          ctxImprensa, cenaImprensa, aplicarImprensa, partida: partidaSelecao, lesionado: () => { try { return lesaoNoDia(dados().dia | 0); } catch (e) { return false; } },
          /* (9.7.0) quem não pode jogar pela seleção no dia, e a ficha dele na seleção (o vermelho de lá só vale lá) */
          foraEm: (dia) => { const L = lesaoNoDia(dia); return L ? { k: L.prisao ? 'pena' : L.licenca ? 'licenca' : 'lesao', nome: L.nomeTxt || '' } : null; }, evSit: (id, x) => { Fases.carregar('imprensa').then((m) => { if (m && m.addSits) m.addSits(SELsits()); }).catch(() => {}); metroApi.evSit(id, x); },
          voltaEm: (dia) => { const L = lesaoNoDia(dia); return L ? L.fim | 0 : 0; },
          fichaSel: { antes: (k, ama) => { const H = lerHistorico(), f = fichaDe(H, 'sb_' + k, CHAVE_VOCE); f.suspenso = 0; f.lesao = null; f.amarelos = ama | 0; salvo.gravar('futebolJs.historico.v1', H); },
            depois: (k) => { const H = lerHistorico(), f = fichaDe(H, 'sb_' + k, CHAVE_VOCE), z = { susp: f.suspenso | 0, ama: f.amarelos | 0 }; f.suspenso = 0; f.amarelos = 0; f.lesao = null; salvo.gravar('futebolJs.historico.v1', H); return z; } } }); }); })
        .catch((e) => console.warn('[Brasileirão] seleção:', e));
    } catch (e) { console.warn('[Brasileirão] seleção:', e); }
    metroApi.selecao = () => SELg;
    // (8.16.0, pedido do Herick) o que os espectros.js e espectrosCenas.js usam da carreira: o número, o elenco de verdade (as cenas), a suspensão, a confiança do técnico e a popularidade
    metroApi.numero = () => numJ(); metroApi.elencoCena = () => (contratado() ? timeMotor(clube(), { voce: posJ() }) : null); metroApi.presidente = () => { const q = presidenteDoClube(); return { nome: q.nome, fem: q.fem != null ? !!q.fem : q.genero === 'F', ap: q.ap || q.aparencia || q }; };
    metroApi.esp = {
      suspender: (n) => { try { const H = lerHistorico(), f = fichaDe(H, 'sb_' + pro().clube, CHAVE_VOCE); f.suspenso = Math.max(0, (f.suspenso | 0) + n); salvo.gravar('futebolJs.historico.v1', H); } catch (e) { console.warn('[Brasileirão] suspensão:', e); } },
      suspenso: () => { const f = fichaVoce(); return f ? f.suspenso | 0 : 0; }, confianca: (n) => mudarConf(n, 'historia'), popular: (n) => { const P = pro(); popularidade.somar(P.clube, n, 'história dos espectros'); }, classico: (k) => !!classicoEntre(pro().clube, k),
      vest: (def, res) => { const pv = proximaVaga(); return pv ? cenaTecnico(def, pv.v, jogoNosso(temp(), pv.v), true, res || 'e') : null; },   // (8.18.0) só para ver as cenas no modo de testes: a sala com o time de agora
    };
    // (8.5.2, pedido do Herick) O MELHOR DO MUNDO (melhorMundo.js: a avaliação, o calendário e a repercussão; premiacao.js: a cerimônia) e o PRESIDENTE (presidente.js)
    let MDOg = null;
    try {
      Fases.carregar('melhorMundo').then((MM) => { if (MM && MM.criar) MDOg = MM.criar({ guardarLuva, api, pro, dados, gravar, TIME_DE, elencoB, marcarJogo, estDe, garantirLiga, campeaoDiv, premiosSerieB, forcaNum, popularidade, fama, nomeJ, posJ, contratado, temp, redes, semDe, timeMotor, vozJog, MUg: () => MUg, selecao: () => SELg,
        palco: palcoDe, presidente: () => presidenteDoClube(), tecnico: () => metroApi.tecnicoClube(), entrevista: (s, ids, cen, ex) => metroApi.entrevistaExtra(s, ids, cen, ex) }); }, (e) => console.warn('[Brasileirão] melhorMundo.js não veio:', e));
      if (MUg) { const sai0 = MUg.sairDoPais; MUg.sairDoPais = (T0, h) => { const r = sai0(T0, h); try { if (MDOg) MDOg.foto(T0); } catch (e) { console.warn('[Brasileirão] foto ao sair do país:', e); } return r; }; }   // (saiu no meio: o que ele fez lá também conta)
    } catch (e) { console.warn('[Brasileirão] melhor do mundo:', e); }
    const mdoAgora = () => { try { return !!(MDOg && MDOg.ativo()); } catch (e) { return false; } };   // ele é o melhor do mundo agora?
    metroApi.mdo = () => MDOg; metroApi.mdoAtivo = mdoAgora; metroApi.palcoMdo = palcoDe; metroApi.parGala = parGala; metroApi.presidenteChama = cenaPresidente; metroApi.presidenteClube = () => presidenteDoClube(); metroApi.presidentePendente = () => { const P = pro(); return !!(contratado() && P.presCasa && P.presCasa.k === P.clube); };
    // (8.1.11, pedido do Herick) A PRISÃO POR PENSÃO (pensaoMetro.js chama no meio da cena, com a tela preta): 2 anos passam de uma vez. O mundo.js já sabia
    //   fazer isso (sair de um país e chegar noutro clube numa data qualquer): a temporada de agora é fechada e a nova nasce na data da saída, com as
    //   divisões de lá. O contrato acaba, só um clube fraco da Série B do Brasil aceita, a popularidade fica com 10% do que era, a faixa e o empresário vão embora.
    metroApi.prisao = (anos) => {
      const P = pro(), d = dados(), T0 = temp(); if (!contratado() || !T0 || !MUg) return null; const antigo = P.clube, r = { de: TIME_DE[antigo] ? TIME_DE[antigo].nome : '', pop0: Math.round(popularidade.valor(antigo)), seg0: (P.fama && P.fama.seg) | 0 };
      let divAnt = null; try { divAnt = divDe(garantirLiga(T0), antigo); } catch (e) { divAnt = null; }
      try { MUg.sairDoPais(T0, agora()); } catch (e) { console.warn('[Brasileirão] prisão:', e); }
      const dias = Math.round(360 * (anos || 2));   // (8.1.15) a pena pode ter meses (crimesMetro.js): 1,5 ano são 540 dias
      d.dia = (d.dia | 0) + dias; d.hora = 9; M.filaMsg.length = 0;
      const { ano } = MUg.temporadaNoDia('BR', hoje()), Bs = MUg.garantirPais('BR', ano).times.B.slice().filter((k) => k !== antigo && TIME_DE[k]).sort((a, b) => forcaTime(TIME_DE[a]).media - forcaTime(TIME_DE[b]).media), k = pk(Bs.slice(0, 5)) || Bs[0];
      const base = Math.max(60, Math.round(salarioDoClube(36) * 0.6 / 5) * 5);
      (P.clubes = P.clubes || []).push({ k: antigo, ate: hoje() - dias, quebrou: true });
      if (P.emp && P.emp.id !== 6) { (P.empHist = P.empHist || []).push({ id: P.emp.id, desde: P.emp.desde, pagas: P.emp.pagas }); P.emp = null; } else if (P.emp) P.emp.prox = hoje();   // (o Seu Alcimar é vizinho: fica)
      popP(); for (const q of Object.keys(P.pop)) P.pop[q] = Math.round(P.pop[q] * 10) / 100; if (P.fama) P.fama.seg = Math.round((P.fama.seg || 0) * 0.1);
      P.temporada = MUg.temporadaAoChegar(k, (T0.n | 0) + Math.max(1, Math.round(anos || 2)), hoje(), agora()); nivelAplicado = null; aplicarNiveis(P);
      Object.assign(P, { clube: k, etapa: 'contratado', conf: 25, chance: false, manter: false, habAval: hoje(), hab: {}, contratoDia: hoje(), saida: null, saidaConv: null, emprestado: null, janela: null, caiuC: null, evSit: null, galaVista: false, comemorou: false, pagoPremios: false, festas: [], idadeAviso: 0, idade: (P.idade || 18) + Math.max(1, Math.round(anos || 2)),
        contrato: { faixa: 'medio', base, gol: 5, ass: 3, vit: 10, extra: 0, luvas: 0, meses: 12, desde: hoje(), fim: fimDoContrato(d, hoje(), 12), emp: 0 } }, novoNoClube());
      P.pop[k] = Math.max(1, Math.round(popularidade.inicio(k) * 10) / 100);
      P.apresentar = { tom: null, k, de: null, motivo: 'cadeia', quebrou: true, divAnt, est: { j: 0, g: 0, tit: 0 }, emp: 0, luvas: 0, base, baseAnt: 0, volta: false, dia: hoje() };
      try { metroApi.lesaoApi.limparMotor(); } catch (e) { /* nada */ }
      gravar(); return Object.assign(r, { k, clube: TIME_DE[k].nome, base, dias });
    };
    // (8.23.0, pedido do Herick: "a personagem que já joga: perguntar ao abrir") ela escolheu passar para o FUTEBOL FEMININO num save de antes: fica no mesmo clube, com o contrato, o
    //   dinheiro, a popularidade, os números e os títulos; a temporada do clube recomeça no campeonato feminino (o que já passou do ano entra simulado), o mundo, as
    //   transferências dos elencos e a seleção nascem de novo. Roda uma vez só (dados.femMudar, posto pelo MundoGenero no jogo.js).
    function irParaFeminino() {
      const P = pro(), T0 = P.temporada, n = T0 ? T0.n | 0 || 1 : 1; P.mundo = {}; P.niveis = {}; P.niveisV2 = true; P.v27 = 1; for (const x of ['elencoMov', 'refNiv', 'opsP', 'opsV', 'janela', 'saida', 'saidaConv', 'emprestado', 'copasJog']) delete P[x]; if (P.caiuC) P.caiuC = Object.assign({}, P.caiuC, { ofertas: null, R: null });   // (sem clube: as propostas novas são dos times femininos)
      nivelAplicado = null;
      if (P.selecao) { const s = P.selecao; P.selecao = Object.assign({}, s, { desde: hoje(), jan: {}, sedes: {}, elim: {}, tor: {}, pool: null, conv: 0 }); }
      if (Array.isArray(P.ofertas) && P.ofertas.length && !contratado()) P.ofertas = gerarOfertas(P.ofertas[0].faixa || 'medio', personalidade(), semDe('ofF|' + hoje()));
      if (T0 && P.clube && TIME_DE[P.clube] && MUg) { P.temporada = null; P.temporada = MUg.temporadaAoChegar(P.clube, n, hoje(), agora()); Object.assign(P, { comemorou: false, pagoPremios: false, galaVista: false, habAval: hoje(), hab: {} }); M.filaMsg.length = 0; aplicarNiveis(P); }
    }
    if (dados().femMudar && mundoG === 'F') { try { irParaFeminino(); delete dados().femMudar; } catch (e) { console.error('[Feminino] mudar o save:', e); } }
    metroApi.irParaFeminino = irParaFeminino;
    return { metro: metroApi, tick, alvos, popularidade, fama, presente, horasNoDia, ANTES_ONIBUS, VOLTA_DEPOIS, contratarAlcimar, demitirAlcimar, empresario: (id) => EMP_DE(id), _M: M, _pop: { POP_REGRAS, deltaPopJogo, bonusEntrevista, RIVAIS, classicoEntre },
      _fns: { copasPresas, copaPresa, _vestDepois: (tipo, resu) => { const pv = proximaVaga(); return cenaTecnico(tipo, pv.v, jogoNosso(temp(), pv.v), true, resu); }, _estClube: estClube, _apTecnico: (k) => apTecnico(TIME_DE[k || pro().clube]), _festa: (tr, v, jn) => { M.jogoFesta = { v, jn }; return festaTitulo(tr, cfgJogo(v, jn, {}), v.comp); }, ctxImprensa, cenaImprensa, _salTopo: (k) => Math.round(tetoProposta((MUg && MUg.paisDe(k) !== 'BR' ? MUg.salarioFora(k) : salarioDoClube(rankingTimes(temp()).indexOf(k))) * fatorTopo(k) * 1.25)), _times: () => Object.keys(TIME_DE), _forca: forcaNum,   /* (8.1.1) testes do teto dos salários */ aceitarProposta, gerarPropostasJanela, prepararMercado, mensagemMercado, mercadoDaJanela, decidirSaidaJogador, simularPartida, trocarTimeNaTemporada, telaPropostas, telaClassificacao, fecharVagas, fecharVaga, cfgJogo, nomeComp, janelaDe, ligaDoClube, virarTemporada: (j1) => virarTemporada(pro(), j1), apresentacaoClube, ctxApresentacao, cenaApresentacao, coletivaApresentacao, gruposApresentacao, cenaTecnico, numJ, fluxoRebaixado, gerarPropostasRebaixado, novaTemporadaDoClube2: () => novaTemporadaDoClube(), chegadaEstadio, ctxAutografo, ctxImprensa, cenaImprensa, aplicarImprensa, decidirImprensa, coletivaImprensa, infoVaga, tickJanela, tickEmpresario, gerarPropostasJanela, telaEmpresarios, telaPropostas, contratarEmpresario, aceitarProposta, desempenhoJanela, cobrarEmpresario, janelaDe, mensagemCarreira, cfgJogo, telaClassificacao, cenaFimTemporada, novaTemporadaDoClube, escalacao, mudarConf, fecharVagas, fecharVaga, proximaVaga, jogoNosso: (v) => jogoNosso(temp(), v), criarOnibus, tirarOnibus, embarcar, partidaDoDia, assistirDoBanco, telaPreJogo, telaPosJogo, registrarJogo, avaliarHabitos, registrarHabitos, missaoDoDia, montarAquecimento, desmontarAquecimento, ganchoAquecimento, anosAvancando, cfgJogo, festaTitulo, cenaFimTemporada, premiosDaFesta, jogadoresDaFesta } };
  }

  // ============================================================================================ A CARTA (o quarto, fase2.js)
  //   carta.mostrar(ofertas, nome) → a folha com as 3 propostas; resolve o índice escolhido (a escolha pede confirmação).
  //   aceitarOferta(c, i) → grava no save da cidade (c): clube, contrato, a confiança inicial, a temporada e as luvas.
  const FRASE_FAIXA = { bom: 'um dos melhores times do Brasileirão B', medio: 'um time bom do Brasileirão B', ruim: 'um time do Brasileirão B' };
  function cssCarta() {
    if (document.getElementById('sbCartaCss')) return;
    const st = document.createElement('style'); st.id = 'sbCartaCss';
    st.textContent = `
.sbCarta{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(10,8,6,.72);padding:calc(8px + env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));box-sizing:border-box}
.sbFolha{width:min(860px,100%);max-height:100%;overflow:auto;background:#f4ecd8;color:#2a1f14;border:3px solid #8a6a3a;box-shadow:0 8px 0 rgba(0,0,0,.4);padding:10px 14px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;font:600 12px/1.35 var(--font-body,serif)}
.sbFolha h2{margin:0;font:700 15px/1.15 var(--font-display,monospace);letter-spacing:.06em;text-align:center;color:#5a3a1a}
.sbFolha .sub{margin:0;text-align:center;font-size:11px;opacity:.8}
.sbOfs{display:flex;gap:10px;overflow-x:auto;padding-bottom:4px;scroll-snap-type:x mandatory}
.sbOf{flex:1 1 0;min-width:min(222px,76vw);scroll-snap-align:start;background:#fffaf0;border:2px solid #b8986a;padding:8px 10px;display:flex;flex-direction:column;gap:4px}
.sbOf .cab{display:flex;gap:8px;align-items:center}.sbOf img{width:46px;height:46px;image-rendering:pixelated}
.sbOf .cab b{font:700 13px/1.1 var(--font-display,monospace);display:block}.sbOf .est{color:#c8902a;letter-spacing:1px}
.sbOf h5{margin:4px 0 0;font:700 10px/1 var(--font-display,monospace);letter-spacing:.08em;color:#8a5a2a;text-transform:uppercase}
.sbOf p{margin:0;font-size:11px}.sbOf .din{font:700 14px/1.1 var(--font-display,monospace);color:#1f6a2a}
.sbOf button{margin-top:auto;height:36px;font:700 12px/1 var(--font-display,monospace);letter-spacing:.06em;background:#2a1f14;color:#f4ecd8;border:2px solid #000;cursor:pointer;text-transform:uppercase}
.sbConf{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.sbConf button{min-width:150px;height:38px;font:700 12px/1 var(--font-display,monospace);border:2px solid #000;cursor:pointer;text-transform:uppercase}
.sbConf .sim{background:#1f6a2a;color:#fff}.sbConf .nao{background:#e8dcc0;color:#2a1f14}
.sbFolha.comCar{height:100%;overflow:hidden}.sbFolha.comCar>*{flex:none}.sbFolha.comCar>.sbCar{flex:1 1 auto}
.sbCar{position:relative;min-height:150px;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.sbCar>.sbOf{position:absolute;top:2px;bottom:2px;left:50%;width:min(440px,62%);min-width:0;box-sizing:border-box;transform:translateX(-50%);transition:transform .28s ease,filter .28s ease,opacity .28s ease;display:flex;flex-direction:column;gap:5px;z-index:1;opacity:0;pointer-events:none}
.sbCar>.sbOf.c0{opacity:1;pointer-events:auto;z-index:3;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.sbCar>.sbOf.cE,.sbCar>.sbOf.cD{opacity:1;pointer-events:auto;cursor:pointer;z-index:2;filter:brightness(.42) saturate(.6)}
.sbCar>.sbOf.cE{transform:translateX(-50%) translateX(-80%) scale(.76)}.sbCar>.sbOf.cD{transform:translateX(-50%) translateX(80%) scale(.76)}
.sbCar>.sbOf.cE *,.sbCar>.sbOf.cD *{pointer-events:none}
.sbCar>.sbOf.antes{transform:translateX(-50%) translateX(-160%) scale(.6)}.sbCar>.sbOf.depois{transform:translateX(-50%) translateX(160%) scale(.6)}
.sbCar .sbOf .cab{flex:none;min-width:0}.sbCar .sbOf .cab>div{min-width:0}.sbCar .sbOf .cab small{display:block;overflow-wrap:anywhere}
.sbCar .sbOf .corpo{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:3px;padding-right:2px}
.sbCar .sbOf p,.sbCar .sbOf b,.sbCar .sbOf h5{overflow-wrap:anywhere}.sbCar .sbOf .din{font-size:13px}
.sbCar .sbOf>button{flex:none;margin-top:0;height:40px;min-height:40px}
.sbCarNav{display:flex;align-items:center;justify-content:center;gap:6px;min-height:14px}.sbCarNav i{display:block;width:8px;height:8px;background:#c8b890;border:1px solid #8a6a3a}.sbCarNav i.on{background:#2a1f14;width:16px}
@media (max-height:420px){.sbFolha.comCar{padding:6px 12px;gap:5px}.sbFolha.comCar h2{font-size:13px}.sbFolha.comCar .sub{font-size:10px;line-height:1.25}.sbCar .sbOf{padding:6px 8px}.sbCar .sbOf img{width:36px;height:36px}}
`;
    document.head.appendChild(st);
  }
  // (8.1.1, pedido do Herick: "a HUD está horrível") O CARROSSEL das propostas e dos empresários: um cartão por vez no meio, claro e
  //   inteiro; o de antes e o de depois pequenos e escuros nos cantos (como folhas soltas). Toque num deles, arraste para o lado ou use as
  //   setas do teclado para passar. Todos os cartões têm a mesma altura: o botão fica sempre no mesmo lugar (embaixo) e o texto que não
  //   cabe rola por dentro do cartão (nada sai da folha). Chamado depois de cada innerHTML com uma .sbOfs (vira .sbCar).
  function carrossel(raiz, ini) {
    const box = raiz.querySelector('.sbOfs'); if (!box) return null;
    const folha = box.closest('.sbFolha'); if (folha) folha.classList.add('comCar');
    box.className = 'sbCar'; const C = [...box.children].filter((c) => c.classList.contains('sbOf'));
    for (const c of C) {                                                 // o miolo do cartão (tudo menos o cabeçalho e o botão) rola por dentro
      const corpo = document.createElement('div'); corpo.className = 'corpo'; const filhos = [...c.children];
      for (const f of filhos) if (!f.classList.contains('cab') && !(f.tagName === 'BUTTON' && f === filhos[filhos.length - 1])) corpo.appendChild(f);
      const cab = c.querySelector(':scope > .cab'); if (cab && cab.nextSibling) c.insertBefore(corpo, cab.nextSibling); else c.insertBefore(corpo, c.firstChild);
    }
    const nav = document.createElement('div'); nav.className = 'sbCarNav'; nav.setAttribute('aria-hidden', 'true'); nav.innerHTML = C.map(() => '<i></i>').join(''); box.after(nav);
    let i = Math.max(0, Math.min(C.length - 1, ini | 0));
    const pintar = () => { C.forEach((c, k) => { c.classList.remove('c0', 'cE', 'cD', 'antes', 'depois'); c.classList.add(k === i ? 'c0' : k === i - 1 ? 'cE' : k === i + 1 ? 'cD' : k < i ? 'antes' : 'depois'); c.setAttribute('aria-hidden', k === i ? 'false' : 'true'); }); [...nav.children].forEach((q, k) => q.classList.toggle('on', k === i)); };
    const ir = (k) => { const n = Math.max(0, Math.min(C.length - 1, k)); if (n === i) return; i = n; pintar(); try { if (typeof Som !== 'undefined' && Som.clique) Som.clique(); } catch (e) { /* sem som */ } };
    box.addEventListener('click', (e) => { const c = e.target.closest('.sbOf'); if (!c || c.classList.contains('c0')) return; e.stopPropagation(); e.preventDefault(); ir(C.indexOf(c)); }, true);   // tocou no da esquerda ou da direita: ele vem para o meio (o botão dele não dispara)
    let x0 = null; box.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); box.addEventListener('pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) ir(i + (dx < 0 ? 1 : -1)); });
    const tecla = (e) => { if (!raiz.isConnected) { window.removeEventListener('keydown', tecla, true); return; } if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1); } };
    window.addEventListener('keydown', tecla, true);
    pintar(); return { ir, atual: () => i };
  }
  const carta = {
    mostrar(ofertas, nome) {
      cssCarta();
      return new Promise((ok) => {
        const el = document.createElement('div'); el.className = 'sbCarta';
        const card = (o, i) => {
          const t = TIME_DE[o.k];
          return '<div class="sbOf"><div class="cab"><img src="' + urlArte(t.k) + '" alt=""><div><b>' + escH(t.nome) + '</b><span class="est">' + estrelasTxt(t.estrelas) + '</span></div></div>'
            + '<h5>' + escH(T('Contrato')) + '</h5><p class="din">' + escH(Tf('{0} fakes por jogo', o.base + (o.extra | 0))) + '</p>'
            + '<p>' + escH(Tf('+{0} por gol · +{1} por assistência', o.gol, o.ass)) + '</p><p>' + escH(Tf('Bônus por vitória: {0} fakes', o.vit)) + '</p><p>' + escH(Tf('Luvas (na assinatura): {0} fakes', o.luvas)) + '</p>'
            + (o.extra ? '<p>' + escH(Tf('Inclui +{0} por jogo pela sua personalidade.', o.extra)) + '</p>' : '')
            + '<p>' + escH(Tf('Duração: {0} meses', o.meses || 12)) + '</p>'
            + '<h5>' + escH(T('Como o time joga')) + '</h5><p>' + escH(Tf('{0} · {1}', t.formacao, T(NOME_TATICA[t.tatica] || t.tatica))) + '</p><p>' + escH(T(t.estilo)) + '</p><p>' + escH(Tf('Técnico: {0}', t.tecnico)) + '</p>'
            + '<button type="button" data-i="' + i + '">' + escH(T('Escolher')) + '</button></div>';
        };
        const lista = () => { el.innerHTML = '<div class="sbFolha"><h2>' + escH(Tf('PROPOSTAS PARA {0}', String(nome || '').toUpperCase())) + '</h2><p class="sub">' + escH(T('Depois da peneira, três clubes do Brasileirão B querem você. Escolha um:')) + '</p><div class="sbOfs">' + ofertas.map(card).join('') + '</div></div>'; carrossel(el, +el.dataset.sel || 0); };   // (8.1.1) o carrossel
        const confirmar = (i) => {
          const t = TIME_DE[ofertas[i].k];
          el.innerHTML = '<div class="sbFolha" style="width:min(460px,100%)"><h2>' + escH(Tf('Aceitar a proposta do {0}?', t.nome)) + '</h2><div style="text-align:center"><img src="' + urlArte(t.k) + '" alt="" style="width:72px;height:72px;image-rendering:pixelated"></div>'
            + '<div class="sbConf"><button type="button" class="sim" data-c="1">' + escH(T('Aceitar')) + '</button><button type="button" class="nao" data-c="0">' + escH(T('Ver as outras')) + '</button></div></div>';
        };
        el.onclick = (e) => {
          const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.i != null) { el.dataset.sel = b.dataset.i; confirmar(+b.dataset.i); return; }
          if (b.dataset.c === '1') { el.remove(); ok(+el.dataset.sel); return; }
          if (b.dataset.c === '0') lista();
        };
        lista(); (document.getElementById('raizJogo') || document.body).appendChild(el);
      });
    },
  };
  function aceitarOferta(c, i) {
    const P = (c.pro = c.pro || { etapa: 'carta' }), o = (P.ofertas || [])[i]; if (!o) return null;
    P.apresentar = { k: o.k, de: null, motivo: 'primeiro', est: { j: 0, g: 0, tit: 0 }, emp: o.emp | 0, luvas: o.luvas | 0, base: o.base | 0, baseAnt: 0, volta: false, dia: c.dia | 0 };   // (8.0.25) a apresentação no primeiro clube
    Object.assign(P, novoNoClube(), { clube: o.k, contrato: o, etapa: 'contratado', contratoDia: c.dia | 0, conf: CONF0, chance: false, manter: false, habAval: c.dia | 0, est: { j: 0, tit: 0, g: 0, a: 0, nota: 0, bons: 0, min: 0, v: 0 }, hist: [], ganhos: 0, estJ: {} });
    // (7.4.6) a 1ª temporada: a do ano da carta (a peneira foi em 8 de janeiro; a liga começa no fim do mês). Se por algum motivo a
    //   carta chegou depois do começo, o calendário é acertado para a carta ser em 11 de janeiro.
    if (typeof Calendario !== 'undefined') { if (Calendario.data(c, c.dia | 0).doAno > 20) Calendario.acertar(c, c.dia | 0, 1, 11); P.contrato.desde = c.dia | 0; P.contrato.fim = fimDoContrato(c, c.dia | 0, o.meses || 12); }
    P.temporada = novaTemporada(o.k, typeof Calendario !== 'undefined' ? Calendario.jan1(c, c.dia | 0) : (c.dia | 0) + 1, 1);
    c.fakes = (c.fakes | 0) + (o.luvas | 0);
    reequilibrar(c); P.nivelAviso = 'B'; P.idade = P.idade || 18;      // (8.0.0) liga nova: as habilidades voltam para o 5 (o aviso sai na cidade)
    return o;
  }
  // (8.0.0) O REEQUILÍBRIO ao subir de liga (várzea → Brasileirão B → Brasileirão A): toda habilidade acima de 5 volta para 5 (quem
  //   nunca passou de 5 fica como está). O piso do destreino desce junto. Não vale para trocar de país.
  function reequilibrar(c) {
    const at = c && c.atributos; if (!at) return false; let mudou = false;
    for (const k of Object.keys(at)) if (typeof at[k] === 'number' && at[k] > 5) { at[k] = 5; mudou = true; }
    if (c.atribPiso) for (const k of Object.keys(c.atribPiso)) if (c.atribPiso[k] > 5) c.atribPiso[k] = 5;
    try { if (typeof PERSONAGEM !== 'undefined') PERSONAGEM.atributos = Object.assign({}, at); } catch (e) { /* nada */ }
    return mudou;
  }
  // (8.0.0) ONDE FICA CADA CLUBE (o registro que aparece no mapa da cidade grande): país e, no Brasil, o estado
  const LIGA_PAIS = [[() => TIMES_ES, 'ES'], [() => TIMES_EN, 'EN'], [() => TIMES_FR, 'FR'], [() => TIMES_DE, 'DE'], [() => TIMES_IT, 'IT'], [() => TIMES_AR, 'AR'], [() => TIMES_CL, 'CL'], [() => TIMES_BO, 'BO'], [() => TIMES_CO, 'CO']];
  function lugarDe(k) {
    if (MUg) try { return MUg.lugar(k); } catch (e) { /* o registro antigo */ }   // (8.0.29) { pais, uf, cidade, neve }
    const t = TIME_DE[k]; if (!t) return { pais: 'BR', uf: '' };
    if (t.uf) return { pais: 'BR', uf: t.uf };
    for (const [L, p] of LIGA_PAIS) { try { if (L().some((x) => x.k === k)) return { pais: p, uf: '' }; } catch (e) { /* liga que não existe */ } }
    return { pais: 'BR', uf: '' };
  }
  const fraseOferta = (o) => Tf('Uau, o {0}, {1}, me fez uma proposta! Eu preciso aceitar.', TIME_DE[o.k].nome, T(FRASE_FAIXA[o.faixa] || FRASE_FAIXA.medio));

  // (8.4.2) os números do jogador num clube só: { j, tit, g, a, nota } (P.estK, somado no registrarJogo; save antigo: do histórico)
  function estDoClube(P, k) {
    k = k || P.clube; const M0 = P.estK || {}; if (M0[k]) return M0[k];
    if (!(P.clubes || []).length && k === P.clube && P.est) return { j: P.est.j | 0, tit: P.est.tit | 0, g: P.est.g | 0, a: P.est.a | 0, sg: P.est.sg | 0, df: P.est.df | 0, nota: P.est.nota || 0 };
    const E = { j: 0, tit: 0, g: 0, a: 0, sg: 0, df: 0, nota: 0 };
    for (const h of P.hist || []) { if (h.cl !== k || h.faltou || h.nj || h.min === 0) continue; E.j++; if (h.tit) E.tit++; E.g += h.g | 0; E.a += h.a | 0; E.sg += h.sg | 0; E.df += h.df | 0; E.nota = Math.round((E.nota + (+h.nota || 0)) * 10) / 10; }
    return E;
  }
  // ============================================================================================ O APP CARREIRA (aba Brasileirão B)
  function carreiraHtml(c, nomeJog, esc) {
    const P = c.pro || {}, T0 = P.temporada; if (!T0 || !P.clube) return '<p class="crVazio">' + esc(Tg('Você ainda não é jogador profissional.')) + '</p>';
    const t = TIME_DE[P.clube], E = P.est || {}, num = (v, tt) => '<div class="crNum"><b>' + esc(String(v)) + '</b><span>' + esc(T(tt)) + '</span></div>';
    let h = '<div class="crCard"><h4><img src="' + urlArte(t.k) + '" alt="">' + esc(t.nome) + '</h4>' + (typeof I18N !== 'undefined' && I18N['GERENCIAR TIME'] && P.etapa !== 'semClube' ? '<p><button type="button" class="loBtn" data-a="gerTime">' + esc(T('GERENCIAR TIME')) + '</button></p>' : '') + '<p>' + esc(Tf('Confiança do técnico: {0}/100', P.conf | 0)) + ' · ' + esc(Tf('Contrato: {0} fakes por jogo', (P.contrato.base | 0) + (P.contrato.extra | 0))) + '</p><p>' + esc(Tf('Ganhos como profissional: {0} fakes', P.ganhos | 0)) + '</p></div>';
    {                                                                     // (7.4.6) a data, o contrato e o empresário
      const Cn = P.contrato || {}, temCal = typeof Calendario !== 'undefined', dt = (x) => (temCal ? Calendario.comAno(c, x, true) : String(x));
      const Em = P.emp && (c.dia | 0) < P.emp.desde + PACOTE_MESES * 30 ? P.emp : null, e = Em && EMP_DE(Em.id);
      h += '<div class="crCard"><p>' + esc(Tf('Hoje: {0}', temCal ? Calendario.longo(c) + ' ' + Calendario.data(c).ano : '')) + '</p>'
        + (Cn.fim ? '<p>' + esc(Tf('Contrato até {0} ({1} meses)', dt(Cn.fim), Cn.meses || 12)) + '</p>' : '')
        + '<p>' + esc(e ? Tf('Empresário: {0} · {1} fakes por mês · mensalidades pagas: {2} de 5 · até {3}', e.nome, e.preco, Em.pagas, dt(Em.desde + PACOTE_MESES * 30)) : T('Sem empresário.')) + '</p></div>';
    }
    const j = E.j | 0;
    if ((P.clubes || []).length) { const K = estDoClube(P); h += '<div class="crCard"><p>' + esc(Tf('Neste clube: {0} jogos, {1} gols e {2} assistências', K.j, numPos(K).g, numPos(K).a)) + (K.j ? ' · ' + esc(T('Nota média')) + ' ' + (Math.round(K.nota / K.j * 10) / 10).toFixed(1) : '') + '</p><p>' + esc(T('Na carreira profissional:')) + '</p></div>'; }   // (8.4.2) os números do clube de agora, separados dos da carreira
    h += '<div class="crNums">' + num(j, 'Jogos') + num((E.tit | 0) + ' / ' + j, 'Como titular') + (souGoleiro() ? num(E.sg | 0, 'Jogos sem sofrer gol') + num(E.df | 0, 'Defesas') : num(E.g | 0, 'Gols') + num(E.a | 0, 'Assistências')) + num(j ? (Math.round(E.nota / j * 10) / 10).toFixed(1) : '—', 'Nota média') + num(E.min | 0, 'Minutos') + '</div>';
    // (7.3.0) a temporada inteira: as duas séries, as copas, a artilharia e as temporadas passadas (seções que abrem e fecham)
    aplicarNiveis(P); garantirLiga(T0);
    const sec = (titulo, corpo, aberto) => '<details class="crSec"' + (aberto ? ' open' : '') + '><summary>' + esc(titulo) + '</summary>' + corpo + '</details>';
    const div = T0.divNosso, outra = div === 'A' ? 'B' : 'A';
    h += '<style>' + CSS_TABELAS + '.crSec{margin:0}.crSec>summary{cursor:pointer;font:800 13px/1.2 system-ui;padding:8px 10px;background:#1f2a44;color:#fff;border-radius:6px}.crSec[open]>summary{margin-bottom:8px}'
      + '#f2Pc .tbEst{color:#c8902a}#f2Pc .tbNos{color:#c8642a}#f2Pc .tbTab tr.sobe td:first-child{box-shadow:inset 3px 0 0 #2f9a48}#f2Pc .tbTab tr.cai td:first-child{box-shadow:inset 3px 0 0 #c8352b}#f2Pc .tbSub{color:#556}</style>';
    const ligaN = (dv) => (MUg && T0.pais && T0.pais !== 'BR' ? MUg.nomeLiga(T0.pais, dv) : null);   // (8.0.29) a liga de fora
    h += sec(ligaN(div) ? Tf('Temporada {0} · {1}', T0.n, ligaN(div)) : Tf('Temporada {0} · Brasileirão {1}', T0.n, letraDiv(div)), '<div class="crCard">' + htmlTabela(T0, div, P.clube, esc) + '</div>', true);
    h += sec(ligaN(outra) || Tf('Brasileirão {0}', outra), '<div class="crCard">' + htmlTabela(T0, outra, P.clube, esc) + '</div>', false);
    h += sec(T('Copas'), htmlCopas(T0, P.clube, esc), false);
    if (MCg) try { h += sec(MCg.nomeAba(), MCg.html(T0, P.clube, esc), false); } catch (e) { console.warn('[Brasileirão] aba do Mundial de clubes:', e); }   // (9.4.0)
    h += sec(T('Artilharia'), htmlArtilharia(T0, P.clube, esc, nomeJog), false);
    const hist = htmlHistorico(P, esc); if (hist) h += sec(T('Temporadas anteriores'), hist, false);
    return h;
  }

  // ============================================================================================ TEXTOS (pt → en, es, it, fr)
  const TRAD = {
    'Ganhos como profissional: {0} fakes': ['Earnings as a pro: {0} fakes', 'Ganancias como profesional: {0} fakes', 'Guadagni da professionista: {0} fakes', 'Gains en tant que pro : {0} fakes'],
    'Neste clube: {0} jogos, {1} gols e {2} assistências': ['At this club: {0} games, {1} goals and {2} assists', 'En este club: {0} partidos, {1} goles y {2} asistencias', 'In questo club: {0} partite, {1} gol e {2} assist', 'Dans ce club : {0} matchs, {1} buts et {2} passes'],
    'Na carreira profissional:': ['In the pro career:', 'En la carrera profesional:', 'Nella carriera da professionista:', 'Dans la carrière pro :'],
    // (8.0.29) as ligas de fora, as continentais e o calendário da Europa
    'Pausa de inverno: sem jogos nem missões do clube. A janela de transferências está aberta.': ['Winter break: no games and no club missions. The transfer window is open.', 'Parón de invierno: sin partidos ni misiones del club. El mercado de fichajes está abierto.', 'Pausa invernale: niente partite né missioni del club. Il mercato è aperto.', 'Trêve hivernale : pas de matchs ni de missions du club. Le mercato est ouvert.'],
    'Férias! Junho é seu. A próxima temporada começa em {0}.': ['Holidays! June is yours. The next season starts on {0}.', '¡Vacaciones! Junio es tuyo. La próxima temporada empieza el {0}.', 'Vacanze! Giugno è tuo. La prossima stagione inizia il {0}.', 'Vacances ! Juin est à toi. La prochaine saison commence le {0}.'],
    '{0} · Rodada {1} de {2}': ['{0} · Matchday {1} of {2}', '{0} · Jornada {1} de {2}', '{0} · Giornata {1} di {2}', '{0} · Journée {1} sur {2}'],
    '{0} de {1} rodadas': ['{0} of {1} matchdays', '{0} de {1} jornadas', '{0} di {1} giornate', '{0} journées sur {1}'],
    'Os {0} primeiros sobem para a {1}.': ['The top {0} go up to the {1}.', 'Los {0} primeros suben a la {1}.', 'Le prime {0} salgono in {1}.', 'Les {0} premiers montent en {1}.'],
    'Os {0} últimos caem para a {1}.': ['The bottom {0} go down to the {1}.', 'Los {0} últimos bajan a la {1}.', 'Le ultime {0} scendono in {1}.', 'Les {0} derniers descendent en {1}.'],
    'Artilharia: {0}': ['Top scorers: {0}', 'Goleadores: {0}', 'Marcatori: {0}', 'Buteurs : {0}'],
    'Assistências: {0}': ['Assists: {0}', 'Asistencias: {0}', 'Assist: {0}', 'Passes décisives : {0}'],
    '{0}º na {1}': ['{0}th · {1}', '{0}º · {1}', '{0}º · {1}', '{0}e · {1}'],   // (8.0.29) sem artigo (os nomes das ligas mudam de gênero nas línguas)
    'Grupo {0}': ['Group {0}', 'Grupo {0}', 'Girone {0}', 'Groupe {0}'],
    'CAMPEÕES DA {0}! O título é nosso!': ['{0} CHAMPIONS! The title is ours!', '¡CAMPEONES DE LA {0}! ¡El título es nuestro!', 'CAMPIONI DELLA {0}! Il titolo è nostro!', 'CHAMPIONS DE LA {0} ! Le titre est à nous !'],
    'Terminamos a {0} em {1}º lugar e fomos rebaixados. Ano que vem é a {2}.': ['We finished the {0} in {1}th place and were relegated. Next year it’s the {2}.', 'Terminamos la {0} en el {1}º puesto y descendimos. El año que viene es la {2}.', 'Abbiamo chiuso la {0} al {1}º posto e siamo retrocessi. L’anno prossimo è la {2}.', 'On a fini la {0} à la {1}e place et on est relégués. L’an prochain, c’est la {2}.'],
    'Fim da {0}: terminamos em {1}º lugar.': ['End of the {0}: we finished {1}th.', 'Fin de la {0}: terminamos en el {1}º puesto.', 'Fine della {0}: abbiamo chiuso al {1}º posto.', 'Fin de la {0} : on a fini {1}e.'],
    'CAMPEÕES DA {0}! E com o acesso para a {1}!': ['{0} CHAMPIONS! And promoted to the {1}!', '¡CAMPEONES DE LA {0}! ¡Y con el ascenso a la {1}!', 'CAMPIONI DELLA {0}! E promossi in {1}!', 'CHAMPIONS DE LA {0} ! Et promus en {1} !'],
    'ACESSO! Terminamos a {0} em {1}º lugar e subimos para a {2}!': ['PROMOTION! We finished the {0} in {1}th place and went up to the {2}!', '¡ASCENSO! Terminamos la {0} en el {1}º puesto y subimos a la {2}!', 'PROMOZIONE! Abbiamo chiuso la {0} al {1}º posto e siamo saliti in {2}!', 'MONTÉE ! On a fini la {0} à la {1}e place et on monte en {2} !'],
    'Temporada {0} começando! Subiram para a {1}: {2}. Caíram para a {3}: {4}.': ['Season {0} is starting! Promoted to the {1}: {2}. Relegated to the {3}: {4}.', '¡Empieza la temporada {0}! Subieron a la {1}: {2}. Bajaron a la {3}: {4}.', 'Comincia la stagione {0}! Promosse in {1}: {2}. Retrocesse in {3}: {4}.', 'La saison {0} commence ! Montés en {1} : {2}. Descendus en {3} : {4}.'],
    'Clube novo, vida nova na {0}. Bora!': ['New club, new life in the {0}. Let’s go!', 'Club nuevo, vida nueva en la {0}. ¡Vamos!', 'Club nuovo, vita nuova in {0}. Forza!', 'Nouveau club, nouvelle vie en {0}. C’est parti !'],
    'Subimos para a {0}! O seu contrato subiu para {1} fakes por jogo.': ['We’re up in the {0}! Your contract went up to {1} fakes per game.', '¡Subimos a la {0}! Tu contrato subió a {1} fakes por partido.', 'Siamo saliti in {0}! Il tuo contratto è salito a {1} fakes a partita.', 'On monte en {0} ! Ton contrat passe à {1} fakes par match.'],
    'Caímos para a {0}. Vamos voltar mais fortes!': ['We went down to the {0}. We’ll come back stronger!', 'Bajamos a la {0}. ¡Vamos a volver más fuertes!', 'Siamo scesi in {0}. Torneremo più forti!', 'On descend en {0}. On reviendra plus forts !'],
    'Mais um ano na {0}. Bora!': ['Another year in the {0}. Let’s go!', 'Un año más en la {0}. ¡Vamos!', 'Un altro anno in {0}. Forza!', 'Une année de plus en {0}. C’est parti !'],
    // (8.0.0) o reequilíbrio ao subir de liga
    'Liga nova, nível mais alto: aqui todo mundo é bom. As suas habilidades foram reequilibradas para o nível 5.': ['New league, higher level: everyone here is good. Your skills were rebalanced to level 5.', 'Liga nueva, nivel más alto: aquí todos son buenos. Tus habilidades se reequilibraron al nivel 5.', 'Lega nuova, livello più alto: qui sono tutti forti. Le tue abilità sono state riequilibrate al livello 5.', 'Nouvelle ligue, niveau plus élevé : ici tout le monde est bon. Tes compétences ont été rééquilibrées au niveau 5.'],
    'Treine para subir de novo. O que você já aprendeu volta mais rápido.': ['Train to climb again. What you already learned comes back faster.', 'Entrena para subir de nuevo. Lo que ya aprendiste vuelve más rápido.', 'Allenati per risalire. Quello che hai già imparato torna più in fretta.', 'Entraîne-toi pour remonter. Ce que tu as déjà appris revient plus vite.'],
    // (7.4.6) empresários, contratos, janelas e o calendário
    "Ele traz as propostas na janela de transferências de {0}.": ["The offers arrive in the transfer window starting on {0}.", "Trae las ofertas en el mercado de fichajes que empieza el {0}.", "Porta le offerte nella finestra di mercato che inizia il {0}.", "Les offres arrivent au mercato qui commence le {0}."],
    "Junho livre: sem jogos nem missões do clube. A janela de transferências está aberta.": ["June is free: no games and no club missions. The transfer window is open.", "Junio libre: sin partidos ni misiones del club. El mercado de fichajes está abierto.", "Giugno libero: niente partite né missioni del club. La finestra di mercato è aperta.", "Juin est libre : pas de matchs ni de missions du club. Le mercato est ouvert."],
    "Férias! Dezembro é seu. A próxima temporada começa em {0}.": ["Holidays! December is yours. The next season starts on {0}.", "¡Vacaciones! Diciembre es tuyo. La próxima temporada empieza el {0}.", "Ferie! Dicembre è tuo. La prossima stagione inizia il {0}.", "Vacances ! Décembre est à toi. La prochaine saison commence le {0}."],
    "Leva a sua proposta para {0} clube": ["Takes your name to {0} club", "Lleva tu nombre a {0} club", "Porta il tuo nome a {0} club", "Propose ton nom à {0} club"],
    "Leva a sua proposta para {0} clubes": ["Takes your name to {0} clubs", "Lleva tu nombre a {0} clubes", "Porta il tuo nome a {0} club", "Propose ton nom à {0} clubs"],
    "+{0}% de chance de ser um time melhor que o atual": ["+{0}% chance of a better team than your current one", "+{0}% de probabilidad de un equipo mejor que el actual", "+{0}% di probabilità di una squadra migliore di quella attuale", "+{0} % de chances d'une équipe meilleure que l'actuelle"],
    "Salário +{0}%": ["Salary +{0}%", "Salario +{0}%", "Stipendio +{0}%", "Salaire +{0} %"],
    "Contratos mais longos: {0} meses": ["Longer contracts: {0} months", "Contratos más largos: {0} meses", "Contratti più lunghi: {0} mesi", "Contrats plus longs : {0} mois"],
    "{0} fakes por mês": ["{0} fakes a month", "{0} fakes al mes", "{0} fakes al mese", "{0} fakes par mois"],
    "O que faz": ["What they do", "Qué hace", "Cosa fa", "Ce qu'il fait"],
    "Pacote de 5 meses": ["5-month package", "Paquete de 5 meses", "Pacchetto di 5 mesi", "Forfait de 5 mois"],
    "{0} fakes no total": ["{0} fakes in total", "{0} fakes en total", "{0} fakes in totale", "{0} fakes au total"],
    "Renovar": ["Renew", "Renovar", "Rinnovare", "Renouveler"],
    "Contratar": ["Hire", "Contratar", "Assumere", "Engager"],
    "O técnico te passou o contato destes empresários. Eles levam você para outros clubes, conseguem salários maiores e contratos mais longos.": ["The coach gave you these agents' contacts. They take you to other clubs and get you higher salaries and longer contracts.", "El entrenador te pasó el contacto de estos representantes. Te llevan a otros clubes y consiguen salarios más altos y contratos más largos.", "L'allenatore ti ha dato il contatto di questi procuratori. Ti portano in altri club e ottengono stipendi più alti e contratti più lunghi.", "L'entraîneur t'a donné le contact de ces agents. Ils t'emmènent dans d'autres clubs et obtiennent de meilleurs salaires et des contrats plus longs."],
    "O pacote do seu empresário acabou. Você pode renovar, trocar de empresário ou ficar sem.": ["Your agent's package is over. You can renew, change agents or go without one.", "El paquete de tu representante terminó. Puedes renovar, cambiar de representante o quedarte sin.", "Il pacchetto del tuo procuratore è finito. Puoi rinnovare, cambiare procuratore o restare senza.", "Le forfait de ton agent est terminé. Tu peux renouveler, changer d'agent ou rester sans."],
    "Com um empresário chegam mais propostas na próxima janela de transferências.": ["With an agent, more offers arrive in the next transfer window.", "Con un representante llegan más ofertas en el próximo mercado de fichajes.", "Con un procuratore arrivano più offerte nella prossima finestra di mercato.", "Avec un agent, plus d'offres arrivent au prochain mercato."],
    "EMPRESÁRIOS": ["AGENTS", "REPRESENTANTES", "PROCURATORI", "AGENTS"],
    "Seu saldo: {0} fakes": ["Your balance: {0} fakes", "Tu saldo: {0} fakes", "Il tuo saldo: {0} fakes", "Ton solde : {0} fakes"],
    "Contratar {0}?": ["Hire {0}?", "¿Contratar a {0}?", "Assumere {0}?", "Engager {0} ?"],
    "{0} fakes por mês durante 5 meses ({1} no total). A 1ª mensalidade é descontada hoje.": ["{0} fakes a month for 5 months ({1} in total). The 1st payment is taken today.", "{0} fakes al mes durante 5 meses ({1} en total). La 1.ª cuota se descuenta hoy.", "{0} fakes al mese per 5 mesi ({1} in totale). La 1ª rata viene addebitata oggi.", "{0} fakes par mois pendant 5 mois ({1} au total). La 1re mensualité est prélevée aujourd'hui."],
    "Atenção: as mensalidades são descontadas mesmo sem dinheiro, e o seu saldo pode ficar negativo. Ele começa a procurar clubes já na assinatura.": ["Warning: the payments are taken even if you have no money, and your balance can go negative. The search for clubs starts as soon as you sign.", "Atención: las cuotas se descuentan aunque no tengas dinero, y tu saldo puede quedar en negativo. La búsqueda de clubes empieza en cuanto firmas.", "Attenzione: le rate vengono addebitate anche senza soldi e il tuo saldo può andare in rosso. La ricerca dei club inizia subito dopo la firma.", "Attention : les mensualités sont prélevées même sans argent, et ton solde peut devenir négatif. La recherche de clubs commence dès la signature."],
    "Com o seu saldo de hoje, você termina o pacote com {0} fakes.": ["With today's balance, you finish the package with {0} fakes.", "Con tu saldo de hoy, terminas el paquete con {0} fakes.", "Con il saldo di oggi, finisci il pacchetto con {0} fakes.", "Avec ton solde d'aujourd'hui, tu termines le forfait avec {0} fakes."],
    "Renovação": ["Renewal", "Renovación", "Rinnovo", "Renouvellement"],
    "Pelo empresário ({0})": ["Through your agent ({0})", "Por tu representante ({0})", "Tramite il procuratore ({0})", "Par ton agent ({0})"],
    "Proposta direta do clube": ["Direct offer from the club", "Oferta directa del club", "Offerta diretta del club", "Offre directe du club"],
    "time melhor que o seu": ["better team than yours", "equipo mejor que el tuyo", "squadra migliore della tua", "équipe meilleure que la tienne"],
    "Duração: {0} meses (até {1})": ["Length: {0} months (until {1})", "Duración: {0} meses (hasta el {1})", "Durata: {0} mesi (fino al {1})", "Durée : {0} mois (jusqu'au {1})"],
    "Seu contrato atual vai até {0}.": ["Your current contract runs until {0}.", "Tu contrato actual dura hasta el {0}.", "Il tuo contratto attuale dura fino al {0}.", "Ton contrat actuel court jusqu'au {0}."],
    "Ficar no clube": ["Stay at the club", "Quedarse en el club", "Restare nel club", "Rester au club"],
    "Trocar de clube no meio da temporada deixa você mais Problemático, e aí fica mais difícil receber propostas de times bons.": ["Changing clubs in the middle of the season makes you more Troublesome, and then it gets harder to get offers from good teams.", "Cambiar de club a mitad de temporada te vuelve más Problemático, y luego cuesta más recibir ofertas de buenos equipos.", "Cambiare club a metà stagione ti rende più Problematico, e poi è più difficile ricevere offerte da buone squadre.", "Changer de club en milieu de saison te rend plus Problématique, et ensuite il est plus difficile de recevoir des offres de bonnes équipes."],
    "JANELA DO MEIO DA TEMPORADA": ["MID-SEASON TRANSFER WINDOW", "MERCADO DE MITAD DE TEMPORADA", "MERCATO DI METÀ STAGIONE", "MERCATO DE MI-SAISON"],
    "JANELA DE FIM DE TEMPORADA": ["END-OF-SEASON TRANSFER WINDOW", "MERCADO DE FIN DE TEMPORADA", "MERCATO DI FINE STAGIONE", "MERCATO DE FIN DE SAISON"],
    "Chegaram propostas de outros clubes. Escolha o seu futuro:": ["Offers from other clubs have arrived. Choose your future:", "Llegaron ofertas de otros clubes. Elige tu futuro:", "Sono arrivate offerte da altri club. Scegli il tuo futuro:", "Des offres d'autres clubs sont arrivées. Choisis ton avenir :"],
    "Nenhum outro clube mandou proposta desta vez.": ["No other club made an offer this time.", "Ningún otro club hizo una oferta esta vez.", "Nessun altro club ha fatto un'offerta questa volta.", "Aucun autre club n'a fait d'offre cette fois."],
    "Renovar com o {0}?": ["Renew with {0}?", "¿Renovar con {0}?", "Rinnovare con {0}?", "Renouveler avec {0} ?"],
    "Agora que você é profissional, precisa de um empresário. Ele leva o seu nome para outros clubes e consegue salários maiores e contratos mais longos.": ["Now that you're a pro, you need an agent. An agent takes your name to other clubs and gets you higher salaries and longer contracts.", "Ahora que eres profesional, necesitas un representante. Lleva tu nombre a otros clubes y consigue salarios más altos y contratos más largos.", "Ora che sei professionista, ti serve un procuratore. Porta il tuo nome ad altri club e ottiene stipendi più alti e contratti più lunghi.", "Maintenant que tu es pro, il te faut un agent. Il propose ton nom à d'autres clubs et obtient de meilleurs salaires et des contrats plus longs."],
    "Vou te passar o contato de alguns que eu conheço. O pacote deles é de 5 meses, metade do campeonato.": ["I'll give you the contacts of some I know. Their package lasts 5 months, half of the championship.", "Te paso el contacto de algunos que conozco. Su paquete es de 5 meses, la mitad del campeonato.", "Ti passo il contatto di alcuni che conosco. Il loro pacchetto dura 5 mesi, metà del campionato.", "Je te donne le contact de quelques-uns que je connais. Leur forfait dure 5 mois, la moitié du championnat."],
    "Fechado! Já estou ligando para os clubes. Na próxima janela de transferências eu te trago as propostas.": ["Deal! I'm already calling the clubs. In the next transfer window I'll bring you the offers.", "¡Trato hecho! Ya estoy llamando a los clubes. En el próximo mercado de fichajes te traigo las ofertas.", "Affare fatto! Sto già chiamando i club. Nella prossima finestra di mercato ti porto le offerte.", "Marché conclu ! J'appelle déjà les clubs. Au prochain mercato, je t'apporte les offres."],
    "A 1ª mensalidade ({0} fakes) já foi descontada. Seu saldo ficou negativo: {1} fakes.": ["The 1st payment ({0} fakes) has been taken. Your balance is now negative: {1} fakes.", "La 1.ª cuota ({0} fakes) ya se descontó. Tu saldo quedó en negativo: {1} fakes.", "La 1ª rata ({0} fakes) è già stata addebitata. Il tuo saldo è in rosso: {1} fakes.", "La 1re mensualité ({0} fakes) a été prélevée. Ton solde est négatif : {1} fakes."],
    "A 1ª mensalidade ({0} fakes) já foi descontada.": ["The 1st payment ({0} fakes) has been taken.", "La 1.ª cuota ({0} fakes) ya se descontó.", "La 1ª rata ({0} fakes) è già stata addebitata.", "La 1re mensualité ({0} fakes) a été prélevée."],
    "Mensalidade do empresário: {0} fakes ({1} de 5).": ["Agent's monthly fee: {0} fakes ({1} of 5).", "Cuota del representante: {0} fakes ({1} de 5).", "Rata del procuratore: {0} fakes ({1} di 5).", "Mensualité de l'agent : {0} fakes ({1} sur 5)."],
    "Atenção: o seu saldo está negativo ({0} fakes).": ["Warning: your balance is negative ({0} fakes).", "Atención: tu saldo está en negativo ({0} fakes).", "Attenzione: il tuo saldo è in rosso ({0} fakes).", "Attention : ton solde est négatif ({0} fakes)."],
    "O nosso pacote de 5 meses terminou. Se quiser continuar comigo (ou com outro empresário), é só escolher.": ["Our 5-month package is over. If you want to keep working with me (or with another agent), just choose.", "Nuestro paquete de 5 meses terminó. Si quieres seguir conmigo (o con otro representante), solo elige.", "Il nostro pacchetto di 5 mesi è finito. Se vuoi continuare con me (o con un altro procuratore), basta scegliere.", "Notre forfait de 5 mois est terminé. Si tu veux continuer avec moi (ou avec un autre agent), il suffit de choisir."],
    "Pausa do meio da temporada! Junho é livre: sem jogos e sem as missões do clube. A janela de transferências está aberta até 30 de junho.": ["Mid-season break! June is free: no games and no club missions. The transfer window is open until June 30.", "¡Pausa de mitad de temporada! Junio es libre: sin partidos ni misiones del club. El mercado de fichajes está abierto hasta el 30 de junio.", "Pausa di metà stagione! Giugno è libero: niente partite né missioni del club. La finestra di mercato è aperta fino al 30 giugno.", "Trêve de mi-saison ! Juin est libre : pas de matchs ni de missions du club. Le mercato est ouvert jusqu'au 30 juin."],
    // (8.0.46) pedir para sair
    "Não assinar nada": ["Sign nothing", "No firmar nada", "Non firmare niente", "Ne rien signer"],
    "Recusar a renovação e todas as propostas.": ["Refuse the renewal and every offer.", "Rechazar la renovación y todas las ofertas.", "Rifiutare il rinnovo e tutte le offerte.", "Refuser la prolongation et toutes les offres."],
    "O clube estende o seu vínculo por 6 meses com o salário 10% menor, o técnico perde a confiança em você e a torcida não gosta.": ["The club extends your deal for 6 months on 10% lower pay, the coach loses trust in you and the fans dislike it.", "El club extiende tu vínculo por 6 meses con el sueldo un 10% menor, el técnico pierde la confianza en ti y a la hinchada no le gusta.", "Il club prolunga il tuo contratto di 6 mesi con lo stipendio più basso del 10%, il mister perde fiducia in te e ai tifosi non piace.", "Le club prolonge ton contrat de 6 mois avec un salaire inférieur de 10 %, le coach perd confiance en toi et les supporters n’apprécient pas."],
    "Recusar tudo": ["Refuse everything", "Rechazar todo", "Rifiutare tutto", "Tout refuser"],
    "EMPRÉSTIMO ATÉ A PRÓXIMA JANELA": ["LOAN UNTIL THE NEXT WINDOW", "CESIÓN HASTA EL PRÓXIMO MERCADO", "PRESTITO FINO ALLA PROSSIMA FINESTRA", "PRÊT JUSQU’AU PROCHAIN MERCATO"],
    "O clube vai emprestar você. Escolha para onde vai; depois do empréstimo, você fica livre.": ["The club is loaning you out. Choose where you go; after the loan you are free.", "El club te va a ceder. Elige a dónde vas; después de la cesión quedas libre.", "Il club ti manda in prestito. Scegli dove andare; dopo il prestito puoi firmare con chi vuoi.", "Le club te prête. Choisis où tu vas ; après le prêt, tu es libre."],
    "Empréstimo": ["Loan", "Cesión", "Prestito", "Prêt"],
    "O seu aumento de {0}% já está no contrato.": ["Your {0}% raise is already in the contract.", "Tu aumento del {0}% ya está en el contrato.", "Il tuo aumento del {0}% è già nel contratto.", "Ton augmentation de {0} % figure déjà au contrat."],
    "Novo valor: {0} fakes por jogo.": ["New amount: {0} fakes per match.", "Nuevo valor: {0} fakes por partido.", "Nuovo importo: {0} fakes a partita.", "Nouveau montant : {0} fakes par match."],
    "O seu pedido de saída foi registrado. A próxima janela abre em {0}.": ["Your request to leave has been registered. The next window opens on {0}.", "Tu pedido de salida quedó registrado. El próximo mercado abre el {0}.", "La tua richiesta di cessione è stata registrata. La prossima finestra apre il {0}.", "Ta demande de départ est enregistrée. Le prochain mercato ouvre le {0}."],
    "Até lá: faltar a jogo ou parar de treinar faz o clube emprestar você.": ["Until then: missing a match or stopping training makes the club loan you out.", "Hasta entonces: faltar a un partido o dejar de entrenar hace que el club te ceda.", "Fino ad allora: saltare una partita o smettere di allenarti fa sì che il club ti mandi in prestito.", "D’ici là : manquer un match ou arrêter de t’entraîner pousse le club à te prêter."],
    "Empréstimo do {0}. Na janela de {1} você pode assinar com qualquer clube.": ["On loan from {0}. In the {1} window you can sign with any club.", "Cesión de {0}. En el mercado del {1} puedes firmar con cualquier club.", "Prestito dal {0}. Alla finestra del {1} puoi firmare con qualsiasi club.", "Prêt de {0}. Au mercato du {1}, tu peux signer avec n’importe quel club."],
    // (8.0.46) a fama
    "{0} mil": ["{0}K", "{0} mil", "{0} mila", "{0} k"],
    "{0} mi": ["{0}M", "{0} M", "{0} mln", "{0} M"],
    "Sem fama": ["No fame yet", "Sin fama", "Senza fama", "Sans renommée"],
    "Promessa": ["Prospect", "Promesa", "Promessa", "Espoir"],
    "Nome na cidade": ["A name in town", "Un nombre en la ciudad", "Un nome in città", "Un nom en ville"],
    "Fama nacional": ["National fame", "Fama nacional", "Fama nazionale", "Renommée nationale"],
    "Ídolo": ["Idol", "Ídolo", "Idolo", "Idole"],
    "Estrela mundial": ["World star", "Estrella mundial", "Stella mondiale", "Star mondiale"],
    "Popularidade subindo: {0} hoje ({1} de {2})": ["Popularity rising: {0} today ({1} of {2})", "Popularidad subiendo: {0} hoy ({1} de {2})", "Popolarità in salita: {0} oggi ({1} su {2})", "Popularité en hausse : {0} aujourd’hui ({1} sur {2})"],
    "Popularidade caindo: {0} hoje ({1} de {2})": ["Popularity falling: {0} today ({1} of {2})", "Popularidad bajando: {0} hoy ({1} de {2})", "Popolarità in calo: {0} oggi ({1} su {2})", "Popularité en baisse : {0} aujourd’hui ({1} sur {2})"],
    "Popularidade estável ({0} de {1})": ["Popularity steady ({0} of {1})", "Popularidad estable ({0} de {1})", "Popolarità stabile ({0} su {1})", "Popularité stable ({0} sur {1})"],
    "{0} seguidores · {1}": ["{0} followers · {1}", "{0} seguidores · {1}", "{0} follower · {1}", "{0} abonnés · {1}"],
    "Férias! Dezembro é todo seu. A janela de transferências está aberta e a próxima temporada começa em {0}.": ["Holidays! December is all yours. The transfer window is open and the next season starts on {0}.", "¡Vacaciones! Diciembre es todo tuyo. El mercado de fichajes está abierto y la próxima temporada empieza el {0}.", "Ferie! Dicembre è tutto tuo. La finestra di mercato è aperta e la prossima stagione inizia il {0}.", "Vacances ! Décembre est tout à toi. Le mercato est ouvert et la prochaine saison commence le {0}."],
    "O seu contrato termina nesta janela: renove ou escolha outro clube.": ["Your contract ends in this window: renew or choose another club.", "Tu contrato termina en este mercado: renueva o elige otro club.", "Il tuo contratto scade in questa finestra: rinnova o scegli un altro club.", "Ton contrat se termine pendant ce mercato : renouvelle ou choisis un autre club."],
    "O seu contrato vai até {0}.": ["Your contract runs until {0}.", "Tu contrato dura hasta el {0}.", "Il tuo contratto dura fino al {0}.", "Ton contrat court jusqu'au {0}."],
    "Chegou {0} proposta de outro clube!": ["{0} offer from another club has arrived!", "¡Llegó {0} oferta de otro club!", "È arrivata {0} offerta da un altro club!", "{0} offre d'un autre club est arrivée !"],
    "Chegaram {0} propostas de outros clubes!": ["{0} offers from other clubs have arrived!", "¡Llegaron {0} ofertas de otros clubes!", "Sono arrivate {0} offerte da altri club!", "{0} offres d'autres clubs sont arrivées !"],
    "Nenhum clube mandou proposta nesta janela.": ["No club made an offer in this window.", "Ningún club hizo una oferta en este mercado.", "Nessun club ha fatto un'offerta in questa finestra.", "Aucun club n'a fait d'offre pendant ce mercato."],
    "Sem empresário, só chegam as propostas que os clubes mandam direto (e só para quem está jogando muito bem).": ["Without an agent, only the offers clubs send directly arrive (and only for players doing really well).", "Sin representante, solo llegan las ofertas que los clubes mandan directamente (y solo para quien juega muy bien).", "Senza procuratore arrivano solo le offerte che i club mandano direttamente (e solo a chi gioca molto bene).", "Sans agent, seules les offres envoyées directement par les clubs arrivent (et seulement pour ceux qui jouent très bien)."],
    "Contrato renovado até {0}!": ["Contract renewed until {0}!", "¡Contrato renovado hasta el {0}!", "Contratto rinnovato fino al {0}!", "Contrat renouvelé jusqu'au {0} !"],
    "Bem-vindo ao {0}! O seu contrato vai até {1}.": ["Welcome to {0}! Your contract runs until {1}.", "¡Bienvenido a {0}! Tu contrato dura hasta el {1}.", "Benvenuto al {0}! Il tuo contratto dura fino al {1}.", "Bienvenue à {0} ! Ton contrat court jusqu'au {1}."],
    "Você já joga pelo clube novo depois da pausa.": ["You'll play for your new club right after the break.", "Ya juegas por el club nuevo después de la pausa.", "Giochi già per il nuovo club dopo la pausa.", "Tu joues pour ton nouveau club dès la fin de la trêve."],
    "Duração: {0} meses": ["Length: {0} months", "Duración: {0} meses", "Durata: {0} mesi", "Durée : {0} mois"],
    "Hoje: {0}": ["Today: {0}", "Hoy: {0}", "Oggi: {0}", "Aujourd'hui : {0}"],
    "Contrato até {0} ({1} meses)": ["Contract until {0} ({1} months)", "Contrato hasta el {0} ({1} meses)", "Contratto fino al {0} ({1} mesi)", "Contrat jusqu'au {0} ({1} mois)"],
    "Empresário: {0} · {1} fakes por mês · mensalidades pagas: {2} de 5 · até {3}": ["Agent: {0} · {1} fakes a month · payments made: {2} of 5 · until {3}", "Representante: {0} · {1} fakes al mes · cuotas pagadas: {2} de 5 · hasta el {3}", "Procuratore: {0} · {1} fakes al mese · rate pagate: {2} di 5 · fino al {3}", "Agent : {0} · {1} fakes par mois · mensualités payées : {2} sur 5 · jusqu'au {3}"],
    "Sem empresário.": ["No agent.", "Sin representante.", "Senza procuratore.", "Sans agent."],
    "Começou levando garoto da várzea para teste. Conhece gente em todo clube.": ["Started out taking amateur kids to trials. Knows people at every club.", "Empezó llevando chicos del fútbol de barrio a pruebas. Conoce gente en todos los clubes.", "Ha iniziato portando ragazzi dei campetti ai provini. Conosce gente in ogni club.", "Il a commencé en emmenant des gamins du foot de quartier aux essais. Il connaît du monde dans tous les clubs."],
    "Ex-jogadora de futsal. Tem bons contatos com os diretores.": ["Former futsal player. Has good contacts with club directors.", "Exjugadora de fútbol sala. Tiene buenos contactos con los directivos.", "Ex giocatrice di calcio a 5. Ha buoni contatti con i dirigenti.", "Ancienne joueuse de futsal. A de bons contacts avec les dirigeants."],
    "Negociador duro: não sai da mesa sem um salário melhor.": ["Tough negotiator: never leaves the table without a better salary.", "Negociador duro: no se levanta de la mesa sin un salario mejor.", "Negoziatore duro: non si alza dal tavolo senza uno stipendio migliore.", "Négociateur coriace : il ne quitte pas la table sans un meilleur salaire."],
    "Advogada esportiva. Cuida de jogadores do Brasileirão A.": ["Sports lawyer. Represents Brasileirão A players.", "Abogada deportiva. Representa a jugadores del Brasileirão A.", "Avvocata sportiva. Segue giocatori del Brasileirão A.", "Avocate du sport. Elle s'occupe de joueurs du Brasileirão A."],
    "O empresário mais famoso do país. Se ele liga, os grandes atendem.": ["The most famous agent in the country. When he calls, the big clubs answer.", "El representante más famoso del país. Si él llama, los grandes contestan.", "Il procuratore più famoso del paese. Se chiama lui, i grandi rispondono.", "L'agent le plus célèbre du pays. Quand il appelle, les grands clubs répondent."],
    // (7.6.21) os times reservas e o rebaixamento para a Série C
    "Torcida enorme e time raçudo: aperta no começo e vive de contra-ataque.": ["Huge crowd and a gritty team: presses early and lives off the counterattack.", "Hinchada enorme y equipo aguerrido: aprieta al principio y vive del contraataque.", "Tifo enorme e squadra grintosa: pressa all’inizio e vive di contropiede.", "Supporters énormes et équipe accrocheuse : elle presse d’entrée et vit de contre-attaques."],
    "Forte em casa, no calor: fecha o meio e espera o erro do rival.": ["Strong at home, in the heat: closes the midfield and waits for the opponent’s mistake.", "Fuerte en casa, con el calor: cierra el medio y espera el error del rival.", "Forte in casa, col caldo: chiude il centrocampo e aspetta l’errore dell’avversario.", "Solide à domicile, dans la chaleur : ferme le milieu et attend l’erreur adverse."],
    "Toca a bola com paciência; a defesa é baixa e sofre no jogo aéreo.": ["Passes the ball patiently; the defense is short and suffers in the air.", "Toca el balón con paciencia; la defensa es baja y sufre en el juego aéreo.", "Gioca la palla con pazienza; la difesa è bassa e soffre sulle palle alte.", "Fait tourner le ballon avec patience ; la défense est petite et souffre dans le jeu aérien."],
    "Cruzamento e bola parada: o zagueirão é o artilheiro do time.": ["Crosses and set pieces: the big center-back is the team’s top scorer.", "Centros y balón parado: el central grandote es el goleador del equipo.", "Cross e palle inattive: il difensore centrale è il capocannoniere della squadra.", "Centres et coups de pied arrêtés : le grand défenseur central est le meilleur buteur."],
    "Caímos para a Série C. O clube não tem como manter o elenco, e o seu contrato foi cancelado.": ["We’ve been relegated to Série C. The club can’t keep the squad, and your contract has been cancelled.", "Descendimos a la Serie C. El club no puede mantener el plantel y tu contrato fue cancelado.", "Siamo retrocessi in Série C. Il club non può mantenere la rosa e il tuo contratto è stato annullato.", "On est descendus en Série C. Le club ne peut pas garder l’effectif, et ton contrat a été résilié."],
    "Obrigado por tudo. Outros clubes já estão ligando: as propostas chegaram.": ["Thank you for everything. Other clubs are already calling: the offers are in.", "Gracias por todo. Otros clubes ya están llamando: llegaron las propuestas.", "Grazie di tutto. Altri club stanno già chiamando: le offerte sono arrivate.", "Merci pour tout. D’autres clubs appellent déjà : les offres sont arrivées."],
    "O CLUBE CAIU PARA A 3ª DIVISÃO": ["THE CLUB WAS RELEGATED TO THE 3RD DIVISION", "EL CLUB DESCENDIÓ A LA 3ª DIVISIÓN", "IL CLUB È RETROCESSO IN 3ª DIVISIONE", "LE CLUB EST DESCENDU EN 3e DIVISION"],
    "3ª divisão: {0}": ["3rd division: {0}", "3ª división: {0}", "3ª divisione: {0}", "3e division : {0}"],
    "O CLUBE CAIU PARA A SÉRIE C": ["THE CLUB WAS RELEGATED TO SÉRIE C", "EL CLUB DESCENDIÓ A LA SERIE C", "IL CLUB È RETROCESSO IN SÉRIE C", "LE CLUB EST DESCENDU EN SÉRIE C"],
    "O seu contrato foi cancelado. Para continuar jogando, escolha um destes clubes:": ["Your contract was cancelled. To keep playing, choose one of these clubs:", "Tu contrato fue cancelado. Para seguir jugando, elige uno de estos clubes:", "Il tuo contratto è stato annullato. Per continuare a giocare, scegli uno di questi club:", "Ton contrat a été résilié. Pour continuer à jouer, choisis l’un de ces clubs :"],
    "Terminamos o Brasileirão B em {0}º lugar e caímos para a Série C.": ["We finished Brasileirão B in {0}th place and were relegated to Série C.", "Terminamos el Brasileirão B en el {0}º lugar y descendimos a la Serie C.", "Abbiamo chiuso il Brasileirão B al {0}º posto e siamo retrocessi in Série C.", "On a terminé le Brasileirão B à la {0}e place et on descend en Série C."],
    "Depois da festa de premiação o clube vai falar com você sobre o seu contrato.": ["After the awards night the club will talk to you about your contract.", "Después de la fiesta de premiación el club hablará contigo sobre tu contrato.", "Dopo la festa delle premiazioni il club parlerà con te del tuo contratto.", "Après la soirée des trophées, le club te parlera de ton contrat."],
    "Caíram para a Série C: {0}. Voltaram da Série C: {1}.": ["Relegated to Série C: {0}. Back from Série C: {1}.", "Descendieron a la Serie C: {0}. Volvieron de la Serie C: {1}.", "Retrocesse in Série C: {0}. Tornate dalla Série C: {1}.", "Descendus en Série C : {0}. De retour de Série C : {1}."],
    "Clube novo, Brasileirão A! Bora mostrar serviço.": ["New club, Brasileirão A! Time to show what we can do.", "¡Club nuevo, Brasileirão A! A demostrar lo que valemos.", "Club nuovo, Brasileirão A! Facciamo vedere chi siamo.", "Nouveau club, Brasileirão A ! On va montrer ce qu’on vaut."],
    "Clube novo, vida nova no Brasileirão B. Bora!": ["New club, new life in Brasileirão B. Let’s go!", "Club nuevo, vida nueva en el Brasileirão B. ¡Vamos!", "Club nuovo, vita nuova nel Brasileirão B. Andiamo!", "Nouveau club, nouvelle vie en Brasileirão B. Allez !"],
    "Os 4 primeiros sobem para o Brasileirão A e os 4 últimos caem para a Série C.": ["The top 4 go up to Brasileirão A and the bottom 4 drop to Série C.", "Los 4 primeros suben al Brasileirão A y los 4 últimos descienden a la Serie C.", "Le prime 4 salgono nel Brasileirão A e le ultime 4 retrocedono in Série C.", "Les 4 premiers montent en Brasileirão A et les 4 derniers descendent en Série C."],
    "Série C: {0}": ["Série C: {0}", "Serie C: {0}", "Série C: {0}", "Série C : {0}"],
    "Agora somos Brasileirão A! O seu contrato subiu para {0} fakes por jogo.": ["We're Brasileirão A now! Your contract went up to {0} fakes per game.", "¡Ahora somos Brasileirão A! Tu contrato subió a {0} fakes por partido.", "Ora siamo nel Brasileirão A! Il tuo contratto è salito a {0} fakes a partita.", "On est au Brasileirão A ! Ton contrat passe à {0} fakes par match."],
    "Agora é Brasileirão B de novo. Vamos voltar mais fortes!": ["It's Brasileirão B again now. We'll come back stronger!", "Ahora es Brasileirão B otra vez. ¡Volveremos más fuertes!", "Ora è di nuovo Brasileirão B. Torneremo più forti!", "C'est de nouveau le Brasileirão B. On reviendra plus forts !"],
    "Artilharia do Brasileirão {0}": ["Brasileirão {0} top scorers", "Goleadores del Brasileirão {0}", "Capocannonieri del Brasileirão {0}", "Meilleurs buteurs du Brasileirão {0}"],
    "Assistências do Brasileirão {0}": ["Brasileirão {0} assists", "Asistencias del Brasileirão {0}", "Assist del Brasileirão {0}", "Passes décisives du Brasileirão {0}"],
    "CAMPEÕES DO BRASILEIRÃO A! O título mais importante do país é nosso!": ["BRASILEIRÃO A CHAMPIONS! The biggest title in the country is ours!", "¡CAMPEONES DEL BRASILEIRÃO A! ¡El título más importante del país es nuestro!", "CAMPIONI DEL BRASILEIRÃO A! Il titolo più importante del paese è nostro!", "CHAMPIONS DU BRASILEIRÃO A ! Le plus grand titre du pays est à nous !"],
    "CAMPEÕES DO BRASILEIRÃO B! E com o acesso para o Brasileirão A!": ["BRASILEIRÃO B CHAMPIONS! And promoted to Brasileirão A!", "¡CAMPEONES DEL BRASILEIRÃO B! ¡Y con el ascenso al Brasileirão A!", "CAMPIONI DEL BRASILEIRÃO B! E promossi nel Brasileirão A!", "CHAMPIONS DU BRASILEIRÃO B ! Et promus au Brasileirão A !"],
    "Campeão da A: {0} · da B: {1}": ["A champion: {0} · B: {1}", "Campeón de la A: {0} · de la B: {1}", "Campione della A: {0} · della B: {1}", "Champion de la A : {0} · de la B : {1}"],
    "Classificação": ["Standings", "Clasificación", "Classifica", "Classement"],
    "Copa do Brasil": ["Brazilian Cup", "Copa de Brasil", "Coppa del Brasile", "Coupe du Brésil"],
    "Copas": ["Cups", "Copas", "Coppe", "Coupes"],
    "Depois da festa de premiação começa a próxima temporada. Descansa, que você merece!": ["After the awards night the next season starts. Rest, you deserve it!", "Después de la gala de premios empieza la próxima temporada. ¡Descansa, que te lo mereces!", "Dopo la serata di premiazione inizia la prossima stagione. Riposati, te lo meriti!", "Après la soirée des trophées, la saison suivante commence. Repose-toi, tu le mérites !"],
    "Fim do Brasileirão A: terminamos em {0}º lugar.": ["End of Brasileirão A: we finished {0}th.", "Fin del Brasileirão A: terminamos en el {0}º lugar.", "Fine del Brasileirão A: siamo arrivati {0}º.", "Fin du Brasileirão A : on termine {0}e."],
    "Mais um ano no Brasileirão A. Bora!": ["Another year in Brasileirão A. Let's go!", "Un año más en el Brasileirão A. ¡Vamos!", "Un altro anno nel Brasileirão A. Forza!", "Encore une année au Brasileirão A. Allez !"],
    "Mais um ano no Brasileirão B: dessa vez é o acesso!": ["Another year in Brasileirão B: this time we go up!", "Un año más en el Brasileirão B: ¡esta vez es el ascenso!", "Un altro anno nel Brasileirão B: stavolta è promozione!", "Encore une année au Brasileirão B : cette fois, c'est la montée !"],
    "Os 4 primeiros sobem para o Brasileirão A.": ["The top 4 are promoted to Brasileirão A.", "Los 4 primeros suben al Brasileirão A.", "I primi 4 salgono nel Brasileirão A.", "Les 4 premiers montent au Brasileirão A."],
    "Os 4 últimos caem para o Brasileirão B.": ["The bottom 4 are relegated to Brasileirão B.", "Los 4 últimos bajan al Brasileirão B.", "Gli ultimi 4 retrocedono nel Brasileirão B.", "Les 4 derniers descendent au Brasileirão B."],
    "PRÊMIOS DO BRASILEIRÃO A": ["BRASILEIRÃO A AWARDS", "PREMIOS DEL BRASILEIRÃO A", "PREMI DEL BRASILEIRÃO A", "TROPHÉES DU BRASILEIRÃO A"],
    "Subiram: {0} · Caíram: {1}": ["Promoted: {0} · Relegated: {1}", "Subieron: {0} · Bajaron: {1}", "Promosse: {0} · Retrocesse: {1}", "Promus : {0} · Relégués : {1}"],
    "Brasileirão A": ["Brasileirão A", "Brasileirão A", "Brasileirão A", "Brasileirão A"],
    "A fase de pontos acabou e estamos no mata-mata do título!": ["The league stage is over and we’re in the title knockout!", "¡Terminó la fase de puntos y estamos en las eliminatorias por el título!", "La stagione regolare è finita e siamo nella fase finale per il titolo!", "La saison régulière est finie et on est en phase finale pour le titre !"],
    "Ficamos com o vice-campeonato.": ["We finished as runners-up.", "Quedamos subcampeonas.", "Siamo arrivate seconde.", "On termine vice-championnes."],
    "Paramos no mata-mata do título. Ano que vem tem mais.": ["We went out in the title knockout. There’s always next year.", "Nos quedamos en las eliminatorias por el título. El año que viene hay más.", "Ci siamo fermate nella fase finale. L’anno prossimo ci riproviamo.", "On s’arrête en phase finale. On remettra ça l’an prochain."],
    "Fim da {0}: {1}º lugar na tabela, e o título ficou no mata-mata.": ["{0} is over: {1} in the table, and the title was lost in the knockout.", "Fin de la {0}: {1}º en la tabla, y el título se escapó en las eliminatorias.", "Fine della {0}: {1}º posto in classifica, e il titolo è sfuggito nella fase finale.", "Fin de la {0} : {1}e au classement, et le titre s’est joué sans nous en phase finale."],
    "Brasileirão A · Rodada {0} de 38": ["Brasileirão A · Round {0} of 38", "Brasileirão A · Jornada {0} de 38", "Brasileirão A · Giornata {0} di 38", "Brasileirão A · Journée {0} sur 38"],
    "Brasileirão {0}": ["Brasileirão {0}", "Brasileirão {0}", "Brasileirão {0}", "Brasileirão {0}"],
    "Rodada {0}": ["Round {0}", "Jornada {0}", "Giornata {0}", "Journée {0}"],
    "Temporada {0}": ["Season {0}", "Temporada {0}", "Stagione {0}", "Saison {0}"],
    "Temporada {0} começando! Subiram para o Brasileirão A: {1}. Caíram para o Brasileirão B: {2}.": ["Season {0} is starting! Promoted to Brasileirão A: {1}. Relegated to Brasileirão B: {2}.", "¡Empieza la temporada {0}! Subieron al Brasileirão A: {1}. Bajaron al Brasileirão B: {2}.", "Inizia la stagione {0}! Promosse nel Brasileirão A: {1}. Retrocesse nel Brasileirão B: {2}.", "La saison {0} commence ! Promus au Brasileirão A : {1}. Relégués au Brasileirão B : {2}."],
    "Temporada {0} · Classificação": ["Season {0} · Standings", "Temporada {0} · Clasificación", "Stagione {0} · Classifica", "Saison {0} · Classement"],
    "Temporada {0} · {1}": ["Season {0} · {1}", "Temporada {0} · {1}", "Stagione {0} · {1}", "Saison {0} · {1}"],   // (8.0.29)
    "PRÊMIOS · {0}": ["AWARDS · {0}", "PREMIOS · {0}", "PREMI · {0}", "TROPHÉES · {0}"],   // (8.0.29)
    "Temporada {0} · Brasileirão {1}": ["Season {0} · Brasileirão {1}", "Temporada {0} · Brasileirão {1}", "Stagione {0} · Brasileirão {1}", "Saison {0} · Brasileirão {1}"],
    "Temporadas anteriores": ["Previous seasons", "Temporadas anteriores", "Stagioni precedenti", "Saisons précédentes"],
    "Terminamos o Brasileirão A em {0}º lugar e fomos rebaixados. Ano que vem é Brasileirão B.": ["We finished Brasileirão A in {0}th place and were relegated. Next year it's Brasileirão B.", "Terminamos el Brasileirão A en el {0}º lugar y descendimos. El año que viene es Brasileirão B.", "Abbiamo chiuso il Brasileirão A al {0}º posto e siamo retrocessi. L'anno prossimo è Brasileirão B.", "On termine le Brasileirão A à la {0}e place et on descend. L'an prochain, c'est le Brasileirão B."],
    "{0}º no Brasileirão {1}": ["{0}th in Brasileirão {1}", "{0}º en el Brasileirão {1}", "{0}º nel Brasileirão {1}", "{0}e au Brasileirão {1}"],
    "Primeira fase": ["First round", "Primera fase", "Primo turno", "Premier tour"],
    "Oitavas de final": ["Round of 16", "Octavos de final", "Ottavi di finale", "Huitièmes de finale"],
    "Norte": ["North", "Norte", "Nord", "Nord"],
    "Profissional": ["Pro career", "Profesional", "Professionista", "Professionnel"],
    "Elenco caro: troca passes no campo do rival e sufoca com pressão alta.": ["Expensive squad: passes in the opponent's half and smothers with a high press.", "Plantel caro: toca en campo rival y asfixia con presión alta.", "Rosa costosa: palleggia nella metà avversaria e soffoca con il pressing alto.", "Effectif cher : fait tourner dans le camp adverse et étouffe avec un pressing haut."],
    "Compacto e frio: defende bem, rouba no meio e mata na transição.": ["Compact and cold: defends well, wins it in midfield and kills you on the break.", "Compacto y frío: defiende bien, roba en el medio y mata en la transición.", "Compatto e freddo: difende bene, ruba a centrocampo e colpisce in transizione.", "Compact et froid : défend bien, récupère au milieu et tue en transition."],
    "Defesa sólida e meio-campo paciente: decide nos detalhes.": ["Solid defense and patient midfield: wins on the details.", "Defensa sólida y medio paciente: decide en los detalles.", "Difesa solida e centrocampo paziente: decide nei dettagli.", "Défense solide et milieu patient : fait la différence sur les détails."],
    "Intenso: jogo direto, muita bola parada e força pelo alto.": ["Intense: direct play, lots of set pieces and power in the air.", "Intenso: juego directo, mucha pelota parada y fuerza por arriba.", "Intenso: gioco diretto, tanti calci piazzati e forza nel gioco aereo.", "Intense : jeu direct, beaucoup de coups de pied arrêtés et de puissance dans les airs."],
    "Toque curto e aproximação: o famoso jogo apoiado.": ["Short passing and close support: the famous supported game.", "Toque corto y aproximación: el famoso juego apoyado.", "Passaggi corti e appoggi vicini: il famoso gioco di sostegno.", "Jeu court et rapprochement : le fameux jeu en appui."],
    "Vertical e rápido: rouba a bola e acelera pelas pontas.": ["Vertical and fast: wins the ball and speeds down the wings.", "Vertical y rápido: roba el balón y acelera por las bandas.", "Verticale e veloce: ruba palla e accelera sulle fasce.", "Vertical et rapide : récupère le ballon et accélère sur les ailes."],
    "Gosta da bola: posse longa no campo de ataque.": ["Loves the ball: long possession in the attacking half.", "Le gusta el balón: posesión larga en campo de ataque.", "Ama il pallone: lungo possesso nella metà offensiva.", "Aime le ballon : longue possession dans le camp adverse."],
    "Meio-campo cheio e um 9 que volta para armar.": ["A crowded midfield and a 9 who drops back to build play.", "Mediocampo lleno y un 9 que baja a armar.", "Centrocampo affollato e un 9 che arretra a costruire.", "Milieu bien garni et un 9 qui décroche pour construire."],
    "Raça e transição rápida: cresce nos jogos grandes.": ["Grit and fast transitions: rises to the big games.", "Garra y transición rápida: crece en los partidos grandes.", "Grinta e transizioni rapide: si esalta nelle grandi partite.", "Hargne et transitions rapides : se sublime dans les grands matchs."],
    "Pressão alta e jogo vertical, sem medo de ninguém.": ["High press and vertical play, afraid of no one.", "Presión alta y juego vertical, sin miedo a nadie.", "Pressing alto e gioco verticale, senza paura di nessuno.", "Pressing haut et jeu vertical, sans peur de personne."],
    "Muita força pelo alto e um centroavante matador.": ["Strong in the air with a lethal center-forward.", "Mucha fuerza por arriba y un delantero letal.", "Forte nel gioco aereo e con un centravanti letale.", "Très fort dans les airs avec un avant-centre redoutable."],
    "Ataque leve e driblador; a defesa sofre.": ["Light, dribbling attack; the defense suffers.", "Ataque liviano y gambeteador; la defensa sufre.", "Attacco leggero e dribblatore; la difesa soffre.", "Attaque légère et dribbleuse ; la défense souffre."],
    "Muita marcação e jogo de raça: vence apertado.": ["Tight marking and grit: wins narrowly.", "Mucha marca y juego de garra: gana ajustado.", "Tanta marcatura e grinta: vince di misura.", "Beaucoup de marquage et de hargne : gagne de peu."],
    "Faz muitos gols, mas leva muitos também.": ["Scores a lot, but concedes a lot too.", "Hace muchos goles, pero recibe muchos también.", "Segna tanto, ma subisce anche tanto.", "Marque beaucoup, mais encaisse beaucoup aussi."],
    "Fecha atrás e luta por cada bola.": ["Shuts up shop and fights for every ball.", "Se cierra atrás y pelea cada pelota.", "Si chiude dietro e lotta su ogni pallone.", "Ferme derrière et se bat pour chaque ballon."],
    "Equilibrado, mas oscila: alterna grandes jogos e tropeços.": ["Balanced but inconsistent: alternates great games and slip-ups.", "Equilibrado, pero oscila: alterna grandes partidos y tropiezos.", "Equilibrato ma altalenante: alterna grandi partite e passi falsi.", "Équilibré mais irrégulier : alterne grands matchs et faux pas."],
    "Defesa forte: subiu sofrendo pouquíssimos gols.": ["Strong defense: went up conceding very few goals.", "Defensa fuerte: subió recibiendo poquísimos goles.", "Difesa forte: è salita subendo pochissimi gol.", "Défense solide : montée en encaissant très peu de buts."],
    "Intenso e vertical, joga com o estádio fervendo.": ["Intense and vertical, plays with the stadium boiling.", "Intenso y vertical, juega con el estadio hirviendo.", "Intenso e verticale, gioca con lo stadio in ebollizione.", "Intense et vertical, joue avec un stade en ébullition."],
    "Unido e aguerrido: compete com o coração.": ["United and battling: competes with heart.", "Unido y aguerrido: compite con el corazón.", "Unito e combattivo: gioca col cuore.", "Uni et combatif : joue avec le cœur."],
    "Torcida gigante empurra; aposta no cruzamento.": ["A huge crowd pushes them on; they rely on crosses.", "La hinchada gigante empuja; apuesta por el centro.", "Un tifo enorme spinge; punta sui cross.", "Un public immense pousse ; mise sur les centres."],
    "Time 1": ["Team 1", "Equipo 1", "Squadra 1", "Équipe 1"],
    "PRÊMIOS DO BRASILEIRÃO B": ["BRASILEIRÃO B AWARDS", "PREMIOS DEL BRASILEIRÃO B", "PREMI DEL BRASILEIRÃO B", "TROPHÉES DU BRASILEIRÃO B"],
    "Time 2": ["Team 2", "Equipo 2", "Squadra 2", "Équipe 2"],
    "Missão do clube: hoje tem jogo contra o {0}, mas você está {1}. Descanse e se recupere.": ["Club mission: there's a game against {0} today, but you're {1}. Rest and recover.", "Misión del club: hoy hay partido contra {0}, pero estás {1}. Descansa y recupérate.", "Missione del club: oggi c'è la partita contro {0}, ma sei {1}. Riposati e recupera.", "Mission du club : il y a match contre {0} aujourd'hui, mais tu es {1}. Repose-toi et récupère."],
    "suspenso por {0} jogo(s)": ["suspended for {0} game(s)", "suspendido por {0} partido(s)", "squalificato per {0} partita/e", "suspendu pour {0} match(s)"],
    "de licença-maternidade": ["on maternity leave", "de licencia por maternidad", "in congedo di maternità", "en congé maternité"],   // (8.0.58)
    "cumprindo pena": ["serving a sentence", "cumpliendo condena", "sta scontando una pena", "purge une peine"],
    "em recuperação de lesão ({0})": ["recovering from an injury ({0})", "recuperándote de una lesión ({0})", "in recupero da un infortunio ({0})", "en convalescence ({0})"], "lesão": ["injury", "lesión", "infortunio", "blessure"],   // (8.0.28)
    "machucado por {0} jogo(s)": ["injured for {0} game(s)", "lesionado por {0} partido(s)", "infortunato per {0} partita/e", "blessé pour {0} match(s)"],
    "machucada por {0} jogo(s)": ["injured for {0} game(s)", "lesionada por {0} partido(s)", "infortunata per {0} partita/e", "blessée pour {0} match(s)"],
    "Você estava {0} e não jogou contra o {1}.": ["You were {0} and didn't play against {1}.", "Estabas {0} y no jugaste contra {1}.", "Eri {0} e non hai giocato contro {1}.", "Tu étais {0} et tu n'as pas joué contre {1}."],
    "Você já jogou a {0} pelo {1} e não pode jogar por nós nesta edição.": ["You already played the {0} for {1}, so you can't play it for us this season.", "Ya jugaste la {0} con {1} y no puedes jugarla con nosotros en esta edición.", "Hai già giocato la {0} con {1} e non puoi giocarla con noi in questa edizione.", "Tu as déjà joué la {0} avec {1} : tu ne peux pas la jouer avec nous cette saison."],
    "Contra o {0}: {1} x {2}. O salário do jogo está pago: {3} fakes.": ["Against {0}: {1}-{2}. Your match wage is paid: {3} fakes.", "Contra {0}: {1}-{2}. El sueldo del partido está pagado: {3} fakes.", "Contro {0}: {1}-{2}. Lo stipendio della partita è pagato: {3} fakes.", "Contre {0} : {1}-{2}. Ton salaire du match est payé : {3} fakes."],
    "Você já jogou nesta temporada: {0}. Por este clube, não pode jogar de novo.": ["Already played this season: {0}. You can't play it again for this club.", "Ya jugaste esta temporada: {0}. Con este club no puedes volver a jugarla.", "Già giocata in questa stagione: {0}. Con questo club non puoi rigiocarla.", "Déjà jouée cette saison : {0}. Tu ne pourras pas la rejouer avec ce club."],
    "fora desta copa": ["out of this cup", "fuera de esta copa", "fuori da questa coppa", "hors de cette coupe"],
    "Resultado: {0} x {1}. Cuida de você, que a vaga te espera.": ["Result: {0}-{1}. Look after yourself, your spot is waiting.", "Resultado: {0}-{1}. Cuídate, que el puesto te espera.", "Risultato: {0}-{1}. Riguardati, il posto ti aspetta.", "Résultat : {0}-{1}. Prends soin de toi, ta place t'attend."],
    "Vocês ainda lembram que isso estava no passado, né?": ["You still remember all that was in the past, right?", "¿Todavía recuerdan que todo eso era el pasado, verdad?", "Vi ricordate che tutto questo era nel passato, vero?", "Vous vous souvenez que tout ça, c'était le passé, hein ?"],
    "Alguns meses depois...": ["A few months later...", "Unos meses después...", "Qualche mese dopo...", "Quelques mois plus tard..."],   // (8.0.59) a peneira do modo carreira
    "Pois é. Agora, no presente...": ["Yep. Now, in the present...", "Pues sí. Ahora, en el presente...", "Già. Adesso, nel presente...", "Eh oui. Maintenant, dans le présent..."],
    "Dois anos depois": ["Two years later", "Dos años después", "Due anni dopo", "Deux ans plus tard"],
    "É aqui que estamos, no presente.": ["This is where we are, in the present.", "Aquí es donde estamos, en el presente.", "È qui che siamo, nel presente.", "C'est ici que nous en sommes, dans le présent."],
    "Estou tendo a chance da minha vida, maior de idade agora: jogar futebol profissional.": ["I'm getting the chance of my life, now that I'm an adult: playing professional football.", "Tengo la oportunidad de mi vida, ahora que soy mayor de edad: jugar al fútbol profesional.", "Ho l'occasione della mia vita, ora che sono maggiorenne: giocare a calcio da professionista.", "J'ai la chance de ma vie, maintenant que je suis majeur : jouer au football professionnel."],
    "Por isso, eu preciso me destacar nessa peneira. Preciso chamar a atenção dos olheiros.": ["That's why I need to stand out at this tryout. I need to catch the scouts' eye.", "Por eso tengo que destacar en esta prueba. Tengo que llamar la atención de los ojeadores.", "Per questo devo farmi notare a questo provino. Devo attirare l'attenzione degli osservatori.", "C'est pour ça que je dois me démarquer à cette détection. Je dois attirer l'attention des recruteurs."],
    "Ah, e claro que a Lúcia está aqui.": ["Oh, and of course Lucy is here.", "Ah, y claro que Lucía está aquí.", "Ah, e ovviamente Lucia è qui.", "Ah, et bien sûr, Lucie est là."],
    "Vai lá, amor! Mostra pra eles quem você é!": ["Go on, love! Show them who you are!", "¡Vamos, amor! ¡Muéstrales quién eres!", "Forza, amore! Fagli vedere chi sei!", "Vas-y, mon amour ! Montre-leur qui tu es !"],
    "Bora!": ["Let's go!", "¡Vamos!", "Andiamo!", "C'est parti !"],
    "Acho que eu fui muito bem... agora é esperar a resposta dos olheiros.": ["I think I did really well... now I just have to wait for the scouts' answer.", "Creo que me fue muy bien... ahora toca esperar la respuesta de los ojeadores.", "Credo di essere andato molto bene... ora devo aspettare la risposta degli osservatori.", "Je crois que j'ai très bien joué... maintenant, il faut attendre la réponse des recruteurs."],
    "Fiz um jogo bom. Agora é torcer para algum olheiro ter gostado.": ["I played a good game. Now I just hope some scout liked it.", "Hice un buen partido. Ahora toca esperar que a algún ojeador le haya gustado.", "Ho fatto una bella partita. Ora speriamo che sia piaciuta a qualche osservatore.", "J'ai fait un bon match. Maintenant, j'espère qu'un recruteur a aimé."],
    "Não foi o meu melhor dia... mas eu dei tudo o que eu tinha.": ["It wasn't my best day... but I gave it everything I had.", "No fue mi mejor día... pero di todo lo que tenía.", "Non è stato il mio giorno migliore... ma ho dato tutto quello che avevo.", "Ce n'était pas mon meilleur jour... mais j'ai tout donné."],
    "Alguns dias depois...": ["A few days later...", "Unos días después...", "Qualche giorno dopo...", "Quelques jours plus tard..."],
    "Peneira": ["Tryout", "Prueba", "Provino", "Détection"],
    "Peneira: Time 1 x Time 2. Mostre o seu futebol para os olheiros!": ["Tryout: Team 1 vs Team 2. Show the scouts what you've got!", "Prueba: Equipo 1 vs Equipo 2. ¡Muéstrales tu fútbol a los ojeadores!", "Provino: Squadra 1 contro Squadra 2. Mostra il tuo calcio agli osservatori!", "Détection : Équipe 1 contre Équipe 2. Montre ton football aux recruteurs !"],
    "Brasileirão B · Rodada {0} de 38": ["Brasileirão B · Round {0} of 38", "Brasileirão B · Jornada {0} de 38", "Brasileirão B · Giornata {0} di 38", "Brasileirão B · Journée {0} sur 38"],
    "Copa Estadual ({0})": ["State Cup ({0})", "Copa Estatal ({0})", "Coppa Statale ({0})", "Coupe de l'État ({0})"],
    "Copa Regional {0}": ["{0} Regional Cup", "Copa Regional {0}", "Coppa Regionale {0}", "Coupe régionale {0}"],
    "Missão do clube: jogo contra o {0} às {1}. O ônibus do clube passa no ponto da avenida às {2}.": ["Club mission: game against {0} at {1}. The club bus stops at the avenue bus stop at {2}.", "Misión del club: partido contra {0} a las {1}. El autobús del club pasa por la parada de la avenida a las {2}.", "Missione del club: partita contro {0} alle {1}. Il pullman del club passa alla fermata del viale alle {2}.", "Mission du club : match contre {0} à {1}. Le bus du club passe à l'arrêt de l'avenue à {2}."],
    "Missão do clube (1/3): treinar hoje (academia ou CT do Seu Nonato).": ["Club mission (1/3): train today (the gym or Mr. Nonato's training ground).", "Misión del club (1/3): entrenar hoy (el gimnasio o el centro de Don Nonato).", "Missione del club (1/3): allenarsi oggi (la palestra o il centro del signor Nonato).", "Mission du club (1/3) : s'entraîner aujourd'hui (la salle de sport ou le centre de M. Nonato)."],
    "Missão do clube (2/3): comer comida saudável (o wrap integral do seu Valdemar).": ["Club mission (2/3): eat healthy food (Mr. Valdemar's wholewheat wrap).", "Misión del club (2/3): comer comida sana (el wrap integral de Don Valdemar).", "Missione del club (2/3): mangiare sano (il wrap integrale del signor Valdemar).", "Mission du club (2/3) : manger sain (le wrap complet de M. Valdemar)."],
    "Missão do clube (3/3): dormir cedo, até as 22h.": ["Club mission (3/3): go to bed early, by 10 PM.", "Misión del club (3/3): dormir temprano, antes de las 22:00.", "Missione del club (3/3): andare a letto presto, entro le 22.", "Mission du club (3/3) : se coucher tôt, avant 22 h."],
    "Técnico": ["Coach", "Entrenador", "Allenatore", "Entraîneur"],
    "Treino {0} · Comida saudável {1} · Dormiu cedo {2}": ["Training {0} · Healthy food {1} · Early to bed {2}", "Entreno {0} · Comida sana {1} · Durmió temprano {2}", "Allenamento {0} · Cibo sano {1} · A letto presto {2}", "Entraînement {0} · Repas sain {1} · Couché tôt {2}"],
    "Confiança do técnico: de {0} para {1} ({2}{3})": ["Coach's trust: from {0} to {1} ({2}{3})", "Confianza del entrenador: de {0} a {1} ({2}{3})", "Fiducia dell'allenatore: da {0} a {1} ({2}{3})", "Confiance de l'entraîneur : de {0} à {1} ({2}{3})"],
    "Você não apareceu no ônibus do jogo contra o {0}.": ["You didn't show up for the bus to the game against {0}.", "No apareciste en el autobús del partido contra {0}.", "Non ti sei presentato al pullman per la partita contro {0}.", "Tu n'es pas venu prendre le bus du match contre {0}."],
    "Jogamos sem você: {0} x {1}. Confiança do técnico: de {2} para {3}.": ["We played without you: {0}-{1}. Coach's trust: from {2} to {3}.", "Jugamos sin ti: {0}-{1}. Confianza del entrenador: de {2} a {3}.", "Abbiamo giocato senza di te: {0}-{1}. Fiducia dell'allenatore: da {2} a {3}.", "On a joué sans toi : {0}-{1}. Confiance de l'entraîneur : de {2} à {3}."],
    "SOMOS CAMPEÕES DA {0}!": ["WE'RE {0} CHAMPIONS!", "¡SOMOS CAMPEONES DE LA {0}!", "SIAMO CAMPIONI DELLA {0}!", "NOUS SOMMES CHAMPIONS DE LA {0} !"],
    "Copa Estadual": ["State Cup", "Copa Estatal", "Coppa Statale", "Coupe de l'État"],
    "Copa Regional": ["Regional Cup", "Copa Regional", "Coppa Regionale", "Coupe régionale"],
    "O campeão da {0} foi o {1}.": ["The {0} champion was {1}.", "El campeón de la {0} fue {1}.", "Il campione della {0} è stato {1}.", "Le champion de la {0} est {1}."],
    "ACESSO! Terminamos o Brasileirão B em {0}º lugar e subimos para o Brasileirão A!": ["PROMOTION! We finished Brasileirão B in {0}th place and went up to Brasileirão A!", "¡ASCENSO! Terminamos el Brasileirão B en el {0}º puesto y subimos al Brasileirão A!", "PROMOZIONE! Abbiamo chiuso il Brasileirão B al {0}º posto e siamo saliti nel Brasileirão A!", "MONTÉE ! On a fini le Brasileirão B à la {0}e place et on monte au Brasileirão A !"],
    "Fim do Brasileirão B: terminamos em {0}º lugar.": ["End of Brasileirão B: we finished {0}th.", "Fin del Brasileirão B: terminamos en el {0}º puesto.", "Fine del Brasileirão B: abbiamo chiuso al {0}º posto.", "Fin du Brasileirão B : on a fini {0}e."],
    "A próxima temporada ainda vai chegar. Descansa, que você merece!": ["The next season is still to come. Get some rest, you deserve it!", "La próxima temporada todavía va a llegar. ¡Descansa, que te lo mereces!", "La prossima stagione deve ancora arrivare. Riposati, te lo meriti!", "La prochaine saison arrive plus tard. Repose-toi, tu l'as mérité !"],
    "Hoje tem jogo! {0} contra o {1}, às {2}.": ["Game day! {0} against {1}, at {2}.", "¡Hoy hay partido! {0} contra {1}, a las {2}.", "Oggi si gioca! {0} contro {1}, alle {2}.", "Match aujourd'hui ! {0} contre {1}, à {2}."],
    "O ônibus do clube passa no ponto da avenida às {0}. Não se atrase!": ["The club bus stops at the avenue bus stop at {0}. Don't be late!", "El autobús del club pasa por la parada de la avenida a las {0}. ¡No llegues tarde!", "Il pullman del club passa alla fermata del viale alle {0}. Non fare tardi!", "Le bus du club passe à l'arrêt de l'avenue à {0}. Ne sois pas en retard !"],
    "DELEGAÇÃO OFICIAL": ["OFFICIAL TEAM BUS", "DELEGACIÓN OFICIAL", "DELEGAZIONE UFFICIALE", "DÉLÉGATION OFFICIELLE"],
    "Entrar no ônibus do {0}": ["Board the {0} bus", "Subir al autobús del {0}", "Salire sul pullman del {0}", "Monter dans le bus du {0}"],
    "Esperar o ônibus do clube (passa às {0})": ["Wait for the club bus (comes at {0})", "Esperar el autobús del club (pasa a las {0})", "Aspettare il pullman del club (passa alle {0})", "Attendre le bus du club (passe à {0})"],
    "Brasileirão B": ["Brasileirão B", "Brasileirão B", "Brasileirão B", "Brasileirão B"],
    "você entra aos {0}'": ["you come on at {0}'", "entras al {0}'", "entri al {0}'", "tu entres à la {0}e"],
    "{0} x {1}: você começa jogando!": ["{0} vs {1}: you're in the starting lineup!", "{0} vs {1}: ¡empiezas jugando!", "{0} contro {1}: parti titolare!", "{0} contre {1} : tu es titulaire !"],
    "Substituição: você entra aos {0}'!": ["Substitution: you come on at {0}'!", "Cambio: ¡entras al {0}'!", "Sostituzione: entri al {0}'!", "Remplacement : tu entres à la {0}e !"],
    "50: chance de titular": ["50: chance to start", "50: oportunidad de titular", "50: occasione da titolare", "50 : chance d'être titulaire"],
    "80: sempre titular": ["80: always starts", "80: siempre titular", "80: sempre titolare", "80 : toujours titulaire"],
    "Você é peça fundamental. Vai pra cima deles!": ["You're a key player. Go at them!", "Eres una pieza clave. ¡Ve a por ellos!", "Sei un pezzo fondamentale. Vai a prenderli!", "Tu es une pièce maîtresse. Fonce sur eux !"],
    "Você foi muito bem no último jogo: continua no time titular.": ["You played really well last game: you stay in the starting lineup.", "Te fue muy bien en el último partido: sigues de titular.", "Sei andato molto bene nell'ultima partita: resti titolare.", "Tu as très bien joué au dernier match : tu restes titulaire."],
    "Eu estou de olho no seu esforço: hoje você começa jogando. Não me decepcione!": ["I've been watching your effort: today you start. Don't let me down!", "Estoy viendo tu esfuerzo: hoy empiezas jugando. ¡No me decepciones!", "Ho notato il tuo impegno: oggi parti titolare. Non deludermi!", "J'ai vu tes efforts : aujourd'hui, tu es titulaire. Ne me déçois pas !"],
    "Fica no banco e presta atenção no jogo. Se precisar, eu te chamo no fim.": ["Stay on the bench and watch the game closely. If I need you, I'll call you at the end.", "Quédate en el banquillo y presta atención al partido. Si hace falta, te llamo al final.", "Resta in panchina e segui la partita. Se serve, ti chiamo alla fine.", "Reste sur le banc et regarde bien le match. Si j'ai besoin, je t'appelle à la fin."],
    "Começa no banco. No segundo tempo eu vou precisar de você.": ["You start on the bench. I'll need you in the second half.", "Empiezas en el banquillo. En el segundo tiempo te voy a necesitar.", "Parti dalla panchina. Nel secondo tempo avrò bisogno di te.", "Tu commences sur le banc. J'aurai besoin de toi en deuxième mi-temps."],
    "CASA": ["HOME", "LOCAL", "CASA", "DOMICILE"],
    "FORA": ["AWAY", "VISITANTE", "TRASFERTA", "EXTÉRIEUR"],
    "Você": ["You", "Tú", "Tu", "Toi"],
    "TITULAR": ["STARTER", "TITULAR", "TITOLARE", "TITULAIRE"],
    "Fora do jogo": ["Not playing", "Fuera del partido", "Fuori dalla partita", "Hors du match"],
    "FORA DO JOGO": ["NOT PLAYING", "FUERA DEL PARTIDO", "FUORI DALLA PARTITA", "HORS DU MATCH"],
    "Hoje você assiste. No próximo eu quero contar com você.": ["Today you watch. I want to count on you for the next one.", "Hoy miras. Para el próximo quiero contar contigo.", "Oggi guardi. Per la prossima voglio contare su di te.", "Aujourd’hui, tu regardes. Au prochain match, je veux pouvoir compter sur toi."],
    "NO BANCO": ["ON THE BENCH", "EN EL BANQUILLO", "IN PANCHINA", "SUR LE BANC"],
    "Você joga os 90 minutos.": ["You play the full 90 minutes.", "Juegas los 90 minutos.", "Giochi tutti i 90 minuti.", "Tu joues les 90 minutes."],
    "A ordem soma nota, jogos sem sofrer gol, defesas e gols sofridos.": ["The order weighs rating, clean sheets, saves and goals conceded.", "El orden suma nota, partidos sin recibir gol, atajadas y goles recibidos.", "L'ordine somma voto, partite senza subire gol, parate e gol subiti.", "L'ordre additionne note, matchs sans encaisser, arrêts et buts encaissés."],
    "Você só entra se o goleiro titular se machucar.": ["You only come on if the starting keeper gets hurt.", "Solo entras si el arquero titular se lesiona.", "Entri solo se il portiere titolare si fa male.", "Tu n’entres que si le gardien titulaire se blesse."],
    "O técnico deve te colocar por volta dos {0} minutos.": ["The coach should bring you on around the {0}th minute.", "El entrenador debería meterte hacia el minuto {0}.", "L'allenatore dovrebbe farti entrare verso il {0}º minuto.", "L'entraîneur devrait te faire entrer vers la {0}e minute."],
    "Confiança do técnico: {0}/100": ["Coach's trust: {0}/100", "Confianza del entrenador: {0}/100", "Fiducia dell'allenatore: {0}/100", "Confiance de l'entraîneur : {0}/100"],
    "Jogar ▶": ["Play ▶", "Jugar ▶", "Gioca ▶", "Jouer ▶"],
    "Ir para o banco ▶": ["Go to the bench ▶", "Ir al banquillo ▶", "Vai in panchina ▶", "Aller sur le banc ▶"],
    "Você está no banco. Acompanhe o jogo...": ["You're on the bench. Follow the game...", "Estás en el banquillo. Sigue el partido...", "Sei in panchina. Segui la partita...", "Tu es sur le banc. Suis le match..."],
    "{0}' — Gol do {1}!": ["{0}' — Goal for {1}!", "{0}' — ¡Gol del {1}!", "{0}' — Gol del {1}!", "{0}e — But pour {1} !"],
    "Fim do primeiro tempo.": ["Half time.", "Fin del primer tiempo.", "Fine del primo tempo.", "Mi-temps."],
    "{0}' — O técnico te chamou: você vai entrar!": ["{0}' — The coach is calling you: you're going on!", "{0}' — El entrenador te llamó: ¡vas a entrar!", "{0}' — L'allenatore ti ha chiamato: stai per entrare!", "{0}e — L'entraîneur t'appelle : tu vas entrer !"],
    "A rodada · {0}º lugar ({1} pts)": ["The round · {0}th place ({1} pts)", "La jornada · {0}º puesto ({1} pts)", "La giornata · {0}º posto ({1} pt)", "La journée · {0}e place ({1} pts)"],
    "CAMPEÕES!": ["CHAMPIONS!", "¡CAMPEONES!", "CAMPIONI!", "CHAMPIONS !"],
    "Campeão: {0}": ["Champion: {0}", "Campeón: {0}", "Campione: {0}", "Champion : {0}"],
    "Classificados para a próxima fase!": ["Through to the next round!", "¡Clasificados para la siguiente fase!", "Qualificati per il turno successivo!", "Qualifiés pour le tour suivant !"],
    "Zona {0}": ["Zone {0}", "Zona {0}", "Girone {0}", "Groupe {0}"], "Média": ["Average", "Promedio", "Media", "Moyenne"], "Média de pontos (3 temporadas)": ["Points average (3 seasons)", "Promedio de puntos (3 temporadas)", "Media punti (3 stagioni)", "Moyenne de points (3 saisons)"],   /* (8.1.14) os playoffs, a queda e as tabelas de 2027 */
    "Foi só a ida. A volta decide.": ["That was just the first leg. The second one decides.", "Fue solo la ida. La vuelta decide.", "Era solo l’andata. Decide il ritorno.", "Ce n’était que l’aller. Le retour décidera."], "ACESSO! Estamos na primeira divisão!": ["PROMOTED! We’re in the top flight!", "¡ASCENSO! ¡Estamos en primera!", "PROMOZIONE! Siamo in prima divisione!", "MONTÉE ! On est en première division !"],
    "Não deu na final. Ainda temos o outro playoff.": ["We lost the final. There’s still the other play-off.", "No se dio en la final. Todavía queda el otro playoff.", "Finale persa. Abbiamo ancora l’altro playoff.", "Finale perdue. Il reste l’autre barrage."], "O acesso ficou para o ano que vem.": ["Promotion will have to wait until next year.", "El ascenso queda para el año que viene.", "La promozione è rimandata all’anno prossimo.", "La montée, ce sera pour l’an prochain."],
    "Seguimos na primeira divisão!": ["We’re staying in the top flight!", "¡Seguimos en primera!", "Restiamo in prima divisione!", "On reste en première division !"], "Nos salvamos da queda!": ["We’ve avoided the drop!", "¡Nos salvamos del descenso!", "Siamo salvi!", "On est sauvés !"], "Fomos rebaixados.": ["We’ve been relegated.", "Descendimos.", "Siamo retrocessi.", "On est relégués."],
    "Fora na fase prévia: vamos jogar a {0}.": ["Out in the qualifying round: we’ll play in the {0}.", "Afuera en la fase previa: jugaremos la {0}.", "Fuori al preliminare: giocheremo la {0}.", "Éliminés au tour préliminaire : on jouera la {0}."], "{0}º no grupo, com {1} pontos.": ["{0} in the group, with {1} points.", "{0}º en el grupo, con {1} puntos.", "{0}º nel girone, con {1} punti.", "{0}e du groupe, avec {1} points."],
    "A liga acabou e ainda falta um passo: temos um playoff para não cair.": ["The league is over but there’s one more step: a play-off to stay up.", "La liga terminó y falta un paso: tenemos un playoff para no descender.", "Il campionato è finito ma manca un passo: abbiamo un playout per salvarci.", "Le championnat est fini, mais il reste une marche : un barrage pour se maintenir."],
    "Ganhamos a nossa zona! Agora é a final: quem vencer sobe para a primeira divisão.": ["We won our zone! Now it’s the final: the winner goes up to the top flight.", "¡Ganamos nuestra zona! Ahora la final: el que gane asciende a primera.", "Abbiamo vinto il girone! Ora la finale: chi vince sale in prima divisione.", "On a gagné notre groupe ! Place à la finale : le vainqueur monte en première division."],
    "A liga acabou, mas a temporada não: estamos nos playoffs de acesso!": ["The league is over but the season isn’t: we’re in the promotion play-offs!", "La liga terminó, pero la temporada no: ¡estamos en los playoffs de ascenso!", "Il campionato è finito, la stagione no: siamo ai playoff promozione!", "Le championnat est fini, mais pas la saison : on est en barrages d’accession !"],
    "O adversário é o {0}. Veja a data na agenda do clube.": ["The opponent is {0}. Check the date in the club’s schedule.", "El rival es {0}. Mira la fecha en la agenda del club.", "L’avversario è {0}. Guarda la data nell’agenda del club.", "L’adversaire est {0}. Regarde la date dans l’agenda du club."], "O adversário sai do outro confronto. Fique de olho na agenda do clube.": ["The opponent comes from the other tie. Keep an eye on the club’s schedule.", "El rival sale del otro cruce. Atento a la agenda del club.", "L’avversario esce dall’altra sfida. Tieni d’occhio l’agenda del club.", "L’adversaire sortira de l’autre confrontation. Garde un œil sur l’agenda du club."],
    "Caíram para a 3ª divisão: {0}. Subiram de lá: {1}.": ["Down to the 3rd division: {0}. Up from it: {1}.", "Descendieron a tercera: {0}. Subieron de allí: {1}.", "Retrocesse in terza: {0}. Salite da lì: {1}.", "Descendus en 3e division : {0}. Montés de là : {1}."], "Terminamos a {0} em {1}º lugar e caímos para a terceira divisão.": ["We finished {0} in position {1} and dropped to the third division.", "Terminamos la {0} en el puesto {1} y descendimos a tercera.", "Abbiamo chiuso la {0} al {1}º posto e siamo retrocessi in terza divisione.", "On a terminé {0} à la {1}e place et on descend en troisième division."],
    "ACESSO NO PLAYOFF! Subimos para a {0}!": ["PROMOTED THROUGH THE PLAY-OFFS! We’re up to the {0}!", "¡ASCENSO EN EL PLAYOFF! ¡Subimos a la {0}!", "PROMOSSI AI PLAYOFF! Saliamo in {0}!", "MONTÉE EN BARRAGES ! On accède à la {0} !"], "Fim da {0}: terminamos em {1}º lugar. Vaga garantida: {2}!": ["{0} is over: we finished in position {1}. Place secured: {2}!", "Fin de la {0}: terminamos en el puesto {1}. Lugar asegurado: ¡{2}!", "Fine della {0}: abbiamo chiuso al {1}º posto. Posto conquistato: {2}!", "Fin de {0} : on termine à la {1}e place. Place assurée : {2} !"],
    "Caímos para a terceira divisão. O clube não tem como manter o elenco, e o seu contrato foi cancelado.": ["We’ve dropped to the third division. The club can’t keep the squad, and your contract has been cancelled.", "Descendimos a tercera. El club no puede mantener el plantel y tu contrato fue cancelado.", "Siamo scesi in terza divisione. Il club non può mantenere la rosa e il tuo contratto è stato annullato.", "On descend en troisième division. Le club ne peut pas garder l’effectif et ton contrat est annulé."],
    "Eliminados da copa.": ["Knocked out of the cup.", "Eliminados de la copa.", "Eliminati dalla coppa.", "Éliminés de la coupe."],
    "VITÓRIA": ["WIN", "VICTORIA", "VITTORIA", "VICTOIRE"],
    "EMPATE": ["DRAW", "EMPATE", "PAREGGIO", "MATCH NUL"],
    "DERROTA": ["LOSS", "DERROTA", "SCONFITTA", "DÉFAITE"],
    "O jogo não aconteceu como devia...": ["The game didn't go the way it should have...", "El partido no salió como debía...", "La partita non è andata come doveva...", "Le match ne s'est pas passé comme prévu..."],
    "Que jogo! É disso que eu preciso.": ["What a game! That's exactly what I need.", "¡Qué partido! Eso es lo que necesito.", "Che partita! È proprio di questo che ho bisogno.", "Quel match ! C'est exactement ce qu'il me faut."],
    "Bom jogo. Continua assim.": ["Good game. Keep it up.", "Buen partido. Sigue así.", "Bella partita. Continua così.", "Bon match. Continue comme ça."],
    "Expulso?! Assim você complica o time inteiro.": ["Sent off?! That makes things hard for the whole team.", "¿¡Expulsado!? Así complicas a todo el equipo.", "Espulso?! Così metti in difficoltà tutta la squadra.", "Expulsé ?! Comme ça, tu mets toute l'équipe en difficulté."],
    "Hoje não foi o seu dia. Treina, cuida do corpo e volta melhor.": ["Today wasn't your day. Train, look after your body and come back better.", "Hoy no fue tu día. Entrena, cuida tu cuerpo y vuelve mejor.", "Oggi non era la tua giornata. Allenati, cura il tuo corpo e torna più forte.", "Ce n'était pas ton jour. Entraîne-toi, prends soin de ton corps et reviens plus fort."],
    "Pênaltis: {0} x {1}": ["Penalties: {0}-{1}", "Penaltis: {0}-{1}", "Rigori: {0}-{1}", "Tirs au but : {0}-{1}"],
    "NÓS": ["US", "NOSOTROS", "NOI", "NOUS"],
    "Sua partida": ["Your game", "Tu partido", "La tua partita", "Ton match"],
    "Nota {0} · {1} gol(s) · {2} assistência(s)": ["Rating {0} · {1} goal(s) · {2} assist(s)", "Nota {0} · {1} gol(es) · {2} asistencia(s)", "Voto {0} · {1} gol · {2} assist", "Note {0} · {1} but(s) · {2} passe(s) décisive(s)"],
    "Titular, 90 minutos": ["Starter, 90 minutes", "Titular, 90 minutos", "Titolare, 90 minuti", "Titulaire, 90 minutes"],
    "Entrou aos {0}' ({1} minutos)": ["Came on at {0}' ({1} minutes)", "Entró al {0}' ({1} minutos)", "Entrato al {0}' ({1} minuti)", "Entré à la {0}e ({1} minutes)"],
    "{0}: confiança de {1} para {2}": ["{0}: trust from {1} to {2}", "{0}: confianza de {1} a {2}", "{0}: fiducia da {1} a {2}", "{0} : confiance de {1} à {2}"],
    "Jogo bom": ["Good game", "Buen partido", "Bella partita", "Bon match"],
    "Jogo abaixo": ["Below par", "Partido flojo", "Partita sottotono", "Match moyen"],
    "Pagamento": ["Pay", "Pago", "Pagamento", "Paiement"],
    "Por jogo": ["Per game", "Por partido", "A partita", "Par match"],
    "Gols ({0})": ["Goals ({0})", "Goles ({0})", "Gol ({0})", "Buts ({0})"],
    "Assistências ({0})": ["Assists ({0})", "Asistencias ({0})", "Assist ({0})", "Passes décisives ({0})"],
    "Bônus de vitória": ["Win bonus", "Prima por victoria", "Premio vittoria", "Prime de victoire"],
    "Total": ["Total", "Total", "Totale", "Total"],
    "Voltar para casa ▶": ["Go back home ▶", "Volver a casa ▶", "Torna a casa ▶", "Rentrer à la maison ▶"],
    "Contrato": ["Contract", "Contrato", "Contratto", "Contrat"],
    "{0} fakes por jogo": ["{0} fakes per game", "{0} fakes por partido", "{0} fakes a partita", "{0} fakes par match"],
    "+{0} por gol · +{1} por assistência": ["+{0} per goal · +{1} per assist", "+{0} por gol · +{1} por asistencia", "+{0} a gol · +{1} ad assist", "+{0} par but · +{1} par passe décisive"],
    "Bônus por vitória: {0} fakes": ["Win bonus: {0} fakes", "Prima por victoria: {0} fakes", "Premio vittoria: {0} fakes", "Prime de victoire : {0} fakes"],
    "Luvas (na assinatura): {0} fakes": ["Signing bonus: {0} fakes", "Prima de fichaje: {0} fakes", "Bonus alla firma: {0} fakes", "Prime à la signature : {0} fakes"],
    "Inclui +{0} por jogo pela sua personalidade.": ["Includes +{0} per game because of your personality.", "Incluye +{0} por partido por tu personalidad.", "Include +{0} a partita per la tua personalità.", "Comprend +{0} par match grâce à ta personnalité."],
    "Como o time joga": ["How the team plays", "Cómo juega el equipo", "Come gioca la squadra", "Comment joue l'équipe"],
    "{0} · {1}": ["{0} · {1}", "{0} · {1}", "{0} · {1}", "{0} · {1}"],
    "Técnico: {0}": ["Coach: {0}", "Entrenador: {0}", "Allenatore: {0}", "Entraîneur : {0}"],
    "Escolher": ["Choose", "Elegir", "Scegli", "Choisir"],
    "PROPOSTAS PARA {0}": ["OFFERS FOR {0}", "PROPUESTAS PARA {0}", "OFFERTE PER {0}", "OFFRES POUR {0}"],
    "Depois da peneira, três clubes do Brasileirão B querem você. Escolha um:": ["After the tryout, three Brasileirão B clubs want you. Choose one:", "Después de la prueba, tres clubes del Brasileirão B te quieren. Elige uno:", "Dopo il provino, tre club del Brasileirão B ti vogliono. Scegline uno:", "Après la détection, trois clubs du Brasileirão B te veulent. Choisis-en un :"],
    "Aceitar a proposta do {0}?": ["Accept the offer from {0}?", "¿Aceptar la propuesta del {0}?", "Accettare l'offerta del {0}?", "Accepter l'offre du {0} ?"],
    "Aceitar": ["Accept", "Aceptar", "Accetta", "Accepter"],
    "Ver as outras": ["See the others", "Ver las otras", "Vedi le altre", "Voir les autres"],
    "Uau, o {0}, {1}, me fez uma proposta! Eu preciso aceitar.": ["Wow, {0}, {1}, made me an offer! I have to accept.", "¡Guau, el {0}, {1}, me hizo una propuesta! Tengo que aceptar.", "Wow, il {0}, {1}, mi ha fatto un'offerta! Devo accettare.", "Waouh, le {0}, {1}, m'a fait une offre ! Je dois accepter."],
    "Você ainda não é jogador profissional.": ["You're not a professional player yet.", "Todavía no eres jugador profesional.", "Non sei ancora un giocatore professionista.", "Tu n'es pas encore joueur professionnel."],
    "Você ainda não é jogadora profissional.": ["You're not a professional player yet.", "Todavía no eres jugadora profesional.", "Non sei ancora una giocatrice professionista.", "Tu n'es pas encore joueuse professionnelle."],
    "Contrato: {0} fakes por jogo": ["Contract: {0} fakes per game", "Contrato: {0} fakes por partido", "Contratto: {0} fakes a partita", "Contrat : {0} fakes par match"],
    "Ganhos no clube: {0} fakes": ["Earned at the club: {0} fakes", "Ganancias en el club: {0} fakes", "Guadagni al club: {0} fakes", "Gains au club : {0} fakes"],
    "{0} de 38 rodadas": ["{0} of 38 rounds", "{0} de 38 jornadas", "{0} di 38 giornate", "{0} journées sur 38"],
    "Time": ["Team", "Equipo", "Squadra", "Équipe"],
    "Os 4 primeiros sobem para o Brasileirão A. Ninguém cai.": ["The top 4 go up to Brasileirão A. Nobody goes down.", "Los 4 primeros suben al Brasileirão A. Nadie desciende.", "Le prime 4 salgono nel Brasileirão A. Nessuno retrocede.", "Les 4 premiers montent au Brasileirão A. Personne ne descend."],
    "Artilharia": ["Top scorers", "Goleadores", "Classifica marcatori", "Meilleurs buteurs"],
    "{0} gols": ["{0} goals", "{0} goles", "{0} gol", "{0} buts"],
    "Toque de bola": ["Possession game", "Toque de balón", "Possesso palla", "Jeu de possession"],
    "Falso 9": ["False 9", "Falso 9", "Falso nove", "Faux 9"],
    "Retranca": ["Park the bus", "Cerrojo", "Catenaccio", "Bloc bas"],
    "Contra-ataque": ["Counterattack", "Contraataque", "Contropiede", "Contre-attaque"],
    "Bola aérea": ["Aerial game", "Juego aéreo", "Gioco aereo", "Jeu aérien"],
    "Nordeste": ["Northeast", "Nordeste", "Nordest", "Nord-Est"],
    "Sudeste": ["Southeast", "Sudeste", "Sudest", "Sud-Est"],
    "Sul": ["South", "Sur", "Sud", "Sud"],
    "Centro-Oeste": ["Center-West", "Centro-Oeste", "Centro-Ovest", "Centre-Ouest"],
    "Quartas de final": ["Quarterfinals", "Cuartos de final", "Quarti di finale", "Quarts de finale"],
    "Semifinal": ["Semifinal", "Semifinal", "Semifinale", "Demi-finale"],
    "Final": ["Final", "Final", "Finale", "Finale"],
    "Torcida pequena": ["Small crowd", "Afición pequeña", "Tifoseria piccola", "Petit public"],
    "Torcida fiel": ["Loyal crowd", "Afición fiel", "Tifoseria fedele", "Public fidèle"],
    "Torcida crescendo": ["Growing crowd", "Afición creciendo", "Tifoseria in crescita", "Public grandissant"],
    "Torcida grande": ["Big crowd", "Gran afición", "Grande tifoseria", "Grand public"],
    "Casa cheia": ["Full house", "Lleno total", "Tutto esaurito", "Stade plein"],
    "um dos melhores times do Brasileirão B": ["one of the best teams in Brasileirão B", "uno de los mejores equipos del Brasileirão B", "una delle migliori squadre del Brasileirão B", "l'une des meilleures équipes du Brasileirão B"],
    "um time bom do Brasileirão B": ["a good Brasileirão B team", "un buen equipo del Brasileirão B", "una buona squadra del Brasileirão B", "une bonne équipe du Brasileirão B"],
    "um time do Brasileirão B": ["a Brasileirão B team", "un equipo del Brasileirão B", "una squadra del Brasileirão B", "une équipe du Brasileirão B"],
    "Toque de bola, pressão alta e muita gente no ataque.": ["Passing game, high press and lots of players going forward.", "Toque de balón, presión alta y mucha gente en ataque.", "Possesso palla, pressing alto e tanti uomini in attacco.", "Jeu de passes, pressing haut et beaucoup de monde en attaque."],
    "Defesa muito bem armada e contra-ataque rápido.": ["Very well-organized defense and quick counterattacks.", "Defensa muy bien armada y contraataque rápido.", "Difesa ben organizzata e contropiede rapido.", "Défense très bien organisée et contre-attaque rapide."],
    "Compacto, troca passes e não se desespera.": ["Compact, passes it around and never panics.", "Compacto, toca el balón y no se desespera.", "Compatto, fa girare palla e non si dispera.", "Compact, fait circuler le ballon et ne panique jamais."],
    "Paciente com a bola; o centroavante volta para armar.": ["Patient on the ball; the striker drops deep to build play.", "Paciente con el balón; el delantero centro baja a armar el juego.", "Paziente con la palla; il centravanti arretra per impostare.", "Patient avec le ballon ; l'avant-centre décroche pour construire."],
    "Equilibrado: defesa firme e laterais que apoiam.": ["Balanced: solid defense and full-backs who push forward.", "Equilibrado: defensa firme y laterales que suben.", "Equilibrato: difesa solida e terzini che spingono.", "Équilibré : défense solide et latéraux qui montent."],
    "Forte na bola parada e no cruzamento; a defesa sofre.": ["Strong at set pieces and crosses; the defense struggles.", "Fuerte a balón parado y en los centros; la defensa sufre.", "Forte sui calci piazzati e sui cross; la difesa soffre.", "Fort sur coups de pied arrêtés et centres ; la défense souffre."],
    "Fecha a casinha atrás e aposta nos lançamentos.": ["Locks it down at the back and relies on long balls.", "Cierra el arco atrás y apuesta por los pelotazos.", "Chiude tutto dietro e punta sui lanci lunghi.", "Ferme la boutique derrière et mise sur les longs ballons."],
    "Ataque forte e rápido; a defesa às vezes fica exposta.": ["Strong, fast attack; the defense is sometimes left exposed.", "Ataque fuerte y rápido; la defensa a veces queda expuesta.", "Attacco forte e veloce; la difesa a volte resta scoperta.", "Attaque forte et rapide ; la défense est parfois exposée."],
    "Marca forte no meio e sai rápido nas costas da defesa.": ["Tough in midfield and breaks quickly in behind the defense.", "Marca fuerte en el medio y sale rápido a la espalda de la defensa.", "Marca forte a centrocampo e attacca veloce alle spalle della difesa.", "Pressing fort au milieu et sorties rapides dans le dos de la défense."],
    "Gosta de ficar com a bola e joga pelos lados.": ["Likes to keep the ball and plays down the flanks.", "Le gusta tener el balón y juega por las bandas.", "Ama tenere palla e gioca sulle fasce.", "Aime garder le ballon et joue sur les côtés."],
    "Cruzamento na área o tempo todo e zagueiros que sobem na bola parada.": ["Crosses into the box all the time and center-backs who go up for set pieces.", "Centros al área todo el tiempo y centrales que suben a balón parado.", "Cross in area di continuo e difensori che salgono sui calci piazzati.", "Des centres dans la surface sans arrêt et des défenseurs qui montent sur coups de pied arrêtés."],
    "Ataque criativo, mas leva gol com facilidade.": ["Creative attack, but concedes easily.", "Ataque creativo, pero recibe goles con facilidad.", "Attacco creativo, ma subisce gol facilmente.", "Attaque créative, mais encaisse facilement."],
    "Fechadinho atrás: sofre poucos gols e faz poucos também.": ["Tight at the back: concedes few goals and scores few too.", "Cerradito atrás: recibe pocos goles y marca pocos también.", "Chiuso dietro: subisce pochi gol e ne segna pochi.", "Fermé derrière : encaisse peu de buts et en marque peu aussi."],
    "Raçudo: marca em cima e vive de contra-ataque.": ["Gritty: presses hard and lives on counterattacks.", "Aguerrido: presiona encima y vive del contraataque.", "Grintoso: pressa alto e vive di contropiede.", "Accrocheur : presse haut et vit de contre-attaques."],
    "Defesa organizadíssima: sofreu pouquíssimos gols na última campanha.": ["Super-organized defense: conceded very few goals last season.", "Defensa organizadísima: recibió poquísimos goles en la última campaña.", "Difesa organizzatissima: ha subito pochissimi gol nell'ultima stagione.", "Défense ultra organisée : très peu de buts encaissés la saison dernière."],
    "Chega bastante na frente, mas a defesa é o ponto fraco.": ["Gets forward a lot, but the defense is the weak spot.", "Llega mucho arriba, pero la defensa es el punto débil.", "Arriva spesso davanti, ma la difesa è il punto debole.", "Se projette beaucoup, mais la défense est le point faible."],
    "Compacto, sofre pouco e decide na bola parada.": ["Compact, concedes little and wins games from set pieces.", "Compacto, recibe poco y decide a balón parado.", "Compatto, subisce poco e decide sui calci piazzati.", "Compact, encaisse peu et fait la différence sur coups de pied arrêtés."],
    "Marca muito e ataca pouco: depende de um gol no contra-ataque.": ["Defends a lot and attacks little: depends on a counterattack goal.", "Marca mucho y ataca poco: depende de un gol de contraataque.", "Difende tanto e attacca poco: dipende da un gol in contropiede.", "Défend beaucoup et attaque peu : dépend d'un but en contre."],
    "Joga recuado e tenta escapar com os pontas.": ["Sits deep and tries to break out through the wingers.", "Juega replegado e intenta escapar con los extremos.", "Gioca arretrato e prova a ripartire con le ali.", "Joue bas et tente de s'échapper par les ailiers."],
    "Aposta em cruzamentos para o centroavante grandão.": ["Relies on crosses for the big center-forward.", "Apuesta por los centros para el delantero grandote.", "Punta sui cross per il centravanti grosso.", "Mise sur les centres pour le grand avant-centre."],
    "Time do interior: muita vontade e pouca técnica.": ["Small-town team: lots of heart, little skill.", "Equipo del interior: mucha garra y poca técnica.", "Squadra di provincia: tanta voglia e poca tecnica.", "Équipe de province : beaucoup de cœur, peu de technique."],
    "Lúcia Alves": ["Lucy Alves", "Lucía Alves", "Lucia Alves", "Lucie Alves"],
    "Expulsa?! Assim você complica o time inteiro.": ["Sent off?! That makes things hard for the whole team.", "¿¡Expulsada!? Así complicas a todo el equipo.", "Espulsa?! Così metti in difficoltà tutta la squadra.", "Expulsée ?! Comme ça, tu mets toute l'équipe en difficulté."],
    // (7.5.2) o jeito de jogar dos times da Espanha e da Inglaterra
    "Posse de bola sufocante, linha alta e pontas abertos: o toque de bola da casa.": ["Suffocating possession, a high line and wide wingers: the house passing game.", "Posesión asfixiante, línea adelantada y extremos abiertos: el toque de la casa.", "Possesso palla soffocante, linea alta ed esterni larghi: il palleggio di casa.", "Possession étouffante, ligne haute et ailiers écartés : le jeu de passes maison."],
    "Estrelas caríssimas: contra-ataque fulminante e cresce nos jogos grandes.": ["Hugely expensive stars: lethal counter-attacks and they rise to the big games.", "Estrellas carísimas: contragolpe fulminante y crece en los partidos grandes.", "Stelle costosissime: contropiede fulminante e cresce nelle partite importanti.", "Des stars hors de prix : contre-attaque foudroyante et l'équipe se sublime dans les grands matchs."],
    "Bloco baixo, entrega total e bola parada: sofre muito pouco.": ["Low block, total commitment and set pieces: concedes very little.", "Bloque bajo, entrega total y balón parado: encaja muy poco.", "Blocco basso, dedizione totale e palle inattive: subisce pochissimo.", "Bloc bas, engagement total et coups de pied arrêtés : encaisse très peu."],
    "Equilibrado e veloz: troca passes e acelera pelos lados.": ["Balanced and quick: passes it around and speeds up down the flanks.", "Equilibrado y veloz: toca y acelera por las bandas.", "Equilibrato e veloce: fa girare la palla e accelera sulle fasce.", "Équilibré et rapide : fait tourner le ballon et accélère sur les côtés."],
    "Técnico e ofensivo: muita posse e jogadas pelo meio.": ["Technical and attacking: lots of possession and moves through the middle.", "Técnico y ofensivo: mucha posesión y jugadas por el centro.", "Tecnico e offensivo: tanto possesso e giocate per vie centrali.", "Technique et offensif : beaucoup de possession et des actions dans l'axe."],
    "Só jogadores da terra: intensidade, pressão e jogo pelos lados.": ["Only local players: intensity, pressing and wing play.", "Solo jugadores de la tierra: intensidad, presión y juego por las bandas.", "Solo giocatori del territorio: intensità, pressing e gioco sulle fasce.", "Uniquement des joueurs du cru : intensité, pressing et jeu sur les ailes."],
    "Feito na base: passe curto, paciência e aproximação.": ["Built from the academy: short passing, patience and close support.", "Hecho en la cantera: pase corto, paciencia y apoyos cercanos.", "Costruito nel vivaio: passaggio corto, pazienza e giocatori vicini.", "Formé au centre de formation : passes courtes, patience et soutien proche."],
    "Ofensivo, cheio de garotos da base e muito toque de bola.": ["Attacking, full of academy kids and lots of passing.", "Ofensivo, lleno de chavales de la cantera y mucho toque.", "Offensivo, pieno di ragazzi del vivaio e tanto palleggio.", "Offensif, plein de jeunes du centre de formation et beaucoup de passes."],
    "Raçudo em casa, mas vive uma fase de reconstrução.": ["Gritty at home, but going through a rebuilding phase.", "Aguerrido en casa, pero vive una etapa de reconstrucción.", "Grintoso in casa, ma sta vivendo una fase di ricostruzione.", "Accrocheur à domicile, mais en pleine phase de reconstruction."],
    "Linhas compactas e contra-ataque pelos lados.": ["Compact lines and counter-attacks down the flanks.", "Líneas compactas y contragolpe por las bandas.", "Linee compatte e contropiede sulle fasce.", "Lignes compactes et contre-attaques sur les côtés."],
    "Duro e chato de enfrentar: bloco baixo, faltas táticas e bola longa.": ["Tough and annoying to face: low block, tactical fouls and long balls.", "Duro y pesado de enfrentar: bloque bajo, faltas tácticas y balón largo.", "Duro e fastidioso da affrontare: blocco basso, falli tattici e palla lunga.", "Dur et pénible à affronter : bloc bas, fautes tactiques et ballons longs."],
    "Time de bairro: pressão alta e intensidade do começo ao fim.": ["A neighbourhood club: high pressing and intensity from start to finish.", "Equipo de barrio: presión alta e intensidad de principio a fin.", "Squadra di quartiere: pressing alto e intensità dall'inizio alla fine.", "Club de quartier : pressing haut et intensité du début à la fin."],
    "Defende em bloco e aposta na bola parada.": ["Defends as a block and relies on set pieces.", "Defiende en bloque y apuesta por el balón parado.", "Difende in blocco e punta sulle palle inattive.", "Défend en bloc et mise sur les coups de pied arrêtés."],
    "Sofre pouco e vive do erro do rival.": ["Concedes little and feeds on the opponent's mistakes.", "Encaja poco y vive del error del rival.", "Subisce poco e vive degli errori avversari.", "Encaisse peu et profite des erreurs adverses."],
    "Corajoso com a bola: sai jogando desde o goleiro.": ["Brave on the ball: builds up from the goalkeeper.", "Valiente con el balón: sale jugando desde el portero.", "Coraggioso col pallone: costruisce dal portiere.", "Courageux avec le ballon : relance depuis le gardien."],
    "Transição rápida e muita correria; a defesa sofre.": ["Quick transitions and lots of running; the defence suffers.", "Transición rápida y mucho correr; la defensa sufre.", "Transizioni rapide e tanta corsa; la difesa soffre.", "Transitions rapides et beaucoup de course ; la défense souffre."],
    "Forte pelo alto e muito competitivo em casa.": ["Strong in the air and very competitive at home.", "Fuerte por alto y muy competitivo en casa.", "Forte nel gioco aereo e molto competitivo in casa.", "Fort dans les airs et très compétitif à domicile."],
    "Campeão da segunda divisão: ataque fortíssimo e defesa vazada.": ["Second division champions: a very strong attack and a leaky defence.", "Campeón de segunda división: ataque fortísimo y defensa goleada.", "Campione della seconda divisione: attacco fortissimo e difesa perforabile.", "Champion de deuxième division : attaque redoutable et défense perméable."],
    "Gigante de volta à elite: meio-campo criativo e torcida apaixonada.": ["A giant back in the top flight: creative midfield and passionate fans.", "Gigante de vuelta a la élite: centro del campo creativo y afición apasionada.", "Un gigante tornato in massima serie: centrocampo creativo e tifosi appassionati.", "Un géant de retour dans l'élite : milieu créatif et supporters passionnés."],
    "Recém-promovido: compacto e perigoso no contra-ataque.": ["Newly promoted: compact and dangerous on the counter.", "Recién ascendido: compacto y peligroso al contragolpe.", "Neopromossa: compatta e pericolosa in contropiede.", "Tout juste promu : compact et dangereux en contre-attaque."],
    "Defesa de aço e a bola parada mais perigosa da liga.": ["A rock-solid defence and the most dangerous set pieces in the league.", "Defensa de acero y el balón parado más peligroso de la liga.", "Difesa d'acciaio e le palle inattive più pericolose del campionato.", "Une défense d'acier et les coups de pied arrêtés les plus dangereux du championnat."],
    "Máquina de posse: roda a bola até achar o espaço.": ["A possession machine: moves the ball around until it finds the space.", "Máquina de posesión: mueve el balón hasta encontrar el espacio.", "Macchina da possesso: fa girare palla finché trova lo spazio.", "Machine à possession : fait tourner le ballon jusqu'à trouver l'espace."],
    "Gigante em reconstrução: transição rápida e muita velocidade.": ["A giant rebuilding: quick transitions and lots of pace.", "Gigante en reconstrucción: transición rápida y mucha velocidad.", "Gigante in ricostruzione: transizioni rapide e tanta velocità.", "Géant en reconstruction : transitions rapides et beaucoup de vitesse."],
    "Muito bem treinado: linha alta e saída de bola caprichada.": ["Very well coached: a high line and careful build-up play.", "Muy bien entrenado: línea adelantada y salida de balón cuidada.", "Allenata benissimo: linea alta e uscita palla curata.", "Très bien entraîné : ligne haute et relance soignée."],
    "Pressão intensa e ataque vertical, mas oscila na defesa.": ["Intense pressing and direct attacking, but shaky at the back.", "Presión intensa y ataque vertical, pero irregular en defensa.", "Pressing intenso e attacco verticale, ma traballa in difesa.", "Pressing intense et attaque verticale, mais fragile en défense."],
    "Pressão alta incansável e jogo vertical.": ["Tireless high pressing and direct play.", "Presión alta incansable y juego vertical.", "Pressing alto instancabile e gioco verticale.", "Pressing haut inlassable et jeu vertical."],
    "Promovido que surpreendeu: defesa organizada e muita entrega.": ["A promoted side that surprised everyone: organised defence and total commitment.", "Ascendido que sorprendió: defensa organizada y mucha entrega.", "Neopromossa che ha sorpreso: difesa organizzata e tanto impegno.", "Promu qui a surpris : défense organisée et beaucoup d'engagement."],
    "Saída de bola ousada e muito jogo apoiado.": ["Bold build-up from the back and lots of short combination play.", "Salida de balón atrevida y mucho juego combinativo.", "Uscita palla audace e tanto gioco palla a terra.", "Relance audacieuse et beaucoup de jeu court."],
    "Forte na bola parada e nos laterais longos na área.": ["Strong at set pieces and long throw-ins into the box.", "Fuerte en el balón parado y en los saques de banda largos al área.", "Forte sulle palle inattive e sulle rimesse lunghe in area.", "Fort sur coups de pied arrêtés et sur les longues touches dans la surface."],
    "Elenco jovem e caríssimo: muita posse e laterais por dentro.": ["A young and hugely expensive squad: lots of possession and full-backs tucking inside.", "Plantilla joven y carísima: mucha posesión y laterales por dentro.", "Rosa giovane e costosissima: tanto possesso e terzini che stringono al centro.", "Effectif jeune et hors de prix : beaucoup de possession et latéraux qui rentrent à l'intérieur."],
    "Técnico e paciente: roda a bola pelo meio.": ["Technical and patient: moves the ball through the middle.", "Técnico y paciente: mueve el balón por el centro.", "Tecnica e paziente: fa girare palla per vie centrali.", "Technique et patient : fait circuler le ballon dans l'axe."],
    "Intensidade física, pressão alta e muita corrida.": ["Physical intensity, high pressing and lots of running.", "Intensidad física, presión alta y mucho correr.", "Intensità fisica, pressing alto e tanta corsa.", "Intensité physique, pressing haut et beaucoup de course."],
    "Muita marcação, jogo físico e cruzamentos.": ["Lots of marking, a physical game and crosses.", "Mucho marcaje, juego físico y centros.", "Tanta marcatura, gioco fisico e cross.", "Beaucoup de marquage, un jeu physique et des centres."],
    "Pressão o tempo todo e muita intensidade em casa.": ["Pressing all the time and lots of intensity at home.", "Presión todo el tiempo y mucha intensidad en casa.", "Pressing continuo e tanta intensità in casa.", "Pressing permanent et beaucoup d'intensité à domicile."],
    "Três zagueiros e alas velozes: perigoso no contra-ataque.": ["Three centre-backs and fast wing-backs: dangerous on the counter.", "Tres centrales y carrileros veloces: peligroso al contragolpe.", "Tre difensori centrali ed esterni veloci: pericolosa in contropiede.", "Trois défenseurs centraux et pistons rapides : dangereux en contre-attaque."],
    "Bloco baixo e contra-ataque mortal.": ["Low block and deadly counter-attacks.", "Bloque bajo y contragolpe letal.", "Blocco basso e contropiede letale.", "Bloc bas et contre-attaque mortelle."],
    "Ataque veloz pelos lados, mas a defesa vive em crise.": ["Fast attacks down the flanks, but the defence is in permanent crisis.", "Ataque veloz por las bandas, pero la defensa vive en crisis.", "Attacco veloce sulle fasce, ma la difesa è sempre in crisi.", "Attaque rapide sur les côtés, mais la défense est en crise permanente."],
    "Campeão da segunda divisão: o ataque que mais marcou.": ["Second division champions: the highest-scoring attack.", "Campeón de segunda división: el ataque más goleador.", "Campione della seconda divisione: l'attacco più prolifico.", "Champion de deuxième division : l'attaque la plus prolifique."],
    "De volta à elite: troca passes e ataca com muita gente.": ["Back in the top flight: passes it around and attacks in numbers.", "De vuelta a la élite: toca y ataca con mucha gente.", "Di nuovo in massima serie: palleggia e attacca con tanti uomini.", "De retour dans l'élite : fait tourner et attaque en nombre."],
    "Promovido ofensivo, mas com a defesa frágil.": ["An attacking promoted side, but with a fragile defence.", "Ascendido ofensivo, pero con la defensa frágil.", "Neopromossa offensiva, ma con la difesa fragile.", "Promu offensif, mais avec une défense fragile."],
    // o jeito de jogar dos times da França, da Alemanha e da Itália
    "O estádio treme: garra, pressão e um camisa 10 que decide.": ["The stadium shakes: grit, pressing and a number 10 who decides games.", "El estadio tiembla: garra, presión y un 10 que define.", "Lo stadio trema: grinta, pressing e un numero 10 che decide.", "Le stade tremble : de la hargne, du pressing et un numéro 10 qui fait la différence."],
    "Toque de bola elegante e ataque pelos lados: futebol de escola.": ["Elegant passing and attacks down the flanks: textbook football.", "Toque elegante y ataque por las bandas: fútbol de escuela.", "Palleggio elegante e attacco sulle fasce: calcio da manuale.", "Jeu de passes élégant et attaques sur les côtés : un football d'école."],
    "Na altitude, ninguém aguenta: corre o jogo todo e chuta de longe.": ["At altitude nobody can keep up: they run all game and shoot from distance.", "En la altura nadie aguanta: corre todo el partido y remata de lejos.", "In altura nessuno regge: corre tutta la partita e tira da lontano.", "En altitude, personne ne tient : ils courent tout le match et frappent de loin."],
    "Altitude, frio e pressão: em casa é quase imbatível.": ["Altitude, cold and pressure: almost unbeatable at home.", "Altura, frío y presión: en casa es casi imbatible.", "Altura, freddo e pressione: in casa è quasi imbattibile.", "Altitude, froid et pression : presque imbattable à domicile."],
    "Forte na altitude de casa, mas sofre longe dela.": ["Strong at altitude at home, but struggles away from it.", "Fuerte en la altura de casa, pero sufre lejos de ella.", "Forte nell'altura di casa, ma soffre lontano da lì.", "Fort en altitude à domicile, mais souffre loin de chez lui."],
    "Muita garra, jogo brigado e catimba do começo ao fim.": ["Lots of grit, scrappy play and gamesmanship from start to finish.", "Mucha garra, partido peleado y picardía de principio a fin.", "Tanta grinta, partite battagliate e furbizia dall'inizio alla fine.", "Beaucoup de hargne, des matchs disputés et du vice du début à la fin."],
    "Toque curto, drible e cadência caribenha.": ["Short passing, dribbling and a Caribbean rhythm.", "Toque corto, gambeta y cadencia caribeña.", "Passaggi corti, dribbling e cadenza caraibica.", "Passes courtes, dribbles et cadence caribéenne."],
    "Jovem e veloz: vive de lançamentos para os pontas.": ["Young and quick: lives off long balls to the wingers.", "Joven y veloz: vive de pelotazos a los extremos.", "Giovane e veloce: vive di lanci per le ali.", "Jeune et rapide : vit des longs ballons vers les ailiers."],
    "Promovido: muita vontade, mas o elenco é curto.": ["Promoted: plenty of desire, but a thin squad.", "Ascendido: muchas ganas, pero el plantel es corto.", "Neopromossa: tanta voglia, ma la rosa è corta.", "Promu : beaucoup d'envie, mais l'effectif est court."],
    "Campeão recente: elenco experiente e frio nos mata-matas.": ["Recent champions: an experienced squad, cool-headed in knockout games.", "Campeón reciente: plantel experimentado y frío en las eliminatorias.", "Campione recente: rosa esperta e fredda nelle gare a eliminazione.", "Champion récent : effectif expérimenté et sang-froid dans les matchs à élimination."],
    "Meio-campo de toque e um centroavante artilheiro.": ["A passing midfield and a prolific centre-forward.", "Mediocampo de toque y un centrodelantero goleador.", "Centrocampo di palleggio e un centravanti bomber.", "Un milieu qui fait tourner et un avant-centre buteur."],
    "Constelação de craques: pressão alta e troca de passes em velocidade.": ["A constellation of stars: high pressing and quick passing.", "Constelación de cracks: presión alta y toque rápido.", "Una costellazione di campioni: pressing alto e passaggi veloci.", "Une constellation de stars : pressing haut et passes rapides."],
    "Torcida de mineiros que não para de cantar: pressão alta e alas voando.": ["Miners' town fans who never stop singing: high pressing and flying wing-backs.", "Afición minera que no para de cantar: presión alta y carrileros volando.", "Tifosi minatori che non smettono mai di cantare: pressing alto ed esterni che volano.", "Un public de mineurs qui chante sans arrêt : pressing haut et pistons qui volent."],
    "Elenco jovem e ousado: saída de bola caprichada e muita velocidade.": ["Young, daring squad: neat build-up play and lots of pace.", "Plantilla joven y atrevida: buena salida de balón y mucha velocidad.", "Rosa giovane e audace: costruzione curata e tanta velocità.", "Effectif jeune et audacieux : relance soignée et beaucoup de vitesse."],
    "O rolo compressor: domina a bola, empilha gols e quase nunca perde em casa.": ["The steamroller: dominates the ball, piles on goals and hardly ever loses at home.", "La apisonadora: domina el balón, acumula goles y casi nunca pierde en casa.", "Il rullo compressore: domina il pallone, segna a raffica e non perde quasi mai in casa.", "Le rouleau compresseur : domine le ballon, empile les buts et ne perd presque jamais à domicile."],
    "Muralha amarela atrás do gol: pressão alta e contra-ataque fulminante.": ["A yellow wall behind the goal: high pressing and lightning counters.", "Muralla amarilla detrás de la portería: presión alta y contraataque fulminante.", "Il muro giallo dietro la porta: pressing alto e contropiede fulminante.", "Un mur jaune derrière le but : pressing haut et contre-attaque foudroyante."],
    "Gigante de volta à elite: estádio lotado, muita luta e bola na área.": ["A giant back in the top flight: packed stadium, lots of fight and balls into the box.", "Gigante de vuelta a la élite: estadio lleno, mucha lucha y balones al área.", "Una big di nuovo in Serie A: stadio pieno, tanta lotta e palloni in area.", "Un géant de retour en élite : stade plein, beaucoup de combat et des ballons dans la surface."],
    "O conto de fadas da aldeia: subiu tocando a bola e sem medo de ninguém.": ["The village fairy tale: came up passing the ball and fearing no one.", "El cuento de hadas del pueblo: subió tocando el balón y sin miedo a nadie.", "La favola del paesino: promossa giocando la palla e senza paura di nessuno.", "Le conte de fées du village : monté en faisant tourner le ballon, sans peur de personne."],
    "Três zagueiros de ferro, alas incansáveis e um ataque matador.": ["Three iron centre-backs, tireless wing-backs and a deadly attack.", "Tres centrales de hierro, carrileros incansables y un ataque letal.", "Tre difensori di ferro, esterni instancabili e un attacco letale.", "Trois défenseurs de fer, des pistons infatigables et une attaque redoutable."],
    "O estádio-vulcão empurra: muita posse e ataque pelos lados.": ["The volcano stadium roars them on: lots of possession and attacks down the flanks.", "El estadio volcán empuja: mucha posesión y ataque por las bandas.", "Lo stadio vulcano spinge: tanto possesso e attacco sulle fasce.", "Le stade-volcan pousse : beaucoup de possession et des attaques sur les côtés."],
    "Projeto milionário à beira do lago: toque de bola refinado e muita técnica.": ["A big-money project by the lake: refined passing and lots of technique.", "Proyecto millonario a orillas del lago: toque refinado y mucha técnica.", "Un progetto milionario in riva al lago: palleggio raffinato e tanta tecnica.", "Un projet richissime au bord du lac : jeu de passes raffiné et beaucoup de technique."],
    "Gigante tradicional: defesa sólida e um ataque que decide nos detalhes.": ["A traditional giant: solid defence and an attack that decides games on the details.", "Gigante tradicional: defensa sólida y un ataque que decide en los detalles.", "Una big tradizionale: difesa solida e un attacco che decide nei dettagli.", "Un géant historique : défense solide et une attaque qui fait la différence sur les détails."],
    "Pressão homem a homem no campo todo e alas que chegam como atacantes.": ["Man-to-man pressing all over the pitch and wing-backs who arrive like forwards.", "Presión individual en todo el campo y carrileros que llegan como delanteros.", "Pressing a uomo su tutto il campo ed esterni che arrivano come attaccanti.", "Pressing individuel sur tout le terrain et des pistons qui arrivent comme des attaquants."],
    // (8.0.17) a tela de enfrentamento e os lances do banco
    "Uniformes": ["Kits", "Uniformes", "Divise", "Tenues"],
    "{0}, vem cá um minuto.": ["{0}, come here a minute.", "{0}, ven aquí un minuto.", "{0}, vieni qui un attimo.", "{0}, viens ici une minute."],
    "Você conquistou o seu espaço aqui. O grupo confia em você, e eu também.": ["You have earned your place here. The squad trusts you, and so do I.", "Te ganaste tu lugar aquí. El grupo confía en ti, y yo también.", "Ti sei guadagnato il tuo posto qui. Il gruppo si fida di te, e anch’io.", "Tu as gagné ta place ici. Le groupe te fait confiance, et moi aussi."],
    "A partir de agora, a camisa {0} é sua.": ["From now on, the number {0} shirt is yours.", "A partir de ahora, la camiseta {0} es tuya.", "Da adesso, la maglia numero {0} è tua.", "À partir de maintenant, le maillot numéro {0} est à toi."],
    "A {0}! O número que eu sempre quis. Valeu, professor!": ["Number {0}! The number I always wanted. Thanks, coach!", "¡La {0}! El número que siempre quise. ¡Gracias, profe!", "La {0}! Il numero che ho sempre voluto. Grazie, mister!", "Le {0} ! Le numéro que j’ai toujours voulu. Merci, coach !"],
    "Já é uma temporada inteira com a gente, e ninguém aqui tem a confiança do grupo como você.": ["It has been a whole season with us, and nobody here has the squad’s trust like you do.", "Ya es una temporada entera con nosotros, y nadie aquí tiene la confianza del grupo como tú.", "È già una stagione intera con noi, e nessuno qui ha la fiducia del gruppo come te.", "Ça fait déjà une saison entière avec nous, et personne ici n’a la confiance du groupe comme toi."],
    "Quero você como capitão. A faixa é sua.": ["I want you as captain. The armband is yours.", "Te quiero como capitán. El brazalete es tuyo.", "Ti voglio come capitano. La fascia è tua.", "Je te veux comme capitaine. Le brassard est à toi."],
    "E tem mais: se você enxergar uma mudança de tática durante o jogo, me fala. Eu escuto o meu capitão.": ["And one more thing: if you see a tactical change during the game, tell me. I listen to my captain.", "Y algo más: si ves un cambio táctico durante el partido, dímelo. Escucho a mi capitán.", "E un’altra cosa: se vedi un cambio tattico durante la partita, dimmelo. Ascolto il mio capitano.", "Et autre chose : si tu vois un changement tactique pendant le match, dis-le-moi. J’écoute mon capitaine."],
    "Pode deixar, professor. Vou honrar essa faixa.": ["You can count on me, coach. I will honor this armband.", "Cuente conmigo, profe. Voy a honrar este brazalete.", "Conti su di me, mister. Onorerò questa fascia.", "Comptez sur moi, coach. Je vais honorer ce brassard."],
    "Você conquistou o seu espaço aqui. O grupo confia em você, e eu também. ": ["You have earned your place here. The squad trusts you, and so do I.", "Te ganaste tu lugar aquí. El grupo confía en ti, y yo también.", "Ti sei guadagnata il tuo posto qui. Il gruppo si fida di te, e anch’io.", "Tu as gagné ta place ici. Le groupe te fait confiance, et moi aussi."],   // (a chave termina com espaço de propósito: é a versão feminina, a fala usa .trim())
    "A {0}! O número que eu sempre quis. Valeu, professora!": ["Number {0}! The number I always wanted. Thanks, coach!", "¡La {0}! El número que siempre quise. ¡Gracias, profe!", "La {0}! Il numero che ho sempre voluto. Grazie, mister!", "Le {0} ! Le numéro que j’ai toujours voulu. Merci, coach !"],
    "Quero você como capitã. A faixa é sua.": ["I want you as captain. The armband is yours.", "Te quiero como capitana. El brazalete es tuyo.", "Ti voglio come capitana. La fascia è tua.", "Je te veux comme capitaine. Le brassard est à toi."],
    "E tem mais: se você enxergar uma mudança de tática durante o jogo, me fala. Eu escuto a minha capitã.": ["And one more thing: if you see a tactical change during the game, tell me. I listen to my captain.", "Y algo más: si ves un cambio táctico durante el partido, dímelo. Escucho a mi capitana.", "E un’altra cosa: se vedi un cambio tattico durante la partita, dimmelo. Ascolto la mia capitana.", "Et autre chose : si tu vois un changement tactique pendant le match, dis-le-moi. J’écoute ma capitaine."],
    "Pode deixar, professora. Vou honrar essa faixa.": ["You can count on me, coach. I will honor this armband.", "Cuente conmigo, profe. Voy a honrar este brazalete.", "Conti su di me, mister. Onorerò questa fascia.", "Comptez sur moi, coach. Je vais honorer ce brassard."],
    "Ir para o banco": ["Go to the bench", "Ir al banquillo", "Vai in panchina", "Aller sur le banc"],
    "Uniforme {0}": ["Kit {0}", "Uniforme {0}", "Divisa {0}", "Tenue {0}"],
    "O técnico olhou para o banco... e chamou outro jogador.": ["The coach looked at the bench... and called someone else.", "El técnico miró al banco... y llamó a otro jugador.", "L'allenatore ha guardato la panchina... e ha chiamato un altro.", "Le coach a regardé le banc... et a appelé un autre joueur."],
    "Fim de jogo. Você não saiu do banco.": ["Full time. You never left the bench.", "Fin del partido. No saliste del banco.", "Fine partita. Non ti sei mai alzato dalla panchina.", "Fin du match. Tu n'as pas quitté le banc."],
    "Cinco gols. Eu nunca treinei ninguém que fizesse isso. Obrigado.": ["Five goals. I’ve never coached anyone who did that. Thank you.", "Cinco goles. Nunca entrené a nadie que hiciera eso. Gracias.", "Cinque gol. Non ho mai allenato nessuno capace di farlo. Grazie.", "Cinq buts. Je n’ai jamais entraîné quelqu’un qui fasse ça. Merci."],
    "Quatro gols! Hoje você jogou por três.": ["Four goals! Today you played for three.", "¡Cuatro goles! Hoy jugaste por tres.", "Quattro gol! Oggi hai giocato per tre.", "Quatre buts ! Aujourd’hui tu as joué pour trois."],
    "Não entrou": ["On the bench", "En el banco", "In panchina", "Sur le banc"],
    "Sem nota": ["No rating", "Sin nota", "Senza voto", "Pas de note"],
    "Ficou no banco o jogo inteiro": ["On the bench the whole game", "En el banco todo el partido", "In panchina per tutta la partita", "Sur le banc tout le match"],
    "Não foi dessa vez. Fica pronto, que a chance vem.": ["Not this time. Stay ready, your chance will come.", "Esta vez no. Mantente listo, que la oportunidad llega.", "Non stavolta. Resta pronto, l'occasione arriva.", "Pas cette fois. Reste prêt, ta chance viendra."],
    "Substituição": ["Substitution", "Sustitución", "Sostituzione", "Remplacement"],
    "GOOOL!": ["GOOOAL!", "¡GOOOL!", "GOOOL!", "BUUUT !"],
    "GOLAÇO!": ["WHAT A GOAL!", "¡GOLAZO!", "GOLAZO!", "QUEL BUT !"],
    "Cavadinha... GOL!": ["A chip... GOAL!", "Picadita... ¡GOL!", "Cucchiaio... GOL!", "Une panenka... BUT !"],
    "O goleiro defendeu o pênalti!": ["The goalkeeper saved the penalty!", "¡El portero atajó el penalti!", "Il portiere para il rigore!", "Le gardien arrête le penalty !"],
    "Perdeu o pênalti! Para fora.": ["Penalty missed! Wide.", "¡Falló el penalti! Afuera.", "Rigore sbagliato! Fuori.", "Penalty manqué ! À côté."],
    "DEFESA DO GOLEIRO!": ["GREAT SAVE!", "¡ATAJADA DEL PORTERO!", "PARATA DEL PORTIERE!", "ARRÊT DU GARDIEN !"],
    "NA TRAVE!": ["OFF THE POST!", "¡AL PALO!", "SUL PALO!", "SUR LE POTEAU !"],
    "ERROU! Para fora.": ["MISSED! Wide.", "¡FALLÓ! Afuera.", "SBAGLIATO! Fuori.", "RATÉ ! À côté."],
    "A zaga afastou.": ["The defence cleared it.", "La defensa despejó.", "La difesa ha spazzato.", "La défense dégage."],
    "Começa o segundo tempo.": ["The second half begins.", "Empieza el segundo tiempo.", "Inizia il secondo tempo.", "La seconde mi-temps commence."],
    "{0} no ataque...": ["{0} on the attack...", "{0} al ataque...", "{0} in attacco...", "{0} à l’attaque..."],
    "{0} arrisca de longe...": ["{0} tries from distance...", "{0} prueba de lejos...", "{0} ci prova da lontano...", "{0} tente de loin..."],
    "Escanteio para {0}...": ["Corner to {0}...", "Córner para {0}...", "Calcio d’angolo per {0}...", "Corner pour {0}..."],
    "Falta perigosa para {0}...": ["Dangerous free kick to {0}...", "Tiro libre peligroso para {0}...", "Punizione pericolosa per {0}...", "Coup franc dangereux pour {0}..."],
    "Pênalti para {0}!": ["Penalty to {0}!", "¡Penalti para {0}!", "Rigore per {0}!", "Penalty pour {0} !"],
    "Cartão amarelo para {0}.": ["Yellow card for {0}.", "Tarjeta amarilla para {0}.", "Cartellino giallo per {0}.", "Carton jaune pour {0}."],
    // (8.0.54) simular a partida
    "Simular (anúncio de 15 s)": ["Simulate (15 s ad)", "Simular (anuncio de 15 s)", "Simula (pubblicità di 15 s)", "Simuler (pub de 15 s)"],
    "Simular a partida": ["Simulate the match", "Simular el partido", "Simula la partita", "Simuler le match"],
    "Assista até o fim para simular a partida.": ["Watch to the end to simulate the match.", "Mira hasta el final para simular el partido.", "Guarda fino alla fine per simulare la partita.", "Regarde jusqu'à la fin pour simuler le match."],
    "Pronto! Simulando a partida.": ["Done! Simulating the match.", "¡Listo! Simulando el partido.", "Fatto! Simulazione della partita.", "C'est bon ! Simulation du match."],
    "Simulação": ["Simulation", "Simulación", "Simulazione", "Simulation"],
    "{0}' · Você entra em campo": ["{0}' · You come on", "{0}' · Entras al campo", "{0}' · Entri in campo", "{0}' · Tu entres en jeu"],
    "Gol do {0}": ["Goal for {0}", "Gol de {0}", "Gol del {0}", "But pour {0}"],
    "{0} marca!": ["{0} scores!", "¡{0} marca!", "{0} segna!", "{0} marque !"],
    "assistência de {0}": ["assist by {0}", "asistencia de {0}", "assist di {0}", "passe décisive de {0}"],
    "Fim de jogo": ["Full time", "Final del partido", "Fine partita", "Fin du match"],
    "Sua nota: {0}": ["Your rating: {0}", "Tu nota: {0}", "Il tuo voto: {0}", "Ta note : {0}"],
    "sim": ["yes", "sí", "sì", "oui"], "não": ["no", "no", "no", "non"],   // (8.0.54) a lista dos hábitos no celular
    // (8.0.54) o mercado da janela
    "O clube decidiu te emprestar ao {0}.": ["The club decided to loan you to {0}.", "El club decidió cederte a préstamo a {0}.", "Il club ha deciso di mandarti in prestito al {0}.", "Le club a décidé de te prêter à {0}."],
    "O clube aceitou uma proposta e você foi vendido ao {0}.": ["The club accepted an offer and you were sold to {0}.", "El club aceptó una oferta y fuiste vendido a {0}.", "Il club ha accettato un'offerta e sei stato ceduto al {0}.", "Le club a accepté une offre et tu as été vendu à {0}."],
    "Mercado fechado: {0} saíram e {1} chegaram.": ["Window closed: {0} out and {1} in.", "Mercado cerrado: salieron {0} y llegaron {1}.", "Mercato chiuso: {0} in uscita e {1} in entrata.", "Mercato bouclé : {0} départs et {1} arrivées."],
    "Veja quem saiu e quem chegou.": ["See who left and who arrived.", "Mira quién se fue y quién llegó.", "Guarda chi è partito e chi è arrivato.", "Regarde qui part et qui arrive."],
    "Bem-vindo ao {0}! Você chega por empréstimo até a próxima janela.": ["Welcome to {0}! You're here on loan until the next window.", "¡Bienvenido a {0}! Llegas a préstamo hasta la próxima ventana.", "Benvenuto al {0}! Sei qui in prestito fino alla prossima finestra.", "Bienvenue à {0} ! Tu arrives en prêt jusqu'au prochain mercato."],
    "Bem-vinda ao {0}! Você chega por empréstimo até a próxima janela.": ["Welcome to {0}! You're here on loan until the next window.", "¡Bienvenida a {0}! Llegas a préstamo hasta la próxima ventana.", "Benvenuta al {0}! Sei qui in prestito fino alla prossima finestra.", "Bienvenue à {0} ! Tu arrives en prêt jusqu'au prochain mercato."],
    "O clube aceitou uma proposta e você foi vendida ao {0}.": ["The club accepted an offer and you were sold to {0}.", "El club aceptó una oferta y fuiste vendida a {0}.", "Il club ha accettato un'offerta e sei stata ceduta al {0}.", "Le club a accepté une offre et tu as été vendue à {0}."],
    "Confiança do técnico: {0}. Popularidade no clube: {1}.": ["Coach's trust: {0}. Popularity at the club: {1}.", "Confianza del técnico: {0}. Popularidad en el club: {1}.", "Fiducia dell'allenatore: {0}. Popolarità nel club: {1}.", "Confiance de l'entraîneur : {0}. Popularité au club : {1}."],
    "Chegou o {0}. Jogador de outro nível: vai brigar com todo mundo por posição.": ["{0} is here. A different level: everyone will have to fight for a place.", "Llegó {0}. Jugador de otro nivel: va a pelear el puesto con todos.", "È arrivato {0}. Giocatore di un altro livello: tutti dovranno lottare per il posto.", "{0} est arrivé. Un autre niveau : tout le monde va devoir se battre pour sa place."],
    "Perdemos o {0}. Vai fazer falta, agora é com quem ficou.": ["We lost {0}. We'll miss him, now it's up to those who stayed.", "Perdimos a {0}. Lo vamos a extrañar, ahora depende de los que se quedaron.", "Abbiamo perso {0}. Ci mancherà, ora tocca a chi è rimasto.", "On a perdu {0}. Il va nous manquer, maintenant c'est aux autres de jouer."],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];
  // o que muda quando a personagem é feminina (o português muda: FEM_PT; só outro idioma muda: FEM_TRAD)
  if (typeof FEM_PT !== 'undefined') Object.assign(FEM_PT, { "Bem-vindo ao {0}! Você chega por empréstimo até a próxima janela.": "Bem-vinda ao {0}! Você chega por empréstimo até a próxima janela.", "O clube aceitou uma proposta e você foi vendido ao {0}.": "O clube aceitou uma proposta e você foi vendida ao {0}." });   // (8.0.54) o mercado da janela
  if (typeof FEM_PT !== 'undefined') Object.assign(FEM_PT, {"Bem-vindo ao {0}! O seu contrato vai até {1}.": "Bem-vinda ao {0}! O seu contrato vai até {1}.", "machucado por {0} jogo(s)": "machucada por {0} jogo(s)", "Não foi dessa vez. Fica pronto, que a chance vem.": "Não foi dessa vez. Fica pronta, que a chance vem.", "Expulso?! Assim você complica o time inteiro.": "Expulsa?! Assim você complica o time inteiro.", "Você ainda não é jogador profissional.": "Você ainda não é jogadora profissional."});
  const FEM = {
    "Fim de jogo. Você não saiu do banco.": [null, null, "Fine partita. Non ti sei mai alzata dalla panchina.", null],   // (8.1.1)
    "Não foi dessa vez. Fica pronto, que a chance vem.": [null, "Esta vez no. Mantente lista, que la oportunidad llega.", "Non stavolta. Resta pronta, l'occasione arriva.", "Pas cette fois. Reste prête, ta chance viendra."],   // (8.1.1)
    "Bem-vindo ao {0}! O seu contrato vai até {1}.": [null, "¡Bienvenida a {0}! Tu contrato dura hasta el {1}.", "Benvenuta al {0}! Il tuo contratto dura fino al {1}.", null],
    "suspenso por {0} jogo(s)": [null, "suspendida por {0} partido(s)", "squalificata per {0} partita/e", "suspendue pour {0} match(s)"],
    "Você não apareceu no ônibus do jogo contra o {0}.": [null, null, "Non ti sei presentata al pullman per la partita contro {0}.", "Tu n'es pas venue prendre le bus du match contre {0}."],
    "Você foi muito bem no último jogo: continua no time titular.": [null, null, "Sei andata molto bene nell'ultima partita: resti titolare.", "Tu as très bien joué au dernier match : tu restes titulaire."],
    "Acho que eu fui muito bem... agora é esperar a resposta dos olheiros.": [null, null, "Credo di essere andata molto bene... ora devo aspettare la risposta degli osservatori.", null],
    "Estou tendo a chance da minha vida, maior de idade agora: jogar futebol profissional.": [null, null, null, "J'ai la chance de ma vie, maintenant que je suis majeure : jouer au football professionnel."],
    "Hoje não foi o seu dia. Treina, cuida do corpo e volta melhor.": [null, null, null, "Ce n'était pas ton jour. Entraîne-toi, prends soin de ton corps et reviens plus forte."],
  };
  if (typeof FEM_TRAD !== 'undefined') for (const k of Object.keys(FEM)) if (!FEM_TRAD[k]) FEM_TRAD[k] = FEM[k];


  // ================================================================ (8.0.39, pedido do Herick) O PULO PARA O DIA DO JOGO NA CIDADEZINHA
  //   No Brasileirão B o jogador ainda mora na cidadezinha (o clube só paga a mudança no Brasileirão A). Para o jogo não ficar lento,
  //   a CAMA do quarto (fase2.js) oferece um anúncio opcional que pula direto para o dia do próximo jogo, com a mesma ideia do mapa da
  //   cidade grande (metropole.js: irParaJogo): 30 s = em todos os dias pulados ele comeu bem e dormiu cedo; 1 min = também treinou.
  //   O treino do anúncio só mexe na CONFIANÇA DO TÉCNICO (as habilidades não sobem). A opção aparece depois da conversa com o Herick
  //   (cinema.js: a cena do primeiro dia de Brasileirão B, que marca pro.puloB).
  //   Tudo aqui trabalha direto no save (c = historia.cidade), porque o quarto não tem a carreira montada:
  //     puloB.info(c)  → null ou { dia, h, n (dias pulados), adv (o nome do adversário) }
  //     puloB.fazer(c, treinou) → avalia os hábitos dos dias pulados (a confiança anda aqui mesmo, sem mensagem no celular), acerta o
  //       dia, a hora de acordar, o sono, a fome e o que a cidade confere a cada dia (diaProc), e devolve { pulados, conf, adv }.
  function puloInfo(c) {   // (9.7.0) copaPresaDe: a copa que ele já jogou por outro clube não é jogo dele
    const P = c && c.pro; if (!P || P.etapa !== 'contratado' || !P.temporada || !P.puloB) return null;
    const T0 = P.temporada; if (T0.pais && T0.pais !== 'BR') return null;
    if (c.metro && c.metro.ativa) return null;                          // quem mora na cidade grande pula pelo mapa de lá
    let v = null, jn = null;
    try {
      if (garantirLiga(T0).divNosso === 'A') return null;
      for (let i = T0.fechadas | 0; i < T0.vagas.length; i++) { const x = T0.vagas[i]; if (x.feito) continue; const j = copaPresaDe(P, T0, x) ? null : jogoNosso(T0, x); if (j) { v = x; jn = j; break; } }
    } catch (e) { return null; }
    const dia = c.dia | 0; if (!v || v.dia <= dia || v.dia - dia > 90) return null;
    const cr = c.rel && c.rel.cr; if (cr && cr.f === 2 && (cr.ate | 0) < v.dia) return null;   // (9.11.0) o prazo que o par deu acaba antes do jogo: sem pular por cima dele
    const adv = jn.c === P.clube ? jn.f : jn.c;
    return { dia: v.dia, h: v.h, n: v.dia - dia, adv: TIME_DE[adv] ? TIME_DE[adv].nome : String(adv) };
  }
  function puloFazer(c, treinou) {
    const I = puloInfo(c); if (!I) return null;
    const P = c.pro, dia0 = c.dia | 0, H = (P.hab = P.hab || {});
    const janela = (d) => { try { const m = Calendario.data(c, d).mes; return m === 6 || m === 12; } catch (e) { return false; } };
    const habDia = (d) => d > (P.contratoDia | 0) && [0, 2, 4, 6].includes(semanaDe(d)) && !janela(d);   // a mesma regra do diaDeHabito
    const conf = (n, d) => {                                             // a mesma conta do mudarConf
      const c0 = P.conf == null ? CONF0 : P.conf, c1 = clampN(c0 + n, 0, 100);
      P.conf = c1; (P.confLog = P.confLog || []).push([d, n, 'habitos']); if (P.confLog.length > 40) P.confLog.shift();
      if (c0 < 50 && c1 >= 50) P.chance = true; if (c1 >= 100) P.cap100 = true;
    };
    if (P.habAval == null) P.habAval = P.contratoDia | 0;
    for (let d = P.habAval + 1; d < dia0; d++) if (habDia(d)) {           // os dias de antes que ainda esperavam o sono (o que o avaliarHabitos faria)
      const h = H[d] || { t: 0, c: 0 }, sn = c.sono && c.sono.dia === d + 1 && c.sono.ok;
      conf((h.t ? 1 : -1) + (h.c ? 1 : -1) + (sn ? 1 : -1), d);
    }
    for (let d = dia0; d < I.dia; d++) if (habDia(d)) conf((treinou || (H[d] && H[d].t) ? 1 : -1) + 2, d);   // os dias pulados: comeu e dormiu cedo; o treino, só no anúncio longo (ou se já tinha treinado hoje)
    P.habAval = I.dia - 1; for (const k of Object.keys(H)) if (+k < I.dia - 6) delete H[k];
    c.dia = I.dia; c.hora = Math.max(4, Math.min(6, (I.h || 16) - 3)); c.avisouDormir = false;
    c.sono = { horas: 8, ok: true, dia: I.dia };
    c.comeuDia = c.comeuSaudavelDia = I.dia - 1; c.diasSemComer = 0; c.precisaBanho = false;
    if (treinou) c.ultFisico = c.ativoDia = I.dia - 1;                   // treinou: o destreino não conta nesses dias (mas nada sobe)
    if (c.diaProc != null) c.diaProc = I.dia;                            // a conta de cada dia (fome, sedentarismo) já foi resolvida aqui: sem castigo nem prêmio em dobro
    return { pulados: I.dia - dia0, conf: P.conf == null ? CONF0 : P.conf, adv: I.adv };
  }

  window.FutebolJS.registrarFase({ id: 'serieb', nome: 'Brasileirão B', nucleoMinimo: '7.1', iniciar: async () => {}, criar, carta, aceitarOferta, fraseOferta,
    dados: { posicao: { estado: (c, PT) => { const P = c && c.pro, tm = P && TIME_DE[P.clube]; if (!tm) return null; const ps = (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.posicaoHist) || 'FWD'; return PT.estado(P, { formacao: tm.formacao, posicao: ps, elenco: timeMotor(tm, { voce: ps }).elenco, hoje: c.dia | 0, conf: P.conf == null ? CONF0 : P.conf }); }, cores: (c) => { const u = TIME_DE[c.pro.clube].uni; return [u[0], u[1]]; } },   /* (8.1.4) o computador da cidadezinha (fase2.js) */
      puloB: { info: puloInfo, fazer: puloFazer }, nomeClube: (k) => (TIME_DE[k] ? TIME_DE[k].nome : ''), _t: { gerarOfertas, tabelaLiga, FINAL_26, /* (9.4.0) */ simularRodada, proximaFase, simularPlacar, penaltis, forcaNum, mediaSet, EMPRESARIOS, fimDoContrato, montarCalendario3, novaTemporada, rankingTimes }, TIMES_B, TIMES_C, TIMES_A, TIMES_ES, TIMES_EN, TIMES_FR, TIMES_DE, TIMES_IT, TIMES_AR, TIMES_CL, TIMES_BO, TIMES_CO, LIGAS_B, LIGAS_C, TIMES_FORA, LIGAS_EU, LIGAS_SA, garantirLiga, virarTemporada, aplicarNiveis, montarCopa, htmlTabela, estrelasNoJogo, premiosSerieB, artilheiros, TIME_DE, classificacao, urlArte, arte, registrarExtras, definirGenero, genero: () => mundoG, TIMES_R, campeaoDiv, nomeNovo, estrelasTxt, carreiraHtml, FAIXAS_POP, desempenhoPeneira, faixaPeneira, gerarOfertas, novaTemporada, elencoB, fotoElencos, porElencos, montarElencos, forcaTime, timeMotor, SALARIOS,
      editar: { aplicar: aplicarEdicoes, sessao: sessaoEditar, LISTAS: LISTAS_ED, FAB, FAB_L, baseElenco, gerarHab, mediaPos, papeis11, gerarBrasao, SIMBOLOS, HABS, NOMES_PAIS, nomeNovo, semDe, rndDe, acertarSave, estrelasDaForca, REG_UF, emblema: (k) => EMB_B[k] || null } } });   // (8.1.9) para o editar.js
  try { aplicarEdicoes(); } catch (e) { console.warn('[Editar] edições guardadas:', e); }   // (8.1.9)
  if (typeof MundoGenero !== 'undefined') MundoGenero.ligar({ definirGenero });   // (8.23.0) se o futebol feminino já estiver ligado, os times entram vestidos dele
})();
