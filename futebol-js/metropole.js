/* =====================================================================
   FUTEBOL JS · metropole.js · (8.0.0) A CIDADE GRANDE (arquivo SEPARADO, como casas.js / serieb.js)
   (8.10.0, pedido do Herick) OS VEÍCULOS: os modelos e as poses vêm do veiculos.js (M.vm) e a loja em 3D do concessionaria.js (M.conc). modeloVeiculo e embarcar
     continuam sendo a porta de entrada (cenas da viagem, volta de quem bebeu, carona, blitz, mapa, vitrine da loja). Quem está no veículo é uma cópia presa nele. A viagem passa
     antes no mapa (M.ilhaM.partir, mapaMetro.js). O que se salva não mudou: d.metro.veic = { id: cor } e d.metro.usa. Veículo novo: uma linha em VEICULOS e um 'est' no veiculos.js.
   (8.8.0, pedido do Herick) O MAPA É UMA ILHA (M.ilhaM, mapaMetro.js): construir('mtMapa') pede a obra a ela, montarHud e pintarHud usam a HUD do hudMetro.js e o
     cidade.js chama desenhar(dt) no fim do quadro. A maquete (montarMapa), a barra (#mtHud) e a câmera dela continuam aqui como RESERVA, para quando um arquivo da ilha não
     baixa. tocarPonto(k, op): com op, o que foi escolhido no cartão da ilha não é perguntado de novo. As viagens, os horários, o dia de jogo e a lesão não mudaram.
   (8.1.12, pedido do Herick) AS VIAGENS: a rua tem quatro pedaços empurrados para o lado que a câmera vê e some na névoa (nevoaCena; o
     desmontarSet devolve a de antes); de moto, a cabeça do boneco é trocada pela de um gêmeo careca e sem barba (cabecaLisa) e o capacete é filho dela.
   (8.1.2, pedido do Herick) OS LUGARES E O MAPA MUDAM COM O PAÍS DO CLUBE (paisMetro.js: M.pais; comidasMetro.js: M.comidas): o construir embrulha cada lugar
   (cores, letreiros, objetos e arrumação), o T() troca os nomes das marcas e o mapa troca prédios, telhados, árvores e o monumento da praça. Nada é salvo.
   (8.0.58, pedido do Herick) A FAMÍLIA (familia.js: M.fam): os anéis de noivado na joalheria (FN_LOJA.mtJoia), a barriga no boneco de
     quem mora junto (criarPar), o berço na casa (construirCasa), os eventos do mapa (o parto, o casamento nas férias, os enjoos, a
     imprensa), a licença-maternidade da jogadora com os mesmos botões da lesão (AF: pular a semana e o mês; o mapa esconde o CT, o
     estádio e o esporte), quem está grávida não vai junto para a academia, o boliche, a quadra e o campinho, nem trabalha (casaPar).
   (8.0.54, defeitos do Herick) A VIAGEM ATÉ O CT QUE CHEGA DEPOIS DA SAÍDA DA DELEGAÇÃO não deixa mais a tela de carregamento para
     sempre (o mapa escondido pela viagem é fechado e aberto de novo). O avião da delegação leva os companheiros de agasalho (o
     mudanca.js recebe figurante, poseColo e poseCelular).
   (8.0.46, pedidos do Herick) A FAMA: o marcador da popularidade na barra do mapa e as campanhas (famaMetro.js: M.fama). A VIAGEM DO JOGO
     FORA DE CASA: todo jogo fora (info().jogo.viaja) some o ponto do estádio e o CT ganha "Viagem HH:MM"; o cartão do CT embarca
     com o time: o ônibus por fora e por dentro (montarSet 'delFora' e 'delDentro', com a fala do técnico pelo momento) e, SÓ para outro
     estado ou país (jogo.voo), o avião curto
     (mudanca.js, cenaAviao com curta) e a entrevista no aeroporto de lá; no mesmo estado ou cidade, a entrevista é na descida do
     ônibus, no estádio (SB().viagemJogo marca; as perguntas AERO são do imprensa.js).
     Depois, o diaDeJogo de sempre. SAIR DO CLUBE: o cartão do CT tem "Pedir para sair do clube" (SB().saida.pedir) e o mapa roda a
     conversa que o técnico marcou (SB().saida.pendente / chamada: o empréstimo, a renovação recusada). Nada novo é salvo aqui.
   (8.0.48, pedidos do Herick) O MENU DO CLUBE: o 2º toque no escudo abre o clubeMetro.js (M.clube: agenda, desempenho por competição,
     negociar); o pedido para sair saiu do cartão do CT. O RELÓGIO anda com o mapa aberto e parado (tick), e comer, lanchar e tomar
     banho não pulam mais o relógio (dentro do lugar conta o tempo que ele fica lá). As caixas abertas da barra retraem em 5 s mesmo
     depois do 2º toque. O PARALAXE das estrelas ficou bem mais forte (naCamera gira a camada conforme a câmera anda).
   (8.0.47, pedido do Herick) A BARRA COMPACTA MAIS LIMPA: a hora, a popularidade e o dinheiro viram ícones brancos em pixel art (ICONES_HUD; tocar abre a caixa
     por uns segundos; na fama, o 2º toque abre o cartão). Na caixa do lugar vai o ESCUDO do clube (SB().escudo) e a bandeira do país
     fica pequena ao lado do nome; a bandeira grande só nos dias de seleção (naSelecao: convocado, dentro da janela).
   (8.0.45) CORREÇÕES: dormir em casa devolve o direcional (a ação voltava sozinha para 'livre' e ninguém mostrava o direcional de novo); no
     mapa aberto o boneco fica na rua ao lado da quadra onde ele está (mt().onde), do mesmo tamanho na tela a qualquer distância; a conversa
     do vestiário roda ANTES da entrevista do pós-jogo (SB().definirVestiario: o serieb.js chama o gancho antes da imprensa).
   (8.0.44) HORÁRIOS: cada ponto do mapa tem o seu (HORARIO; o hospital e a casa não fecham; o CT, das 6h às 22h). Fechado, o rótulo diz
     quando abre e o cartão diz o horário; lá dentro, 20 min depois de fechar, ele volta para o mapa. O VAIVÉM DOS CLIENTES (R.mtFluxo, com
     o motor do roupasMetro.js) entrou na concessionária, na imobiliária, no hospital e no cassino.
   (8.0.51) A CHUVA NAS VIAGENS: os cenários de rua (moto, carro, Udder, ônibus e o ônibus do clube) mostram a chuva que está caindo na
     cidade (window.TempoCidade, do cidade.js); no metrô e no avião não chove e o som da chuva se cala. O TÉCNICO DO CT é o do clube
     (SB().tecnicoClube: a mesma aparência da beira do campo e da coletiva).
   (8.0.49) A SAGITÁRIO'S (esporteMetro.js + bolasMetro.js, ponto 'esporte', lugar 'mtEsporte', das 9h às 22h): a loja de esportes, com 20
     bolas de textura, 20 chuteiras e 30 comemorações; os clientes entram pelo R.mtFluxo e o fã pelo fasMetro.js.
   (8.0.42) O CASSINO (cassinoMetro.js, ponto 'cassino', lugar 'mtCassino', das 14h às 23h): os jogos, o bar e a volta para casa
     depois de beber (voltarAoMapa e o governo perguntam M.cas.saida; a cena da rua e da batida no poste é daqui: voltaBebado).
   (8.0.1) os cards (#mtCard) ficam acima do preto da cidade: a mudança para a cidade grande não trava mais numa tela preta.
   (8.0.3) a cidadezinha não aparece nem roda por baixo: o save abre direto no mapa (abrirDeInicio, chamado pelo cidade.js atrás do
     preto) e a noite e a FOME de quem mora aqui são daqui (o governo pergunta M.hosp.fome()). O HOSPITAL (hospitalMetro.js, ponto
     'hosp', lugar 'mtHosp'). IR PARA A CIDADEZINHA virou o botão quadrado da borda esquerda do mapa (estadoVila, tocarVila): qualquer
     dia sem jogo nem véspera, até as 19h, sempre de ônibus; bloqueado, o cartão diz o motivo. A rodoviária fica só no desenho.
   (8.0.32) A ACADEMIA DO CT: sem o leg press (não tinha uso, ficava no meio) e a bicicleta com as medidas da da Pulso.
   (8.0.29) O MUNDO (mundo.js + mudanca.js, pedido do Herick): mora aqui também quem joga FORA do Brasil, em qualquer divisão
     (I.fora); o HUD mostra a cidade, a bandeira e o nome da liga (I.liga). Trocar de clube para OUTRA CIDADE (ou ir direto da
     cidadezinha para fora do Brasil): o mapa da cidade nova abre no preto e o mudanca.js faz a mudança (a casa igual oferecida
     pelo clube, as falas de quem mora junto, o negócio dele(a) com gerente ou vendido e reaberto lá, a cena do avião). O mapa é
     montado pela cidade (metro.semMapa; saves antigos ficam com a chave do clube até a primeira mudança). Fora do Brasil o
     botão da cidadezinha fica bloqueado (longe demais para ir de ônibus).
   (8.0.21) O BASQUETE do complexo (basqueteMetro.js) roda numa cena sobre o mapa, como a marina: o lazerMetro.js recebe desmontarHud
     e fundoCena, e o tick chama M.lazer.tickBq(dt) a cada quadro (o tick do boliche continua só no 'mtBoliche').
   (8.0.19) o ponto 'lazer' abre a escolha da atividade pela HUD, direto no mapa (M.lazer.escolher antes da viagem, M.lazer.rodar depois), sem o saguão; o boliche (bolicheMetro.js) roda no lugar 'mtBoliche'.
   (8.0.18) ATIVIDADES E ENTRETENIMENTO (lazerMetro.js): o ponto 'lazer' (o 12º, no fim de PONTOS: os outros não mudam de quadra), o
     prédio roxo com a quadra no mapa e o saguão 'mtLazer' (futsal, sintético e várzea com o time formado pelo Zap Zap; cinema; boliche,
     tênis e basquete em breve). Depois do jogo oficial (diaDeJogo), com a tela ainda preta, o lazerMetro pode rodar a cena do colega no
     vestiário ('mtVest'): quem foi tranquilo ganha o contato dele (metro.contatos). Sem o arquivo, o ponto some e nada muda.
   ---------------------------------------------------------------------
   Quando o clube do jogador está no BRASILEIRÃO A (contrato novo, acesso ou o atalho do desenvolvedor), ele se muda da cidadezinha
   para a cidade do clube e o jogo passa a girar em volta do futebol:
     · O MAPA: uma maquete 3D animada da cidade grande (vista de cima, em ângulo), com a bandeira do país e o registro "estado, país"
       no alto. O desenho muda de clube para clube (a semente é a chave do clube), mas os pontos são sempre os mesmos: a CASA, o CT DO
       CLUBE, o ESTÁDIO (só em dia de jogo), a ACADEMIA, o RESTAURANTE, a LOJA DE ROUPAS, o SALÃO, a CONCESSIONÁRIA, a IMOBILIÁRIA e,
       e a volta à CIDADEZINHA (opcional, pelo botão da borda esquerda em dia sem jogo: lá o dia é jogado como sempre).
     · A VIAGEM: cada ida leva tempo. Sem veículo são 2 h (metrô, ônibus ou o carro de aplicativo "Udder": uma cena curta faz as vezes
       de tela de carregamento). Com veículo próprio a cena mostra o jogador na moto ou no carro dele, na cor que ele pintou. São 8
       veículos (VEICULOS): do mais barato (1h45) ao mais caro (30 min). Quem mora com ele vai junto na garupa ou no banco do lado.
     · OS LUGARES: pedaços 3D pequenos, andáveis (montados com o kit do casas.js). O CT é o maior: campo de treino (passe, chute e
       cruzamento), academia, lanchonete (comida saudável), área de lazer, vestiário e chuveiro, nas cores do clube, em 3 arranjos.
     · O TEMPO: o relógio pula nas viagens e nos treinos; "Avançar para o próximo dia" leva para casa e dorme.
     · A VIDA: casas para comprar (4, a última é a mini-mansão), até 5 imóveis que rendem por semana (o jogador escolhe o negócio; com
       namorado(a) dá para montar o negócio dele(a), com cena), patrocínio (paga por gol e assistência até o fim da temporada), férias
       em dezembro (o espaço das cenas e minigames fica registrado), torcedores com placa do nosso nome na chegada ao estádio.
     · (9.8.0, pedido do Herick) Quem já se mudou NÃO volta a morar na cidadezinha se o clube cai para o Brasileirão B (ou se ele assina com um clube da B): a casa, a família, os negócios e a renda
       continuam na cidade grande. Até sem clube (o clube caiu para a C) ele espera as propostas aqui. Saves que já tinham voltado para a cidadezinha se mudam de novo. moraAqui() é a regra.
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · tem(nome) · construir(nome, apiInt) · entrou(nome, R) · saiu(nome) · limpar()
     · devMudou(div). O serieb.js empresta serieb.metro: info() · jogarHoje() · devCarreira(div) · subirNivel() · lugarDe(k).
   Salva em historia.cidade (dados): metro = { ativa, clube, vila (o dia que ele está passando na cidadezinha), casa (0 a 3), veic: { id:
     cor }, usa (o veículo em uso), imoveis: [{ lote, neg, par }], rendaDia, patro: { id, gol, ass, ate }, patroVisto, parceiro, convidou,
     treinoDia, treinos, ferias: { ano, o }, nivelA, grife: [], ultDia }.
   PENDENTE (registrado para as próximas rodadas): o NPC genérico no lugar de quem se mudou, o logo do patrocinador na camisa durante
     a partida, as cenas e minigames das férias, os cortes novos do salão, as propostas de fora do Brasil.
   (8.0.9) AS TRÊS LOJAS DE ROUPA (roupasMetro.js + lojasMetro.js): o ponto 'loja' pergunta qual (M.lojaVar: alfaiataria, Rua Nove ou
     Grife Brisa); catálogo com provador, cores e compra; presente para quem veio junto (metro.presentes[id] = { id, cores }, que o
     criarPar veste); clientes e vendedor. Sem o roupasMetro.js o vendedor volta ao cartão das peças de grife.
   - (8.6.0) O PONTO 'vet' (mtVet): a clínica Pata Amiga, das 8h às 20h, com a adoção de cães e gatos (adocao.js). Até 3 bichos em casa.
   - (8.0.50) A CASA INTERATIVA mora no casaVida.js (M.casaV): construirCasa passa os pontos de cada casa (CV) para montar(B, CV); a
     geladeira, o banho, a cama e o "Falar" com quem mora junto passam por lá; o tick e o eventoMapa cuidam da festa, da surpresa e da
     imprensa. Em casa depois das 23h20 o aviso é "hora de dormir" (TX.tardeCasa).
   (8.0.57, pedido do Herick) OS EVENTOS DE RUA e O BICHO ADOTADO (eventosRua.js: M.ev): na viagem entre dois pontos (tocarPonto, depois da
     cenaViagem) pode acontecer um evento com cutscene (para o estádio, o mapa volta antes da chegada); no mapa parado, a mensagem do hospital
     (eventosDoMapa). Em casa, o bicho adotado tem caminha, pote, vida própria e o carinho do dia (entrou / tick / saiu; R.mtGatoXZ marca o canto).
   (8.1.1, pedidos do Herick) Os pontos para investir custam de 25 a 150 mil e aparecem numa lista rica (card({ rica }): nome, rua,
     preço e renda, o Cancelar fixo embaixo); os textos pequenos dos cartões quebram a linha (nada sai do botão). O cinema abre 24 h.
     Dentro de um lugar que ainda não abriu (antes do horário), ele volta para o mapa. O pulo para o dia do jogo: uma opção só (30 s) e
     cada dia pulado tem treino, comida saudável e sono às 22h. Dia de jogo às 20h ou mais tarde: dormir até 1h conta como sono bom e
     ele acorda às 9h (dormirAgora, jogoTarde, M.avisoSonoTarde).
   - (8.1.10) M.visita (barMetro.js) entra no lugar de quem mora junto dentro de casa (parEmCasa). O cartão do dia do jogo voltou a ter os dois anúncios: 30 s (comeu e
     dormiu) e 1 min (também treinou). No refeitório do CT, só os cantos do norte são chanfrados (sobrava um pedaço alto de parede escura na frente).
   - (8.1.15, pedido do Herick) M.cri (crimesMetro.js, com os textos no crimesFalas.js): as propostas erradas, a investigação, o julgamento e a prisão. Roda nos eventos do
     mapa logo depois do M.pen; os cenários dele são o lugar 'mtCrime'. Com a carteira suspensa, meuVeic() devolve null (o veículo fica na garagem).
   - (8.1.11) M.pen (pensaoMetro.js): a gravidez, a pensão mensal e a prisão. Roda antes do relacoes.js nos eventos do mapa; os cenários dele são o lugar 'mtCela'.
   - (8.4.22) a Violeta, o Índigo e o Breno na cidade grande, com as roupas deles (criarPar usa o PER de cada módulo).
   - (8.6.0) quem namora um dos cinco jovens do bairro (Ravi, Estela, Helinho, Naiá, Maitê) segue o namoro na cidadezinha: convidarPar não chama outra pessoa.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const semDe = (txt) => [...String(txt)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const rndDe = (sem) => { let a = sem >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
  const UF = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul',
    MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina',
    SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };

  // ------------------------------------------------------------------ os textos (pt, en, es, it, fr; "masculino|feminino" quando muda)
  const PAIS = { BR: X('Brasil', 'Brazil', 'Brasil', 'Brasile', 'Brésil'), ES: X('Espanha', 'Spain', 'España', 'Spagna', 'Espagne'), EN: X('Inglaterra', 'England', 'Inglaterra', 'Inghilterra', 'Angleterre'),
    FR: X('França', 'France', 'Francia', 'Francia', 'France'), DE: X('Alemanha', 'Germany', 'Alemania', 'Germania', 'Allemagne'), IT: X('Itália', 'Italy', 'Italia', 'Italia', 'Italie'),
    AR: X('Argentina', 'Argentina', 'Argentina', 'Argentina', 'Argentine'), CL: X('Chile', 'Chile', 'Chile', 'Cile', 'Chili'), BO: X('Bolívia', 'Bolivia', 'Bolivia', 'Bolivia', 'Bolivie'), CO: X('Colômbia', 'Colombia', 'Colombia', 'Colombia', 'Colombie') };
  const PT = {                                                          // os pontos do mapa
    casa: X('Minha casa', 'Home', 'Mi casa', 'Casa mia', 'Maison'), ct: X('CT do clube', 'Training ground', 'Centro de entrenamiento', 'Centro sportivo', 'Centre d’entraînement'), estadio: X('Estádio', 'Stadium', 'Estadio', 'Stadio', 'Stade'), pesca: X('Marina (pesca)', 'Marina (fishing)', 'Marina (pesca)', 'Marina (pesca)', 'Marina (pêche)'),
    academia: X('Academia', 'Gym', 'Gimnasio', 'Palestra', 'Salle de sport'), rest: X('Restaurante', 'Restaurant', 'Restaurante', 'Ristorante', 'Restaurant'), loja: X('Loja de roupas', 'Clothing store', 'Tienda de ropa', 'Negozio di abbigliamento', 'Boutique de vêtements'),
    salao: X('Salão', 'Hair salon', 'Peluquería', 'Parrucchiere', 'Salon de coiffure'), conc: X('Concessionária', 'Dealership', 'Concesionaria', 'Concessionaria', 'Concessionnaire'), imob: X('Imobiliária', 'Real estate agency', 'Inmobiliaria', 'Agenzia immobiliare', 'Agence immobilière'),
    volta: X('Cidade grande', 'Big city', 'Gran ciudad', 'Grande città', 'Grande ville'),   // (9.11.0) o letreiro do ônibus de volta
    vila: X('Cidadezinha', 'Hometown', 'Pueblo', 'Paesino', 'Petite ville'), hosp: X('Hospital', 'Hospital', 'Hospital', 'Ospedale', 'Hôpital'),
    lazer: X('Boliche', 'Bowling', 'Bolos', 'Bowling', 'Bowling'),   // (8.0.18) era "Atividades e entretenimento"; (8.0.27) a quadra, o campinho e o cinema ganharam ponto próprio e aqui ficou o boliche
    fisio: X('Fisioterapia', 'Physio', 'Fisioterapia', 'Fisioterapia', 'Kiné'),   // (8.0.28)
    tatu: X('Estúdio de tatuagem', 'Tattoo studio', 'Estudio de tatuajes', 'Studio di tatuaggi', 'Salon de tatouage'), joia: X('Acessórios', 'Accessories', 'Accesorios', 'Accessori', 'Accessoires'),   // (8.0.32) a Tinta Viva e a Brilho Raro (estiloMetro.js)
    cassino: X('Cassino e bar', 'Casino and bar', 'Casino y bar', 'Casinò e bar', 'Casino et bar'),   // (8.1.8) a mesma casa: o Sorte Grande e o bar Prorrogação (barMetro.js)
   
    vet: X('Clínica veterinária', 'Vet clinic', 'Clínica veterinaria', 'Clinica veterinaria', 'Clinique vétérinaire'),   // (8.6.0) a Pata Amiga: a adoção (adocao.js)
    esporte: X('Loja de esportes', 'Sports store', 'Tienda de deportes', 'Negozio di sport', 'Magasin de sport'),   // (8.0.49) a Sagitário's (esporteMetro.js)
   // (8.0.42) o Sorte Grande (cassinoMetro.js)
    quadra: X('Quadra', 'Court', 'Cancha', 'Campo da gioco', 'Terrain de sport'), campo: X('Campinho', 'Local pitch', 'Canchita', 'Campetto', 'Petit terrain'), cine: X('Cinema', 'Cinema', 'Cine', 'Cinema', 'Cinéma') };   // (8.0.27)
  const TX = {
    sair: X('Voltar ao mapa', 'Back to the map', 'Volver al mapa', 'Torna alla mappa', 'Retour à la carte'), fechar: X('Fechar', 'Close', 'Cerrar', 'Chiudi', 'Fermer'), ok: X('Continuar', 'Continue', 'Continuar', 'Continua', 'Continuer'),
    ir: X('Ir', 'Go', 'Ir', 'Vai', 'Y aller'), cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'), fakes: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'),
    semGrana: X('Você não tem fakes suficientes.', 'You don’t have enough fakes.', 'No tienes suficientes fakes.', 'Non hai abbastanza fakes.', 'Tu n’as pas assez de fakes.'),
    irJogo: X('Ir para o dia do jogo', 'Go to match day', 'Ir al día del partido', 'Vai al giorno della partita', 'Aller au jour du match'),
    // (8.1.10) texto curto: o antigo empurrava o botão de 1 minuto e o Cancelar para fora da tela do celular (cada botão já diz o que faz)
    irJogoTxt: X('O próximo jogo é em {0}, contra o {1}. Dias pulados: {2}.\nO treino dos dias pulados só aumenta a confiança do técnico.',
      'The next match is on {0}, against {1}. Days skipped: {2}.\nTraining on skipped days only raises the coach’s confidence.',
      'El próximo partido es el {0}, contra {1}. Días saltados: {2}.\nEl entrenamiento de esos días solo aumenta la confianza del técnico.',
      'La prossima partita è il {0}, contro {1}. Giorni saltati: {2}.\nL’allenamento di quei giorni aumenta solo la fiducia dell’allenatore.',
      'Le prochain match est le {0}, contre {1}. Jours sautés : {2}.\nL’entraînement de ces jours n’augmente que la confiance du coach.'),
    irJogoVer: X('Ver 1 min de anúncio', 'Watch a 1 min ad', 'Ver 1 min de anuncio', 'Guarda 1 min di pubblicità', 'Regarder 1 min de pub'), irJogoVerS: X('Treinou e comeu todo dia', 'Trained and ate every day', 'Entrenó y comió todos los días', 'Allenato e mangiato ogni giorno', 'Entraîné et mangé chaque jour'),
    sonoTarde: X('O jogo foi até tarde: dormir até 1h não prejudica. Você acordou às 09:00, descansado.|O jogo foi até tarde: dormir até 1h não prejudica. Você acordou às 09:00, descansada.', 'The match ran late: sleeping by 1 a.m. does no harm. You woke up at 9:00, rested.', 'El partido terminó tarde: dormir hasta la 1 no perjudica. Te despertaste a las 09:00, descansado.|El partido terminó tarde: dormir hasta la 1 no perjudica. Te despertaste a las 09:00, descansada.', 'La partita è finita tardi: dormire entro l’una non fa male. Ti sei svegliato alle 09:00, riposato.|La partita è finita tardi: dormire entro l’una non fa male. Ti sei svegliata alle 09:00, riposata.', 'Le match a fini tard : dormir avant 1 h ne fait pas de mal. Tu t’es réveillé à 09:00, reposé.|Le match a fini tard : dormir avant 1 h ne fait pas de mal. Tu t’es réveillée à 09:00, reposée.'),   // (8.1.1)
    sonoTardeQ: X('Dia de jogo tarde: você pode dormir até 1h sem prejuízo e amanhã acorda mais tarde (às 09:00).', 'Late match day: you can sleep by 1 a.m. with no harm and wake up later tomorrow (at 9:00).', 'Día de partido tarde: puedes dormir hasta la 1 sin perjuicio y mañana te despiertas más tarde (a las 09:00).', 'Giornata di partita serale: puoi dormire entro l’una senza danni e domani ti svegli più tardi (alle 09:00).', 'Jour de match tardif : tu peux dormir avant 1 h sans souci et demain tu te réveilles plus tard (à 09:00).'),
    irJogoVer30: X('Ver 30 s de anúncio', 'Watch a 30 s ad', 'Ver 30 s de anuncio', 'Guarda 30 s di pubblicità', 'Regarder 30 s de pub'), irJogoVer30S: X('Só comeu e dormiu', 'Only ate and slept', 'Solo comió y durmió', 'Ha solo mangiato e dormito', 'A seulement mangé et dormi'),
    irJogoAd: X('Assista até o fim para pular para o dia da partida.', 'Watch to the end to skip to match day.', 'Mira hasta el final para saltar al día del partido.', 'Guarda fino alla fine per saltare al giorno della partita.', 'Regarde jusqu’au bout pour passer au jour du match.'),
    irJogoFim: X('Pronto! Indo para o dia do jogo.', 'Done! Heading to match day.', '¡Listo! Vamos al día del partido.', 'Fatto! Si va al giorno della partita.', 'C’est bon ! En route pour le jour du match.'),
    irJogoSem: X('Nenhum anúncio disponível agora. Tente de novo daqui a pouco.', 'No ad available right now. Try again in a bit.', 'No hay anuncios disponibles ahora. Inténtalo en un rato.', 'Nessuna pubblicità disponibile ora. Riprova tra poco.', 'Aucune pub disponible pour l’instant. Réessaie dans un moment.'),
    // (9.7.0) o pulo para no dia do casamento, do parto ou do jogo da seleção
    irJogoAntes: X('Antes disso, os dias param em {0}: {1}.', 'Before that, the days stop on {0}: {1}.', 'Antes de eso, los días paran el {0}: {1}.', 'Prima, i giorni si fermano il {0}: {1}.', 'Avant cela, les jours s’arrêtent le {0} : {1}.'),
    paraSel: X('jogo da seleção', 'national team match', 'partido de la selección', 'partita della nazionale', 'match de la sélection'),
    paraCrise: X('o prazo que o seu par te deu', 'the deadline your partner gave you', 'el plazo que te dio tu pareja', 'la scadenza che ti ha dato chi sta con te', 'le délai que ta moitié t’a laissé'), paraCas: X('o seu casamento', 'your wedding', 'tu boda', 'il tuo matrimonio', 'ton mariage'),
    paraBebe: X('o nascimento do bebê', 'the baby’s birth', 'el nacimiento del bebé', 'la nascita del bambino', 'la naissance du bébé'),
    irJogoParou: X('Os dias pararam aqui: {0}.\nDias pulados: {1}. Confiança do técnico: {2}.', 'The days stopped here: {0}.\nDays skipped: {1}. Coach’s confidence: {2}.', 'Los días pararon aquí: {0}.\nDías saltados: {1}. Confianza del técnico: {2}.', 'I giorni si sono fermati qui: {0}.\nGiorni saltati: {1}. Fiducia dell’allenatore: {2}.', 'Les jours s’arrêtent ici : {0}.\nJours sautés : {1}. Confiance du coach : {2}.'),
    irJogoOk: X('Chegou o dia do jogo! Dias pulados: {0}, com treino, comida saudável e sono em dia.\nConfiança do técnico: {1}.', 'Match day is here! Days skipped: {0}, with training, healthy food and sleep all in order.\nCoach’s confidence: {1}.', '¡Llegó el día del partido! Días saltados: {0}, con entrenamiento, comida sana y sueño al día.\nConfianza del técnico: {1}.', 'È arrivato il giorno della partita! Giorni saltati: {0}, con allenamento, cibo sano e sonno in regola.\nFiducia dell’allenatore: {1}.', 'C’est le jour du match ! Jours sautés : {0}, avec entraînement, repas sains et sommeil en ordre.\nConfiance du coach : {1}.'),
    irJogoOk30: X('Chegou o dia do jogo! Dias pulados: {0}, com comida saudável e sono em dia, sem treino.\nConfiança do técnico: {1}.', 'Match day is here! Days skipped: {0}, with healthy food and sleep in order, without training.\nCoach’s confidence: {1}.', '¡Llegó el día del partido! Días saltados: {0}, con comida sana y sueño al día, sin entrenamiento.\nConfianza del técnico: {1}.', 'È arrivato il giorno della partita! Giorni saltati: {0}, con cibo sano e sonno in regola, senza allenamento.\nFiducia dell’allenatore: {1}.', 'C’est le jour du match ! Jours sautés : {0}, avec repas sains et sommeil en ordre, sans entraînement.\nConfiance du coach : {1}.'),
    avancar: X('Avançar para o próximo dia', 'Skip to the next day', 'Avanzar al día siguiente', 'Passa al giorno dopo', 'Passer au jour suivant'),
    avancarQ: X('Ir para casa e dormir até amanhã?', 'Go home and sleep until tomorrow?', '¿Ir a casa y dormir hasta mañana?', 'Andare a casa e dormire fino a domani?', 'Rentrer et dormir jusqu’à demain ?'),
    avancarJogo: X('Hoje tem jogo às {0}. Se você dormir agora, falta ao jogo, perde a confiança do técnico e paga multa. Dormir mesmo assim?', 'There is a match today at {0}. If you sleep now, you miss it, lose the coach’s trust and pay a fine. Sleep anyway?', 'Hoy hay partido a las {0}. Si duermes ahora, faltas al partido, pierdes la confianza del técnico y pagas una multa. ¿Dormir igual?', 'Oggi c’è la partita alle {0}. Se dormi adesso, la salti, perdi la fiducia del mister e paghi una multa. Dormire lo stesso?', 'Il y a match aujourd’hui à {0}. Si tu dors maintenant, tu le rates, tu perds la confiance du coach et tu paies une amende. Dormir quand même ?'),
    dormir: X('Dormir', 'Sleep', 'Dormir', 'Dormi', 'Dormir'), irQ: X('Ir para: {0}', 'Go to: {0}', 'Ir a: {0}', 'Vai a: {0}', 'Aller à : {0}'),
    viagem: X('Viagem de {0} ({1}).', 'A {0} trip ({1}).', 'Viaje de {0} ({1}).', 'Viaggio di {0} ({1}).', 'Trajet de {0} ({1}).'),
    metro: X('metrô', 'subway', 'metro', 'metropolitana', 'métro'), onibus: X('ônibus', 'bus', 'autobús', 'autobus', 'bus'), udder: X('carro de aplicativo Udder', 'Udder ride', 'auto de aplicación Udder', 'auto Udder', 'voiture Udder'),
    noMetro: X('No metrô...', 'On the subway...', 'En el metro...', 'In metropolitana...', 'Dans le métro...'), noOnibus: X('No ônibus...', 'On the bus...', 'En el autobús...', 'Sull’autobus...', 'Dans le bus...'), noUdder: X('No Udder...', 'In the Udder...', 'En el Udder...', 'Sull’Udder...', 'Dans le Udder...'),
    naEstrada: X('A caminho, de {0}...', 'On the way, by {0}...', 'En camino, en {0}...', 'In viaggio, con {0}...', 'En route, en {0}...'),
    tardeCasa: X('Já é tarde. Hora de dormir.', 'It’s late. Time for bed.', 'Ya es tarde. Hora de dormir.', 'È tardi. È ora di dormire.', 'Il est tard. C’est l’heure de dormir.'),   // (8.0.50)
    tarde: X('Já é tarde: só dá tempo de ir para casa.', 'It’s late: there’s only time to go home.', 'Ya es tarde: solo da tiempo de ir a casa.', 'È tardi: c’è tempo solo per tornare a casa.', 'Il est tard : il ne reste que le temps de rentrer.'),
    aqui: X('Você está aqui', 'You are here', 'Estás aquí', 'Sei qui', 'Tu es ici'), entrarAqui: X('Entrar', 'Enter', 'Entrar', 'Entra', 'Entrer'),
    // (8.0.9) as três lojas de roupa: a escolha no mapa
    lojaQual: X('Qual loja de roupas?', 'Which clothing store?', '¿Qué tienda de ropa?', 'Quale negozio di abbigliamento?', 'Quelle boutique ?'),
    lojaAlf: X('Alfaiataria Monteiro', 'Monteiro Tailors', 'Sastrería Monteiro', 'Sartoria Monteiro', 'Tailleur Monteiro'), lojaAlfS: X('ternos, smokings e vestidos de gala · a mais cara', 'suits, tuxedos and gowns · the most expensive', 'trajes, esmóquines y vestidos de gala · la más cara', 'abiti, smoking e abiti da sera · il più caro', 'costumes, smokings et robes de gala · la plus chère'),
    lojaStr: X('Rua Nove', 'Ninth Street', 'Calle Nueve', 'Via Nove', 'Rue Neuf'), lojaStrS: X('streetwear: moletons, jaquetas e camisetas largas', 'streetwear: hoodies, jackets and oversized tees', 'streetwear: sudaderas, chaquetas y camisetas anchas', 'streetwear: felpe, giacche e magliette larghe', 'streetwear : sweats, vestes et t-shirts amples'),
    // (8.0.10) os dois salões: a escolha no mapa
    salaoQual: X('Qual salão?', 'Which salon?', '¿Qué peluquería?', 'Quale salone?', 'Quel salon ?'),
    salaoBar: X('Barbearia Navalha de Ouro', 'Golden Razor Barbershop', 'Barbería Navaja de Oro', 'Barberia Rasoio d’Oro', 'Barbier Rasoir d’Or'), salaoBarS: X('30 cortes masculinos, o Seu Valdir', '30 men’s cuts, with Mr. Valdir', '30 cortes masculinos, con Don Valdir', '30 tagli maschili, con il signor Valdir', '30 coupes masculines, avec M. Valdir'),
    salaoSal: X('Studio Camélia', 'Camellia Studio', 'Estudio Camelia', 'Studio Camelia', 'Studio Camélia'), salaoSalS: X('30 cortes femininos, a Camila', '30 women’s cuts, with Camila', '30 cortes femeninos, con Camila', '30 tagli femminili, con Camila', '30 coupes féminines, avec Camila'),
    lojaGer: X('Grife Brisa', 'Breeze Boutique', 'Boutique Brisa', 'Boutique Brezza', 'Boutique Brise'), lojaGerS: X('de tudo um pouco, para o dia a dia', 'a bit of everything, for every day', 'un poco de todo, para el día a día', 'un po’ di tutto, per tutti i giorni', 'un peu de tout, pour tous les jours'),
    hojeJogo: X('Hoje: {0} contra o {1}, às {2} ({3}).', 'Today: {0} against {1}, at {2} ({3}).', 'Hoy: {0} contra {1}, a las {2} ({3}).', 'Oggi: {0} contro {1}, alle {2} ({3}).', 'Aujourd’hui : {0} contre {1}, à {2} ({3}).'),
    proxJogo: X('Próximo jogo: {0}, contra o {1}, às {2}.', 'Next match: {0}, against {1}, at {2}.', 'Próximo partido: {0}, contra {1}, a las {2}.', 'Prossima partita: {0}, contro {1}, alle {2}.', 'Prochain match : {0}, contre {1}, à {2}.'),
    emCasa: X('em casa', 'at home', 'en casa', 'in casa', 'à domicile'), fora: X('fora', 'away', 'de visitante', 'in trasferta', 'à l’extérieur'),
    semJogo: X('Sem jogo marcado. Treine no CT.', 'No match scheduled. Train at the training ground.', 'Sin partido programado. Entrena en el centro.', 'Nessuna partita in programma. Allenati al centro.', 'Pas de match prévu. Entraîne-toi au centre.'),
    foraJogo: X('Você está {0}: hoje não joga.', 'You are {0}: no match for you today.', 'Estás {0}: hoy no juegas.', 'Sei {0}: oggi non giochi.', 'Tu es {0} : pas de match pour toi aujourd’hui.'),
    // (8.0.46) a viagem da delegação para o jogo fora de casa e o pedido para sair do clube (no cartão do CT)
    delTit: X('Jogo fora de casa', 'Away game', 'Partido de visitante', 'Partita in trasferta', 'Match à l’extérieur'),
    delTxt: X('Hoje o jogo é em {0}, contra o {1}, às {2}. A delegação sai daqui do CT: ônibus até o aeroporto e voo até lá.', 'Today’s game is in {0}, against {1}, at {2}. The squad leaves from the training centre: bus to the airport and a flight there.', 'Hoy el partido es en {0}, contra {1}, a las {2}. La delegación sale de aquí, del centro de entrenamiento: micro hasta el aeropuerto y vuelo hasta allá.', 'Oggi si gioca a {0}, contro il {1}, alle {2}. La squadra parte da qui, dal centro sportivo: pullman fino all’aeroporto e volo fin là.', 'Aujourd’hui, le match est à {0}, contre {1}, à {2}. Le groupe part d’ici, du centre d’entraînement : bus jusqu’à l’aéroport, puis avion.'),
    delTxtB: X('Hoje o jogo é fora de casa, contra o {1}, às {2}. A delegação sai daqui do CT: o ônibus leva o time até o estádio deles.', 'Today’s game is away, against {1}, at {2}. The squad leaves from the training centre: the bus takes the team to their stadium.', 'Hoy el partido es de visitante, contra {1}, a las {2}. La delegación sale de aquí, del centro de entrenamiento: el micro lleva al equipo hasta su estadio.', 'Oggi si gioca in trasferta, contro il {1}, alle {2}. La squadra parte da qui, dal centro sportivo: il pullman la porta fino al loro stadio.', 'Aujourd’hui, le match est à l’extérieur, contre {1}, à {2}. Le groupe part d’ici, du centre d’entraînement : le bus emmène l’équipe jusqu’à leur stade.'),
    delIrSB: X('Ônibus e o jogo', 'Bus and the game', 'Micro y el partido', 'Pullman e la partita', 'Bus et le match'),
    delSaiN: X('O ônibus do {0} deixa o hotel rumo ao estádio. Do outro lado, o {1}.', 'The {0} bus leaves the hotel for the stadium. The opponents: {1}.', 'El micro de {0} sale del hotel rumbo al estadio. Enfrente, {1}.', 'Il pullman del {0} lascia l’albergo verso lo stadio. Di fronte, il {1}.', 'Le bus de {0} quitte l’hôtel pour le stade. En face, {1}.'), mcConc: X('CONCENTRAÇÃO', 'TEAM CAMP', 'CONCENTRACIÓN', 'RITIRO', 'MISE AU VERT'), mcFica: X('A delegação ficou no país-sede ({0}): treino, hotel e descanso. Hoje, {1}, às {2}: {3}, contra o {4}.', 'The squad stayed in the host country ({0}): training, hotel and rest. Today, {1}, at {2}: {3}, against {4}.', 'La delegación se quedó en el país sede ({0}): entrenamiento, hotel y descanso. Hoy, {1}, a las {2}: {3}, contra {4}.', 'La squadra è rimasta nel paese ospitante ({0}): allenamento, albergo e riposo. Oggi, {1}, alle {2}: {3}, contro il {4}.', 'La délégation est restée dans le pays hôte ({0}) : entraînement, hôtel et repos. Aujourd’hui, {1}, à {2} : {3}, contre {4}.'), mcVai: X('Ir para o jogo', 'Go to the match', 'Ir al partido', 'Vai alla partita', 'Aller au match'),   // (9.4.0) o Mundial de clubes
    delSaiB: X('O ônibus do {0} deixa o CT rumo ao estádio do {1}.', 'The {0} bus leaves the training centre for the {1} stadium.', 'El micro de {0} sale del centro rumbo al estadio de {1}.', 'Il pullman del {0} lascia il centro sportivo verso lo stadio del {1}.', 'Le bus de {0} quitte le centre pour le stade de {1}.'),
    delIr: X('Embarcar com o time', 'Board with the team', 'Embarcar con el equipo', 'Partire con la squadra', 'Embarquer avec l’équipe'),
    delIrS: X('Ônibus, avião e o jogo', 'Bus, plane and the game', 'Micro, avión y el partido', 'Pullman, aereo e la partita', 'Bus, avion et le match'),
    delCT: X('Só entrar no CT', 'Just enter the training centre', 'Solo entrar al centro', 'Solo entrare al centro', 'Juste entrer au centre'),
    delSub: X('Viagem {0}', 'Trip {0}', 'Viaje {0}', 'Viaggio {0}', 'Départ {0}'),
    delSai: X('O ônibus do {0} deixa o CT rumo ao aeroporto. Destino: {1}.', 'The {0} bus leaves the training centre for the airport. Destination: {1}.', 'El micro de {0} sale del centro rumbo al aeropuerto. Destino: {1}.', 'Il pullman del {0} lascia il centro sportivo verso l’aeroporto. Destinazione: {1}.', 'Le bus de {0} quitte le centre pour l’aéroport. Destination : {1}.'),
    delVoo: X('Voo da delegação para {0}. Na chegada, o saguão e a imprensa; depois, o {1}.', 'The squad’s flight to {0}. On arrival, the hall and the press; then, {1}.', 'Vuelo de la delegación a {0}. Al llegar, el hall y la prensa; después, {1}.', 'Volo della squadra per {0}. All’arrivo, la hall e la stampa; poi, il {1}.', 'Vol du groupe pour {0}. À l’arrivée, le hall et la presse ; ensuite, {1}.'),
    delAtras: X('A delegação já saiu do CT. O time jogou sem você.', 'The squad has already left the training centre. The team played without you.', 'La delegación ya salió del centro. El equipo jugó sin ti.', 'La squadra è già partita dal centro sportivo. Ha giocato senza di te.', 'Le groupe a déjà quitté le centre. L’équipe a joué sans toi.'),
    delF_v: X('Ganhamos o último. Lá o jogo é outro: cabeça no lugar e a mesma entrega.', 'We won the last one. Over there it is a different game: heads straight and the same effort.', 'Ganamos el último. Allá el partido es otro: cabeza fría y la misma entrega.', 'Abbiamo vinto l’ultima. Là è un’altra partita: testa a posto e lo stesso impegno.', 'On a gagné le dernier. Là-bas, c’est un autre match : la tête en place et le même engagement.'),
    delF_d: X('O último resultado ficou no vestiário. Hoje eu quero resposta dentro de campo.', 'The last result stayed in the dressing room. Today I want an answer on the pitch.', 'El último resultado quedó en el vestuario. Hoy quiero una respuesta en la cancha.', 'L’ultimo risultato è rimasto nello spogliatoio. Oggi voglio una risposta in campo.', 'Le dernier résultat est resté au vestiaire. Aujourd’hui, je veux une réponse sur le terrain.'),
    delF_n: X('Fora de casa o primeiro tempo decide muita coisa. Compactos, sem dar espaço, e a bola no chão.', 'Away from home the first half decides a lot. Compact, no space given, and the ball on the ground.', 'De visitante, el primer tiempo decide mucho. Compactos, sin dar espacio, y la pelota al piso.', 'In trasferta il primo tempo decide tanto. Compatti, senza concedere spazio, e palla a terra.', 'À l’extérieur, la première mi-temps décide de beaucoup. Compacts, sans laisser d’espace, et le ballon au sol.'),
    delF_m: X('Poucos clubes chegam até aqui, e a gente chegou jogando bola. Então vamos jogar bola.', 'Few clubs get this far, and we got here by playing football. So let’s play football.', 'Pocos clubes llegan hasta acá, y nosotros llegamos jugando al fútbol. Entonces, a jugar al fútbol.', 'Pochi club arrivano fin qui, e noi ci siamo arrivati giocando a calcio. Allora giochiamo a calcio.', 'Peu de clubs arrivent jusqu’ici, et nous y sommes arrivés en jouant au football. Alors, jouons au football.'),   // (9.4.0) num Mundial de clubes ninguém joga em casa
    delF_s: X('{0}, enquanto você vestir esta camisa, eu conto com você. O resto a gente resolve na janela.', '{0}, while you wear this shirt, I am counting on you. The rest we settle in the window.', '{0}, mientras vistas esta camiseta, cuento contigo. Lo demás lo resolvemos en el mercado.', '{0}, finché indossi questa maglia, conto su di te. Il resto lo sistemiamo alla finestra di mercato.', '{0}, tant que tu portes ce maillot, je compte sur toi. Le reste, on le réglera au mercato.'),
    delF_c: X('{0}, a braçadeira é sua. Lá dentro o grupo olha para você primeiro.', '{0}, the armband is yours. In there the group looks to you first.', '{0}, el brazalete es tuyo. Allá adentro el grupo te mira primero a ti.', '{0}, la fascia è tua. Là dentro il gruppo guarda prima te.', '{0}, le brassard est à toi. Là-bas, le groupe te regarde en premier.'),
    saiPedir: X('Pedir para sair do clube', 'Ask to leave the club', 'Pedir salir del club', 'Chiedere di lasciare il club', 'Demander à quitter le club'),
    saiPedirS: X('Conversa com o técnico; vale para a próxima janela', 'A talk with the coach; it counts for the next window', 'Charla con el técnico; vale para el próximo mercado', 'Colloquio col mister; vale per la prossima finestra', 'Discussion avec le coach ; vaut pour le prochain mercato'),
    atrasou: X('Você chegou atrasado e o time jogou sem você.|Você chegou atrasada e o time jogou sem você.', 'You arrived late and the team played without you.', 'Llegaste tarde y el equipo jugó sin ti.', 'Sei arrivato tardi e la squadra ha giocato senza di te.|Sei arrivata tardi e la squadra ha giocato senza di te.', 'Tu es arrivé en retard et l’équipe a joué sans toi.|Tu es arrivée en retard et l’équipe a joué sans toi.'),
    jogoPago: X('Pagamento do jogo: {0} fakes.', 'Match payment: {0} fakes.', 'Pago del partido: {0} fakes.', 'Pagamento della partita: {0} fakes.', 'Paiement du match : {0} fakes.'),
    hTransp: X('Transporte', 'Transport', 'Transporte', 'Trasporto', 'Transport'), hPub: X('Metrô, ônibus ou Udder', 'Subway, bus or Udder', 'Metro, autobús o Udder', 'Metro, autobus o Udder', 'Métro, bus ou Udder'),
    hHoje: X('Rotina:', 'Routine:', 'Rutina:', 'Abitudini:', 'Routine :'), hFech: X('Fechado', 'Closed', 'Cerrado', 'Chiuso', 'Fermé'), hVer: X('Horário', 'Hours', 'Horario', 'Orario', 'Horaires'), hAbre: X('Abre {0}', 'Opens {0}', 'Abre {0}', 'Apre {0}', 'Ouvre {0}'), hFunc: X('{0}: funciona das {1} às {2}.', '{0}: open from {1} to {2}.', '{0}: abre de {1} a {2}.', '{0}: aperto dalle {1} alle {2}.', '{0} : ouvert de {1} à {2}.'), hFechou: X('{0} fechou por hoje ({1}).', '{0} has closed for today ({1}).', '{0} cerró por hoy ({1}).', '{0} ha chiuso per oggi ({1}).', '{0} a fermé pour aujourd’hui ({1}).'), hPat: X('Patrocínio', 'Sponsor', 'Patrocinio', 'Sponsor', 'Sponsor'), hViag: X('Viagem: {0}', 'Trip: {0}', 'Viaje: {0}', 'Viaggio: {0}', 'Trajet : {0}'), hTreino: X('Treino', 'Training', 'Entreno', 'Allenamento', 'Entraînement'), hComida: X('Comida saudável', 'Healthy food', 'Comida sana', 'Cibo sano', 'Repas sain'),
    hSono: X('Dormir até {0}', 'Sleep by {0}', 'Dormir antes de las {0}', 'Dormire entro le {0}', 'Dormir avant {0}'), hFeito: X('feito', 'done', 'hecho', 'fatto', 'fait'), hFalta: X('falta', 'to do', 'falta', 'da fare', 'à faire'),
    grao: X('Fazer carinho no Grão', 'Pet Grão', 'Acariciar a Grão', 'Accarezza Grão', 'Caresser Grão'), graoJa: X('O Grão já ganhou carinho hoje. Agora ele só quer sossego.', 'Grão already got his cuddles today. Now he just wants some peace.', 'Grão ya recibió mimos hoy. Ahora solo quiere tranquilidad.', 'Grão ha già avuto le sue coccole oggi. Ora vuole solo un po’ di pace.', 'Grão a déjà eu ses câlins aujourd’hui. Maintenant, il veut juste être tranquille.'), graoOk: X('O Grão ronrona. Ele já se acostumou com a casa nova.', 'Grão purrs. He has already settled into the new home.', 'Grão ronronea. Ya se acostumbró a la casa nueva.', 'Grão fa le fusa. Si è già abituato alla casa nuova.', 'Grão ronronne. Il s’est déjà habitué à la nouvelle maison.'),
    zMais: X('Aproximar', 'Zoom in', 'Acercar', 'Avvicina', 'Zoomer'), zMenos: X('Afastar', 'Zoom out', 'Alejar', 'Allontana', 'Dézoomer'), hIr: X('Toque para ir', 'Tap to go', 'Toca para ir', 'Tocca per andare', 'Touche pour y aller'),
    idade: X('{0} anos', '{0} years old', '{0} años', '{0} anni', '{0} ans'),
    // a mudança
    mud1: X('Brasileirão A!', 'Brasileirão A!', '¡Brasileirão A!', 'Brasileirão A!', 'Brasileirão A !'),
    mud2: X('O {0} é do Brasileirão A. Você se muda para {1}: o clube oferece uma casa perto do CT.', '{0} plays in Brasileirão A. You are moving to {1}: the club offers a house near the training ground.', 'El {0} es del Brasileirão A. Te mudas a {1}: el club ofrece una casa cerca del centro de entrenamiento.', 'Il {0} gioca nel Brasileirão A. Ti trasferisci a {1}: il club offre una casa vicino al centro sportivo.', 'Le {0} joue en Brasileirão A. Tu déménages à {1} : le club offre une maison près du centre d’entraînement.'),
    mud2F: X('O seu clube novo é o {0}, em {1}. O clube oferece uma casa perto do CT.', 'Your new club is {0}, in {1}. The club offers a house near the training ground.', 'Tu nuevo club es {0}, en {1}. El club ofrece una casa cerca del centro de entrenamiento.', 'Il tuo nuovo club è il {0}, a {1}. Il club offre una casa vicino al centro sportivo.', 'Ton nouveau club est {0}, à {1}. Le club offre une maison près du centre d’entraînement.'),
    mud3: X('Agora você escolhe no mapa aonde quer ir. Cada viagem leva tempo: sem veículo próprio são 2 horas.', 'Now you pick on the map where to go. Each trip takes time: without your own vehicle it is 2 hours.', 'Ahora eliges en el mapa adónde ir. Cada viaje lleva tiempo: sin vehículo propio son 2 horas.', 'Ora scegli sulla mappa dove andare. Ogni viaggio richiede tempo: senza un veicolo tuo sono 2 ore.', 'Maintenant tu choisis sur la carte où aller. Chaque trajet prend du temps : sans véhicule à toi, c’est 2 heures.'),
    mud4: X('Em dia sem jogo dá para visitar a cidadezinha de ônibus, até as 19h: é o botão na borda esquerda do mapa. Em dia de jogo e na véspera, o foco é o futebol.', 'On days without a match you can visit your hometown by bus, until 7 pm: it is the button on the left edge of the map. On match days and the day before, the focus is football.', 'Los días sin partido puedes visitar el pueblo en autobús, hasta las 19 h: es el botón del borde izquierdo del mapa. El día de partido y la víspera, el foco es el fútbol.', 'Nei giorni senza partita puoi visitare il paesino in autobus, fino alle 19: è il pulsante sul bordo sinistro della mappa. Il giorno della gara e la vigilia, conta il calcio.', 'Les jours sans match, tu peux visiter la petite ville en bus, jusqu’à 19 h : c’est le bouton sur le bord gauche de la carte. Les jours de match et la veille, place au football.'),
    nivel: X('Liga nova, nível mais alto: as suas habilidades foram reequilibradas para o nível 5.', 'New league, higher level: your skills were rebalanced to level 5.', 'Liga nueva, nivel más alto: tus habilidades se reequilibraron al nivel 5.', 'Lega nuova, livello più alto: le tue abilità sono state riequilibrate al livello 5.', 'Nouvelle ligue, niveau plus élevé : tes compétences ont été rééquilibrées au niveau 5.'),
    voltaB1: X('De volta à cidade grande', 'Back to the big city', 'De vuelta a la gran ciudad', 'Di nuovo nella grande città', 'Retour dans la grande ville'),   // (9.8.0) o save que tinha voltado para a cidadezinha com a queda do clube
    mud2C: X('O seu clube novo é o {0}. Ele também é de {1}: a sua casa continua a mesma.', 'Your new club is {0}. It’s also from {1}, so you keep the same home.', 'Tu nuevo club es {0}. También es de {1}: sigues en la misma casa.', 'Il tuo nuovo club è {0}. È anche lui di {1}: la tua casa resta la stessa.', 'Ton nouveau club est {0}. Il est aussi de {1} : tu gardes la même maison.'),   // (9.8.0) outro clube da B na mesma cidade
    voltaB2: X('O {0} joga o Brasileirão B, mas a sua casa continua em {1}.', '{0} plays in Brasileirão B, but your home is still in {1}.', 'El {0} juega el Brasileirão B, pero tu casa sigue en {1}.', 'Il {0} gioca nel Brasileirão B, ma la tua casa è sempre a {1}.', '{0} joue en Brasileirão B, mais ta maison est toujours à {1}.'),
    // quem mora junto
    convQ: X('Convidar {0} para morar com você na cidade grande?', 'Invite {0} to live with you in the big city?', '¿Invitar a {0} a vivir contigo en la ciudad grande?', 'Invitare {0} a vivere con te nella grande città?', 'Inviter {0} à vivre avec toi dans la grande ville ?'),
    convSim: X('Convidar', 'Invite', 'Invitar', 'Invita', 'Inviter'), convNao: X('Ir sozinho|Ir sozinha', 'Go alone', 'Ir solo|Ir sola', 'Vado da solo|Vado da sola', 'Y aller seul|Y aller seule'),
    convOk: X('Morar com você? Eu topo! A gente recomeça junto.', 'Live with you? I’m in! We start over together.', '¿Vivir contigo? ¡Me apunto! Empezamos de nuevo juntos.', 'Vivere con te? Ci sto! Ricominciamo insieme.', 'Vivre avec toi ? Ça me va ! On recommence ensemble.'),
    convCedoVelho: X('Eu gosto muito de você, mas ainda é cedo para largar tudo aqui. Me pergunta de novo mais para a frente?', 'I like you a lot, but it’s too soon to leave everything here. Ask me again later?', 'Me gustas mucho, pero todavía es pronto para dejarlo todo aquí. ¿Me lo preguntas más adelante?', 'Mi piaci tanto, ma è presto per lasciare tutto qui. Me lo richiedi più avanti?', 'Je tiens beaucoup à toi, mais c’est trop tôt pour tout quitter ici. Tu me redemandes plus tard ?'),
    convNem: X('Morar junto? A gente nem namora para você estar pedindo isso! Calma lá.', 'Live together? We’re not even dating for you to ask that! Slow down.', '¿Vivir juntos? ¡Ni siquiera somos novios para que pidas eso! Con calma.', 'Vivere insieme? Non stiamo nemmeno insieme per chiedermelo! Calma.', 'Vivre ensemble ? On ne sort même pas ensemble pour que tu demandes ça ! Doucement.'),
    // (8.0.11) a TV chama (o convite chega pelo celular; o programa no dia marcado)
    tvCel: X('Celular', 'Phone', 'Celular', 'Telefono', 'Téléphone'),
    tvMsg: X('Mensagem da produção do {0}: "Oi, {1}! A gente está aqui na sua porta. Sai um minutinho?"', 'Message from the {0} production team: "Hi, {1}! We’re right at your door. Can you come out for a minute?"', 'Mensaje de la producción de {0}: "¡Hola, {1}! Estamos en tu puerta. ¿Sales un minutito?"', 'Messaggio dalla produzione di {0}: "Ciao, {1}! Siamo qui alla tua porta. Esci un attimo?"', 'Message de la production de {0} : « Salut, {1} ! On est devant ta porte. Tu sors une minute ? »'),
    tvDescer: X('Sair para falar', 'Go out to talk', 'Salir a hablar', 'Uscire a parlare', 'Sortir leur parler'), tvAgoraNao: X('Agora não', 'Not now', 'Ahora no', 'Non adesso', 'Pas maintenant'),
    tvHoje: X('Hoje é dia do {0}, às {1}. O carro da produção já está te esperando lá embaixo.', 'Today is {0} day, at {1}. The production car is already waiting for you downstairs.', 'Hoy es el día de {0}, a las {1}. El auto de la producción ya te espera abajo.', 'Oggi c’è {0}, alle {1}. L’auto della produzione ti aspetta già giù.', 'Aujourd’hui, c’est {0}, à {1}. La voiture de la production t’attend déjà en bas.'),
    tvIr: X('Ir para a emissora', 'Go to the studio', 'Ir al canal', 'Andare all’emittente', 'Aller à la chaîne'), tvNaoVou: X('Não vou', 'I’m not going', 'No voy', 'Non vado', 'Je n’y vais pas'),
    tvCache: X('Programa no ar! O cachê de {0} fakes caiu na conta.', 'The show aired! The {0} fakes fee is in your account.', '¡El programa salió al aire! El cachet de {0} fakes ya está en tu cuenta.', 'Il programma è andato in onda! Il compenso di {0} fakes è sul conto.', 'L’émission est passée ! Le cachet de {0} fakes est sur ton compte.'),
    tvFaltou: X('Você faltou ao {0}. A produção ficou chateada e a notícia correu.', 'You missed {0}. The production team was upset and word got around.', 'Faltaste a {0}. La producción se molestó y la noticia corrió.', 'Hai saltato {0}. La produzione ci è rimasta male e la voce è girata.', 'Tu as manqué {0}. La production est déçue et ça s’est su.'),
    tvPerde: X('Atenção: assim você perde o programa de TV marcado ({0}).', 'Careful: this way you’ll miss your TV show ({0}).', 'Atención: así te pierdes el programa de TV ({0}).', 'Attenzione: così perdi il programma TV ({0}).', 'Attention : tu vas rater ton émission de TV ({0}).'),
    tvLembra: X('Hoje à noite você tem o {0}, às {1}. Fique no mapa a partir de umas duas horas antes.', 'Tonight you have {0}, at {1}. Be on the map from about two hours before.', 'Esta noche tienes {0}, a las {1}. Quédate en el mapa desde unas dos horas antes.', 'Stasera hai {0}, alle {1}. Resta sulla mappa da circa due ore prima.', 'Ce soir, tu as {0}, à {1}. Reste sur la carte environ deux heures avant.'),
    tvCancelou: X('Com o jogo de hoje e a agenda cheia, a produção do {0} cancelou o convite. Fica para uma próxima.', 'Because of today’s match and a packed schedule, the {0} team called off the invitation. Maybe next time.', 'Por el partido de hoy y la agenda llena, la producción de {0} canceló la invitación. Será otra vez.', 'Per la partita di oggi e l’agenda piena, la produzione di {0} ha annullato l’invito. Sarà per la prossima.', 'À cause du match d’aujourd’hui et d’un agenda chargé, la production de {0} a annulé l’invitation. Ce sera pour une autre fois.'),
    tvRemarcou: X('Com o jogo de hoje, a produção do {0} remarcou o programa para {1}.', 'Because of today’s match, the {0} team moved the show to {1}.', 'Por el partido de hoy, la producción de {0} cambió el programa para el {1}.', 'Per la partita di oggi, la produzione di {0} ha spostato il programma al {1}.', 'À cause du match d’aujourd’hui, la production de {0} a déplacé l’émission au {1}.'),
    tvMarcado: X('TV: {0}, {1}', 'TV: {0}, {1}', 'TV: {0}, {1}', 'TV: {0}, {1}', 'TV : {0}, {1}'), tvHojeC: X('hoje', 'today', 'hoy', 'oggi', 'aujourd’hui'),
    multa: X('Você faltou ao jogo. O clube descontou uma multa de {0} fakes.', 'You missed the match. The club fined you {0} fakes.', 'Faltaste al partido. El club te descontó una multa de {0} fakes.', 'Hai saltato la partita. Il club ti ha multato di {0} fakes.', 'Tu as raté le match. Le club t’a infligé une amende de {0} fakes.'),
    mudCasa: X('As casas e os imóveis que você comprou continuam seus, na cidade antiga. Os imóveis seguem rendendo.', 'The homes and properties you bought are still yours, in the old city. The properties keep paying.', 'Las casas e inmuebles que compraste siguen siendo tuyos, en la ciudad anterior. Los inmuebles siguen rindiendo.', 'Le case e gli immobili che hai comprato restano tuoi, nella vecchia città. Gli immobili continuano a rendere.', 'Les maisons et les biens que tu as achetés restent à toi, dans l’ancienne ville. Les biens continuent de rapporter.'),
    rumo: X('{0} · {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}'),
    parFalar: X('Falar com {0}', 'Talk to {0}', 'Hablar con {0}', 'Parla con {0}', 'Parler à {0}'),
    // a casa
    cama: X('Cama', 'Bed', 'Cama', 'Letto', 'Lit'), banho: X('Tomar banho', 'Take a shower', 'Ducharse', 'Fare la doccia', 'Prendre une douche'), banhoOk: X('Banho tomado.', 'All clean.', 'Ducha lista.', 'Doccia fatta.', 'Douche prise.'),
    chuvOcup: X('Os dois chuveiros estão ocupados. Espera um pouquinho.', 'Both showers are taken. Wait a little.', 'Las dos duchas están ocupadas. Espera un poquito.', 'Le due docce sono occupate. Aspetta un attimo.', 'Les deux douches sont prises. Attends un peu.'), chuvOcup1: X('O chuveiro está ocupado. Espera um pouquinho.', 'The shower is taken. Wait a little.', 'La ducha está ocupada. Espera un poquito.', 'La doccia è occupata. Aspetta un attimo.', 'La douche est prise. Attends un peu.'),
    geladeira: X('Comer em casa', 'Eat at home', 'Comer en casa', 'Mangiare a casa', 'Manger à la maison'), comeuCasa: X('Você fez um lanche em casa.', 'You had a snack at home.', 'Comiste algo en casa.', 'Hai fatto uno spuntino a casa.', 'Tu as mangé un morceau à la maison.'),
    // o CT
    tPasse: X('Treino de passe', 'Passing drill', 'Entrenamiento de pase', 'Allenamento sui passaggi', 'Exercice de passes'), tChute: X('Treino de chute', 'Shooting drill', 'Entrenamiento de tiro', 'Allenamento sui tiri', 'Exercice de tirs'),
    tCruz: X('Treino de cruzamento', 'Crossing drill', 'Entrenamiento de centros', 'Allenamento sui cross', 'Exercice de centres'), tAcad: X('Academia do CT', 'Club gym', 'Gimnasio del club', 'Palestra del club', 'Salle du club'),
    tForca: X('Força', 'Strength', 'Fuerza', 'Forza', 'Force'), tRes: X('Resistência', 'Stamina', 'Resistencia', 'Resistenza', 'Endurance'), tVel: X('Velocidade', 'Speed', 'Velocidad', 'Velocità', 'Vitesse'),
    treinoQ: X('O que treinar?', 'What to train?', '¿Qué entrenar?', 'Cosa allenare?', 'Quoi travailler ?'),
    treinoOk: X('Treino concluído: +{0} em {1} ({2} de 3 hoje).', 'Drill done: +{0} in {1} ({2} of 3 today).', 'Entrenamiento hecho: +{0} en {1} ({2} de 3 hoy).', 'Allenamento fatto: +{0} in {1} ({2} di 3 oggi).', 'Exercice terminé : +{0} en {1} ({2} sur 3 aujourd’hui).'),
    treinoMax: X('Você já treinou 3 vezes hoje. O corpo precisa descansar.', 'You already trained 3 times today. Your body needs rest.', 'Ya entrenaste 3 veces hoy. El cuerpo necesita descansar.', 'Ti sei già allenato 3 volte oggi. Il corpo deve riposare.|Ti sei già allenata 3 volte oggi. Il corpo deve riposare.', 'Tu t’es déjà entraîné 3 fois aujourd’hui. Le corps a besoin de repos.|Tu t’es déjà entraînée 3 fois aujourd’hui. Le corps a besoin de repos.'),
    lanch: X('Refeitório do CT', 'Club canteen', 'Comedor del club', 'Mensa del club', 'Cantine du club'), lazer: X('Área de lazer', 'Lounge', 'Zona de ocio', 'Area relax', 'Espace détente'),
    lazerOk: X('Uma hora de descanso com o elenco. Cabeça leve.', 'An hour of rest with the squad. Clear head.', 'Una hora de descanso con el plantel. Cabeza despejada.', 'Un’ora di riposo con la squadra. Testa leggera.', 'Une heure de repos avec l’effectif. L’esprit léger.'),
    tecnico: X('Falar com o técnico', 'Talk to the coach', 'Hablar con el técnico', 'Parla con il mister', 'Parler au coach'),
    tec1: X('Confiança em você: {0} de 100. Treine, coma direito e durma cedo que eu te coloco em campo.', 'My trust in you: {0} out of 100. Train, eat right and sleep early, and I’ll put you on the pitch.', 'Confianza en ti: {0} de 100. Entrena, come bien y duerme temprano, y te pongo en la cancha.', 'Fiducia in te: {0} su 100. Allenati, mangia bene e dormi presto, e ti metto in campo.', 'Ma confiance en toi : {0} sur 100. Entraîne-toi, mange bien et couche-toi tôt, et je te fais jouer.'),
    tec2: X('Confiança em você: {0} de 100. Você é peça importante aqui. Continue assim.', 'My trust in you: {0} out of 100. You are a key piece here. Keep it up.', 'Confianza en ti: {0} de 100. Eres pieza importante aquí. Sigue así.', 'Fiducia in te: {0} su 100. Sei un pezzo importante qui. Continua così.', 'Ma confiance en toi : {0} sur 100. Tu es une pièce importante ici. Continue comme ça.'),
    colega: X('Falar com o colega', 'Talk to your teammate', 'Hablar con el compañero', 'Parla con il compagno', 'Parler au coéquipier'),
    // comer
    comerQ: X('O que você vai pedir? (você tem {0} fakes)', 'What will you order? (you have {0} fakes)', '¿Qué vas a pedir? (tienes {0} fakes)', 'Cosa ordini? (hai {0} fakes)', 'Tu commandes quoi ? (tu as {0} fakes)'),
    comeu: X('Você comeu: {0}.', 'You ate: {0}.', 'Comiste: {0}.', 'Hai mangiato: {0}.', 'Tu as mangé : {0}.'),
    pFrango: X('Frango grelhado com legumes (saudável)', 'Grilled chicken with vegetables (healthy)', 'Pollo a la plancha con verduras (saludable)', 'Pollo alla griglia con verdure (sano)', 'Poulet grillé aux légumes (sain)'),
    pSalada: X('Salada completa com suco (saudável)', 'Full salad with juice (healthy)', 'Ensalada completa con jugo (saludable)', 'Insalatona con succo (sana)', 'Salade complète avec jus (sain)'),
    pVitamina: X('Vitamina de frutas com aveia (saudável)', 'Fruit smoothie with oats (healthy)', 'Batido de frutas con avena (saludable)', 'Frullato di frutta con avena (sano)', 'Smoothie aux fruits et à l’avoine (sain)'),
    // (8.0.2) o CT novo: o refeitório de graça, a academia do CT, o portão do campo e a estante de troféus
    ctComerQ: X('Refeitório do CT: a comida é por conta do clube. O que vai ser?', 'Club canteen: the food is on the club. What will it be?', 'Comedor del club: la comida la paga el club. ¿Qué vas a comer?', 'Mensa del club: il cibo lo offre il club. Cosa prendi?', 'Cantine du club : le repas est offert par le club. Tu prends quoi ?'),
    gratis: X('por conta do clube', 'on the club', 'lo paga el club', 'offre il club', 'offert par le club'),
    acadCTQ: X('Academia do CT: de graça, mas o treino demora mais (1h15) e rende menos que na academia da cidade. O que treinar?', 'Club gym: free, but a session takes longer (1h15) and gains less than the city gym. What to train?', 'Gimnasio del club: gratis, pero tarda más (1h15) y rinde menos que el gimnasio de la ciudad. ¿Qué entrenar?', 'Palestra del club: gratis, ma ci vuole di più (1h15) e rende meno della palestra in città. Cosa allenare?', 'Salle du club : gratuite, mais la séance dure plus (1h15) et rapporte moins que la salle en ville. Quoi travailler ?'),
    campoCT: X('Ir para o campo de treino', 'Go to the training pitch', 'Ir al campo de entrenamiento', 'Vai al campo di allenamento', 'Aller au terrain d’entraînement'),
    ctSemCampo: X('O campo está em manutenção agora. Tenta daqui a pouco.', 'The pitch is under maintenance right now. Try again in a bit.', 'El campo está en mantenimiento ahora. Inténtalo en un rato.', 'Il campo è in manutenzione adesso. Riprova tra poco.', 'Le terrain est en maintenance. Réessaie dans un moment.'),
    ctReservado: X('RESERVADO', 'RESERVED', 'RESERVADO', 'RISERVATO', 'RÉSERVÉ'),
    ctTrofeus: X('Estante de troféus', 'Trophy cabinet', 'Vitrina de trofeos', 'Bacheca dei trofei', 'Vitrine des trophées'),
    ctTrofeusTxt: X('{0} taça(s) do {1} na estante, com o porta-retrato do elenco campeão em cima. Ainda tem espaço para mais.', '{0} trophy(ies) of {1} on the shelf, with the champion squad’s photo on top. There is still room for more.', '{0} copa(s) del {1} en la vitrina, con la foto del plantel campeón encima. Todavía queda espacio.', '{0} coppa(e) del {1} in bacheca, con la foto della squadra campione sopra. C’è ancora spazio.', '{0} trophée(s) du {1} dans la vitrine, avec la photo de l’effectif champion au-dessus. Il reste de la place.'),
    pMassa: X('Massa ao molho da casa (pesada)', 'House pasta (heavy)', 'Pasta con salsa de la casa (pesada)', 'Pasta della casa (pesante)', 'Pâtes maison (lourd)'),
    pPeixe: X('Peixe na brasa com arroz (saudável)', 'Char-grilled fish with rice (healthy)', 'Pescado a la brasa con arroz (saludable)', 'Pesce alla brace con riso (sano)', 'Poisson grillé au riz (sain)'),
    pBurger: X('Hambúrguer duplo com fritas (pesado)', 'Double burger with fries (heavy)', 'Hamburguesa doble con papas (pesada)', 'Doppio hamburger con patatine (pesante)', 'Double burger avec frites (lourd)'),
    // lojas
    atend: X('Falar com o atendente', 'Talk to the clerk', 'Hablar con el encargado', 'Parla con l’addetto', 'Parler au vendeur'),
    acadQ: X('Treino avulso: {0} fakes. O que treinar?', 'Single session: {0} fakes. What to train?', 'Sesión suelta: {0} fakes. ¿Qué entrenar?', 'Seduta singola: {0} fakes. Cosa allenare?', 'Séance à l’unité : {0} fakes. Quoi travailler ?'),
    lojaQ: X('Peças de grife (você tem {0} fakes)', 'Designer pieces (you have {0} fakes)', 'Prendas de marca (tienes {0} fakes)', 'Capi firmati (hai {0} fakes)', 'Pièces de créateur (tu as {0} fakes)'),
    lojaTem: X('já é sua', 'already yours', 'ya es tuya', 'è già tua', 'déjà à toi'), lojaOk: X('Compra feita: {0}. Estilo de quem joga a primeira divisão.', 'Purchase done: {0}. First-division style.', 'Compra hecha: {0}. Estilo de primera división.', 'Acquisto fatto: {0}. Stile da prima divisione.', 'Achat effectué : {0}. Le style de la première division.'),
    g1: X('Jaqueta Maré Alta', 'Maré Alta jacket', 'Chaqueta Maré Alta', 'Giacca Maré Alta', 'Veste Maré Alta'), g2: X('Tênis Passo Largo', 'Passo Largo sneakers', 'Zapatillas Passo Largo', 'Sneakers Passo Largo', 'Baskets Passo Largo'),
    g3: X('Relógio Ponteiro de Ouro', 'Ponteiro de Ouro watch', 'Reloj Ponteiro de Ouro', 'Orologio Ponteiro de Ouro', 'Montre Ponteiro de Ouro'), g4: X('Terno Sob Medida', 'Tailored suit', 'Traje a medida', 'Abito su misura', 'Costume sur mesure'),
    salaoQ: X('O que vai ser hoje? (você tem {0} fakes)', 'What will it be today? (you have {0} fakes)', '¿Qué va a ser hoy? (tienes {0} fakes)', 'Cosa facciamo oggi? (hai {0} fakes)', 'Ce sera quoi aujourd’hui ? (tu as {0} fakes)'),
    s1: X('Lavar e hidratar', 'Wash and condition', 'Lavar e hidratar', 'Lavaggio e trattamento', 'Shampoing et soin'), s2: X('Dia de spa completo', 'Full spa day', 'Día de spa completo', 'Giornata spa completa', 'Journée spa complète'),
    salaoOk: X('Você saiu do salão se sentindo outra pessoa.', 'You left the salon feeling like a new person.', 'Saliste del salón sintiéndote otra persona.', 'Esci dal salone come una persona nuova.', 'Tu sors du salon en te sentant une autre personne.'),
    // veículos
    concQ: X('Concessionária (você tem {0} fakes)', 'Dealership (you have {0} fakes)', 'Concesionaria (tienes {0} fakes)', 'Concessionaria (hai {0} fakes)', 'Concessionnaire (tu as {0} fakes)'),
    cvM1: X('A chave da {0}. O capacete vai junto, e ele não é enfeite.', 'The keys to the {0}. The helmet comes with it, and it’s not for show.', 'La llave de la {0}. El casco va incluido, y no es de adorno.', 'La chiave della {0}. Il casco è compreso, e non è un soprammobile.', 'La clé de la {0}. Le casque est fourni, et ce n’est pas une déco.'), cvM2: X('{0} na mão! Primeira volta devagar, que ela ainda não te conhece.', 'The {0} is yours! Take the first ride slow, it doesn’t know you yet.', '¡{0} en mano! La primera vuelta despacio, que todavía no te conoce.', '{0} consegnata! Il primo giro piano, ancora non ti conosce.', '{0} livrée ! Premier tour en douceur, elle ne te connaît pas encore.'),
    cvC1: X('{0} com o tanque cheio e o banco no seu lugar. Boa viagem!', '{0}, full tank and the seat set just for you. Have a good trip!', '{0} con el tanque lleno y el asiento a tu medida. ¡Buen viaje!', '{0} col pieno e il sedile su misura. Buon viaggio!', '{0}, plein fait et siège réglé pour toi. Bonne route !'), cvC2: X('Assina aqui, aqui e aqui. Pronto: {0}, com cheirinho de novo e tudo.', 'Sign here, here and here. Done: one {0}, new-car smell included.', 'Firma aquí, aquí y aquí. Listo: {0}, con olor a nuevo y todo.', 'Firma qui, qui e qui. Fatto: {0}, profumo di nuovo compreso.', 'Signe ici, ici et ici. Voilà : {0}, odeur de neuf comprise.'),
    cvA1: X('Trabalho aqui há onze anos e só tinha visto o {0} sair pela porta uma vez. Era o dono.', 'Eleven years here and I’d only seen a {0} leave through that door once. It was the owner.', 'Once años aquí y solo había visto salir un {0} por esa puerta una vez. Era el dueño.', 'Undici anni qui e una {0} l’avevo vista uscire da quella porta una volta sola. Era il titolare.', 'Onze ans ici et je n’avais vu une {0} passer cette porte qu’une fois. C’était le patron.'), cvA2: X('{0}! Vou sentir falta de passar o pano nele toda manhã. Cuida bem.', 'The {0}! I’ll miss polishing it every morning. Take good care of it.', '¡{0}! Voy a extrañar pasarle el paño cada mañana. Cuídalo bien.', '{0}! Mi mancherà lucidarla ogni mattina. Trattala bene.', '{0} ! Ça va me manquer de la lustrer chaque matin. Prends-en soin.'),
    vMoto: X('moto', 'motorcycle', 'moto', 'moto', 'moto'), vCarro: X('carro', 'car', 'auto', 'auto', 'voiture'),
    vLinha: X('{0} · {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}'),
    vUsando: X('em uso', 'in use', 'en uso', 'in uso', 'en service'), vSeu: X('na garagem', 'in the garage', 'en el garaje', 'in garage', 'au garage'),
    vOpQ: X('{0}: o que fazer?', '{0}: what to do?', '{0}: ¿qué hacer?', '{0}: cosa fare?', '{0} : que faire ?'), vComprar: X('Comprar por {0} fakes', 'Buy for {0} fakes', 'Comprar por {0} fakes', 'Compra per {0} fakes', 'Acheter pour {0} fakes'),
    vUsar: X('Usar este', 'Use this one', 'Usar este', 'Usa questo', 'Utiliser celui-ci'), vPintar: X('Pintar por {0} fakes', 'Repaint for {0} fakes', 'Pintar por {0} fakes', 'Riverniciare per {0} fakes', 'Repeindre pour {0} fakes'),
    vCor: X('Escolha a cor', 'Pick the color', 'Elige el color', 'Scegli il colore', 'Choisis la couleur'), vOk: X('{0} é seu! As viagens agora levam {1}.', '{0} is yours! Trips now take {1}.', '¡{0} es tuyo! Los viajes ahora tardan {1}.', '{0} è tuo! I viaggi ora durano {1}.', '{0} est à toi ! Les trajets prennent maintenant {1}.'),
    vPintou: X('Pintura nova. Ficou um espetáculo.', 'Fresh paint. Looks amazing.', 'Pintura nueva. Quedó espectacular.', 'Vernice nuova. Uno spettacolo.', 'Peinture neuve. Magnifique.'),
    // imóveis
    imobQ: X('Imobiliária (você tem {0} fakes)', 'Real estate agency (you have {0} fakes)', 'Inmobiliaria (tienes {0} fakes)', 'Agenzia immobiliare (hai {0} fakes)', 'Agence immobilière (tu as {0} fakes)'),
    iCasas: X('Casas para morar', 'Homes to live in', 'Casas para vivir', 'Case in cui vivere', 'Maisons où habiter'), iLotes: X('Imóveis para investir ({0} de 5)', 'Investment properties ({0} of 5)', 'Inmuebles para invertir ({0} de 5)', 'Immobili da investimento ({0} di 5)', 'Biens à investir ({0} sur 5)'),
    // (9.3.0) a visita do presidente à casa nova e o presente do quintal
    vpLeg: X('A casa nova, por dentro', 'Inside the new house', 'La casa nueva, por dentro', 'La casa nuova, dentro', 'La nouvelle maison, à l’intérieur'), vp1: X('Pode olhar tudo. O sofá é novo, a televisão é grande e a geladeira eu mandei encher.', 'Have a good look. The sofa’s new, the TV’s big and I had the fridge filled.', 'Míralo todo. El sofá es nuevo, la tele es grande y mandé llenar la heladera.', 'Guarda pure tutto. Il divano è nuovo, la tele è grande e il frigo l’ho fatto riempire.', 'Regarde bien tout. Le canapé est neuf, la télé est grande et j’ai fait remplir le frigo.'),
    vp2: X('Tem até pebolim. Aviso: eu perdi três partidas para o rapaz da mudança.', 'There’s even table football. Fair warning: I lost three games to the moving guy.', 'Hasta hay futbolín. Aviso: perdí tres partidas con el muchacho de la mudanza.', 'C’è perfino il calcio balilla. Ti avviso: ho perso tre partite contro quello dei traslochi.', 'Il y a même un baby-foot. Je te préviens : j’ai perdu trois parties contre le déménageur.'), vp3: X('E aqui fora é a minha parte preferida: churrasqueira, varal e um gol. Só este canto ficou vazio.', 'And out here is my favourite part: a grill, a clothesline and a goal. Only this corner is still empty.', 'Y aquí afuera está mi parte favorita: parrilla, tendedero y un arco. Solo este rincón quedó vacío.', 'E qui fuori c’è la mia parte preferita: barbecue, stendino e una porta. Solo quest’angolo è rimasto vuoto.', 'Et dehors, c’est mon coin préféré : barbecue, corde à linge et un but. Seul ce coin est resté vide.'),
    vp4: X('A casa quem escolheu fui eu. Este canto quem escolhe é você.', 'I chose the house. You choose what goes in this corner.', 'La casa la elegí yo. Este rincón lo eliges tú.', 'La casa l’ho scelta io. Quest’angolo lo scegli tu.', 'La maison, c’est moi qui l’ai choisie. Ce coin, c’est toi qui le choisis.'), vpT: X('O canto do quintal', 'The corner of the yard', 'El rincón del patio', 'L’angolo del giardino', 'Le coin du jardin'), vpQ: X('O presente é do clube e fica na casa para sempre.', 'It’s a gift from the club and it stays in the house for good.', 'El regalo es del club y se queda en la casa para siempre.', 'Il regalo è del club e resta nella casa per sempre.', 'C’est un cadeau du club, et il reste dans la maison pour toujours.'),
    vpO: [X('O banco de reservas antigo', 'The old substitutes’ bench', 'El viejo banco de suplentes', 'La vecchia panchina', 'L’ancien banc des remplaçants'), X('Uma rede nas cores do clube', 'A hammock in the club colours', 'Una hamaca con los colores del club', 'Un’amaca nei colori del club', 'Un hamac aux couleurs du club'), X('Um refletor do estádio velho', 'A floodlight from the old ground', 'Un reflector del estadio viejo', 'Un riflettore del vecchio stadio', 'Un projecteur de l’ancien stade')],
    vpR: [X('Sentou muita gente boa naquele banco, reclamando do técnico. Hoje mesmo ele está aqui.', 'A lot of good players sat on that bench, moaning about the coach. It’ll be here today.', 'En ese banco se sentó mucha gente buena, quejándose del técnico. Hoy mismo está aquí.', 'Su quella panchina si è seduta tanta gente brava, a lamentarsi del mister. Oggi stesso sarà qui.', 'Beaucoup de bons joueurs se sont assis sur ce banc en râlant contre l’entraîneur. Il sera là aujourd’hui.'), X('Descansar também é treino, diz a nossa preparadora. Eu mando trazer hoje.', 'Rest is training too, says our fitness coach. I’ll have it brought today.', 'Descansar también es entrenar, dice nuestra preparadora. Hoy mismo la mando traer.', 'Anche il riposo è allenamento, dice la nostra preparatrice. La faccio portare oggi.', 'Se reposer, c’est aussi s’entraîner, dit notre préparatrice. Je le fais livrer aujourd’hui.'), X('Aquele refletor viu o clube subir. Só não acende depois das dez, por causa da vizinha.', 'That floodlight saw the club go up. Just don’t switch it on after ten, because of the neighbour.', 'Ese reflector vio subir al club. Pero no lo prendas después de las diez, por la vecina.', 'Quel riflettore ha visto salire il club. Però non accenderlo dopo le dieci, per la vicina.', 'Ce projecteur a vu le club monter. Mais ne l’allume pas après dix heures, à cause de la voisine.')],
    vp5: X('Agora eu vou, antes que alguém me peça para lavar a louça. Bem-vindo à primeira divisão.|Agora eu vou, antes que alguém me peça para lavar a louça. Bem-vinda à primeira divisão.', 'I’m off, before someone asks me to do the dishes. Welcome to the top flight.', 'Me voy, antes de que alguien me pida lavar los platos. Bienvenido a primera.|Me voy, antes de que alguien me pida lavar los platos. Bienvenida a primera.', 'Vado, prima che qualcuno mi chieda di lavare i piatti. Benvenuto in prima divisione.|Vado, prima che qualcuno mi chieda di lavare i piatti. Benvenuta in prima divisione.', 'Je file, avant qu’on me demande de faire la vaisselle. Bienvenue en première division.'), vpD: X('No fim da tarde, o caminhão do clube entregou o presente.', 'By late afternoon, the club truck had delivered the gift.', 'Al caer la tarde, el camión del club entregó el regalo.', 'Nel tardo pomeriggio il camion del club ha consegnato il regalo.', 'En fin d’après-midi, le camion du club a livré le cadeau.'),
    vpU: [X('Do banco de reservas para o meu quintal. Este aqui eu não reclamo de esquentar.', 'From the subs’ bench to my yard. I won’t complain about warming this one.', 'Del banco de suplentes a mi patio. En este no me quejo de quedarme sentado.|Del banco de suplentes a mi patio. En este no me quejo de quedarme sentada.', 'Dalla panchina al mio giardino. Su questa non mi lamento di restare seduto.|Dalla panchina al mio giardino. Su questa non mi lamento di restare seduta.', 'Du banc des remplaçants à mon jardin. Celui-là, je veux bien le chauffer.'), X('Cinco minutos. Só cinco minutos.', 'Five minutes. Just five minutes.', 'Cinco minutos. Solo cinco minutos.', 'Cinque minuti. Solo cinque minuti.', 'Cinq minutes. Juste cinq minutes.'), X('Um jogo à noite, no meu quintal. Essa eu não tinha sonhado.', 'A night game in my own yard. I never dreamed that one.', 'Un partido de noche, en mi patio. Eso no lo había soñado.', 'Una partita in notturna, nel mio giardino. Questa non l’avevo sognata.', 'Un match en nocturne, dans mon jardin. Ça, je ne l’avais pas rêvé.')], refl: X('Acender ou apagar o refletor', 'Switch the floodlight on or off', 'Prender o apagar el reflector', 'Accendi o spegni il riflettore', 'Allumer ou éteindre le projecteur'),
    c0: X('Casa do clube', 'Club house', 'Casa del club', 'Casa del club', 'Maison du club'), c1: X('Apartamento no centro', 'Downtown apartment', 'Departamento en el centro', 'Appartamento in centro', 'Appartement au centre'),
    c2: X('Casa com quintal', 'House with a yard', 'Casa con patio', 'Casa con giardino', 'Maison avec jardin'), c3: X('Mini-mansão', 'Mini-mansion', 'Minimansión', 'Mini-villa', 'Mini-manoir'),
    cMora: X('você mora aqui', 'you live here', 'vives aquí', 'vivi qui', 'tu habites ici'), cOk: X('Mudança feita: agora você mora em: {0}.', 'Moved: you now live in: {0}.', 'Mudanza hecha: ahora vives en: {0}.', 'Trasloco fatto: ora vivi in: {0}.', 'Déménagement fait : tu habites maintenant : {0}.'),
    cMudar: X('Mudar para cá', 'Move here', 'Mudarse aquí', 'Trasferisciti qui', 'Emménager ici'),
    lotesTxt: X('Você tem {0} fakes. Escolha um ponto e o negócio que vai abrir nele.', 'You have {0} fakes. Pick a lot and the business you will open there.', 'Tienes {0} fakes. Elige un local y el negocio que vas a abrir.', 'Hai {0} fakes. Scegli un locale e l’attività che ci aprirai.', 'Tu as {0} fakes. Choisis un local et le commerce que tu vas y ouvrir.'),   // (8.1.1)
    loteN0: X('Loja de bairro', 'Neighborhood shop', 'Tienda de barrio', 'Negozio di quartiere', 'Boutique de quartier'), loteD0: X('Rua tranquila, aluguel baixo, clientela fiel.', 'Quiet street, low costs, loyal customers.', 'Calle tranquila, costos bajos, clientela fiel.', 'Via tranquilla, costi bassi, clienti fedeli.', 'Rue calme, peu de frais, clientèle fidèle.'),
    loteN1: X('Sala na avenida', 'Avenue unit', 'Local en la avenida', 'Locale sul viale', 'Local sur l’avenue'), loteD1: X('Muito movimento de dia e ponto de ônibus na porta.', 'Busy by day, with a bus stop at the door.', 'Mucho movimiento de día y parada de bus en la puerta.', 'Molto passaggio di giorno e fermata del bus davanti.', 'Beaucoup de passage le jour et un arrêt de bus devant.'),
    loteN2: X('Esquina do centro', 'Downtown corner', 'Esquina del centro', 'Angolo del centro', 'Angle du centre-ville'), loteD2: X('Duas vitrines, perto do metrô e dos escritórios.', 'Two shop windows, near the subway and offices.', 'Dos vitrinas, cerca del metro y las oficinas.', 'Due vetrine, vicino alla metro e agli uffici.', 'Deux vitrines, près du métro et des bureaux.'),
    loteN3: X('Galeria do shopping', 'Mall gallery', 'Galería del centro comercial', 'Galleria del centro commerciale', 'Galerie du centre commercial'), loteD3: X('Gente o dia inteiro e estacionamento coberto.', 'Crowds all day and covered parking.', 'Gente todo el día y estacionamiento techado.', 'Gente tutto il giorno e parcheggio coperto.', 'Du monde toute la journée et un parking couvert.'),
    loteN4: X('Prédio na orla', 'Seafront building', 'Edificio en la costanera', 'Palazzo sul lungomare', 'Immeuble en bord de mer'), loteD4: X('O ponto mais caro da cidade: turistas, vista e fila na porta.', 'The priciest spot in town: tourists, a view and a line at the door.', 'El lugar más caro de la ciudad: turistas, vista y fila en la puerta.', 'Il posto più caro della città: turisti, vista e fila alla porta.', 'L’adresse la plus chère de la ville : touristes, vue et file à la porte.'),
    loteSeu: X('Seu: {0}', 'Yours: {0}', 'Tuyo: {0}', 'Tuo: {0}', 'À toi : {0}'), lotePreco: X('Preço', 'Price', 'Precio', 'Prezzo', 'Prix'), loteRendeC: X('Rende', 'Yields', 'Rinde', 'Rende', 'Rapporte'),
    fakesSem: X('{0}/semana', '{0}/week', '{0}/semana', '{0}/settimana', '{0}/semaine'),
    lote: X('Ponto comercial {0}', 'Commercial lot {0}', 'Local comercial {0}', 'Locale commerciale {0}', 'Local commercial {0}'), loteRende: X('rende cerca de {0} fakes por semana', 'yields about {0} fakes a week', 'rinde unos {0} fakes por semana', 'rende circa {0} fakes a settimana', 'rapporte environ {0} fakes par semaine'),
    negQ: X('O que você vai montar neste ponto?', 'What will you build on this lot?', '¿Qué vas a montar en este local?', 'Cosa apri in questo locale?', 'Que vas-tu ouvrir dans ce local ?'),
    n1: X('Lanchonete', 'Snack bar', 'Cafetería', 'Tavola calda', 'Snack-bar'), n2: X('Loja de roupas', 'Clothing store', 'Tienda de ropa', 'Negozio di abbigliamento', 'Boutique de vêtements'), n3: X('Academia', 'Gym', 'Gimnasio', 'Palestra', 'Salle de sport'),
    n4: X('Estacionamento', 'Parking lot', 'Estacionamiento', 'Parcheggio', 'Parking'), n5: X('Mercadinho', 'Grocery store', 'Minimercado', 'Minimarket', 'Supérette'),
    iGerir: X('Meus imóveis: gerenciar', 'My properties: manage', 'Mis inmuebles: gestionar', 'I miei immobili: gestire', 'Mes biens : gérer'),
    iPresente: X('Um presente para {0}', 'A gift for {0}', 'Un regalo para {0}', 'Un regalo per {0}', 'Un cadeau pour {0}'),
    nPar: X('{0} (para {1})', '{0} (for {1})', '{0} (para {1})', '{0} (per {1})', '{0} (pour {1})'),
    npLucia: X('Cafeteria com confeitaria', 'Café with pastry shop', 'Cafetería con pastelería', 'Caffetteria con pasticceria', 'Café-pâtisserie'), npCarla: X('Pizzaria', 'Pizzeria', 'Pizzería', 'Pizzeria', 'Pizzeria'), npCadu: X('Mercado', 'Market', 'Mercado', 'Market', 'Marché'),   /* (8.0.11) o Cadu ganha um mercado */
    npVioleta: X('Estúdio de tatuagem', 'Tattoo studio', 'Estudio de tatuajes', 'Studio di tatuaggi', 'Studio de tatouage'), npIndigo: X('Loja de alta moda', 'Luxury fashion house', 'Casa de alta costura', 'Boutique di alta moda', 'Maison de haute couture'), npBreno: X('Escola de finanças', 'Finance school', 'Escuela de finanzas', 'Scuola di finanza', 'École de finances'),   // (8.4.22) o estúdio da Violeta, a casa de alta moda do Índigo e a escola do Breno
    npJoao: X('Bar esportivo com estúdio de rádio', 'Sports bar with a radio studio', 'Bar deportivo con estudio de radio', 'Bar sportivo con studio radio', 'Bar sportif avec studio radio'), npRosa: X('Clínica de cuidados', 'Care clinic', 'Clínica de cuidados', 'Clinica di cura', 'Clinique de soins'), npJulia: X('Escolinha de futebol', 'Football school', 'Escuelita de fútbol', 'Scuola calcio', 'École de football'),
    loteOk: X('Negócio montado: {0}. A renda cai na sua conta toda semana.', 'Business set up: {0}. The income lands in your account every week.', 'Negocio montado: {0}. La renta cae en tu cuenta cada semana.', 'Attività avviata: {0}. La rendita arriva sul conto ogni settimana.', 'Commerce ouvert : {0}. Le revenu arrive sur ton compte chaque semaine.'),
    renda: X('Renda dos imóveis desta semana: {0} fakes.', 'This week’s property income: {0} fakes.', 'Renta de los inmuebles de esta semana: {0} fakes.', 'Rendita degli immobili di questa settimana: {0} fakes.', 'Revenus immobiliers de la semaine : {0} fakes.'),
    par1: X('Eu tenho uma coisa para te contar... Comprei um ponto na cidade. É seu.', 'I have something to tell you... I bought a place in town. It’s yours.', 'Tengo algo que contarte... Compré un local en la ciudad. Es tuyo.', 'Devo dirti una cosa... Ho comprato un locale in città. È tuo.', 'J’ai quelque chose à te dire... J’ai acheté un local en ville. Il est à toi.'),
    par2: X('O quê?! Meu? Um lugar só meu... Eu nem sei o que dizer. Eu sonhei com isso a vida inteira!', 'What?! Mine? A place of my own... I don’t even know what to say. I’ve dreamed of this my whole life!', '¡¿Qué?! ¿Mío? Un lugar solo mío... No sé ni qué decir. ¡Soñé con esto toda la vida!', 'Cosa?! Mio? Un posto tutto mio... Non so nemmeno cosa dire. L’ho sognato per tutta la vita!', 'Quoi ?! À moi ? Un endroit rien qu’à moi... Je ne sais même pas quoi dire. J’en ai rêvé toute ma vie !'),
    par3: X('Vem cá! Eu nem acredito. Eu vou fazer dar certo, você vai ver.', 'Come here! I can’t believe it. I’ll make it work, you’ll see.', '¡Ven aquí! No lo puedo creer. Voy a hacer que funcione, ya verás.', 'Vieni qui! Non ci credo. Lo farò funzionare, vedrai.', 'Viens là ! Je n’y crois pas. Je vais réussir, tu verras.'),
    // patrocínio
    pat1: X('Proposta de patrocínio', 'Sponsorship offer', 'Propuesta de patrocinio', 'Proposta di sponsorizzazione', 'Offre de sponsoring'),
    pat2: X('A {0} quer patrocinar você até o fim da temporada: +{1} fakes por gol e +{2} por assistência. O logo vai na sua camisa.', '{0} wants to sponsor you until the end of the season: +{1} fakes per goal and +{2} per assist. The logo goes on your shirt.', '{0} quiere patrocinarte hasta el final de la temporada: +{1} fakes por gol y +{2} por asistencia. El logo va en tu camiseta.', '{0} vuole sponsorizzarti fino a fine stagione: +{1} fakes a gol e +{2} ad assist. Il logo va sulla tua maglia.', '{0} veut te sponsoriser jusqu’à la fin de la saison : +{1} fakes par but et +{2} par passe décisive. Le logo va sur ton maillot.'),
    // (8.0.26) a barra compacta e o cartão do patrocínio (multa para cancelar)
    curJogo: X('Jogo: {0}', 'Match: {0}', 'Partido: {0}', 'Partita: {0}', 'Match : {0}'), curSem: X('Sem jogo', 'No match', 'Sin partido', 'Nessuna partita', 'Pas de match'),
    curHoje: X('hoje, {0}', 'today, {0}', 'hoy, {0}', 'oggi, {0}', 'aujourd’hui, {0}'), curAv: X('+1 dia', '+1 day', '+1 día', '+1 giorno', '+1 jour'), curPj: X('Ir ao jogo', 'To match', 'Al partido', 'Alla partita', 'Au match'),
    patInfo: X('Paga +{0} fakes por gol e +{1} por assistência. O logo vai na sua camisa.\nContrato até {2} (faltam {3} dias).\nJá recebido com o patrocínio: {4} fakes.\n\nCancelar antes do fim custa uma multa: {5} fakes hoje. Ela cai conforme o fim do contrato chega, mas nunca some.',
      'Pays +{0} fakes per goal and +{1} per assist. The logo goes on your shirt.\nContract until {2} ({3} days left).\nReceived from the sponsorship so far: {4} fakes.\n\nCancelling before the end costs a penalty: {5} fakes today. It goes down as the end of the contract gets closer, but never disappears.',
      'Paga +{0} fakes por gol y +{1} por asistencia. El logo va en tu camiseta.\nContrato hasta {2} (faltan {3} días).\nYa recibido del patrocinio: {4} fakes.\n\nCancelar antes del final cuesta una multa: {5} fakes hoy. Baja a medida que se acerca el final del contrato, pero nunca desaparece.',
      'Paga +{0} fakes per gol e +{1} per assist. Il logo va sulla tua maglia.\nContratto fino al {2} (mancano {3} giorni).\nGià ricevuto dalla sponsorizzazione: {4} fakes.\n\nAnnullare prima della fine costa una penale: {5} fakes oggi. Scende man mano che si avvicina la fine del contratto, ma non sparisce mai.',
      'Paie +{0} fakes par but et +{1} par passe décisive. Le logo va sur ton maillot.\nContrat jusqu’au {2} (encore {3} jours).\nDéjà reçu grâce au sponsoring : {4} fakes.\n\nAnnuler avant la fin coûte une pénalité : {5} fakes aujourd’hui. Elle baisse à mesure que la fin du contrat approche, mais ne disparaît jamais.'),
    patCancelar: X('Cancelar o patrocínio', 'Cancel the sponsorship', 'Cancelar el patrocinio', 'Annulla la sponsorizzazione', 'Annuler le sponsoring'), patFechar: X('Fechar', 'Close', 'Cerrar', 'Chiudi', 'Fermer'),
    patConf: X('Cancelar o patrocínio da {0}? Você paga {1} fakes de multa agora e o logo sai da sua camisa.', 'Cancel the {0} sponsorship? You pay a {1} fakes penalty now and the logo comes off your shirt.', '¿Cancelar el patrocinio de {0}? Pagas {1} fakes de multa ahora y el logo sale de tu camiseta.', 'Annullare la sponsorizzazione di {0}? Paghi ora {1} fakes di penale e il logo esce dalla tua maglia.', 'Annuler le sponsoring de {0} ? Tu paies {1} fakes de pénalité maintenant et le logo quitte ton maillot.'),
    patConfSim: X('Pagar a multa e cancelar', 'Pay the penalty and cancel', 'Pagar la multa y cancelar', 'Paga la penale e annulla', 'Payer la pénalité et annuler'), patVoltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'),
    patFeito: X('Patrocínio cancelado. A {0} recebeu a multa de {1} fakes.', 'Sponsorship cancelled. {0} received the {1} fakes penalty.', 'Patrocinio cancelado. {0} recibió la multa de {1} fakes.', 'Sponsorizzazione annullata. {0} ha ricevuto la penale di {1} fakes.', 'Sponsoring annulé. {0} a reçu la pénalité de {1} fakes.'),
    cineTxt: X('O Herick paga para você ver os filmes (anúncios): 200 fakes no pequeno e 500 no grande.', 'Herick pays you to watch the movies (ads): 200 fakes for the short one and 500 for the long one.', 'Herick te paga por ver las películas (anuncios): 200 fakes la corta y 500 la larga.', 'Herick ti paga per guardare i film (pubblicità): 200 fakes il corto e 500 il lungo.', 'Herick te paie pour regarder les films (pubs) : 200 fakes le court et 500 le long.'),
    patSim: X('Aceitar', 'Accept', 'Aceptar', 'Accetta', 'Accepter'), patNao: X('Recusar', 'Decline', 'Rechazar', 'Rifiuta', 'Refuser'), patLinha: X('Patrocínio: {0}', 'Sponsor: {0}', 'Patrocinio: {0}', 'Sponsor: {0}', 'Sponsor : {0}'),
    // férias
    fer1: X('Férias!', 'Vacation!', '¡Vacaciones!', 'Vacanze!', 'Vacances !'), fer2: X('A temporada acabou. Você tem {0}. Como vão ser as férias?', 'The season is over. You are {0}. How will you spend your vacation?', 'La temporada terminó. Tienes {0}. ¿Cómo serán las vacaciones?', 'La stagione è finita. Hai {0}. Come passerai le vacanze?', 'La saison est finie. Tu as {0}. Comment vas-tu passer tes vacances ?'),
    fPraia: X('Uma semana na praia', 'A week at the beach', 'Una semana en la playa', 'Una settimana al mare', 'Une semaine à la plage'), fPesca: X('Pescaria no interior', 'Fishing trip in the countryside', 'Pesca en el interior', 'Pesca in campagna', 'Partie de pêche à la campagne'),
    fCasa: X('Descansar em casa', 'Rest at home', 'Descansar en casa', 'Riposare a casa', 'Se reposer à la maison'), fDois: X('Viagem a dois com {0}', 'A trip for two with {0}', 'Viaje en pareja con {0}', 'Viaggio in due con {0}', 'Voyage à deux avec {0}'),
    ferOk: X('Férias registradas: {0}. (As cenas e os minigames das férias chegam numa próxima versão.)', 'Vacation saved: {0}. (Vacation scenes and minigames arrive in a future version.)', 'Vacaciones registradas: {0}. (Las escenas y minijuegos llegan en una próxima versión.)', 'Vacanze registrate: {0}. (Scene e minigiochi arrivano in una prossima versione.)', 'Vacances enregistrées : {0}. (Les scènes et mini-jeux arrivent dans une prochaine version.)'),
    // a cidadezinha
    vilaQ: X('Passar o dia na cidadezinha? Você volta para a cidade grande à noite ou pelo ponto de ônibus.', 'Spend the day in your hometown? You return to the big city at night or from the bus stop.', '¿Pasar el día en el pueblo? Vuelves a la ciudad grande por la noche o desde la parada.', 'Passare la giornata nel paesino? Torni nella grande città la sera o dalla fermata.', 'Passer la journée dans la petite ville ? Tu reviens dans la grande ville le soir ou depuis l’arrêt de bus.'),
    // (8.0.3) o botão da cidadezinha (fora da ilha, na borda esquerda) e os motivos do bloqueio
    parTrab: X('{0} está no trabalho ({1}) e volta às {2}.', '{0} is at work ({1}) and gets back at {2}.', '{0} está en el trabajo ({1}) y vuelve a las {2}.', '{0} è al lavoro ({1}) e torna alle {2}.', '{0} est au travail ({1}) et rentre à {2}.'),   // (8.0.15)
    vilaIr: X('Ir para a cidadezinha', 'Go to your hometown', 'Ir al pueblo', 'Vai al paesino', 'Aller à la petite ville'),
    vilaC1: X('Dia de jogo', 'Match day', 'Día de partido', 'Giorno di gara', 'Jour de match'), vilaC2: X('Véspera de jogo', 'Day before a match', 'Víspera de partido', 'Vigilia di gara', 'Veille de match'), vilaC3: X('Último ônibus: 19h', 'Last bus: 7 pm', 'Último autobús: 19 h', 'Ultimo autobus: 19', 'Dernier bus : 19 h'),
    vilaVoltaQ: X('Pegar o ônibus de volta para a cidade grande? A visita acaba aqui.', 'Take the bus back to the big city? The visit ends here.', '¿Tomar el autobús de vuelta a la ciudad grande? La visita termina aquí.', 'Prendere l’autobus per tornare nella grande città? La visita finisce qui.', 'Prendre le bus du retour vers la grande ville ? La visite s’arrête ici.'),
    vilaPais0: X('Você não conhece ninguém na cidadezinha. A sua história é aqui.', 'You don’t know anyone in the little town. Your story is here.', 'No conoces a nadie en el pueblito. Tu historia está aquí.', 'Non conosci nessuno nel paesino. La tua storia è qui.', 'Tu ne connais personne dans la petite ville. Ton histoire est ici.'), vilaC6: X('Ninguém lá', 'Nobody there', 'Nadie allá', 'Nessuno lì', 'Personne là-bas'),
    vilaPais: X('A cidadezinha é a história de {0}. A sua começa aqui.', 'The little town is {0}’s story. Yours starts here.', 'El pueblito es la historia de {0}. La tuya empieza aquí.', 'Il paesino è la storia di {0}. La tua comincia qui.', 'La petite ville, c’est l’histoire de {0}. La tienne commence ici.'), vilaC5: X('A história de {0}', '{0}’s story', 'La historia de {0}', 'La storia di {0}', 'L’histoire de {0}'),
    vilaFora: X('Você mora fora do Brasil agora: a cidadezinha fica longe demais para ir de ônibus.', 'You live outside Brazil now: your hometown is too far to go by bus.', 'Ahora vives fuera de Brasil: el pueblo queda demasiado lejos para ir en autobús.', 'Ora vivi fuori dal Brasile: il paesino è troppo lontano per andarci in autobus.', 'Tu vis hors du Brésil maintenant : la petite ville est trop loin pour y aller en bus.'), vilaC4: X('Longe demais', 'Too far', 'Muy lejos', 'Troppo lontano', 'Trop loin'),   // (8.0.29)
    vilaNao: X('Hoje não dá', 'Not today', 'Hoy no se puede', 'Oggi no', 'Pas aujourd’hui'), vilaPq: X('Por quê?', 'Why?', '¿Por qué?', 'Perché?', 'Pourquoi ?'),
    vilaJogo: X('Hoje tem jogo às {0}. Em dia de jogo o clube não libera viagem.', 'There is a match today at {0}. On match days the club does not allow trips.', 'Hoy hay partido a las {0}. En día de partido el club no permite viajes.', 'Oggi c’è la partita alle {0}. Nei giorni di gara il club non permette viaggi.', 'Il y a match aujourd’hui à {0}. Les jours de match, le club n’autorise pas les voyages.'),
    vilaVespera: X('Amanhã tem jogo: hoje é dia de treino no CT e o clube não libera viagem.', 'There is a match tomorrow: today is a training day and the club does not allow trips.', 'Mañana hay partido: hoy es día de entrenamiento y el club no permite viajes.', 'Domani c’è la partita: oggi è giorno di allenamento e il club non permette viaggi.', 'Il y a match demain : aujourd’hui c’est jour d’entraînement et le club n’autorise pas les voyages.'),
    vilaTarde: X('O último ônibus para a cidadezinha sai às 19h. Vá amanhã, mais cedo.', 'The last bus to your hometown leaves at 7 pm. Go tomorrow, earlier.', 'El último autobús al pueblo sale a las 19 h. Ve mañana, más temprano.', 'L’ultimo autobus per il paesino parte alle 19. Vai domani, più presto.', 'Le dernier bus pour la petite ville part à 19 h. Vas-y demain, plus tôt.'),
    vilaVolta: X('Voltar para a cidade grande', 'Return to the big city', 'Volver a la ciudad grande', 'Torna nella grande città', 'Retourner dans la grande ville'),
    // os torcedores
    fa1: X('{0}! {0}! Olha pra cá!', '{0}! {0}! Look over here!', '¡{0}! ¡{0}! ¡Mira para acá!', '{0}! {0}! Guarda qui!', '{0} ! {0} ! Regarde par ici !'), fa2: X('Faz um gol pra mim hoje, {0}!', 'Score one for me today, {0}!', '¡Haz un gol para mí hoy, {0}!', 'Fai un gol per me oggi, {0}!', 'Marque pour moi aujourd’hui, {0} !'),
    fa3: X('Meu filho só quer a camisa com o seu nome!', 'My kid only wants the shirt with your name!', '¡Mi hijo solo quiere la camiseta con tu nombre!', 'Mio figlio vuole solo la maglia con il tuo nome!', 'Mon fils ne veut que le maillot à ton nom !'), fa4: X('Eu vim de longe só pra te ver jogar!', 'I came a long way just to watch you play!', '¡Vine de lejos solo para verte jugar!', 'Sono venuto da lontano solo per vederti giocare!', 'Je suis venu de loin juste pour te voir jouer !'),
    plVai: X('VAI, {0}!', 'GO, {0}!', '¡VAMOS, {0}!', 'FORZA, {0}!', 'ALLEZ, {0} !'), plCraque: X('CRAQUE!', 'SUPERSTAR!', '¡CRACK!', 'FUORICLASSE!', 'CRACK !'), plBilh: X('BILHETERIA', 'TICKETS', 'BOLETERÍA', 'BIGLIETTERIA', 'BILLETTERIE'), plDeleg: X('ENTRADA DAS DELEGAÇÕES', 'TEAM ENTRANCE', 'ENTRADA DE DELEGACIONES', 'INGRESSO SQUADRE', 'ENTRÉE DES ÉQUIPES'),
    fa5: X('Tira uma foto comigo, {0}? Só uma!', 'Take a picture with me, {0}? Just one!', '¿Te sacas una foto conmigo, {0}? ¡Solo una!', 'Fai una foto con me, {0}? Solo una!', 'Tu fais une photo avec moi, {0} ? Juste une !'),
    fa6: X('Minha plaquinha ficou bonita? Fiz ontem à noite!', 'Does my sign look good? I made it last night!', '¿Te gusta mi cartelito? ¡Lo hice anoche!', 'Ti piace il mio cartello? L’ho fatto ieri sera!', 'Elle est jolie, ma pancarte ? Je l’ai faite hier soir !'),
    fa7: X('A arquibancada inteira vai gritar o seu nome hoje!', 'The whole stand is going to chant your name today!', '¡Toda la tribuna va a gritar tu nombre hoy!', 'Tutta la curva oggi canterà il tuo nome!', 'Toute la tribune va scander ton nom aujourd’hui !'),
    jg1: X('Valeu, gente! Hoje é por vocês!', 'Thanks, everyone! Today is for you!', '¡Gracias, gente! ¡Hoy es por ustedes!', 'Grazie a tutti! Oggi è per voi!', 'Merci, tout le monde ! Aujourd’hui, c’est pour vous !'),
    jg2: X('Que plaquinha linda! Vou fazer um gol pra ela!', 'What a great sign! I’ll score one for it!', '¡Qué cartelito más lindo! ¡Voy a hacer un gol por él!', 'Che bel cartello! Faccio un gol per lui!', 'Quelle belle pancarte ! Je vais marquer pour elle !'),
    jg3: X('Gritem bastante, que lá dentro dá pra ouvir!', 'Shout loud, we can hear it from inside!', '¡Griten fuerte, que desde adentro se escucha!', 'Urlate forte, da dentro si sente!', 'Criez fort, on vous entend de l’intérieur !'),
    torcida: X('Torcedor', 'Fan', 'Hincha', 'Tifoso', 'Supporter'), chegada: X('Na chegada ao estádio...', 'Arriving at the stadium...', 'Llegando al estadio...', 'All’arrivo allo stadio...', 'À l’arrivée au stade...'),
  };
  // o que quem mora junto fala em casa: [condição, fala] ('m' manhã, 'n' noite, 'j' dia de jogo, 'x' qualquer hora)
  const FALAS_PAR = [
    ['m', X('Bom dia! Fiz café. Hoje tem treino, né? Vai lá e arrebenta.', 'Good morning! I made coffee. Training today, right? Go smash it.', '¡Buen día! Hice café. Hoy hay entrenamiento, ¿no? Ve y rómpela.', 'Buongiorno! Ho fatto il caffè. Oggi allenamento, vero? Vai e spacca.', 'Bonjour ! J’ai fait du café. Entraînement aujourd’hui, non ? Vas-y, déchire tout.')],
    ['n', X('Chegou! Senta aqui, me conta como foi o dia.', 'You’re home! Sit here, tell me about your day.', '¡Llegaste! Siéntate aquí, cuéntame cómo fue el día.', 'Sei a casa! Siediti qui, raccontami la giornata.', 'Te voilà ! Assieds-toi, raconte-moi ta journée.')],
    ['j', X('Dia de jogo! Eu vou estar torcendo daqui. Joga leve.', 'Match day! I’ll be cheering from here. Play loose.', '¡Día de partido! Voy a estar alentando desde aquí. Juega suelto.', 'Giorno di partita! Farò il tifo da qui. Gioca sciolto.', 'Jour de match ! Je te soutiens d’ici. Joue relâché.')],
    ['x', X('Essa cidade é enorme... mas com você aqui parece casa.', 'This city is huge... but with you here it feels like home.', 'Esta ciudad es enorme... pero contigo aquí parece casa.', 'Questa città è enorme... ma con te qui sembra casa.', 'Cette ville est immense... mais avec toi ici, on se sent chez soi.')],
    ['x', X('Às vezes dá saudade da cidadezinha. Sexta a gente vai lá?', 'Sometimes I miss our hometown. Shall we go on Friday?', 'A veces extraño el pueblo. ¿Vamos el viernes?', 'A volte mi manca il paesino. Ci andiamo venerdì?', 'Parfois la petite ville me manque. On y va vendredi ?')],
    ['x', X('Vi você no jornal de novo. Tá ficando famoso, hein?|Vi você no jornal de novo. Tá ficando famosa, hein?', 'Saw you in the paper again. Getting famous, huh?', 'Te vi en el diario otra vez. Te estás haciendo famoso, ¿eh?|Te vi en el diario otra vez. Te estás haciendo famosa, ¿eh?', 'Ti ho visto di nuovo sul giornale. Stai diventando famoso, eh?|Ti ho vista di nuovo sul giornale. Stai diventando famosa, eh?', 'Je t’ai encore vu dans le journal. Tu deviens célèbre, hein ?|Je t’ai encore vue dans le journal. Tu deviens célèbre, hein ?')],
  ];
  const FALAS_COLEGA = [
    X('Aqui a comida é por conta do clube. Come direito que o professor repara.', 'The food here is on the club. Eat right, the coach notices.', 'Aquí la comida la paga el club. Come bien, que el profe se fija.', 'Qui il cibo lo offre il club. Mangia bene, il mister se ne accorge.', 'Ici le repas est offert par le club. Mange bien, le coach le remarque.'),
    X('Lá no campo o nosso goleiro não perdoa. Bate com vontade.', 'Out on the pitch our keeper shows no mercy. Strike it hard.', 'Allá en el campo nuestro arquero no perdona. Pégale con ganas.', 'Là in campo il nostro portiere non perdona. Calcia forte.', 'Sur le terrain, notre gardien ne pardonne rien. Frappe fort.'),
    X('Depois do campo, chuveiro. Reunião com cheiro de treino ninguém merece.', 'After the pitch, shower. Nobody deserves a meeting smelling of training.', 'Después del campo, ducha. Nadie merece una reunión con olor a entrenamiento.', 'Dopo il campo, doccia. Nessuno merita una riunione che sa di allenamento.', 'Après le terrain, douche. Personne ne mérite une réunion qui sent l’entraînement.'),
    X('Bem-vindo ao time grande. Aqui o treino é puxado, mas a resenha é boa.|Bem-vinda ao time grande. Aqui o treino é puxado, mas a resenha é boa.', 'Welcome to the big club. Training is tough here, but the banter is good.', 'Bienvenido al equipo grande. Aquí se entrena duro, pero el ambiente es bueno.|Bienvenida al equipo grande. Aquí se entrena duro, pero el ambiente es bueno.', 'Benvenuto nel club grande. Qui ci si allena duro, ma il gruppo è bello.|Benvenuta nel club grande. Qui ci si allena duro, ma il gruppo è bello.', 'Bienvenue dans le grand club. Ici on s’entraîne dur, mais l’ambiance est bonne.'),
    X('O professor repara em quem fica depois do treino. Fica a dica.', 'The coach notices who stays after training. Just a tip.', 'El profe se fija en quién se queda después del entrenamiento. Ahí va el dato.', 'Il mister nota chi resta dopo l’allenamento. Un consiglio.', 'Le coach remarque ceux qui restent après l’entraînement. Un conseil.'),
    X('A lanchonete daqui salva: comida boa e não pesa no jogo.', 'The canteen here is a lifesaver: good food that doesn’t weigh you down.', 'La cafetería de aquí salva: buena comida y no pesa en el partido.', 'La mensa qui salva: cibo buono che non appesantisce.', 'La cantine d’ici sauve la mise : bonne bouffe, et ça ne pèse pas en match.'),
    X('Sábado o estádio lota. Você vai sentir o chão tremer.', 'On Saturday the stadium is packed. You’ll feel the ground shake.', 'El sábado el estadio se llena. Vas a sentir temblar el piso.', 'Sabato lo stadio è pieno. Sentirai tremare il terreno.', 'Samedi le stade est plein. Tu vas sentir le sol trembler.'),
  ];

  // ------------------------------------------------------------------ os números (o equilíbrio: um jogo no Brasileirão A paga uns 350 a 550 fakes)
  //   min = minutos de cada viagem com ele · forma: os parâmetros do modelo (comprimento, altura, o tipo da carroceria)
  //   (8.10.0, pedido do Herick) 12: entraram a Cabrita, a Nômade, a Coiote e o Barão nos vãos da escada de tempo (75, 55, 45 e 35 min); quem já tinha veículo não ficou mais lento. Os modelos: veiculos.js
  const VEICULOS = [
    { id: 'faisca', tipo: 'moto', nome: 'Faísca 50', min: 105, preco: 2000, forma: { L: 1.7, est: 'mob' }, cor: '#c8352b', desc: X('Pedala na subida e canta na descida. Vem com cestinha.', 'Pedal it uphill, let it sing downhill. Comes with a basket.', 'Se pedalea en la subida y canta en la bajada. Viene con canasta.', 'In salita si pedala, in discesa canta. Con cestino.', 'On pédale en montée, elle chante en descente. Panier inclus.') },
    { id: 'brisa', tipo: 'moto', nome: 'Scooter Brisa', min: 90, preco: 5000, forma: { L: 1.75, est: 'scooter' }, cor: '#3fb7b0', desc: X('Os pés no assoalho, o capacete no baú e ninguém com pressa.', 'Feet on the floorboard, helmet in the box, nobody in a hurry.', 'Los pies en el piso, el casco en el baúl y nadie con apuro.', 'Piedi sulla pedana, casco nel bauletto e nessuna fretta.', 'Les pieds à plat, le casque dans le coffre, et personne n’est pressé.') },
    { id: 'bolha', tipo: 'carro', nome: 'Bolha 1300', min: 80, preco: 12000, forma: { L: 3.5, est: 'redondo' }, cor: '#f2c230', desc: X('Redondo por fora, apertado por dentro e amado pela rua inteira.', 'Round outside, snug inside and loved by the whole street.', 'Redondo por fuera, apretado por dentro y querido por toda la calle.', 'Tondo fuori, stretto dentro e amato da tutta la via.', 'Ronde dehors, étroite dedans et aimée de toute la rue.') },
    { id: 'cabrita', tipo: 'moto', nome: 'Cabrita 190', min: 75, preco: 17000, forma: { L: 2.05, est: 'trail' }, cor: '#4f9a3f', desc: X('Sobe calçada, escada e barranco. Buraco para ela é diversão.', 'Climbs curbs, stairs and dirt banks. Potholes are its idea of fun.', 'Sube veredas, escaleras y barrancos. Un bache para ella es diversión.', 'Sale marciapiedi, scale e scarpate. Le buche la divertono.', 'Elle grimpe trottoirs, escaliers et talus. Un nid-de-poule l’amuse.') },
    { id: 'trovao', tipo: 'moto', nome: 'Trovão 300', min: 70, preco: 22000, forma: { L: 2.0, est: 'street' }, cor: '#1c1c1f', desc: X('Motor à mostra e ronco de respeito. A vizinhança já conhece.', 'Naked engine, serious rumble. The neighbors know it by ear.', 'Motor a la vista y un ronquido de respeto. El barrio ya la conoce.', 'Motore in vista e un rombo che si fa rispettare. Il vicinato la riconosce.', 'Moteur apparent, grondement respectable. Le quartier la reconnaît.') },
    { id: 'viela', tipo: 'carro', nome: 'Hatch Viela', min: 60, preco: 40000, forma: { L: 3.75, est: 'hatch' }, cor: '#2a64b8', desc: X('Cabe em qualquer vaga, até naquela que todo mundo desistiu.', 'Fits any parking spot, even the one everybody gave up on.', 'Entra en cualquier lugar, hasta en el que todos abandonaron.', 'Entra in ogni parcheggio, anche in quello che tutti hanno scartato.', 'Elle se gare partout, même là où tout le monde a renoncé.') },
    { id: 'nomade', tipo: 'carro', nome: 'Nômade 4x4', min: 55, preco: 55000, forma: { L: 4.2, est: 'suv' }, cor: '#e8742a', desc: X('Rack no teto, estepe atrás e barro até no retrovisor.', 'Roof rack, spare wheel on the back and mud up to the mirrors.', 'Portaequipaje, rueda de auxilio atrás y barro hasta en el espejo.', 'Portapacchi, ruota di scorta dietro e fango fino agli specchietti.', 'Galerie sur le toit, roue de secours derrière et de la boue jusqu’aux rétros.') },
    { id: 'serra', tipo: 'carro', nome: 'Picape Serra', min: 50, preco: 70000, forma: { L: 4.8, est: 'picape' }, cor: '#4f7a3f', desc: X('Leva a mudança, as bolas do treino e ainda sobra caçamba.', 'Hauls the move, the training balls and still has room in the bed.', 'Lleva la mudanza, las pelotas del entrenamiento y todavía sobra caja.', 'Porta il trasloco, i palloni e nel cassone resta ancora posto.', 'Elle transporte le déménagement, les ballons, et il reste de la place.') },
    { id: 'coiote', tipo: 'moto', nome: 'Coiote 1200', min: 45, preco: 95000, forma: { L: 2.35, est: 'custom' }, cor: '#7a4fb0', desc: X('Banco baixo, guidão alto e cromado para dar e vender.', 'Low seat, high bars and chrome for days.', 'Asiento bajo, manubrio alto y cromo para regalar.', 'Sella bassa, manubrio alto e cromature a volontà.', 'Selle basse, guidon haut et du chrome à revendre.') },
    { id: 'raio', tipo: 'moto', nome: 'Raio 1000 RR', min: 40, preco: 120000, forma: { L: 2.05, est: 'esportiva' }, cor: '#e8742a', desc: X('Feita para a pista. No trânsito, ela suspira.', 'Built for the track. In traffic, it sighs.', 'Hecha para la pista. En el tránsito, suspira.', 'Nata per la pista. Nel traffico, sospira.', 'Faite pour la piste. Dans les bouchons, elle soupire.') },
    { id: 'barao', tipo: 'carro', nome: 'Barão V8', min: 35, preco: 180000, forma: { L: 4.75, est: 'seda' }, cor: '#1c1c1f', desc: X('Couro, madeira e silêncio. Só o motor tem opinião.', 'Leather, wood and silence. Only the engine has opinions.', 'Cuero, madera y silencio. Solo el motor opina.', 'Pelle, legno e silenzio. Solo il motore dice la sua.', 'Cuir, bois et silence. Seul le moteur donne son avis.') },
    { id: 'cometa', tipo: 'carro', nome: 'Cometa GT', min: 30, preco: 250000, forma: { L: 4.35, est: 'esportivo' }, cor: '#c8202e', desc: X('Sem teto e sem modéstia. O mais rápido da cidade.', 'No roof, no modesty. The fastest thing in town.', 'Sin techo y sin modestia. El más rápido de la ciudad.', 'Senza tetto e senza modestia. La più veloce della città.', 'Sans toit et sans modestie. La plus rapide de la ville.') },
  ];
  const CORES_V = ['#c8202e', '#e8742a', '#f2c230', '#4f9a3f', '#3fb7b0', '#2a64b8', '#7a4fb0', '#e86a9a', '#f4f4f0', '#1c1c1f'];
  const MIN_SEM = 120, PINTAR = (v) => Math.max(150, Math.round(v.preco * 0.05 / 10) * 10);
  // (8.0.12) as quatro casas ficaram maiores (pedido do Herick: espaço para quem mora junto andar e ter a rotina dele): +1,5 m na largura e +1 m na fundura
  const CASAS = [{ k: 'c0', preco: 0, W: 10.5, D: 7.6 }, { k: 'c1', preco: 25000, W: 13, D: 8 }, { k: 'c2', preco: 60000, W: 15.5, D: 9 }, { k: 'c3', preco: 150000, W: 18.5, D: 10.4 }];
  const LOTES = [25000, 45000, 70000, 105000, 150000], RENDA_SEM = 0.022;   // (8.1.1, pedido do Herick) mais caros: o mais caro custa 150 mil (eram de 8 a 36 mil)      // o preço de cada ponto e quanto do preço ele rende por semana
  const NEGOCIOS = [['n1', 1.0], ['n2', 1.05], ['n3', 0.95], ['n4', 0.85], ['n5', 1.0]], NEG_PAR = { lucia: 'npLucia', carla: 'npCarla', cadu: 'npCadu', joao: 'npJoao', rosa: 'npRosa', julia: 'npJulia', violeta: 'npVioleta', indigo: 'npIndigo', breno: 'npBreno' }, K_PAR = 1.2;
  const PRATOS_REST = [['pPeixe', 85, 1], ['pSalada', 60, 1], ['pMassa', 55, 0], ['pBurger', 45, 0]], PRATOS_CT = [['pFrango', 0, 1], ['pSalada', 0, 1], ['pVitamina', 0, 1], ['pPeixe', 0, 1]];   // (8.0.2) o refeitório do CT é por conta do clube (o porte decide quantos pratos)
  const GRIFE = [['g1', 900], ['g2', 1400], ['g3', 4500], ['g4', 8000]], SALAO = [['s1', 150, 2], ['s2', 600, 6]];
  const PRECO_ACAD = 80, GANHO = 0.1, TREINOS_DIA = 3, H_FECHA = 22.5;
  const PARES = [['lucia', 'Lúcia', 'namorandoLucia'], ['julia', 'Júlia', 'namorandoJulia'], ['carla', 'Carla', 'namorandoCarla'], ['rosa', 'Rosa', 'namorandoRosa'], ['joao', 'João', 'namorandoJoao'], ['cadu', 'Cadu', 'namorandoCadu'], ['violeta', 'Violeta', 'namorandoVioleta'], ['indigo', 'Índigo', 'namorandoIndigo'], ['breno', 'Breno', 'namorandoBreno']];
  // as bandeiras (pixel art simples, 24 × 16)
  const FAIXAS = { FR: ['v', '#2a4fa8', '#f4f4f0', '#c8202e'], IT: ['v', '#1f8a4d', '#f4f4f0', '#c8202e'], DE: ['h', '#1c1c1f', '#c8202e', '#f2c230'], CO: ['h', '#f2c230', '#f2c230', '#2a4fa8', '#c8202e'], BO: ['h', '#c8202e', '#f2c230', '#1f8a4d'], ES: ['h', '#c8202e', '#f2c230', '#f2c230', '#c8202e'], AR: ['h', '#7ab8e8', '#f4f4f0', '#7ab8e8'] };
  function bandeira(g, p, w, h) {
    const F = FAIXAS[p];
    if (F) { const n = F.length - 1; for (let i = 0; i < n; i++) { g.fillStyle = F[i + 1]; if (F[0] === 'v') g.fillRect(Math.round(i * w / n), 0, Math.ceil(w / n), h); else g.fillRect(0, Math.round(i * h / n), w, Math.ceil(h / n)); } if (p === 'AR') { g.fillStyle = '#f2c230'; g.fillRect(w / 2 - 1, h / 2 - 1, 3, 3); } return; }
    if (p === 'EN') { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202e'; g.fillRect(w / 2 - 2, 0, 4, h); g.fillRect(0, h / 2 - 2, w, 4); return; }
    if (p === 'CL') { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#c8202e'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = '#2a4fa8'; g.fillRect(0, 0, w / 3, h / 2); g.fillStyle = '#f4f4f0'; g.fillRect(w / 6 - 1, h / 4 - 1, 3, 3); return; }
    g.fillStyle = '#1f8a4d'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w / 2, 2); g.lineTo(w - 3, h / 2); g.lineTo(w / 2, h - 2); g.lineTo(3, h / 2); g.fill(); g.fillStyle = '#2a4fa8'; g.beginPath(); g.arc(w / 2, h / 2, h / 4.2, 0, 7); g.fill();   // BR
  }

  const T_JOGO = (k) => T(k);                                            // (8.1.2) o T() do jogo; dentro do criar() ele passa pelos nomes do país (paisMetro.js)
  function criar(api) {
    // (8.1.2, pedido do Herick: os lugares mudam com o país) os nomes de lojas e de quem atende trocam aqui, num ponto só: vale para placa, cartão, conversa e balão
    const T = (k) => { const s = T_JOGO(k), P = M.pais; if (!P) return s; P.anotar(s, k); return P.nomes(s); };
    const S = api.S, dd = () => S().dados;
    const M = { zoom: 1, pan: { x: 0, z: 0 }, aberto: null, mapa: null, lugar: null, ocupado: false, tLento: 0, anim: [], temp: [], npcs: [], rotulos: [], hud: null, t: 0, tHud: 0 };
    const mt = () => { const d = dd(); const m = (d.metro = d.metro || {}); if (!m.veic) Object.assign(m, { ativa: !!m.ativa, casa: m.casa | 0, veic: {}, usa: null, imoveis: [], grife: [] }); return m; };
    const imAqui = (im) => { if (!im || !im.cidade) return true; const m = mt(), SBm = SB(), ck = (v) => (String(v).indexOf('|') >= 0 ? v : SBm && SBm.chaveCidade ? SBm.chaveCidade(v) : 'clube|' + v); return ck(im.cidade) === (m.cidadeK || (m.clube ? ck(m.clube) : '')); };   // (8.0.29) o imóvel é da cidade onde mora? (saves antigos guardavam a chave do clube)
    const SB = () => { const s = api.serieb(); return s && s.metro ? s.metro : null; };
    const info = () => { try { return SB() ? SB().info() : null; } catch (e) { return null; } };
    const K = () => { const c = api.casasMod(); return c && c.kit ? c.kit : null; };
    const fx = (s) => { if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } return s; };
    const t = (k, ...a) => { let s = fx(T(k)); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
    const hh = (h) => api.fmtHora(h);
    const dur = (min) => (min >= 60 ? Math.floor(min / 60) + 'h' + (min % 60 ? (min % 60 < 10 ? '0' : '') + (min % 60) : '') : min + ' min');
    const veicDe = (id) => VEICULOS.find((v) => v.id === id) || null;
    const veicMeu = () => { const m = mt(); return m.usa && m.veic[m.usa] ? veicDe(m.usa) : null; }, meuVeic = () => (M.cri && M.cri.suspenso() ? null : veicMeu());   // (8.1.15) com a carteira suspensa (crimesMetro.js) o veículo fica na garagem
    const minViagem = () => { const v = meuVeic(); return v ? v.min : MIN_SEM; };
    const parAtual = () => { for (const [id, nome, f] of PARES) { try { if (api[f] && api[f]()) return { id, nome: T(nome) }; } catch (e) { /* módulo que não veio */ } } return null; };
    const parCasa = () => { const m = mt(), p = parAtual(); return p && m.parceiro === p.id ? p : null; };   // quem mora junto (e continua namorando)
    const parEmCasa = () => M.visita || parCasa();                         // (8.1.10) quem está em casa com ele: quem mora junto ou a visita (barMetro.js: comecarVisita)
    const parJunto = () => { if (M.moca) return M.moca; const p = parCasa(); return p && M.junto === p.id ? p : null; };   // (8.0.7) quem mora junto E foi junto nesta saída (M.junto, escolhido no cartão da viagem)
    const lugarTxt = (I) => { const L = I.lugar || { pais: 'BR', uf: '' }; return (L.cidade ? T(L.cidade) + (L.uf ? ' (' + L.uf + ')' : '') + ', ' : L.uf && UF[L.uf] ? UF[L.uf] + ', ' : '') + T(PAIS[L.pais] || PAIS.BR); };   // (8.0.29) a cidade do clube (e a UF no Brasil)
    const gravar = () => { try { api.gravar(dd().ponto || 'chegada'); } catch (e) { /* nada */ } };
    function passar(h) { const s = S(), d = dd(); let x = d.hora + h; while (x >= 24) { x -= 24; api.virarDia(); } d.hora = x; s.hRel = x; }
    function pagar(v) { const d = dd(); if ((d.fakes | 0) < v && !d.devInfinito) return false; d.fakes = (d.fakes | 0) - v; if (d.devInfinito && d.fakes < 0) d.fakes = 0; try { api.somDinheiro(); } catch (e) { /* sem som */ } pintarHud(); return true; }
    function receber(v) { const d = dd(); d.fakes = (d.fakes | 0) + v; try { api.somDinheiro(); } catch (e) { /* sem som */ } pintarHud(); }

    // ================================================================ A TELA: o cartão (avisos, perguntas e listas de compra) e a barra do mapa
    function css() {
      if (document.getElementById('mtCss')) return;
      const st = document.createElement('style'); st.id = 'mtCss';
      // (8.0.1) o card fica ACIMA do preto da cidade (#cdPreto, z 20): o ativar() (a mudança para a cidade grande) escurece a tela e só
      //   depois mostra os cards; com o card no z 17 ele ficava escondido atrás do preto e o jogo parava numa TELA PRETA infinita.
      st.textContent = '#mtCard{position:fixed;inset:0;z-index:22;display:flex;flex-direction:column;background:rgba(8,10,16,.62);padding:calc(10px + env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));box-sizing:border-box}'
        + '#mtCard .cx{margin:auto;background:#14202e;border:3px solid #f2c230;color:#f4f4ec;width:min(460px,100%);max-height:100%;min-height:0;flex:none;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#3c5a7c transparent;box-sizing:border-box;padding:12px 14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 6px 0 rgba(0,0,0,.45)}'
        + '#mtCard h3{margin:0;font:700 15px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230}#mtCard p{margin:0;font:600 13px/1.4 var(--font-body,sans-serif);white-space:pre-line}'
        + '#mtCard canvas{align-self:center;image-rendering:pixelated;width:144px;height:96px}#mtCard .ops{display:flex;flex-direction:column;gap:6px}'
        + '#mtCard button{min-height:44px;padding:6px 10px;font:700 13px/1.2 var(--font-display,monospace);background:#22364c;color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer;text-align:left;display:flex;justify-content:space-between;gap:10px;align-items:center}'
        + '#mtCard button small{font:600 12px/1.2 var(--font-body,sans-serif);color:#d8dee6;text-align:right;white-space:nowrap;flex:none}#mtCard button.pri small{color:#14202e}#mtCard button.pri{background:#f2c230;color:#14202e;border-color:#b88a10}#mtCard button:disabled{opacity:.45;cursor:default}'
        + '#mtCard button>span{min-width:0;overflow-wrap:anywhere}#mtCard button small{white-space:normal;flex:0 1 auto;min-width:0;overflow-wrap:anywhere}#mtCard .ops.duas button{flex-direction:column;align-items:flex-start;justify-content:center;gap:3px}#mtCard .ops.duas button small{text-align:left}'   // (8.1.1, pedido do Herick: "texto extrapolando") nenhum texto sai do botão: quebra a linha; nas duas colunas o detalhe vai para baixo do nome
        + '#mtCard .cx.rica{width:min(720px,100%);overflow:hidden;max-height:100%}#mtCard .ops.rica{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding-right:2px}#mtCard .ops.rica button{flex:none;display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:12px;row-gap:3px;align-items:center;text-align:left}'
        + '#mtCard .ops.rica button>span{grid-column:1;font-size:13px}#mtCard .ops.rica button>small{grid-column:1;text-align:left;color:#b8c4d2}#mtCard .ops.rica .chips{grid-column:2;grid-row:1 / span 2;display:flex;flex-direction:column;align-items:flex-end;gap:2px;font:700 11px/1.2 var(--font-body,sans-serif);white-space:nowrap}'
        + '#mtCard .ops.rica .chips b{font-weight:700;color:#f2c230}#mtCard .ops.rica .chips i{font-style:normal;color:#d8dee6}#mtCard .ops.rica button.tem{border-color:#2f7a4f;background:#1b3a2c}#mtCard .rodape{flex:none;display:flex}#mtCard .rodape button{flex:1;justify-content:center}'
        + '@media (max-width:560px){#mtCard .ops.rica button{grid-template-columns:minmax(0,1fr)}#mtCard .ops.rica .chips{grid-column:1;grid-row:auto;flex-direction:row;flex-wrap:wrap;align-items:center;gap:2px 10px;white-space:normal}}'
        + '#mtCard .cx.larga{width:min(720px,100%)}#mtCard .ops.duas{display:grid;grid-template-columns:1fr 1fr}#mtCard .ops.duas button:last-child:nth-child(odd){grid-column:1 / -1}#mtCard .cores{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}#mtCard .cores button{min-height:44px;border:3px solid #0c1420;justify-content:center}'
        + '#mtHud{position:fixed;inset:0;z-index:12;pointer-events:none;font:600 12px/1.25 var(--font-body,sans-serif);color:#f4f4ec}#mtHud>*{pointer-events:auto}#mtHud svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#mtHud svg line{stroke:#f2c230;stroke-width:2}#mtHud svg line.s{stroke:#0c1420;stroke-width:4}#mtHud svg circle{fill:#f2c230;stroke:#0c1420;stroke-width:1.5}'
        + '#mtHud .topo{position:absolute;left:max(8px,env(safe-area-inset-left,0px));right:max(8px,env(safe-area-inset-right,0px));top:calc(6px + env(safe-area-inset-top,0px));display:flex;gap:6px;align-items:stretch;pointer-events:none}'
        + '#mtHud .cx{background:rgba(16,26,40,.92);border:2px solid #3c5a7c;padding:5px 9px;display:flex;align-items:center;gap:8px;min-width:0;min-height:44px;box-sizing:border-box}#mtHud .cx b{font:700 12px/1.2 var(--font-display,monospace);letter-spacing:.04em;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '#mtHud .cx span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#d8dee6}#mtHud .cx>div{min-width:0}#mtHud .local{flex:0 1 520px;min-width:120px}#mtHud .vao{flex:1 1 0;min-width:0}#mtHud .local canvas.esc{width:30px;height:30px;image-rendering:pixelated;flex:none}#mtHud .lg canvas{display:inline-block;width:15px;height:10px;image-rendering:pixelated;border:1px solid #0c1420;margin-left:6px;vertical-align:-1px}'
        // (8.0.47, pedido do Herick) a barra compacta mais limpa: a hora, a popularidade e o dinheiro viram um ÍCONE branco em pixel art (como os dos pontos do mapa); tocar abre a caixa por uns segundos
        + '#mtHud .cx .ic{display:none;width:22px;height:22px;flex:none;background:center/contain no-repeat;image-rendering:pixelated}#mtHud.cmp .rel .ic,#mtHud.cmp .din .ic,#mtHud.cmp .fm .ic{display:block}'
        + '#mtHud.cmp .rel:not(.abre)>div,#mtHud.cmp .din:not(.abre)>div,#mtHud.cmp .fm:not(.abre)>div{display:none}#mtHud.cmp .rel:not(.abre),#mtHud.cmp .din:not(.abre),#mtHud.cmp .fm:not(.abre){min-width:44px;padding:5px;justify-content:center}'
        + '#mtHud .tr{flex:none}#mtHud .rel{flex:none;text-align:right}#mtHud .din{flex:none}#mtHud .din b{color:#8fe04a}#mtHud .pat{flex:none;padding:5px 7px}#mtHud .pat>div{display:none}@media (min-width:1000px){#mtHud .pat>div{display:block}}#mtHud .pat canvas{width:28px;height:28px;image-rendering:pixelated}'
        + '#mtHud .base{position:absolute;left:max(8px,env(safe-area-inset-left,0px));right:max(8px,env(safe-area-inset-right,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;align-items:flex-end;justify-content:space-between;pointer-events:none}'
        + '#mtHud .agenda{background:rgba(16,26,40,.92);border:2px solid #3c5a7c;padding:6px 9px;flex:0 1 auto;min-width:0;max-width:min(64%,720px);pointer-events:auto;box-sizing:border-box}#mtHud .hoje .vg{display:none;white-space:nowrap}#mtHud .ck.perd{text-decoration:line-through;color:#9aa6b4}#mtHud .agenda .jg{font-weight:700}#mtHud .hoje{display:flex;flex-wrap:wrap;gap:3px 12px;margin-top:4px;color:#d8dee6}#mtHud .hoje i{font-style:normal;font-weight:700;color:#f2c230}'
        + '#mtHud .ck{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}#mtHud .ck:before{content:"";width:9px;height:9px;border:2px solid #9aa6b4;box-sizing:content-box;flex:none}#mtHud .ck.ok{color:#f4f4ec}#mtHud .ck.ok:before{background:#8fe04a;border-color:#8fe04a;box-shadow:inset 0 0 0 2px #14202e}'
        + '#mtHud .avs{flex:none;max-width:44%;display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none}#mtHud .pj{position:relative;min-height:44px;padding:3px 10px;font:700 11px/1.2 var(--font-display,monospace);letter-spacing:.04em;background:#14202e;color:#f2c230;border:2px solid #f2c230;cursor:pointer;pointer-events:auto;box-shadow:0 3px 0 rgba(0,0,0,.4)}#mtHud .pj::after{content:"";position:absolute;inset:-6px}#mtHud .pj:active{transform:translateY(2px);box-shadow:none}#mtHud .pj[hidden]{display:none}'
        + '#mtHud .av{flex:none;min-height:44px;max-width:100%;padding:4px 14px;font:700 12px/1.2 var(--font-display,monospace);letter-spacing:.04em;background:#f2c230;color:#14202e;border:2px solid #b88a10;cursor:pointer;pointer-events:auto;box-shadow:0 3px 0 rgba(0,0,0,.4)}#mtHud .av:active{transform:translateY(2px);box-shadow:none}'
        + '#mtHud .pega{position:absolute;inset:0;pointer-events:auto;touch-action:none;cursor:grab}#mtHud .pt{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;padding:0;background:none;border:0;cursor:pointer;display:grid;place-items:center;font:700 12px/1.15 var(--font-display,monospace);color:#f4f4ec}'
        + '#mtHud .pt i{display:block;width:var(--mq,22px);height:var(--mq,22px);background:#14202e center/calc(100% - 2px) no-repeat;image-rendering:pixelated;border:2px solid #f2c230;box-sizing:border-box;box-shadow:0 2px 0 rgba(0,0,0,.5)}#mtHud .pt.aqui i{background-color:#c8860a;border-color:#fff2b0}#mtHud .pt.jogo i{background-color:#1f4a24;border-color:#8fe04a}#mtHud .pt.off i{border-color:#7a8694;background-color:#2a3442}'
        + '#mtHud .pt span{display:none}#mtHud .pt.ab{width:auto;height:auto;min-height:44px;min-width:64px;padding:4px 10px;z-index:3;display:block;background:rgba(16,26,40,.96);border:2px solid #f2c230;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.5);letter-spacing:.02em}#mtHud .pt.ab i{display:none}#mtHud .pt.ab span{display:block}#mtHud .pt em{display:none}#mtHud .pt.ab em{display:inline-block;font:700 12px/1 var(--font-display,monospace);font-style:normal;background:#f2c230;color:#14202e;padding:3px 6px;margin-top:3px}#mtHud .pt.ab.aqui em{background:#14202e;color:#f2c230}#mtHud .pt.ab:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#f2c230;border-bottom:0}'
        + '#mtHud .pt small{display:none}#mtHud .pt.ab small{display:block;font:600 12px/1.15 var(--font-body,sans-serif);color:#d8dee6;margin-top:2px}#mtHud .pt.ab.aqui{background:#f2c230;color:#14202e}#mtHud .pt.ab.aqui small{color:#14202e}#mtHud .pt.ab.off{border-color:#7a8694}#mtHud .pt.ab.jogo{border-color:#8fe04a;background:#1f4a24}'
        + '#mtHud .pt.alrt::before{content:"!";position:absolute;z-index:4;top:-9px;right:-7px;width:18px;height:18px;display:grid;place-items:center;font:700 13px/1 var(--font-display,monospace);background:#e8572a;color:#fff;border:2px solid #14202e;box-shadow:0 2px 0 rgba(0,0,0,.5);animation:mtAlrt 1s steps(2) infinite;pointer-events:none}#mtHud .pt.alrt i{border-color:#e8572a}@keyframes mtAlrt{50%{transform:translateY(-3px)}}@media (prefers-reduced-motion:reduce){#mtHud .pt.alrt::before{animation:none}}'   // (8.0.46) o "!" pulando na imobiliária
        + '#mtHud .pt.vl{left:calc(max(8px,env(safe-area-inset-left,0px)) + 22px);top:50%;z-index:2}#mtHud .pt.vl i{width:30px;height:30px;background-color:#1f3a5a}#mtHud .pt.vl.off i{background-color:#2a3442;opacity:.6}#mtHud .pt.vl.ab{left:max(8px,env(safe-area-inset-left,0px));transform:translate(0,-50%);text-align:left;justify-items:start;max-width:132px;white-space:normal}#mtHud .pt.vl.ab small{white-space:normal}#mtHud .pt.vl.ab:after{display:none}'
        + '#mtHud.noite .cx,#mtHud.noite .agenda,#mtHud.noite button:not(.pt){border-color:#6a92bc!important;box-shadow:0 0 0 1px rgba(160,190,230,.25)}'   // (8.0.13) de noite o céu escuro engolia a borda dos painéis · (8.0.17) menos nos ícones dos lugares (.pt): ganhavam um retângulo em volta
        + '#mtHud .zm{position:absolute;right:max(8px,env(safe-area-inset-right,0px));top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:8px;pointer-events:none}#mtHud .zm button{width:44px;height:44px;padding:0;font:700 22px/1 var(--font-display,monospace);background:rgba(16,26,40,.92);color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer;pointer-events:auto}#mtHud .zm button:disabled{color:#5a6a7c;background:#1a2634;cursor:default}'
        // (8.0.26) a barra compacta (.cmp) e o que um toque abre (.abre): cada caixa tem um teto de largura e o texto a mais desliza para o lado
        + '#mtHud .cx>div{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x}#mtHud .cx>div::-webkit-scrollbar{display:none}#mtHud .cx b,#mtHud .cx span{text-overflow:clip}#mtHud .local,#mtHud .rel,#mtHud .din,#mtHud .pat{cursor:pointer;pointer-events:auto}#mtHud .local{max-width:46%}#mtHud .rel,#mtHud .din{max-width:30%}#mtHud .din .fkc,#mtHud .agenda .agc{display:none}'
        + '#mtHud .agenda{cursor:pointer;overflow-x:auto;scrollbar-width:none}#mtHud .agenda::-webkit-scrollbar{display:none}#mtHud .avs{min-width:0}#mtHud .avs button{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
        + '#mtHud.cmp .local:not(.abre){flex:none;min-width:0}#mtHud.cmp .local:not(.abre)>div{display:none}#mtHud.cmp .rel:not(.abre) .dt{display:none}#mtHud.cmp .din:not(.abre) .fk,#mtHud.cmp .din:not(.abre) .id{display:none}#mtHud.cmp .din:not(.abre) .fkc{display:block;color:#8fe04a}#mtHud.cmp .pat>div{display:none}'
        + '#mtHud.cmp .agenda:not(.abre){flex:0 1 auto;max-width:min(52%,360px);display:flex;align-items:center;gap:10px;padding:5px 9px;min-height:44px}#mtHud.cmp .agenda:not(.abre) .agc{display:block;white-space:nowrap}#mtHud.cmp .agenda:not(.abre) .jg,#mtHud.cmp .agenda:not(.abre) .tvl{display:none}'
        + '#mtHud.cmp .agenda:not(.abre) .hoje{margin:0;gap:4px;flex-wrap:nowrap;font-size:0}#mtHud.cmp .agenda:not(.abre) .hoje i{display:none}#mtHud.cmp .agenda:not(.abre) .ck{gap:0}'
        + '#mtHud.cmp .av:not(.abre),#mtHud.cmp .pj:not(.abre){padding:4px 12px}#mtHud.cmp .agenda.abre{max-width:min(64%,720px)}'
        + '@media (max-height:420px){#mtCard canvas{width:96px;height:64px}}'
        + '@media (max-width:719px){#mtHud .cx{padding:4px 7px}#mtHud .agenda{max-width:none;flex:1 1 auto}#mtHud .av{padding:4px 10px}#mtHud .avs{max-width:28%}}@media (max-height:399px){#mtHud .hoje{margin-top:2px}#mtHud .agenda{padding:4px 8px}}'
        + '#mtLeg{white-space:pre-line;position:fixed;left:0;right:0;width:fit-content;max-width:calc(100vw - 24px);margin:0 auto;box-sizing:border-box;padding:4px 10px;border-radius:4px;background:rgba(12,16,24,.74);bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:13;text-align:center;pointer-events:none;font:700 14px/1.2 var(--font-display,monospace);letter-spacing:.06em;color:#f4f4ec;text-shadow:0 2px 0 #000}';
      document.head.appendChild(st);
    }
    const raiz = () => document.getElementById('raizJogo') || document.body;
    const milTxt = (s) => String(s).replace(/\d{5,}/g, (n) => n.replace(/\B(?=(\d{3})+$)/g, '\u202f'));   // 250000 vira 250 000 (espaço fino: vale nos cinco idiomas)
    // card({ tit, txt, ops: [{ t, sub, off, pri }], tela (um canvas), cores }): devolve o índice escolhido (ou -1)
    function card(o) {
      css();
      return new Promise((ok) => {
        const el = document.createElement('div'); el.id = 'mtCard'; const cx = document.createElement('div'); cx.className = 'cx'; el.appendChild(cx);
        if (o.tit) { const h = document.createElement('h3'); h.textContent = milTxt(o.tit); cx.appendChild(h); }
        if (o.tela) cx.appendChild(o.tela);
        if (o.txt) { const p = document.createElement('p'); p.textContent = milTxt(o.txt); cx.appendChild(p); }
        const ops = document.createElement('div'), muitas = !o.cores && !o.rica && (o.ops || []).length > 5; ops.className = o.cores ? 'cores' : o.rica ? 'ops rica' : muitas ? 'ops duas' : 'ops'; if (muitas) cx.className = 'cx larga'; if (o.rica) cx.className = 'cx rica'; cx.appendChild(ops);   // (8.1.1) rica: uma coluna, os números à direita e o último botão (o sair) fixo embaixo
        const rod = o.rica ? document.createElement('div') : null; if (rod) { rod.className = 'rodape'; cx.appendChild(rod); }
        const fim = (i) => { el.remove(); ok(i); };
        (o.ops || [{ t: T(TX.ok), pri: true }]).forEach((op, i) => {
          const b = document.createElement('button'); b.type = 'button'; if (op.pri) b.className = 'pri'; if (op.off) b.disabled = true;
          if (o.cores) { b.style.background = op.cor; b.setAttribute('aria-label', op.cor); }
          else { const a = document.createElement('span'); a.textContent = milTxt(op.t); b.appendChild(a); if (op.sub) { const sm = document.createElement('small'); sm.textContent = milTxt(op.sub); b.appendChild(sm); }
            if (op.chips && op.chips.length) { const ch = document.createElement('div'); ch.className = 'chips'; for (const [rot, val] of op.chips) { const q = document.createElement('i'); q.textContent = milTxt(rot) + ' '; const v = document.createElement('b'); v.textContent = milTxt(val); q.appendChild(v); ch.appendChild(q); } b.appendChild(ch); }   // (8.1.1) os números do item, um por linha
            if (op.tem) b.classList.add('tem'); }
          b.onclick = () => { try { api.som(); } catch (e) { /* sem som */ } fim(i); }; (rod && i === o.ops.length - 1 ? rod : ops).appendChild(b);
        });
        raiz().appendChild(el);
      });
    }
    const avisoCard = (txt, tit) => card({ tit: tit || '', txt });
    const semGrana = () => avisoCard(T(TX.semGrana));
    function legenda(txt) { css(); let el = document.getElementById('mtLeg'); if (!txt) { if (el) el.remove(); return; } if (!el) { el = document.createElement('div'); el.id = 'mtLeg'; raiz().appendChild(el); } el.textContent = txt; }

    // ---- a barra do mapa: o registro do lugar (bandeira, estado e país, o clube), a data e a hora, o dinheiro, a agenda e o botão do dia
    function montarHud() {
      css(); desmontarHud(); if (M.mapa && M.mapa.ilha) { M.hud = M.ilhaM.montarHud(); M.rotulos = []; pintarHud(true); return; }   // (8.8.0) a HUD da ilha (hudMetro.js, com os dados do mapaMetro.js)
      const el = document.createElement('div'); el.id = 'mtHud';
      el.innerHTML = '<div class="pega"></div><div class="topo"><div class="cx local"><canvas class="esc" width="32" height="32"></canvas><div><b class="lg"></b><span class="cl"></span></div></div><div class="vao"></div><div class="cx pat" hidden><canvas width="32" height="32"></canvas><div><b class="ptn"></b><span class="ptt"></span></div></div><div class="cx rel"><i class="ic"></i><div><b class="hr"></b><span class="dt"></span></div></div><div class="cx din"><i class="ic"></i><div><b class="fk"></b><b class="fkc"></b><span class="id"></span></div></div></div>'
        + '<div class="zm"><button type="button" class="zi">+</button><button type="button" class="zo">\u2212</button></div><div class="base"><div class="agenda"><b class="agc"></b><div class="jg"></div><div class="hoje"><i></i><span class="ck c1"></span><span class="ck c2"></span><span class="ck c3"></span></div></div><div class="avs"><button type="button" class="pj" hidden></button><button type="button" class="av"></button></div></div>';
      el.querySelector('.av').onclick = (e) => { if (M.ocupado || abrirItem(e.currentTarget)) return; if (AF()) { const af = AF(); lesAcao(() => af.pularSemana()); return; } avancarDia(); };   // (8.0.58) de licença também   // (8.0.28) lesionado: pula a semana   // (8.0.26) compacta: o 1º toque abre, o 2º faz
      el.querySelector('.pj').onclick = (e) => { if (M.ocupado || abrirItem(e.currentTarget)) return; if (AF()) { const af = AF(); lesAcao(() => af.anuncioMes()); return; } irParaJogo(); };   // (8.0.58) de licença: pula o mês (sem anúncio)   // (8.0.28) lesionado: o anúncio do mês   // (8.0.6)
      for (const sel of ['.rel', '.din', '.agenda']) el.querySelector(sel).onclick = (e) => { if (M.ocupado) return; const it = e.currentTarget; if (it.classList.contains('abre')) fecharItem(it); else abrirItem(it, true); };
      el.querySelector('.local').onclick = (e) => { if (M.ocupado) return; if (abrirItem(e.currentTarget)) return; if (M.clube) { try { api.som(); } catch (x) { /* sem som */ } M.clube.abrir(); } };   // (8.0.48, pedido do Herick) o escudo: o 1º toque abre a caixa; o 2º abre o MENU DO CLUBE (clubeMetro.js: agenda, desempenho, negociar)
      el.querySelector('.pat').onclick = () => { if (!M.ocupado) cartaoPatro(); };   // (8.0.26) o patrocínio: as informações e o cancelamento
      el.querySelector('.rel .ic').style.backgroundImage = 'url(' + iconeHud('hora') + ')'; el.querySelector('.din .ic').style.backgroundImage = 'url(' + iconeHud('din') + ')';   // (8.0.47) os ícones da barra compacta
      raiz().appendChild(el); M.hud = el; M.rotulos = []; M.hudEscK = '';
      if (M.fama) { try { M.fama.hud(el); } catch (e) { console.warn('[Metrópole] marcador da fama:', e); } }   // (8.0.46) a popularidade, a tendência e os seguidores na barra do mapa (famaMetro.js)
      for (const p of M.mapa.pontos) {                                  // um quadradinho por lugar: o primeiro toque abre (mostra o nome), o segundo vai
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pt'; b.innerHTML = '<i></i><span></span><small></small><em></em>'; b.firstChild.style.backgroundImage = 'url(' + iconePonto(p.k) + ')';
        b.onclick = () => { if (M.ocupado) return; try { api.som(); } catch (e) { /* sem som */ } if (M.aberto === p.k) { tocarPonto(p.k); return; } M.aberto = p.k; M.rotChave = ''; pintarHud(); }; el.appendChild(b); M.rotulos.push({ p, b });
      }
      { const b = document.createElement('button'); b.type = 'button'; b.className = 'pt vl'; b.innerHTML = '<i></i><span></span><small></small><em></em>'; b.firstChild.style.backgroundImage = 'url(' + iconePonto('onibus') + ')';
        b.onclick = () => { if (M.ocupado) return; try { api.som(); } catch (e) { /* sem som */ } if (M.aberto === 'vila') { tocarVila(); return; } M.aberto = 'vila'; M.rotChave = ''; pintarHud(); }; el.appendChild(b); M.btVila = b; }
      el.querySelector('.zi').onclick = () => zoomMapa(M.zoom * 1.4); el.querySelector('.zo').onclick = () => zoomMapa(M.zoom / 1.4);
      el.querySelector('.zi').setAttribute('aria-label', T(TX.zMais)); el.querySelector('.zo').setAttribute('aria-label', T(TX.zMenos));
      // arrastar move a ilha, pinça e rodinha dão zoom, um toque no vazio fecha o rótulo aberto
      const pg = el.querySelector('.pega'), dedos = new Map(); let d0 = 0, z0 = 1, andou = 0;
      pg.onpointerdown = (e) => { dedos.set(e.pointerId, [e.clientX, e.clientY]); try { pg.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } andou = 0; if (dedos.size === 2) { const [a, c] = [...dedos.values()]; d0 = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1; z0 = M.zoom; } };
      pg.onpointermove = (e) => { const a = dedos.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); andou += Math.abs(dx) + Math.abs(dy);
        if (dedos.size === 2) { const [q, c] = [...dedos.values()]; zoomMapa(z0 * Math.hypot(q[0] - c[0], q[1] - c[1]) / d0); } else if (dedos.size === 1) arrastarMapa(dx, dy); };
      pg.onpointerup = pg.onpointercancel = (e) => { dedos.delete(e.pointerId); if (andou < 8 && M.aberto) { M.aberto = null; M.rotChave = ''; pintarHud(); } };
      pg.onwheel = (e) => { e.preventDefault(); zoomMapa(M.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); };
      M.aberto = null; M.rotChave = ''; pintarHud(true); posicionarRotulos();
    }
    // (8.0.26, pedido do Herick) A BARRA COMPACTA: no começo de cada dia tudo aparece por extenso por uns segundos; depois cada caixa vira
    //   o resumo dela (a bandeira, a hora, o dinheiro, o logo do patrocínio, a linha curta do jogo com a rotina em quadradinhos, "+1 dia"
    //   e "Ir ao jogo"). Tocar numa caixa compacta abre só ela (por uns segundos); nos botões o 1º toque abre e o 2º faz. Aberta ou não,
    //   nenhuma caixa passa do espaço dela: o texto que não couber desliza para o lado.
    const SEG_DIA = 6000, SEG_ITEM = 5000;
    function compactar(sim) { const el = M.hud; if (!el || el.id === 'mtIlha') return; el.classList.toggle('cmp', !!sim); if (sim) for (const it of el.querySelectorAll('.abre')) it.classList.remove('abre'); textosBotoes(); M.rotChave = ''; posicionarRotulos(); }
    function textosBotoes() { const el = M.hud; if (!el || el.id === 'mtIlha') return; const c = el.classList.contains('cmp'), av = el.querySelector('.av'), pj = el.querySelector('.pj');
      { const H = AF() ? AF().hud() : null; if (H) { av.textContent = c && !av.classList.contains('abre') ? H.semanaC : H.semana; pj.textContent = c && !pj.classList.contains('abre') ? H.mesC : H.mes; av.setAttribute('aria-label', H.semana); pj.setAttribute('aria-label', H.mes); return; } }
      av.textContent = T(c && !av.classList.contains('abre') ? TX.curAv : TX.avancar); pj.textContent = T(c && !pj.classList.contains('abre') ? TX.curPj : TX.irJogo); av.setAttribute('aria-label', T(TX.avancar)); pj.setAttribute('aria-label', T(TX.irJogo)); }
    // abre uma caixa da barra compacta. true = abriu agora (o toque fica só nisso); false = já estava aberta (ou a barra não está compacta)
    function abrirItem(it, sempre) {
      const el = M.hud; if (!el || !el.classList.contains('cmp')) return false; if (it.classList.contains('abre') && !sempre) { clearTimeout(it._t); it._t = setTimeout(() => fecharItem(it), SEG_ITEM); return false; }   // (8.0.48, pedido do Herick) o 2º toque (que abre o cartão ou faz a ação) recomeça os 5 s em vez de cancelar: sem novo toque, a caixa retrai sozinha
      try { api.som(); } catch (e) { /* sem som */ }
      it.classList.add('abre'); clearTimeout(it._t); it._t = setTimeout(() => fecharItem(it), SEG_ITEM); textosBotoes(); M.rotChave = ''; posicionarRotulos(); return true;
    }
    M.abrirItem = abrirItem;   // (8.0.47) a caixa da fama (famaMetro.js) abre do mesmo jeito: o 1º toque mostra, o 2º abre o cartão
    function fecharItem(it) { clearTimeout(it._t); it.classList.remove('abre'); textosBotoes(); M.rotChave = ''; posicionarRotulos(); }
    function barraDoDia() { const el = M.hud, d = dd(); if (!el) return; if (M.hudDia === d.dia) { if (!el.classList.contains('cmp') && !M.tCmp) compactar(true); return; } M.hudDia = d.dia; compactar(false); clearTimeout(M.tCmp); M.tCmp = setTimeout(() => { M.tCmp = 0; compactar(true); }, SEG_DIA); }
    // ---- (8.0.26) O PATROCÍNIO: tocar no logo mostra o contrato e deixa cancelar pagando a multa
    //   multa = (gol + assistência) x 25, cheia no começo e caindo em linha reta até 40% dela no último dia: nunca zera
    function multaPatro(P, dia) { const tot = Math.max(1, (P.ate | 0) - (P.ini != null ? P.ini | 0 : (mt().patroDia | 0) || dia)), resta = clamp(((P.ate | 0) - dia) / tot, 0, 1); return Math.round((((P.gol | 0) + (P.ass | 0)) * 25 * (0.4 + 0.6 * resta)) / 10) * 10; }
    async function cartaoPatro() {
      const m = mt(), d = dd(), P = m.patro; if (!P || (d.dia | 0) > (P.ate | 0)) return;
      let tela = null, nome = P.id; try { tela = Marcas.cartao(P.id, 2); nome = Marcas.porId[P.id].nome; } catch (e) { /* sem marca */ }
      const multa = multaPatro(P, d.dia | 0), quando = typeof Calendario !== 'undefined' ? Calendario.longo(d, P.ate) : String(P.ate);
      M.ocupado = true;
      try {
        const r = await card({ tit: nome, tela, txt: t(TX.patInfo, P.gol | 0, P.ass | 0, quando, Math.max(0, (P.ate | 0) - (d.dia | 0)), P.ganho | 0, multa), ops: [{ t: T(TX.patFechar), pri: true }, { t: T(TX.patCancelar), sub: t(TX.fakes, multa) }] });
        if (r !== 1) return;
        const r2 = await card({ tit: T(TX.patCancelar), txt: t(TX.patConf, nome, multa), ops: [{ t: T(TX.patVoltar), pri: true }, { t: T(TX.patConfSim), sub: t(TX.fakes, multa) }] });
        if (r2 !== 1) return;
        if (!pagar(multa)) { await semGrana(); return; }
        m.patro = null; m.patroDia = d.dia | 0; gravar(); pintarHud(true);
        await avisoCard(t(TX.patFeito, nome, multa), nome);
      } finally { M.ocupado = false; }
    }
    // o pictograma de cada lugar (9 x 9, desenhado em pixels): diz o que é sem abrir o rótulo
    const ICONES = { casa: ['....#....', '...###...', '..#####..', '.#######.', '.##...##.', '.##.#.##.', '.##.#.##.', '.........'], ct: ['.........', '.#######.', '.#..#..#.', '.#.###.#.', '.#..#..#.', '.#######.', '.........'], estadio: ['.........', '..#####..', '.#.....#.', '#..###..#', '#..###..#', '.#.....#.', '..#####..'],
      academia: ['.........', '#.......#', '##.....##', '#########', '##.....##', '#.......#', '.........'], rest: ['.#.#..##.', '.#.#..##.', '.###..##.', '..#...##.', '..#....#.', '..#....#.', '..#....#.'], loja: ['.##...##.', '####.####', '#########', '.#######.', '..#####..', '..#####..', '..#####..'],
      salao: ['##....##.', '##...##..', '.##.##...', '..###....', '.##.##...', '#.#..##..', '###...##.'], conc: ['.........', '..#####..', '.#.....#.', '#########', '#########', '.##...##.', '.........'], imob: ['..####...', '.#....#..', '.#....#..', '..####...', '....#....', '....##...', '....###..'],
      quadra: ['...###...', '.##.#.##.', '.#.###.#.', '#.#####.#', '.#.###.#.', '.##.#.##.', '...###...'], campo: ['#########', '#.......#', '#.#####.#', '#.#...#.#', '#.#...#.#', '#.#...#.#', '#########'], cine: ['#########', '#.#.#.#.#', '#########', '#.......#', '#.......#', '#########', '#.#.#.#.#'],
      fisio: ['...###...', '...###...', '#########', '#########', '#########', '...###...', '...###...'],
      tatu: ['......##.', '.....##..', '....##...', '...##....', '..###....', '.###.....', '##.......'], joia: ['..#####..', '.#.#.#.#.', '#########', '.#######.', '..#####..', '...###...', '....#....'],   // (8.0.32) a agulha e o diamante
      cassino: ['.#######.', '.#.###.#.', '.#######.', '.###.###.', '.#######.', '.#.###.#.', '.#######.'],
      vet: ['..#...#..', '..#...#..', '#.......#', '#..###..#', '..#####..', '.#######.', '.###.###.'],   // (8.6.0) a pata
      esporte: ['..#......', '...#...#.', '....#.##.', '.....###.', '...#####.', '..#..#...', '.#...#...'],   // (8.0.49) o arco e a flecha da Sagitário's
   // (8.0.42) o dado (cinco pontos)
      boliche: ['...##....', '..####...', '...##....', '..####...', '.######..', '.######..', '..####...'],
      vila: ['.#######.', '.#.#.#.#.', '.#######.', '.#######.', '.#######.', '.##...##.', '.........'], hosp: ['...###...', '...###...', '#########', '#########', '#########', '...###...', '...###...'], lazer: ['..#####..', '.##.#.##.', '##.###.##', '#.#####.#', '##.###.##', '.##.#.##.', '..#####..'], onibus: ['....#....', '...##....', '..#######', '.########', '..#######', '...##....', '....#....'], pesca: ['.....#...', '....##...', '...#.#...', '..#..#...', '.#####..#', '..###..#.', '...#####.'] };
    // (8.0.47, pedido do Herick) os ícones das caixas da barra compacta (11 x 11, só branco): o relógio, a moeda e a estrela da popularidade
    const ICONES_HUD = {
      hora: ['...#####...', '..#.....#..', '.#...#...#.', '#....#....#', '#....#....#', '#....###..#', '#.........#', '#.........#', '.#.......#.', '..#.....#..', '...#####...'],
      din: ['...#####...', '..#.....#..', '.#...#...#.', '#...####..#', '#..#.#....#', '#...###...#', '#....#.#..#', '#..####...#', '.#...#...#.', '..#.....#..', '...#####...'],
      pop: ['.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '.####.####.', '.###...###.', '##.......##', '...........'],
    };
    function iconeHud(k) { const c = document.createElement('canvas'); c.width = c.height = 11; const g = c.getContext('2d'), L = ICONES_HUD[k] || ICONES_HUD.hora; g.fillStyle = '#f4f4ec'; L.forEach((l, y) => { for (let x = 0; x < 11; x++) if (l[x] === '#') g.fillRect(x, y, 1, 1); }); return c.toDataURL(); }
    // (8.0.47) convocado e dentro da janela da seleção (os dias dos jogos dela)? É quando a bandeira do país toma o lugar do escudo do clube
    function naSelecao() { try { const s = SB() && SB().selecao ? SB().selecao() : null; if (!s) return false; const h = dd().dia | 0; for (const Wn of s.janelasPerto()) { const x = s.st(Wn); if (x && x.conv && h >= Wn.ini && h <= Wn.fim) return true; } } catch (e) { /* sem a seleção */ } return false; }
    function iconePonto(k) { const c = document.createElement('canvas'); c.width = c.height = 9; const g = c.getContext('2d'), L = ICONES[k === 'lazer' ? 'boliche' : k] || ICONES.casa; g.fillStyle = '#f4f4ec'; L.forEach((l, y) => { for (let x = 0; x < 9; x++) if (l[x] === '#') g.fillRect(x, y + 1, 1, 1); }); return c.toDataURL(); }
    // o zoom (1 = a ilha inteira; até 3,2) e o arrasto (a ilha nunca sai da tela)
    function zoomMapa(z) { M.zoom = clamp(z, 1, 3.2); arrastarMapa(0, 0); }
    function arrastarMapa(dx, dy) {
      const cv = document.getElementById('game'), w = cv ? cv.getBoundingClientRect().width || 800 : 800, Bc = M.camBase || { k: 1 }, u = 58 * Bc.k / M.zoom / w, lim = (M.mapa ? M.mapa.Hs : 20) * (1 - 1 / M.zoom) * 1.05;
      M.pan.x = clamp(M.pan.x - (dx * 0.707 + dy * 1.0) * u, -lim, lim); M.pan.z = clamp(M.pan.z + (dx * 0.707 - dy * 1.0) * u, -lim, lim); aplicarCamMapa();
    }
    function aplicarCamMapa() {
      const Bc = M.camBase; if (!Bc) return; const k = Bc.k / M.zoom, tx = Bc.dsl / M.zoom + M.pan.x, tz = Bc.dsl / M.zoom + M.pan.z;
      Object.assign(CAM_MAPA, { tx, tz, px: tx + 24 * k, py: (Bc.fy || 25) * k, pz: tz + 24 * k }); M.rotChave = ''; posicionarRotulos();
      if (M.hud) { M.hud.querySelector('.zi').disabled = M.zoom >= 3.19; M.hud.querySelector('.zo').disabled = M.zoom <= 1.01; }
    }
    function desmontarHud() { if (M.ilhaM) M.ilhaM.tirarHud(); if (M.hud) { M.hud.remove(); M.hud = null; } M.rotulos = []; M.btVila = null; }
    function pintarHud(tudo) {
      const el = M.hud; if (!el) return; const d = dd(), I = info(), m = mt(); if (!I || !I.time) return; if (M.mapa && M.mapa.ilha) { M.infoCache = I; M.ilhaM.pintar(tudo); pendencias(); return; }   // (8.8.0)
      const q = (s) => el.querySelector(s);
      // (8.0.47, pedido do Herick) na caixa do lugar vai o ESCUDO do clube; a bandeira do país fica pequenininha ao lado do nome do país.
      //   A bandeira grande só aparece nos dias de seleção (convocado, dentro da janela): aí é a do Brasil, a seleção dele.
      const sel = naSelecao(), pais = (I.lugar && I.lugar.pais) || 'BR', escK = (sel ? 'sel' : I.k) + '|' + pais;
      if (tudo || M.hudEscK !== escK) {
        M.hudEscK = escK; const cv = q('.local canvas.esc'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 32, 32);
        const fl = (p) => { const c = document.createElement('canvas'); c.width = 24; c.height = 16; bandeira(c.getContext('2d'), p, 24, 16); return c; };
        let esc = null; if (!sel) { try { esc = SB().escudo ? SB().escudo(I.k) : null; } catch (e) { esc = null; } }
        if (esc) g.drawImage(esc, 0, 0, 32, 32); else { g.fillStyle = '#0c1420'; g.fillRect(0, 5, 32, 22); g.drawImage(fl(sel ? 'BR' : pais), 0, 0, 24, 16, 1, 6, 30, 20); }
        const lg = q('.lg'); lg.textContent = lugarTxt(I); const mini = fl(pais); mini.setAttribute('aria-hidden', 'true'); lg.appendChild(mini);
        q('.cl').textContent = I.time.nome + ' · ' + (I.liga || T('Brasileirão A'));   // (8.0.29) a liga de fora pelo nome
      }
      if (M.fama) { try { M.fama.pintar(); } catch (e) { /* nada */ } }   // (8.0.46)
      q('.hr').textContent = hh(d.hora); q('.dt').textContent = typeof Calendario !== 'undefined' ? Calendario.longo(d) : String(d.dia);
      { const ck = (sel, ok, txt) => { const e = q(sel); e.className = 'ck ' + sel.slice(1) + (ok ? ' ok' : ''); e.textContent = txt; e.setAttribute('aria-label', txt + ': ' + T(ok ? TX.hFeito : TX.hFalta)); }; q('.hoje i').textContent = T(TX.hHoje); ck('.c1', m.treinoDia === d.dia, T(TX.hTreino)); ck('.c2', d.comeuSaudavelDia === d.dia, T(TX.hComida)); ck('.c3', false, t(TX.hSono, hh(H_FECHA))); if (d.hora > H_FECHA || d.hora < 5) q('.c3').className = 'ck c3 perd'; }
      q('.fk').textContent = milTxt(t(TX.fakes, d.fakes | 0)); q('.fkc').textContent = milTxt(String(d.fakes | 0)); q('.id').textContent = t(TX.idade, I.idade);
      const pat = m.patro && (d.dia | 0) <= (m.patro.ate | 0) ? m.patro : null, pe = q('.pat');
      if (pat && (pe.hidden || pe.dataset.id !== pat.id)) { pe.hidden = false; pe.dataset.id = pat.id; try { const c = Marcas.icone(pat.id, 1), g = pe.querySelector('canvas').getContext('2d'); g.clearRect(0, 0, 32, 32); g.drawImage(c, 0, 0); pe.title = t(TX.patLinha, Marcas.porId[pat.id].nome); pe.setAttribute('aria-label', pe.title); pe.querySelector('.ptn').textContent = Marcas.porId[pat.id].nome; pe.querySelector('.ptt').textContent = T(TX.hPat); } catch (e) { /* sem marca */ } } else if (!pat) pe.hidden = true;
      const J = I.jogo; let ag = T(TX.semJogo);
      if (J && J.dia === d.dia && J.fora) ag = t(TX.foraJogo, J.fora);
      else if (J && J.dia === d.dia) ag = t(TX.hojeJogo, J.comp, J.adv, hh(J.h), J.neutro && J.cidade ? J.cidade : T(J.casa ? TX.emCasa : TX.fora));
      else if (J) ag = t(TX.proxJogo, typeof Calendario !== 'undefined' ? Calendario.comAno(d, J.dia) : J.dia, J.adv, hh(J.h));
      let tvL = ''; try { const mk = SB() && SB().tv ? SB().tv.estado().marcado : null; if (mk && mk.dia >= d.dia) tvL = t(TX.tvMarcado, mk.dia === d.dia ? T(TX.tvHojeC) : typeof Calendario !== 'undefined' ? Calendario.curto(d, mk.dia) : mk.dia, hh(mk.h)); } catch (e) { /* nada */ }   // (8.0.11) a TV numa linha própria e curta
      q('.jg').textContent = ag;
      { const cu = J && J.dia === d.dia && !J.fora ? t(TX.curJogo, t(TX.curHoje, hh(J.h))) : J && !J.fora ? t(TX.curJogo, (typeof Calendario !== 'undefined' ? Calendario.curto(d, J.dia) : J.dia) + ', ' + hh(J.h)) : T(TX.curSem); q('.agc').textContent = cu + (tvL ? ' · TV' : ''); }   // (8.0.26) a linha curta da barra compacta
      { let tv = q('.tvl'); if (!tv && tvL) { tv = document.createElement('div'); tv.className = 'tvl'; tv.style.cssText = 'color:#f2c230;font-weight:700'; q('.jg').insertAdjacentElement('afterend', tv); } if (tv) { tv.textContent = tvL; tv.hidden = !tvL; } }
      { const pj = q('.pj'), pode = !!(J && J.dia > d.dia && !I.ferias); if (pj && pj.hidden === pode) pj.hidden = !pode; }   // (8.0.6) "Ir para o dia do jogo": só com um jogo marcado para outro dia
      { const H = AF() ? AF().hud() : null, ho = q('.hoje');   // (8.0.58) a licença usa a mesma agenda   // (8.0.28) LESIONADO: a agenda mostra a lesão e a fisioterapia; os botões pulam a semana e o mês
        el.classList.toggle('les', !!H); if (ho) ho.style.display = H ? 'none' : '';
        if (H) { q('.jg').textContent = H.linha; let fs = q('.fsl'); if (!fs) { fs = document.createElement('div'); fs.className = 'fsl'; q('.jg').insertAdjacentElement('afterend', fs); } fs.textContent = H.fisio; fs.style.cssText = 'font-weight:700;color:' + (H.fez ? '#8fe04a' : '#f2c230'); fs.hidden = false; q('.agc').textContent = H.curto; const tv = q('.tvl'); if (tv) tv.hidden = true; q('.pj').hidden = false; }
        else { const fs = q('.fsl'); if (fs) fs.hidden = true; } }
      for (const r of M.rotulos) {
        const e = estadoPonto(r.p.k, I); r.b.hidden = !e.vis; if (!e.vis) continue;
        const ab = M.aberto === r.p.k, l2 = e.viagem ? e.sub : e.off ? (e.offTxt || T(TX.hFech)) : e.aqui ? T(TX.aqui) : r.p.k === 'estadio' ? e.sub || '' : dur(minViagem());   /* (8.0.46) e.viagem: o CT no dia do jogo fora */
        const alrt = r.p.k === 'imob' && M.imoveis && M.imoveis.nPend ? M.imoveis.nPend() : 0;   // (8.0.46) o "!" da imobiliária: tem coisa nos pontos esperando o jogador
        r.b.className = 'pt' + (e.aqui ? ' aqui' : '') + (e.off ? ' off' : '') + (r.p.k === 'estadio' || e.viagem ? ' jogo' : '') + (ab ? ' ab' : '') + (alrt ? ' alrt' : '');
        r.b.children[1].textContent = T(PT[r.p.k]); r.b.children[2].textContent = l2; r.b.children[3].textContent = T(e.off ? TX.hVer : e.aqui ? TX.entrarAqui : TX.ir); r.b.children[3].style.opacity = e.off ? '0.6' : '';   // (8.0.44) fechado: o botão mostra o horário, não promete a viagem
        r.b.setAttribute('aria-label', T(PT[r.p.k]) + (alrt ? ' (!)' : '') + (ab ? '. ' + T(TX.hIr) : ''));
      }
      if (M.btVila) M.btVila.hidden = !!(M.les && M.les.ativa());   // (8.0.28) lesionado: nada de cidadezinha
      if (M.btVila && !M.btVila.hidden) { const ev = estadoVila(I), ab = M.aberto === 'vila', b = M.btVila; b.className = 'pt vl' + (ev.ok ? '' : ' off') + (ab ? ' ab' : ''); b.children[1].textContent = T(TX.vilaIr); b.children[2].textContent = ev.ok ? T(TX.onibus) + ' · ' + dur(MIN_SEM) : ev.curto || T(TX.vilaNao); b.children[3].textContent = T(ev.ok ? TX.ir : TX.vilaPq); b.setAttribute('aria-expanded', ab ? 'true' : 'false'); b.setAttribute('aria-label', T(TX.vilaIr) + '. ' + (ev.ok ? T(TX.onibus) + ' ' + dur(MIN_SEM) : T(TX.vilaNao) + ': ' + ev.curto) + (ab ? '. ' + T(ev.ok ? TX.hIr : TX.vilaPq) : '')); }
      if (M.aberto && M.aberto !== 'vila' && !M.rotulos.some((r) => r.p.k === M.aberto && !r.b.hidden)) M.aberto = null;
      barraDoDia(); textosBotoes();
      pendencias();
      posicionarRotulos();
    }
    // (8.8.0) o que espera por ele no mapa (as férias, a fama, a seleção, a volta da lesão): vale para as duas HUDs
    function pendencias() {
      if (M.fer && !M.ocupado && !M.ferVez && !AF() && !(M.fam && M.fam.casamentoAgora && M.fam.casamentoAgora()) && M.fer.pendente()) { M.ferVez = true; setTimeout(() => { ferAcao(() => M.fer.oferecer()).finally(() => { M.ferVez = false; }); }, 0); }   // (8.0.29) as férias começaram: o cartão da escolha
      if (M.fama && !M.ocupado && !M.famaVez && !M.ferVez && !M.selVez && !AF() && M.fama.pendente()) { M.famaVez = true; setTimeout(() => { famaAcao(() => M.fama.agir()).finally(() => { M.famaVez = false; }); }, 0); }   // (8.0.46) uma campanha pede a ajuda dele
      if (M.sel && !M.ocupado && !M.selVez && !M.ferVez && M.sel.pendente()) { M.selVez = true; setTimeout(() => { selAcao(() => M.sel.agir()).finally(() => { M.selVez = false; }); }, 0); }   // (8.0.33) a seleção: o aviso, a convocação, os jogos e o fim do torneio
      if (M.les && M.les.pendente && M.les.pendente() && !M.ocupado && !M.lesVolta) { M.lesVolta = true; setTimeout(() => { lesAcao(() => M.les.fecharVolta()).finally(() => { M.lesVolta = false; }); }, 0); }   // (8.0.28) a volta que chegou sem os botões
    }
    // o que cada ponto mostra agora: vis (aparece), off (fechado), aqui (ele está lá), sub (a linha pequena)
    // (8.0.44) pedido do Herick: CADA LUGAR TEM O SEU HORÁRIO (antes tudo abria das 6h às 22h30). [abre, fecha], em horas; quem não está
    //   aqui não fecha (a casa, o hospital 24 h, o estádio no dia de jogo, a rodoviária). Para abrir vale a hora em que ele CHEGA (a viagem
    //   conta); para fechar, a hora de agora. Lá dentro, 20 min depois de fechar, o governo avisa e ele volta para o mapa.
    const HORARIO = { ct: [6, 22], academia: [5, 22], rest: [6, 22.5], loja: [9, 21], salao: [8, 20], conc: [9, 19], imob: [9, 18], pesca: [5, 22.5], lazer: [10, 22.5], quadra: [6, 22.5], campo: [6, 22.5], tatu: [10, 20], joia: [10, 21], cassino: [14, 23], esporte: [9, 22], vet: [8, 20] };   // (8.0.49) a loja de esportes: das 9h às 22h   // (8.1.1, pedido do Herick) o cinema saiu da lista: abre 24 horas
    const abertoK = (k) => { const h = HORARIO[k]; if (!h) return true; const x = dd().hora, aqui = (mt().onde || 'casa') === k, ch = aqui ? x : x + minViagem() / 60; return ch < h[1] && ch >= h[0]; };   // (revisão) a chegada também tem que ser antes de fechar: sem isso ele viajava 2 h e era posto para fora na porta
    const horarioTxt = (k) => { const h = HORARIO[k]; return h ? t(TX.hFunc, T(PT[k]), hh(h[0]), hh(h[1])) : T(TX.tarde); };
    function estadoPonto(k, I) {
      if (M.les && M.les.ativa()) return { vis: k === 'fisio', aqui: false, sub: '' };   // (8.0.28) lesionado: só a fisioterapia
      if (M.fam && M.fam.licFora && M.fam.licFora(k)) return { vis: false };   // (8.0.58) de licença-maternidade: nada de CT, estádio, academia nem esporte
      if (k === 'fisio') return { vis: false };
      const d = dd(), m = mt(), aqui = (m.onde || 'casa') === k, J = I && I.jogo;
      if (k === 'estadio') return { vis: !!(J && J.dia === d.dia && !J.fora && d.hora <= J.h + 0.2 && !jogoFora(I)), sub: J ? hh(J.h) : '' };   // (8.0.46) jogo em outra cidade: a saída é pelo CT
      if (k === 'ct' && jogoFora(I)) return { vis: true, aqui, sub: t(TX.delSub, hh(J.h)), viagem: true };   // (8.0.46) o CT não fecha para quem vai viajar com a delegação
      if (k === 'vila') return { vis: false };                           // (8.0.3) a rodoviária está no desenho; quem leva é o botão da borda (estadoVila)
      if (k === 'hosp') return { vis: !!M.hosp, aqui, sub: dur(minViagem()) };   // o hospital não fecha
      if (k === 'lazer' && !M.lazer) return { vis: false };            // (8.0.18) sem o lazerMetro.js o ponto some
      if ((k === 'quadra' || k === 'campo') && !M.lazer) return { vis: false };   // (8.0.27)
      if (k === 'cine' && !S().cinema) return { vis: false };            // (8.0.27) o cinema da cidadezinha (cinema.js) ainda não chegou
      if (k === 'casa') return { vis: true, aqui, sub: dur(minViagem()) };
      if (k === 'cassino' && !M.cas) return { vis: false };
      if (k === 'vet' && !S().adocao) return { vis: false };             // (8.6.0)
      if (k === 'esporte' && (!M.esp || !M.lojas || !M.lojas.tem('mtEsporte'))) return { vis: false };   // (8.0.49) sem o esporteMetro.js ou sem a sala (lojasMetro.js) o ponto some
            // (8.0.42) sem o cassinoMetro.js o ponto some
      const ab = abertoK(k), hq = HORARIO[k];                              // (8.0.44) o horário de cada lugar; fechado, o rótulo diz quando abre
      return { vis: true, aqui, off: !ab, offTxt: !ab && hq && d.hora < hq[0] ? t(TX.hAbre, hh(hq[0])) : '', sub: dur(minViagem()) };
    }
    function areaSegura() { let s = M.sonda; if (!s || !s.isConnected) { s = M.sonda = document.createElement('div'); s.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)'; raiz().appendChild(s); } const c = getComputedStyle(s); return { e: parseFloat(c.paddingLeft) || 0, d: parseFloat(c.paddingRight) || 0 }; }
    function posicionarRotulos() {
      if (!M.hud || !M.mapa || M.mapa.ilha) return; const cv = document.getElementById('game'); if (!cv) return; const r = cv.getBoundingClientRect(), c0 = { fov: 55, aspect: r.width / (r.height || 1), near: 0.3, far: 320 }, C = CAM_MAPA;
      const topo = M.hud.querySelector('.topo'), base = M.hud.querySelector('.base'), yTopo = (topo ? topo.getBoundingClientRect().bottom : r.top + 50) + 4, yBase = (base ? base.getBoundingClientRect().top : r.bottom - 52) - 4, sf = areaSegura();
      const oh = M.hud.getBoundingClientRect();   // (8.0.37) onde o painel do mapa começa na página (ver abaixo)
      const chave = [r.width, r.height, r.left | 0, r.top | 0, oh.left | 0, oh.top | 0, C.px, C.py, C.pz, C.tx, yTopo | 0, yBase | 0, M.aberto].concat(M.rotulos.map((q) => (q.b.hidden ? 0 : 1))).join(','); if (chave === M.rotChave) return; M.rotChave = chave;
      // (a câmera do jogo é mexida por outros passos do quadro: a conta usa uma cópia parada na pose do mapa)
      const cam = M.camL || (M.camL = new THREE.PerspectiveCamera(c0.fov, c0.aspect, c0.near, c0.far));
      if (cam.aspect !== c0.aspect || cam.fov !== c0.fov) { cam.aspect = c0.aspect; cam.fov = c0.fov; cam.updateProjectionMatrix(); }
      cam.position.set(api.OX + C.px, C.py, C.pz); cam.lookAt(api.OX + C.tx, C.ty, C.tz); cam.updateMatrixWorld(true);
      const v = M.v3 || (M.v3 = new THREE.Vector3());
      for (const { p, b } of M.rotulos) {
        if (b.hidden) continue; v.set(api.OX + p.x, p.solto ? 0.8 : 2.3, p.z).project(cam);
        let x = r.left + (v.x * 0.5 + 0.5) * r.width, y = r.top + (-v.y * 0.5 + 0.5) * r.height; const fora = v.z > 1 || x < r.left - 30 || x > r.right + 30 || y < yTopo - 30 || y > yBase + 30;
        b.style.visibility = fora && M.aberto !== p.k ? 'hidden' : '';
        // (8.0.3) o rótulo aberto é medido sem a largura do estado fechado e, na altura do botão da cidadezinha, fica à direita dele
        if (M.aberto === p.k) { b.style.width = b.style.height = ''; const w = b.offsetWidth || 110, h = b.offsetHeight || 46, naFaixa = Math.abs(y - h / 2 - 6 - (r.top + r.height / 2)) < h / 2 + 28; x = clamp(x, r.left + w / 2 + 6 + sf.e + (naFaixa ? 50 : 0), r.right - w / 2 - 60 - sf.d); y = clamp(y - h / 2 - 6, yTopo + h / 2, yBase - h / 2); }
        // (8.0.37) os quadradinhos ficam DENTRO do painel do mapa, então a posição é contada a partir do canto dele, não do canto da
        //   página. Quando o jogo é encaixado mais abaixo (o Canva deixa o iframe passar do topo da tela e o #raizJogo desce), a conta
        //   somava essa descida duas vezes e todos os ícones caíam abaixo dos prédios.
        b.style.left = Math.round(x - oh.left) + 'px'; b.style.top = Math.round(y - oh.top) + 'px'; p.sx = x; p.sy = y;
      }
      // a área de toque de cada quadradinho: 44 px quando cabe; menos quando o vizinho está perto (nunca um por cima do outro)
      const vis = M.rotulos.filter((q) => !q.b.hidden && q.b.style.visibility !== 'hidden' && M.aberto !== q.p.k), todos = M.rotulos.filter((q) => !q.b.hidden); let aperto = 60;
      for (const q of todos) for (const o of todos) if (o !== q) aperto = Math.min(aperto, Math.max(Math.abs(o.p.sx - q.p.sx), Math.abs(o.p.sy - q.p.sy)));
      const lado = Math.round(clamp(clamp(aperto / M.zoom * 0.7, 18, 26) / Math.pow(M.zoom, 0.4), 16, 26));   // (mais zoom: quadradinho menor e preso ao lugar; menos zoom: maior)
      M.hud.style.setProperty('--mq', lado + 'px');
      for (const q of vis) { let dm = 44; for (const o of vis) if (o !== q) dm = Math.min(dm, Math.max(Math.abs(o.p.sx - q.p.sx), Math.abs(o.p.sy - q.p.sy)) - 2); const t2 = Math.round(clamp(dm, lado + 2, 44)); q.b.style.width = q.b.style.height = t2 + 'px'; }
      for (const q of M.rotulos) if (M.aberto === q.p.k) q.b.style.width = q.b.style.height = '';
    }

    // ================================================================ O MAPA (a maquete da cidade grande; o desenho sai da chave do clube)
    // (8.0.0, rodada 3) a maquete viva: UMA malha parada (quadras, prédios, praças, a orla) e UMA malha que mexe (o "enxame": carros,
    // ônibus, motos, gente, passarinhos, barcos, o chafariz, a fumaça, os semáforos e os marcadores), reescrita a cada quadro.
    const PONTOS_EXTRA = [['quadra', 2], ['campo', 5], ['cine', 4], ['fisio', 1], ['tatu', 'r3'], ['joia', 'r4'], ['cassino', 'r5'], ['esporte', 'r6'], ['vet', 'r7']];   // (8.0.49) a Sagitário's em mais uma quadra de prédios comuns   // (8.0.32) o estúdio de tatuagem e a loja de acessórios em duas quadras de prédios comuns ('rN' = resto[N]: as 18 quadras pares acabam no 'fisio')   // (8.0.28) 'fisio': a clínica de fisioterapia do clube (só aparece com o jogador lesionado)   // (8.0.27, pedido do Herick) [ponto, n da quadra decorativa que ele ocupa]
    const PONTOS = ['casa', 'ct', 'estadio', 'academia', 'rest', 'loja', 'salao', 'conc', 'imob', 'vila', 'hosp', 'lazer'];   // (8.0.18) 'lazer' no fim também (atividades e entretenimento: lazerMetro.js)   // (8.0.3) 'hosp' no fim (os outros não mudam de quadra); 'vila' é a rodoviária desenhada (o botão dela fica na borda esquerda)
    function Enxame(A) {
      const itens = []; let nv = 0, pos = null, cor = null, malha = null;
      return {
        itens,
        // geo: um A.Geo com o modelo na origem, virado para +x; st: { x, y, z, yaw, mov(it, dt, t), asa (a ponta das asas bate) }
        add(geo, st) {
          const c = Math.cos(st.yaw || 0), s = Math.sin(st.yaw || 0);
          { const q = new A.Geo(); for (let i = 0; i < geo.p.length; i += 3) { const x = geo.p[i], z = geo.p[i + 2], a = geo.n[i], d = geo.n[i + 2]; q.p.push(x * c + z * s, geo.p[i + 1], -x * s + z * c); q.n.push(a * c + d * s, geo.n[i + 1], -a * s + d * c); q.c.push(geo.c[i], geo.c[i + 1], geo.c[i + 2]); } geo = soDeFrente(q); }   // gira o modelo e tira as faces de trás
          const n = geo.p.length / 3, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), c0 = 1, s0 = 0;
          for (let i = 0; i < n; i++) { const x = geo.p[i * 3], y = geo.p[i * 3 + 1], z = geo.p[i * 3 + 2], a = geo.n[i * 3], b = geo.n[i * 3 + 1], d = geo.n[i * 3 + 2]; P[i * 3] = x * c0 + z * s0; P[i * 3 + 1] = y; P[i * 3 + 2] = -x * s0 + z * c0; Nn[i * 3] = a; Nn[i * 3 + 1] = b; Nn[i * 3 + 2] = d; }
          let pontas = null; if (st.asa) { pontas = []; for (let i = 0; i < n; i++) if (Math.hypot(geo.p[i * 3], geo.p[i * 3 + 2]) > st.asa) pontas.push(i); }
          const it = Object.assign({ x: 0, y: 0, z: 0, vis: true }, st, { P, Nn, C: geo.c, off: nv, n, pontas }); itens.push(it); nv += n; return it;
        },
        fechar() {
          pos = new Float32Array(nv * 3); cor = new Float32Array(nv * 3); const nor = new Float32Array(nv * 3);
          for (const it of itens) { nor.set(it.Nn, it.off * 3); cor.set(it.C, it.off * 3); }
          const g = new THREE.BufferGeometry(), ap = new THREE.BufferAttribute(pos, 3); if (ap.setUsage) ap.setUsage(THREE.DynamicDrawUsage); else ap.dynamic = true;
          g.setAttribute('position', ap); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
          malha = new THREE.Mesh(g, A.MAT); malha.frustumCulled = false; this.tick(0, 0); return malha;
        },
        pintar(it, c) { const n = hexN(c), r = ((n >> 16) & 255) / 255, g2 = ((n >> 8) & 255) / 255, b = (n & 255) / 255; for (let i = 0; i < it.n; i++) { cor[(it.off + i) * 3] = r; cor[(it.off + i) * 3 + 1] = g2; cor[(it.off + i) * 3 + 2] = b; } malha.geometry.attributes.color.needsUpdate = true; },
        tick(dt, t) {
          for (const it of itens) {
            if (it.mov) it.mov(it, dt, t);
            const P = it.P, o = it.off * 3, x = it.x, y = it.vis ? it.y : -4000, z = it.z;   // (8.0.13) quem some vai para bem longe (em -90 ele ainda aparecia na borda de baixo da tela)
            for (let i = 0, n3 = it.n * 3; i < n3; i += 3) { pos[o + i] = P[i] + x; pos[o + i + 1] = P[i + 1] + y; pos[o + i + 2] = P[i + 2] + z; }
            if (it.pontas) { const b = Math.sin(t * 13 + it.fase) * 0.11; for (const i of it.pontas) pos[o + i * 3 + 1] += b; }
          }
          if (malha) malha.geometry.attributes.position.needsUpdate = true;
        },
        get n() { return itens.length; }, get verts() { return nv; },
      };
    }
    const hexN = (c) => parseInt(String(c).slice(1), 16);
    // (desempenho) a câmera do mapa é fixa e olha de cima, do sudeste: as faces viradas para o outro lado nunca aparecem e saem da malha
    function soDeFrente(geo) {
      const p = [], n = [], c = [];
      for (let i = 0; i < geo.p.length; i += 9) { if (geo.n[i] * 0.57 + geo.n[i + 1] * 0.59 + geo.n[i + 2] * 0.57 <= 0.02) continue; for (let k = 0; k < 9; k++) { p.push(geo.p[i + k]); n.push(geo.n[i + k]); c.push(geo.c[i + k]); } }
      geo.p = p; geo.n = n; geo.c = c; return geo;
    }
    function montarMapa(A) {
      const I = info(), m = mt(), kClube = (I && I.k) || 'x', rnd = rndDe(semDe('mapa|' + (m.semMapa || kClube))),   /* (8.0.29) a cidade monta o mapa */ uni = (I && I.time && I.time.uni) || ['#c8202e', '#f4f4f0'], c1 = uni[0], c2 = uni[1] || '#f4f4f0';
      M.monu = false; const grupo = new THREE.Group(), raizM = new THREE.Group(); grupo.add(raizM);
      const G = new A.Geo(), N = 6, BS = 5, RW = 1.5, TT = N * BS + (N + 1) * RW, x0 = -TT / 2, bc = (i) => x0 + RW + BS / 2 + i * (BS + RW), rc = (i) => x0 + RW / 2 + i * (BS + RW), H = TT / 2;
      const MP = M.pais ? M.pais.mapa() : null; let tP = null; const cp = (c) => (tP ? tP(c) : c);   // (8.1.2, pedido do Herick) os prédios, os telhados, as árvores e o monumento da praça mudam com o país; tP = a tinta da fachada do ponto que está sendo desenhado
      const noite = dd().hora >= 18.6 || dd().hora < 5.6, kk = K(), mis = (c, o, f) => (kk ? kk.mistura(c, o, f) : c), tom = (c) => (noite ? mis(cp(c), '#0c1220', 0.3) : cp(c));   // (8.0.13) de noite a luz do céu (que muda com a hora) escurece o resto: a tinta só ajuda
      const b = (w, h, d, c, x, y, z) => G.box(w, h, d, tom(c), x, y, z), cru = (w, h, d, c, x, y, z) => G.box(w, h, d, cp(c), x, y, z);
      const chao = (w, d, c, x, y, z, puro) => G.quad([x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2], puro ? c : tom(c), [0, 1, 0]);   // uma face deitada (2 triângulos)
      const par = (ex, w, h, c, x, y, z, sg, puro) => { const cc = puro ? c : tom(c); if (ex) G.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], cc, [0, 0, sg]); else G.quad([x, y, z - w / 2], [x, y, z + w / 2], [x, y + h, z + w / 2], [x, y + h, z - w / 2], cc, [sg, 0, 0]); };   // uma face em pé
      const enx = Enxame(A), anim = [];
      // ---------------- o chão: o entorno (o gramado, os morros), o asfalto, as faixas, as travessias
      const ASF = '#3a4048', CAL = '#9a9ea6', GRA = MP ? MP.gra : '#5aa848', AGUA = noite ? '#1f3a5a' : '#3f8ac8';
      // a ILHA: um quadradinho que flutua (a cidade no meio, uma margem de grama em três lados e a orla no quarto); nada de rua saindo para o nada
      const MG = 2.6, Hs = H + MG, TERRA = [MP ? MP.gra : '#6a9a4a', '#8a6a42', '#6e5236', '#5a5a62'];
      b(2 * Hs, 0.3, 2 * Hs, TERRA[0], 0, -0.36, 0); b(2 * Hs - 0.3, 0.7, 2 * Hs - 0.3, TERRA[1], 0, -1.06, 0); b(2 * Hs - 1.4, 0.8, 2 * Hs - 1.4, TERRA[2], 0, -1.86, 0); b(2 * Hs - 3.6, 0.9, 2 * Hs - 3.6, TERRA[3], 0, -2.76, 0); b(2 * Hs - 7, 0.9, 2 * Hs - 7, TERRA[3], 0, -3.66, 0);
      for (let q = 0; q < 14; q++) { const u = -Hs + 1.5 + rnd() * (2 * Hs - 3), lg = 0.6 + rnd() * 1.4; b(lg, 0.3 + rnd() * 0.5, 0.2, TERRA[2], u, -1.3 - rnd() * 0.3, Hs - 0.12); b(0.2, 0.3 + rnd() * 0.5, lg, TERRA[2], Hs - 0.12, -1.3 - rnd() * 0.3, u); }   // as pedras da borda
      b(TT + 0.6, 0.5, TT + 0.6, ASF, 0, -0.5, 0);
      for (let i = 0; i <= N; i++) {
        for (let k = -H + 1.1; k < H - 1; k += 2.3) { let cruza = false; for (let j = 0; j <= N; j++) if (Math.abs(k + 0.4 - rc(j)) < 1.25) cruza = true; if (cruza) continue; chao(0.8, 0.07, noite ? '#8a8670' : '#e8e2c0', k + 0.4, 0.004, rc(i), true); chao(0.07, 0.8, noite ? '#8a8670' : '#e8e2c0', rc(i), 0.004, k + 0.4, true); }
      }
      const ZEB = noite ? '#8a8a80' : '#e8e2d2';
      for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (const q of [-0.3, 0.3]) { chao(0.3, 0.32, ZEB, rc(i) + 1.02, 0.005, rc(j) + q, true); chao(0.32, 0.3, ZEB, rc(i) + q, 0.005, rc(j) + 1.02, true); }   // as faixas de pedestres
      // ---------------- quem fica em cada quadra
      const quadras = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) quadras.push([i, j]);
      const emb = (L) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
      const alt = emb(quadras.filter(([i, j]) => (i + j) % 2 === 0)), resto = emb(quadras.filter(([i, j]) => (i + j) % 2 === 1));
      const pontos = PONTOS.map((k, n) => ({ k, i: alt[n][0], j: alt[n][1], x: bc(alt[n][0]), z: bc(alt[n][1]) }));
      for (const [k, n] of PONTOS_EXTRA) { const q = typeof n === 'string' ? resto[+n.slice(1)] : alt[PONTOS.length + n]; if (q) pontos.push({ k, i: q[0], j: q[1], x: bc(q[0]), z: bc(q[1]) }); }   // (8.0.27) a quadra, o campinho e o cinema no lugar da quadra, da obra e do estacionamento
      const tipoDe = {}; pontos.forEach((p) => { tipoDe[p.i + ',' + p.j] = 'ponto'; });
      ['praca', 'praca', 'quadra', 'feira', 'estac', 'obra', 'torres', 'torres'].forEach((t2, n) => { const q = alt[PONTOS.length + n]; if (q && !tipoDe[q[0] + ',' + q[1]]) tipoDe[q[0] + ',' + q[1]] = t2; });
      ['praca', 'torres', 'escola'].forEach((t2, n) => { tipoDe[resto[n][0] + ',' + resto[n][1]] = t2; });
      const PAL = MP ? MP.pal : [['#c9b38c', '#a89068'], ['#b8c4cc', '#8a98a4'], ['#d8a080', '#b07a5a'], ['#a8b89c', '#7e9070'], ['#c8c0d8', '#9a90b0'], ['#e0d4b8', '#b8a888'], ['#d8c0a8', '#a88a70'], ['#e8d0c0', '#b89a88']];
      const TELH = MP ? MP.telh : ['#c8552b', '#b8482a', '#8a5a3a', '#5a6a7a', '#a8402a'], LOJA = ['#c8352b', '#2a64b8', '#4f9a3f', '#e8742a', '#7a4fb0', '#3fb7b0', '#f2c230'];
      const JAN = () => (noite ? (rnd() < 0.62 ? '#f2d860' : '#28303c') : (rnd() < 0.2 ? '#d8d2c2' : '#5a7a98'));
      // ---------------- as peças
      const janelas = (x, z, w, d, y0, h, passo) => {                    // as janelas (faces) nos quatro lados
        for (let y = y0; y < h - 0.3; y += passo || 0.52) {
          const nx = clamp(Math.floor(w / 0.7), 1, 3), nz = clamp(Math.floor(d / 0.7), 1, 3);
          for (let i = 0; i < nx; i++) { const px = x - w / 2 + (i + 0.5) * w / nx; par(true, 0.26, 0.26, JAN(), px, y, z + d / 2 + 0.006, 1, true); }
          for (let i = 0; i < nz; i++) { const pz = z - d / 2 + (i + 0.5) * d / nz; par(false, 0.26, 0.26, JAN(), x + w / 2 + 0.006, y, pz, 1, true); }
        }
      };
      const arvore = (...a) => { G.gt = 1; try { umaArvore(...a); } finally { G.gt = 0; } };   // (8.1.11) gt 1: árvore (as texturas dos modos Bonito e O melhor)
      const umaArvore = (x, z, s, cor) => { s = s || 1;
        if (MP) {                                                          // (8.1.2) a árvore típica do país
          const tp = MP.arv[rnd() < 0.62 ? 0 : 1], vd = cor || MP.verdes[Math.floor(rnd() * 2)], tr = '#6a4428';
          if (tp === 'palmeira') { palmeira(x, z); return; }
          if (tp === 'pinheiro') { b(0.1 * s, 0.24 * s, 0.1 * s, tr, x, 0.06, z); b(0.56 * s, 0.26 * s, 0.56 * s, vd, x, 0.26 * s, z); b(0.4 * s, 0.26 * s, 0.4 * s, vd, x, 0.52 * s, z); b(0.22 * s, 0.28 * s, 0.22 * s, MP.verdes[2], x, 0.78 * s, z); return; }
          if (tp === 'cipreste') { b(0.08 * s, 0.16 * s, 0.08 * s, tr, x, 0.06, z); b(0.26 * s, 0.9 * s, 0.26 * s, vd, x, 0.2 * s, z); b(0.14 * s, 0.2 * s, 0.14 * s, vd, x, 1.1 * s, z); return; }
          if (tp === 'araucaria') { b(0.08 * s, 0.9 * s, 0.08 * s, tr, x, 0.06, z); b(0.62 * s, 0.12 * s, 0.62 * s, vd, x, 0.9 * s, z); b(0.36 * s, 0.12 * s, 0.36 * s, vd, x, 1.04 * s, z); return; }
          if (tp === 'cacto') { b(0.12 * s, 0.7 * s, 0.12 * s, vd, x, 0.06, z); b(0.3 * s, 0.08 * s, 0.1 * s, vd, x + 0.12 * s, 0.34 * s, z); b(0.09 * s, 0.26 * s, 0.09 * s, vd, x + 0.24 * s, 0.34 * s, z); return; }
          if (tp === 'flor') { b(0.09 * s, 0.4 * s, 0.09 * s, tr, x, 0.06, z); b(0.6 * s, 0.34 * s, 0.6 * s, MP.verdes[2], x, 0.42 * s, z); b(0.36 * s, 0.18 * s, 0.36 * s, MP.verdes[1], x, 0.74 * s, z); return; }
          b(0.1 * s, 0.34 * s, 0.1 * s, tr, x, 0.06, z); b(0.56 * s, 0.5 * s, 0.56 * s, vd, x, 0.36 * s, z); return;
        } b(0.1 * s, 0.34 * s, 0.1 * s, '#6a4428', x, 0.06, z); b(0.56 * s, 0.5 * s, 0.56 * s, cor || (rnd() < 0.5 ? '#3f8a3a' : '#4f9a3f'), x, 0.36 * s, z); };
      const palmeira = (x, z) => { G.gt = 1; b(0.08, 0.9, 0.08, '#8a6a3a', x, 0.06, z); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b(dx ? 0.44 : 0.14, 0.05, dz ? 0.44 : 0.14, '#3f8a3a', x + dx * 0.24, 0.94 - 0.03, z + dz * 0.24); b(0.16, 0.1, 0.16, '#4f9a3f', x, 0.94, z); G.gt = 0; };
      const poste = (x, z) => { b(0.05, 0.9, 0.05, '#3a3a40', x, 0.06, z); cru(0.16, 0.05, 0.16, noite ? '#fff2b0' : '#d8dce0', x, 0.94, z); if (noite) chao(1.1, 1.1, '#4c5058', x, 0.007, z, true); };
      const banco = (x, z, ex) => { b(ex ? 0.5 : 0.16, 0.05, ex ? 0.16 : 0.5, '#8a5a2b', x, 0.16, z); b(ex ? 0.5 : 0.04, 0.16, ex ? 0.04 : 0.5, '#8a5a2b', x - (ex ? 0 : 0.08), 0.2, z - (ex ? 0.08 : 0)); };
      const carrinho = (x, z, ex, c) => { b(ex ? 0.72 : 0.36, 0.16, ex ? 0.36 : 0.72, c, x, 0.1, z); b(ex ? 0.36 : 0.32, 0.13, ex ? 0.32 : 0.36, '#2a3442', x, 0.26, z); };   // um carro parado
      const CORC = ['#c8202e', '#f2c230', '#f4f4f0', '#2a64b8', '#1c1c1f', '#4f9a3f', '#e8742a', '#8a9098', '#7a4fb0', '#3fb7b0'];
      const predio = (x, z, w, d, h, pal, ox, oz, loja) => {            // um prédio: corpo, cornija, janelas, o térreo com loja e toldo (do lado da rua) e o que vai no telhado
        G.gt = 4; b(w, h, d, pal[0], x, 0.06, z); G.gt = 0; b(w + 0.1, 0.08, d + 0.1, pal[1], x, h + 0.06, z); janelas(x, z, w, d, loja ? 0.78 : 0.34, h, 0.5);
        if (loja) { const cl = LOJA[Math.floor(rnd() * LOJA.length)], ex = Math.abs(oz) >= Math.abs(ox), sg = (ex ? oz : ox) >= 0 ? 1 : -1;
          if (ex) { par(true, w * 0.7, 0.3, noite ? '#f2e8b0' : '#a8c8d8', x, 0.14, z + sg * (d / 2 + 0.008), sg, true); b(w * 0.9, 0.05, 0.3, cl, x, 0.56, z + sg * (d / 2 + 0.15)); b(w * 0.3, 0.052, 0.3, '#f4f4ec', x, 0.56, z + sg * (d / 2 + 0.15)); }
          else { par(false, d * 0.7, 0.3, noite ? '#f2e8b0' : '#a8c8d8', x + sg * (w / 2 + 0.008), 0.14, z, sg, true); b(0.3, 0.05, d * 0.9, cl, x + sg * (w / 2 + 0.15), 0.56, z); b(0.3, 0.052, d * 0.3, '#f4f4ec', x + sg * (w / 2 + 0.15), 0.56, z); } }
        const tp = rnd(); if (tp < 0.3) { b(0.34, 0.3, 0.34, '#3f7ab0', x - w * 0.2, h + 0.14, z - d * 0.2); b(0.4, 0.04, 0.4, '#2a5a8a', x - w * 0.2, h + 0.44, z - d * 0.2); } else if (tp < 0.5) { b(0.03, 0.6, 0.03, '#3a3a40', x + w * 0.2, h + 0.14, z); b(0.24, 0.02, 0.02, '#3a3a40', x + w * 0.2, h + 0.62, z); }
        else if (tp < 0.7) { b(0.5, 0.16, 0.3, '#9aa0a8', x, h + 0.14, z + d * 0.15); b(0.24, 0.12, 0.24, '#8a9098', x - w * 0.25, h + 0.14, z - d * 0.2); } else if (tp < 0.85 && w > 1.3) { chao(w * 0.6, d * 0.6, '#5aa848', x, h + 0.145, z); b(0.2, 0.2, 0.2, '#3f8a3a', x + w * 0.15, h + 0.14, z); }
      };
      const casinha = (x, z, w, d, cor, tl, ex) => {                    // uma casa de telhado de duas águas, com porta, janela e chaminé
        const h = 0.62, tc = tom(tl); G.gt = 4; b(w, h, d, cor, x, 0.06, z); G.gt = 3; const y = h + 0.06, yc = y + 0.34;
        if (ex) { G.quad([x - w / 2 - 0.06, y, z - d / 2 - 0.06], [x + w / 2 + 0.06, y, z - d / 2 - 0.06], [x + w / 2 + 0.06, yc, z], [x - w / 2 - 0.06, yc, z], tc, [0, 1, -1]); G.quad([x - w / 2 - 0.06, y, z + d / 2 + 0.06], [x + w / 2 + 0.06, y, z + d / 2 + 0.06], [x + w / 2 + 0.06, yc, z], [x - w / 2 - 0.06, yc, z], tc, [0, 1, 1]); for (const s of [-1, 1]) G.tri([x + s * w / 2, y, z - d / 2], [x + s * w / 2, y, z + d / 2], [x + s * w / 2, yc, z], tom(cor), [s, 0, 0]); }
        else { G.quad([x - w / 2 - 0.06, y, z - d / 2 - 0.06], [x - w / 2 - 0.06, y, z + d / 2 + 0.06], [x, yc, z + d / 2 + 0.06], [x, yc, z - d / 2 - 0.06], tc, [-1, 1, 0]); G.quad([x + w / 2 + 0.06, y, z - d / 2 - 0.06], [x + w / 2 + 0.06, y, z + d / 2 + 0.06], [x, yc, z + d / 2 + 0.06], [x, yc, z - d / 2 - 0.06], tc, [1, 1, 0]); for (const s of [-1, 1]) G.tri([x - w / 2, y, z + s * d / 2], [x + w / 2, y, z + s * d / 2], [x, yc, z + s * d / 2], tom(cor), [0, 0, s]); }
        G.gt = 0; par(true, 0.16, 0.34, '#5a3a22', x - w * 0.2, 0.06, z + d / 2 + 0.006, 1); par(true, 0.2, 0.2, JAN(), x + w * 0.2, 0.3, z + d / 2 + 0.006, 1, true); par(true, 0.2, 0.2, JAN(), x, 0.3, z - d / 2 - 0.006, -1, true); par(false, 0.2, 0.2, JAN(), x + w / 2 + 0.006, 0.3, z, 1, true); par(false, 0.2, 0.2, JAN(), x - w / 2 - 0.006, 0.3, z, -1, true);
        b(0.12, 0.3, 0.12, '#8a5a4a', x + w * 0.25, yc - 0.2, z - d * 0.2);
      };
      const gentes = [];                                                 // onde a gente da maquete anda: { tipo: 'volta' (em volta da quadra) | 'vai' (vai e vem), ... }
      // ---------------- as quadras
      const F = {
        casas: (cx, cz) => { chao(BS - 0.7, BS - 0.7, GRA, cx, 0.065, cz); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = cx + dx * 1.2, z = cz + dz * 1.2, ex = rnd() < 0.5; if (rnd() < 0.1) { arvore(x, z, 1.3); continue; } casinha(x, z, ex ? 1.5 : 1.15, ex ? 1.15 : 1.5, PAL[Math.floor(rnd() * PAL.length)][0], TELH[Math.floor(rnd() * TELH.length)], ex); if (rnd() < 0.3) { chao(0.6, 0.36, noite ? '#2a5a8a' : '#5ab8e8', x + dx * 0.2, 0.07, cz + dz * 0.25, true); } else if (rnd() < 0.6) arvore(cx + dx * 0.3, z + dz * 0.75, 0.8); }
          for (const s of [-1, 1]) { b(0.03, 0.16, BS - 1.0, '#e8e2d2', cx + s * 0.02, 0.06, cz); } arvore(cx, cz, 1.0); },
        comercio: (cx, cz) => { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = 1.5 + rnd() * 0.45, d = 1.5 + rnd() * 0.45, h = 1.1 + Math.floor(rnd() * 4) * 0.5; predio(cx + dx * 1.12, cz + dz * 1.12, w, d, h, PAL[Math.floor(rnd() * PAL.length)], dx, dz * 1.01, true); } chao(0.5, 0.5, '#7a7e86', cx, 0.066, cz); b(0.2, 0.18, 0.2, '#2a64b8', cx, 0.06, cz); },
        torres: (cx, cz) => { const n = 1 + Math.floor(rnd() * 2); for (let q = 0; q < n; q++) { const x = cx + (n > 1 ? (q ? 1.05 : -1.05) : 0), z = cz + (n > 1 ? (q ? 0.5 : -0.5) : 0), w = n > 1 ? 1.7 : 2.6, h = 3.4 + rnd() * 2.6, pal = [['#8fb0c8', '#5a7a94'], ['#b8c4cc', '#7a8a98'], ['#a8c0b8', '#6a8a80'], ['#c8c0d8', '#8a80a8']][Math.floor(rnd() * 4)];
            b(w, h * 0.6, w, pal[0], x, 0.06, z); b(w - 0.3, h * 0.4, w - 0.3, pal[0], x, 0.06 + h * 0.6, z); b(w + 0.08, 0.06, w + 0.08, pal[1], x, 0.06 + h * 0.6, z); b(w - 0.22, 0.06, w - 0.22, pal[1], x, 0.06 + h, z); janelas(x, z, w, w, 0.5, h * 0.6, 0.42); janelas(x, z, w - 0.3, w - 0.3, h * 0.6 + 0.3, h + 0.2, 0.42);
            if (q === 0) { chao(0.7, 0.7, '#4a4e56', x, h + 0.125, z); chao(0.4, 0.08, '#f2c230', x, h + 0.13, z, true); chao(0.08, 0.4, '#f2c230', x - 0.16, h + 0.13, z, true); chao(0.08, 0.4, '#f2c230', x + 0.16, h + 0.13, z, true); } else { b(0.04, 1.0, 0.04, '#c9ced4', x, h + 0.12, z); cru(0.08, 0.08, 0.08, '#c8202e', x, h + 1.1, z); } }
          for (const [dx, dz] of [[-2, 2], [2, -2], [2, 2]]) arvore(cx + dx * 0.95, cz + dz * 0.95, 0.9); b(0.9, 0.1, 0.5, '#8a8e96', cx - 1.4, 0.06, cz - 1.6); chao(0.7, 0.3, noite ? '#2a5a8a' : '#7ab8e8', cx - 1.4, 0.165, cz - 1.6, true); },
        praca: (cx, cz) => { chao(BS - 0.6, BS - 0.6, GRA, cx, 0.065, cz); chao(BS - 0.6, 0.5, '#d8c8a0', cx, 0.068, cz); chao(0.5, BS - 0.6, '#d8c8a0', cx, 0.068, cz); chao(1.5, 1.5, '#d8c8a0', cx, 0.069, cz);
          const monu = MP && MP.monumento && !M.monu; if (monu) { M.monu = { x: cx, z: cz }; chao(1.7, 1.7, '#c9c4b8', cx, 0.0695, cz); MP.monumento((w, h, d, c, dx, y, dz) => b(w, h * 1.25, d, c, cx + dx, 0.06 + (y - 0.06) * 1.25, cz + dz)); }   // (8.1.2) o monumento do país na primeira praça
          else { b(1.0, 0.14, 1.0, '#b8bec6', cx, 0.06, cz); chao(0.8, 0.8, noite ? '#2a5a8a' : '#6ac0f0', cx, 0.205, cz, true); b(0.16, 0.34, 0.16, '#b8bec6', cx, 0.06, cz); }
          if (!monu) for (let q = 0; q < 4; q++) { const g = new A.Geo(); g.box(0.07, 0.22, 0.07, noite ? '#8ab0d8' : '#d8f0ff', 0, 0, 0); const a = q * Math.PI / 2; enx.add(g, { x: cx + Math.cos(a) * 0.2, z: cz + Math.sin(a) * 0.2, y0: 0.3, fase: q * 1.6, mov: (it, dt, t) => { it.y = it.y0 + Math.abs(Math.sin(t * 3 + it.fase)) * 0.22; } }); }   // os jatos do chafariz
          for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { arvore(cx + dx * 1.5, cz + dz * 1.5, 1.15); arvore(cx + dx * 0.75, cz + dz * 1.75, 0.8, '#4f9a3f'); b(0.5, 0.06, 0.2, dx * dz > 0 ? '#e86a9a' : '#f2c230', cx + dx * 1.7, 0.07, cz + dz * 0.6); }
          banco(cx - 0.95, cz - 0.5, false); banco(cx + 0.95, cz + 0.5, false); banco(cx + 0.5, cz - 0.95, true); poste(cx - 0.55, cz + 0.55); poste(cx + 0.55, cz - 0.55);
          b(0.5, 0.04, 0.16, '#c8352b', cx - 1.45, 0.3, cz + 0.9); b(0.04, 0.3, 0.04, '#3a3a40', cx - 1.68, 0.06, cz + 0.9); G.quad([cx - 1.2, 0.34, cz + 0.82], [cx - 1.2, 0.34, cz + 0.98], [cx - 0.8, 0.07, cz + 0.98], [cx - 0.8, 0.07, cz + 0.82], tom('#f2c230'), [1, 1, 0]);   // o escorregador
          for (const s of [-1, 1]) b(0.04, 0.44, 0.04, '#2a64b8', cx + 1.35 + s * 0.26, 0.06, cz - 1.0); b(0.6, 0.04, 0.04, '#2a64b8', cx + 1.35, 0.5, cz - 1.0); for (const s of [-1, 1]) b(0.12, 0.03, 0.08, '#f2c230', cx + 1.35 + s * 0.13, 0.2, cz - 1.0);   // o balanço
          gentes.push({ tipo: 'vai', x: cx - 2.0, z: cz + (monu ? 1.2 : 0.0), ex: true, amp: 4.0 }, { tipo: 'vai', x: cx + (monu ? 1.2 : 0), z: cz - 2.0, ex: false, amp: 4.0 }, { tipo: 'fica', x: cx - 0.8, z: cz - 0.5 }, { tipo: 'fica', x: cx + 1.1, z: cz + 0.5 }); },
        quadra: (cx, cz) => { chao(BS - 0.6, BS - 0.6, '#6a8a6a', cx, 0.065, cz); chao(3.4, 2.0, '#c8663a', cx, 0.068, cz - 0.8); for (const [w, d, dx, dz] of [[3.4, 0.05, 0, -1.0], [3.4, 0.05, 0, 1.0], [0.05, 2.0, -1.7, 0], [0.05, 2.0, 1.7, 0], [0.05, 2.0, 0, 0]]) chao(w, d, '#f4f4f0', cx + dx, 0.07, cz - 0.8 + dz, true); chao(0.5, 0.5, '#f4f4f0', cx, 0.0695, cz - 0.8, true); chao(0.4, 0.4, '#c8663a', cx, 0.07, cz - 0.8);
          for (const s of [-1, 1]) { b(0.04, 0.5, 0.04, '#c9ced4', cx + s * 1.78, 0.06, cz - 0.8); b(0.04, 0.22, 0.3, '#f4f4f0', cx + s * 1.72, 0.44, cz - 0.8); b(0.05, 0.3, 0.6, '#f4f4f0', cx + s * 1.66, 0.06, cz - 0.8); }
          for (let q = 0; q < 3; q++) b(3.0, 0.12 + q * 0.12, 0.22, q % 2 ? c2 : c1, cx, 0.06, cz + 0.6 + q * 0.22); chao(1.6, 1.0, '#3f7ab0', cx - 0.9, 0.068, cz + 1.75); chao(1.2, 0.04, '#f4f4f0', cx - 0.9, 0.07, cz + 1.75, true); arvore(cx + 1.6, cz + 1.7, 1.2); arvore(cx + 0.8, cz + 1.8, 0.9); poste(cx - 2.0, cz - 2.0); poste(cx + 2.0, cz - 2.0);
          for (let q = 0; q < 4; q++) gentes.push({ tipo: 'vai', x: cx - 1.3 + (q % 2) * 0.4, z: cz - 1.4 + q * 0.38, ex: true, amp: 2.2 + q * 0.2, vel: 1.5, cor: q % 2 ? c1 : '#f4f4f0' }); },
        feira: (cx, cz) => { chao(BS - 0.6, BS - 0.6, '#b8a888', cx, 0.065, cz); for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const x = cx - 1.5 + q * 1.0, z = cz - 1.4 + r * 1.4, cl = LOJA[(r * 4 + q) % LOJA.length]; b(0.7, 0.16, 0.44, '#8a5a2b', x, 0.06, z); for (let i = 0; i < 2; i++) b(0.26, 0.08, 0.3, ['#e8742a', '#c8352b', '#f2c230', '#4f9a3f'][(q + i + r) % 4], x - 0.16 + i * 0.32, 0.22, z); b(0.03, 0.5, 0.03, '#3a3a40', x + 0.36, 0.06, z + 0.26); b(0.8, 0.04, 0.6, cl, x, 0.56, z); b(0.27, 0.042, 0.6, '#f4f4ec', x, 0.56, z); }
          for (let r = 0; r < 2; r++) gentes.push({ tipo: 'vai', x: cx - 2.0, z: cz - 0.7 + r * 1.4, ex: true, amp: 4.0 }, { tipo: 'vai', x: cx - 1.6 + r * 2.4, z: cz - 0.75 + r * 1.45, ex: true, amp: 1.2, vel: 0.5 }); },
        estac: (cx, cz) => { chao(BS - 0.6, BS - 0.6, '#4a4e56', cx, 0.065, cz); for (let r = 0; r < 2; r++) for (let q = 0; q < 6; q++) { const x = cx - 1.75 + q * 0.7, z = cz - 1.2 + r * 2.4; chao(0.03, 0.9, '#e8e2c0', x - 0.35, 0.068, z, true); if (rnd() < 0.72) carrinho(x, z, false, CORC[Math.floor(rnd() * CORC.length)]); }
          b(0.5, 0.5, 0.5, '#f2c230', cx + 1.9, 0.06, cz + 0.0); b(0.6, 0.05, 0.6, '#1c1c1f', cx + 1.9, 0.56, cz); b(0.9, 0.04, 0.04, '#c8352b', cx + 1.4, 0.3, cz + 0.34); poste(cx - 2.0, cz); poste(cx, cz); },
        obra: (cx, cz) => { chao(BS - 0.6, BS - 0.6, '#b89a6a', cx, 0.065, cz); for (let f = 0; f < 3; f++) { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]) b(0.12, 0.6, 0.12, '#9aa0a8', cx - 0.6 + dx * 0.9, 0.06 + f * 0.6, cz - 0.5 + dz * 0.8); b(2.1, 0.07, 1.9, '#8a9098', cx - 0.6, 0.62 + f * 0.6, cz - 0.5); }
          b(0.16, 3.6, 0.16, '#f2c230', cx + 1.5, 0.06, cz + 1.2); b(3.0, 0.1, 0.12, '#f2c230', cx + 0.6, 3.5, cz + 1.2); b(0.5, 0.26, 0.3, '#8a9098', cx + 2.2, 3.3, cz + 1.2); b(0.02, 1.2, 0.02, '#1c1c1f', cx - 0.5, 2.3, cz + 1.2); b(0.3, 0.2, 0.3, '#8a5a2b', cx - 0.5, 2.1, cz + 1.2); b(0.3, 0.3, 0.3, '#3f7ab0', cx + 1.5, 3.64, cz + 1.2);
          b(0.8, 0.3, 0.8, '#d8c080', cx + 1.4, 0.06, cz - 1.5); b(0.5, 0.16, 0.5, '#e0c890', cx + 1.4, 0.36, cz - 1.5); b(0.7, 0.24, 0.6, '#8a8e96', cx - 1.7, 0.06, cz + 1.6); for (let q = 0; q < 4; q++) { b(0.04, 0.3, 1.0, q % 2 ? '#f2c230' : '#1c1c1f', cx + 2.14, 0.06, cz - 1.6 + q * 1.0); b(1.0, 0.3, 0.04, q % 2 ? '#1c1c1f' : '#f2c230', cx - 1.6 + q * 1.0, 0.06, cz + 2.14); }
          gentes.push({ tipo: 'vai', x: cx + 0.2, z: cz + 1.7, ex: true, amp: 1.4, vel: 0.5, cor: '#f2c230' }, { tipo: 'vai', x: cx + 0.9, z: cz - 0.9, ex: false, amp: 1.2, vel: 0.5, cor: '#e8742a' }); },
        escola: (cx, cz) => { chao(BS - 0.6, BS - 0.6, '#c8b898', cx, 0.065, cz); b(3.6, 0.9, 1.2, '#f2e2a8', cx, 0.06, cz - 1.5); b(3.7, 0.08, 1.3, '#c8552b', cx, 0.96, cz - 1.5); janelas(cx, cz - 1.5, 3.6, 1.2, 0.36, 1.0, 0.5); b(1.2, 0.9, 2.2, '#f2e2a8', cx - 1.2, 0.06, cz + 0.2); b(1.3, 0.08, 2.3, '#c8552b', cx - 1.2, 0.96, cz + 0.2); janelas(cx - 1.2, cz + 0.2, 1.2, 2.2, 0.36, 1.0, 0.5);
          b(0.04, 1.4, 0.04, '#c9ced4', cx + 0.2, 0.06, cz - 0.6); cru(0.4, 0.24, 0.03, '#4f9a3f', cx + 0.42, 1.2, cz - 0.6); chao(1.8, 1.4, '#3f7ab0', cx + 1.2, 0.068, cz + 1.0); chao(1.8, 0.04, '#f4f4f0', cx + 1.2, 0.07, cz + 1.0, true); arvore(cx + 2.0, cz - 0.4, 1.0); arvore(cx - 0.2, cz + 1.9, 1.1);
          for (let q = 0; q < 5; q++) gentes.push({ tipo: 'vai', x: cx + 0.5 + (q % 3) * 0.3, z: cz + 0.5 + q * 0.24, ex: true, amp: 1.2 + (q % 2) * 0.3, vel: 1.2, peq: true }); },
      };
      // ---------------- os pontos (a construção de cada um; as cores do clube no CT e no estádio; a casa muda com o nível)
      const nvCasa = clamp(m.casa | 0, 0, 3);
      const P = {
        casa: (x, z) => {
          chao(BS - 0.6, BS - 0.6, GRA, x, 0.065, z); chao(0.5, 1.4, '#d8c8a0', x, 0.068, z + 1.6);
          if (nvCasa === 0) { casinha(x, z - 0.3, 2.2, 1.8, '#f2e2c0', '#c8552b', true); arvore(x - 1.7, z + 1.2, 1.1); b(0.5, 0.2, 0.3, c1, x + 1.5, 0.06, z + 1.5); }
          else if (nvCasa === 1) { b(2.4, 3.0, 2.0, '#d8c8b0', x, 0.06, z - 0.4); b(2.5, 0.08, 2.1, '#a88a70', x, 3.06, z - 0.4); janelas(x, z - 0.4, 2.4, 2.0, 0.4, 3.0, 0.6); for (let f = 0; f < 4; f++) b(1.0, 0.05, 0.3, '#8a8e96', x + 0.5, 0.66 + f * 0.6, z + 0.74); par(true, 0.4, 0.5, '#5a3a22', x - 0.6, 0.06, z + 0.608, 1); arvore(x - 1.8, z + 1.4, 1.0); arvore(x + 1.8, z + 1.4, 1.0); }
          else if (nvCasa === 2) { casinha(x - 0.5, z - 0.6, 2.6, 2.0, '#a8c4a0', '#8a5a3a', true); b(1.0, 0.5, 0.9, '#a8c4a0', x + 1.4, 0.06, z - 0.9); b(1.1, 0.06, 1.0, '#8a5a3a', x + 1.4, 0.56, z - 0.9); arvore(x + 1.6, z + 0.9, 1.3); b(0.3, 0.2, 0.2, '#3a3a40', x - 1.7, 0.06, z + 1.2); b(0.04, 0.3, 0.5, '#f4f4f0', x + 0.6, 0.06, z + 1.2); for (let q = 0; q < 9; q++) { b(0.04, 0.2, 0.04, '#f4f4f0', x - 2.1 + q * 0.52, 0.06, z + 2.1); } b(4.2, 0.03, 0.03, '#f4f4f0', x, 0.2, z + 2.1); }
          else { b(3.4, 1.0, 1.9, '#f4f0e6', x - 0.2, 0.06, z - 0.9); b(3.5, 0.08, 2.0, '#2a3448', x - 0.2, 1.06, z - 0.9); b(2.0, 0.8, 1.5, '#f4f0e6', x - 0.5, 1.14, z - 0.9); b(2.1, 0.08, 1.6, '#2a3448', x - 0.5, 1.94, z - 0.9); janelas(x - 0.2, z - 0.9, 3.4, 1.9, 0.36, 1.0, 0.5); janelas(x - 0.5, z - 0.9, 2.0, 1.5, 1.36, 2.0, 0.5); for (const s of [-1, 1]) b(0.1, 0.94, 0.1, '#c9a43a', x - 0.2 + s * 0.5, 0.06, z + 0.16);
            b(1.9, 0.08, 1.1, '#e8e2d2', x + 0.9, 0.06, z + 1.2); chao(1.6, 0.8, noite ? '#2a6a9a' : '#4ac0f0', x + 0.9, 0.145, z + 1.2, true); for (const s of [-1, 1]) b(0.4, 0.06, 0.16, '#f4f4f0', x + 0.9 + s * 0.5, 0.07, z + 1.95); palmeira(x - 1.9, z + 1.2); palmeira(x + 2.1, z - 0.2); for (let q = 0; q < 9; q++) b(0.3, 0.22, 0.04, '#2a3448', x - 2.08 + q * 0.52, 0.06, z + 2.16); }
        },
        ct: (x, z) => { chao(BS - 0.5, BS - 0.5, '#4f9a3f', x, 0.065, z); for (let q = 0; q < 6; q++) chao(0.7, 2.8, q % 2 ? '#4f9a3f' : '#5aa848', x - 1.75 + q * 0.7, 0.068, z + 0.7); for (const [w, d, dx, dz] of [[4.2, 0.05, 0, -1.4], [4.2, 0.05, 0, 1.4], [0.05, 2.8, -2.1, 0], [0.05, 2.8, 2.1, 0], [0.05, 2.8, 0, 0], [0.5, 0.05, -1.85, -0.5], [0.5, 0.05, -1.85, 0.5], [0.5, 0.05, 1.85, -0.5], [0.5, 0.05, 1.85, 0.5]]) chao(w, d, '#f4f4f0', x + dx, 0.07, z + 0.7 + dz, true);
          for (const s of [-1, 1]) { b(0.05, 0.3, 0.05, '#f4f4f0', x + s * 2.14, 0.06, z + 0.4); b(0.05, 0.3, 0.05, '#f4f4f0', x + s * 2.14, 0.06, z + 1.0); b(0.05, 0.05, 0.65, '#f4f4f0', x + s * 2.14, 0.34, z + 0.7); }
          b(4.4, 1.0, 1.1, c1, x, 0.06, z - 1.7); b(4.5, 0.1, 1.2, c2, x, 1.06, z - 1.7); janelas(x, z - 1.7, 4.4, 1.1, 0.36, 1.1, 0.5); par(true, 0.7, 0.5, c2, x, 0.06, z - 1.144, 1); b(0.04, 1.6, 0.04, '#c9ced4', x + 2.0, 0.06, z - 1.0); for (let q = 0; q < 5; q++) b(0.1, 0.12, 0.1, '#e8742a', x - 1.2 + q * 0.3, 0.07, z + 1.9);
          for (let q = 0; q < 6; q++) gentes.push({ tipo: 'vai', x: x - 1.7 + (q % 3) * 0.5, z: z + 0.0 + q * 0.26, ex: true, amp: 1.6 + (q % 3) * 0.5, vel: 1.4 + (q % 2) * 0.5, cor: q % 2 ? c1 : '#f2c230' }); },
        estadio: (x, z) => { chao(BS - 0.4, BS - 0.4, '#8a8e96', x, 0.065, z); chao(2.6, 1.6, '#4f9a3f', x, 0.07, z); for (const [w, d, dx, dz] of [[2.4, 0.04, 0, -0.74], [2.4, 0.04, 0, 0.74], [0.04, 1.5, -1.2, 0], [0.04, 1.5, 1.2, 0], [0.04, 1.5, 0, 0]]) chao(w, d, '#f4f4f0', x + dx, 0.072, z + dz, true);
          for (let n = 0; n < 4; n++) { const h = 0.3 + n * 0.34, w = 3.0 + n * 0.46, d = 2.0 + n * 0.46, c = n % 2 ? c2 : c1; b(w, h, 0.24, c, x, 0.06, z - d / 2); b(w, h, 0.24, c, x, 0.06, z + d / 2); b(0.24, h, d, c, x - w / 2, 0.06, z); b(0.24, h, d, c, x + w / 2, 0.06, z); }
          b(4.7, 0.1, 0.7, '#d8dce0', x, 1.6, z - 2.0); for (const s of [-1, 1]) b(0.08, 1.56, 0.08, '#c9ced4', x + s * 2.2, 0.06, z - 2.2);
          for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { b(0.1, 2.5, 0.1, '#c9ced4', x + sx * 2.28, 0.06, z + sz * 1.9); cru(0.5, 0.3, 0.14, noite ? '#fff8d0' : '#e8e8e8', x + sx * 2.2, 2.5, z + sz * 1.84); if (noite) chao(1.3, 0.8, '#6ab85a', x + sx * 0.6, 0.073, z + sz * 0.36, true); }
          for (let q = 0; q < 4; q++) { const g = new A.Geo(); g.box(0.34, 0.2, 0.03, q % 2 ? c2 : c1, 0.19, 0, 0); b(0.03, 0.7, 0.03, '#c9ced4', x - 1.5 + q * 1.0, 1.46, z + 1.72); enx.add(g, { x: x - 1.5 + q * 1.0, z: z + 1.72, y0: 1.94, fase: q, mov: (it, dt, t) => { it.y = it.y0 + Math.sin(t * 5 + it.fase) * 0.03; } }); } },
        academia: (x, z) => { chao(BS - 0.6, BS - 0.6, '#b8bec6', x, 0.065, z); b(3.6, 1.5, 2.6, '#e8742a', x, 0.06, z - 0.5); b(3.7, 0.1, 2.7, '#b8521a', x, 1.56, z - 0.5); par(true, 3.0, 0.8, noite ? '#f2e8b0' : '#a8d8f0', x, 0.24, z + 0.808, 1, true); for (let q = 0; q < 4; q++) b(0.3, 0.3, 0.1, '#3a3a40', x - 1.05 + q * 0.7, 0.3, z + 0.7); b(1.0, 0.14, 0.14, '#1c1c1f', x, 2.06, z - 0.5); for (const s of [-1, 1]) { b(0.16, 0.5, 0.5, '#1c1c1f', x + s * 0.56, 1.88, z - 0.5); b(0.04, 0.4, 0.04, '#3a3a40', x + s * 0.3, 1.66, z - 0.5); }
          arvore(x - 1.9, z + 1.6, 1.0); arvore(x + 1.9, z + 1.6, 1.0); banco(x, z + 1.7, true); gentes.push({ tipo: 'vai', x: x - 1.5, z: z + 1.3, ex: true, amp: 3.0, vel: 1.6, cor: '#e8742a' }); },
        rest: (x, z) => { chao(BS - 0.6, BS - 0.6, '#d8c8a0', x, 0.065, z); b(3.2, 1.2, 2.2, '#f4ecd8', x, 0.06, z - 0.8); b(3.3, 0.1, 2.3, '#b8986a', x, 1.26, z - 0.8); janelas(x, z - 0.8, 3.2, 2.2, 0.4, 1.2, 0.6); b(0.3, 0.7, 0.3, '#8a5a4a', x + 1.1, 1.3, z - 1.3); for (let n = 0; n < 6; n++) b(0.54, 0.05, 0.7, n % 2 ? '#f4f4f0' : '#c8202e', x - 1.35 + n * 0.54, 0.86, z + 0.62);
          for (let q = 0; q < 3; q++) { const g = new A.Geo(); g.box(0.2, 0.16, 0.2, noite ? '#5a606c' : '#e8e8e8', 0, 0, 0); enx.add(g, { x: x + 1.1, z: z - 1.3, fase: q * 0.7, mov: (it, dt, t) => { const u = ((t * 0.5 + it.fase) % 2.1) / 2.1; it.y = 2.0 + u * 1.6; it.x = x + 1.1 + u * 0.5; } }); }   // a fumaça da chaminé
          for (const [dx, dz] of [[-1.2, 1.5], [0, 1.6], [1.2, 1.5]]) { b(0.34, 0.03, 0.34, '#f4f4f0', x + dx, 0.3, z + dz); b(0.05, 0.24, 0.05, '#3a3a40', x + dx, 0.06, z + dz); b(0.6, 0.04, 0.6, dx ? '#c8202e' : '#f2c230', x + dx, 0.66, z + dz); b(0.03, 0.36, 0.03, '#8a5a2b', x + dx, 0.3, z + dz); gentes.push({ tipo: 'fica', x: x + dx + 0.26, z: z + dz }); } arvore(x - 2.0, z - 1.8, 0.9); },
        loja: (x, z) => { chao(BS - 0.6, BS - 0.6, '#c8c0d8', x, 0.065, z); b(3.4, 1.9, 2.4, '#e86a9a', x, 0.06, z - 0.6); b(3.5, 0.1, 2.5, '#b04870', x, 1.96, z - 0.6); par(true, 2.8, 0.7, noite ? '#f2e8b0' : '#bfe0f0', x, 0.2, z + 0.608, 1, true); for (let q = 0; q < 3; q++) { b(0.12, 0.34, 0.08, '#f4f4f0', x - 0.9 + q * 0.9, 0.24, z + 0.56); b(0.24, 0.2, 0.1, LOJA[q + 1], x - 0.9 + q * 0.9, 0.4, z + 0.56); } b(3.0, 0.34, 0.1, '#1c1c1f', x, 1.3, z + 0.64); b(1.2, 0.5, 0.06, '#f2c230', x, 2.06, z - 0.6); janelas(x, z - 0.6, 3.4, 2.4, 1.1, 1.9, 0.5);
          arvore(x - 1.9, z + 1.5, 1.0); banco(x + 1.4, z + 1.6, true); poste(x + 2.0, z + 2.0); gentes.push({ tipo: 'vai', x: x - 1.6, z: z + 1.1, ex: true, amp: 3.2 }, { tipo: 'fica', x: x + 0.2, z: z + 0.9 }); },
        salao: (x, z) => { chao(BS - 0.6, BS - 0.6, '#b8d8d4', x, 0.065, z); b(3.0, 1.4, 2.2, '#3fb7b0', x, 0.06, z - 0.6); b(3.1, 0.1, 2.3, '#2a8a84', x, 1.46, z - 0.6); par(true, 2.2, 0.7, noite ? '#f2e8b0' : '#bfe0f0', x - 0.2, 0.2, z + 0.508, 1, true); for (let n = 0; n < 5; n++) b(0.16, 0.16, 0.16, n % 2 ? '#f4f4f0' : (n % 4 ? '#2a64b8' : '#c8202e'), x + 1.7, 0.3 + n * 0.16, z + 0.7); b(0.2, 0.06, 0.2, '#c9ced4', x + 1.7, 1.1, z + 0.7); b(0.2, 0.24, 0.2, '#c9ced4', x + 1.7, 0.06, z + 0.7); b(2.6, 0.05, 0.5, '#f4f4f0', x, 0.96, z + 0.74); b(0.9, 0.052, 0.5, '#e86a9a', x, 0.96, z + 0.74);
          arvore(x - 1.9, z + 1.6, 1.0); for (const s of [-1, 0, 1]) b(0.3, 0.12, 0.3, s ? '#e86a9a' : '#f2c230', x - 0.6 + s * 0.5, 0.07, z + 1.9); gentes.push({ tipo: 'fica', x: x + 1.0, z: z + 1.0 }); },
        conc: (x, z) => { chao(BS - 0.5, BS - 0.5, '#4a4e56', x, 0.065, z); b(4.2, 1.3, 1.9, '#dfe6ec', x, 0.06, z - 1.1); b(4.4, 0.12, 2.1, '#2a64b8', x, 1.36, z - 1.1); par(true, 3.8, 0.8, noite ? '#f2e8b0' : '#bfe0f0', x, 0.2, z - 0.144, 1, true); for (let q = 0; q < 3; q++) carrinho(x - 1.3 + q * 1.3, z - 0.6, true, ['#c8202e', '#f2c230', '#1c1c1f'][q]); for (let q = 0; q < 5; q++) { chao(0.03, 0.9, '#e8e2c0', x - 1.9 + q * 0.95, 0.068, z + 1.3, true); if (q < 4) carrinho(x - 1.42 + q * 0.95, z + 1.3, false, CORC[(q * 3 + 1) % CORC.length]); }
          b(0.06, 1.9, 0.06, '#c9ced4', x + 2.0, 0.06, z + 0.4); b(0.7, 0.4, 0.08, '#2a64b8', x + 2.0, 1.6, z + 0.4); for (let q = 0; q < 6; q++) cru(0.14, 0.12, 0.02, LOJA[q], x - 1.8 + q * 0.72, 1.0, z + 0.3); b(3.9, 0.02, 0.02, '#3a3a40', x, 1.1, z + 0.3); for (const s of [-1, 1]) b(0.04, 1.1, 0.04, '#3a3a40', x + s * 1.95, 0.06, z + 0.3); },
        imob: (x, z) => { chao(BS - 0.6, BS - 0.6, '#d8d0b8', x, 0.065, z); b(2.4, 2.6, 2.2, '#f2c230', x - 0.8, 0.06, z - 0.6); b(2.5, 0.1, 2.3, '#b88a10', x - 0.8, 2.66, z - 0.6); janelas(x - 0.8, z - 0.6, 2.4, 2.2, 0.8, 2.6, 0.55); par(true, 1.6, 0.5, noite ? '#f2e8b0' : '#bfe0f0', x - 0.8, 0.16, z + 0.508, 1, true); casinha(x + 1.3, z + 0.9, 1.1, 0.9, '#f4f0e6', '#c8552b', true); b(0.06, 0.8, 0.06, '#6a4428', x + 1.3, 0.06, z + 1.9); b(0.7, 0.4, 0.05, '#c8202e', x + 1.3, 0.6, z + 1.9); b(0.5, 0.1, 0.06, '#f4f4f0', x + 1.3, 0.76, z + 1.91); arvore(x + 1.8, z - 1.5, 1.2); arvore(x - 2.0, z + 1.7, 0.9); },
        hosp: (x, z) => { chao(BS - 0.5, BS - 0.5, '#c8d0d8', x, 0.065, z); b(3.8, 2.4, 2.0, '#f4f6f8', x, 0.06, z - 0.9); b(3.9, 0.12, 2.1, '#3a8ac8', x, 2.46, z - 0.9); b(3.82, 0.16, 2.02, '#3a8ac8', x, 1.2, z - 0.9); janelas(x, z - 0.9, 3.8, 2.0, 0.4, 2.4, 0.55);
          b(1.5, 0.08, 0.9, '#3a8ac8', x, 1.0, z + 0.5); for (const sx of [-0.65, 0.65]) b(0.08, 0.94, 0.08, '#c9ced4', x + sx, 0.06, z + 0.85); par(true, 1.1, 0.8, noite ? '#f2e8b0' : '#bfe0f0', x, 0.1, z + 0.108, 1, true);
          b(0.9, 0.9, 0.1, '#2f6f9a', x, 2.6, z - 0.9); for (const sx of [-0.22, 0.22]) b(0.14, 0.6, 0.04, '#f4f6f8', x + sx, 2.75, z - 0.84); b(0.44, 0.14, 0.04, '#f4f6f8', x, 2.98, z - 0.84);
          b(1.3, 0.5, 0.62, '#f4f6f8', x + 1.2, 0.2, z + 1.5); b(1.32, 0.1, 0.64, '#e8742a', x + 1.2, 0.36, z + 1.5); b(0.4, 0.24, 0.6, noite ? '#f2e8b0' : '#bfe0f0', x + 1.6, 0.44, z + 1.5); b(0.2, 0.08, 0.2, '#3a8ac8', x + 1.0, 0.7, z + 1.5); for (const sx of [-0.4, 0.4]) b(0.24, 0.2, 0.66, '#1c1c1f', x + 1.2 + sx, 0.06, z + 1.5);
          arvore(x - 1.9, z + 1.5, 1.0); banco(x - 0.6, z + 1.7, true); gentes.push({ tipo: 'fica', x: x - 0.9, z: z + 1.2 }, { tipo: 'vai', x: x - 1.7, z: z + 0.6, ex: true, amp: 3.0 }); },
        // (8.0.18) ATIVIDADES E ENTRETENIMENTO: o prédio roxo do boliche e do cinema (a marquise amarela), a quadra verde com a galera jogando e a tabela de basquete
        lazer: (x, z) => { chao(BS - 0.5, BS - 0.5, '#b8bec6', x, 0.065, z); b(3.8, 1.5, 1.7, '#6a3fa0', x, 0.06, z - 1.35); b(3.9, 0.1, 1.8, '#2a64b8', x, 1.56, z - 1.35); janelas(x, z - 1.35, 3.8, 1.7, 0.5, 1.5, 0.6);
          par(true, 1.3, 0.62, noite ? '#f2e8b0' : '#bfe0f0', x - 0.9, 0.12, z - 0.494, 1, true); b(1.5, 0.28, 0.12, '#f2c230', x + 0.95, 1.06, z - 0.44); for (const sx of [-0.5, 0, 0.5]) cru(0.12, 0.12, 0.02, noite ? '#fff2b0' : '#c8202e', x + 0.95 + sx, 1.14, z - 0.37);
          // (8.0.27) a quadra da frente virou ponto próprio: aqui ficam o estacionamento e o pino gigante do boliche
          chao(3.6, 1.6, '#4a4e56', x - 0.1, 0.07, z + 1.05); for (let q = 0; q < 5; q++) chao(0.03, 0.7, '#e8e2c0', x - 1.7 + q * 0.8, 0.072, z + 1.4, true); carrinho(x - 1.3, z + 1.4, false, '#2a64b8'); carrinho(x + 0.3, z + 1.4, false, '#c8202e');
          b(0.5, 0.9, 0.5, '#f4f4f0', x + 1.4, 1.62, z - 1.3); b(0.3, 0.3, 0.3, '#f4f4f0', x + 1.4, 2.52, z - 1.3); b(0.36, 0.36, 0.36, '#f4f4f0', x + 1.4, 2.82, z - 1.3); b(0.52, 0.08, 0.52, '#c8202e', x + 1.4, 2.3, z - 1.3); b(0.32, 0.08, 0.32, '#c8202e', x + 1.4, 2.62, z - 1.3);   // o pino: corpo, pescoço e cabeça com as faixas
          arvore(x - 2.0, z - 0.1, 0.9); poste(x + 2.0, z + 2.1);
          gentes.push({ tipo: 'fica', x: x - 0.9, z: z - 0.2 }, { tipo: 'vai', x: x - 1.6, z: z + 0.5, ex: true, amp: 2.8 }); },
        // (8.0.27, pedido do Herick) A QUADRA (futsal, basquete e tênis): a quadra azul com as traves, a tabela no fundo e o alambrado
        quadra: (x, z) => { chao(BS - 0.5, BS - 0.5, '#8a8e96', x, 0.065, z); chao(3.9, 2.5, '#2a64b8', x, 0.07, z - 0.2); chao(3.3, 1.9, '#3f7ad0', x, 0.072, z - 0.2);
          for (const [w, d, dx, dz] of [[3.3, 0.04, 0, -0.95], [3.3, 0.04, 0, 0.95], [0.04, 1.9, -1.65, 0], [0.04, 1.9, 1.65, 0], [0.04, 1.9, 0, 0]]) chao(w, d, '#f4f4f0', x + dx, 0.075, z - 0.2 + dz, true); chao(0.5, 0.5, '#f4f4f0', x, 0.074, z - 0.2, true); chao(0.42, 0.42, '#3f7ad0', x, 0.076, z - 0.2);
          for (const sx of [-1, 1]) { b(0.05, 0.3, 0.05, '#f4f4f0', x + sx * 1.7, 0.07, z - 0.5); b(0.05, 0.3, 0.05, '#f4f4f0', x + sx * 1.7, 0.07, z + 0.1); b(0.05, 0.05, 0.65, '#f4f4f0', x + sx * 1.7, 0.36, z - 0.2); }
          b(0.06, 1.1, 0.06, '#c9ced4', x, 0.06, z - 1.52); b(0.5, 0.34, 0.04, '#f4f4f0', x, 0.96, z - 1.48); b(0.18, 0.02, 0.18, '#e8742a', x, 0.98, z - 1.38);
          for (const [w, d, dx, dz] of [[4.2, 0.03, 0, -1.6], [4.2, 0.03, 0, 1.2], [0.03, 2.8, -2.1, -0.2], [0.03, 2.8, 2.1, -0.2]]) b(w, 0.7, d, '#7a828c', x + dx, 0.06, z + dz);
          b(1.4, 0.16, 0.34, '#8a5a2b', x + 1.0, 0.06, z + 1.75); arvore(x - 1.9, z + 1.8, 0.9); poste(x - 2.15, z - 1.75); poste(x + 2.15, z - 1.75); if (noite) chao(3.3, 1.9, '#5a8ae0', x, 0.073, z - 0.2, true);   // (8.0.27) de noite a quadra acesa
          for (let q = 0; q < 4; q++) gentes.push({ tipo: 'vai', x: x - 1.3 + q * 0.6, z: z - 0.55 + (q % 2) * 0.6, ex: true, amp: 1.1, vel: 1.3 + (q % 2) * 0.6, cor: q % 2 ? '#2a64b8' : '#f2c230' }); },
        // (8.0.27) O CAMPINHO (várzea e sintético): o gramado com as listras, as traves, a arquibancadinha de madeira e o vestiário
        campo: (x, z) => { chao(BS - 0.4, BS - 0.4, '#6a9a4a', x, 0.065, z); for (let q = 0; q < 6; q++) chao(0.7, 3.0, q % 2 ? '#4f9a3f' : '#5aa848', x - 1.75 + q * 0.7, 0.068, z - 0.1);
          for (const [w, d, dx, dz] of [[4.2, 0.05, 0, -1.5], [4.2, 0.05, 0, 1.4], [0.05, 2.9, -2.1, -0.05], [0.05, 2.9, 2.1, -0.05], [0.05, 2.9, 0, -0.05]]) chao(w, d, '#f4f4f0', x + dx, 0.07, z + dz, true); chao(0.6, 0.6, '#f4f4f0', x, 0.069, z - 0.05, true); chao(0.52, 0.52, '#5aa848', x, 0.0705, z - 0.05);
          for (const sx of [-1, 1]) { b(0.05, 0.34, 0.05, '#f4f4f0', x + sx * 2.14, 0.06, z - 0.4); b(0.05, 0.34, 0.05, '#f4f4f0', x + sx * 2.14, 0.06, z + 0.3); b(0.05, 0.05, 0.75, '#f4f4f0', x + sx * 2.14, 0.38, z - 0.05); }
          for (let n = 0; n < 3; n++) b(2.6, 0.12, 0.26, '#8a5a2b', x - 0.4, 0.06 + n * 0.14, z + 1.75 + n * 0.12); b(0.9, 0.7, 0.7, '#e8e2d2', x + 1.7, 0.06, z + 1.85); b(1.0, 0.08, 0.8, '#c8552b', x + 1.7, 0.76, z + 1.85);
          for (const [sx, sz] of [[-1, -1], [1, -1]]) { b(0.08, 1.6, 0.08, '#c9ced4', x + sx * 2.3, 0.06, z + sz * 1.7); cru(0.4, 0.14, 0.16, noite ? '#fff8d0' : '#e8e8e8', x + sx * 2.2, 1.66, z + sz * 1.64); if (noite) chao(1.6, 1.2, '#6ab85a', x + sx * 1.0, 0.0685, z + sz * 0.7, true); }   // (8.0.27) os refletores acendem de noite
          for (let q = 0; q < 6; q++) gentes.push({ tipo: 'vai', x: x - 1.7 + (q % 3) * 0.6, z: z - 0.9 + Math.floor(q / 3) * 0.9, ex: true, amp: 1.7 + (q % 3) * 0.4, vel: 1.3 + (q % 2) * 0.5, cor: q % 2 ? '#c8202e' : '#f4f4f0' }); },
        // (8.0.27) O CINEMA: o prédio escuro, a marquise amarela com as lâmpadas, os cartazes e a fila
        // (8.0.28) A CLÍNICA DE FISIOTERAPIA do clube: o prédio branco com a cruz verde, a rampa e o jardinzinho
        fisio: (x, z) => { chao(BS - 0.5, BS - 0.5, '#c8d4cc', x, 0.065, z); b(3.4, 1.4, 2.2, '#f4f8fa', x, 0.06, z - 0.8); b(3.5, 0.1, 2.3, '#3fa36a', x, 1.46, z - 0.8); janelas(x, z - 0.8, 3.4, 2.2, 0.4, 1.4, 0.6);
          par(true, 1.0, 0.8, noite ? '#f2e8b0' : '#bfe0f0', x, 0.06, z + 0.308, 1, true); cru(0.5, 0.16, 0.06, '#3fa36a', x, 1.62, z + 0.34); cru(0.16, 0.5, 0.06, '#3fa36a', x, 1.45, z + 0.34);
          b(1.0, 0.08, 1.0, '#c9ced4', x, 0.06, z + 0.9); b(0.06, 0.5, 1.0, '#c9ced4', x + 0.55, 0.06, z + 0.9); arvore(x - 1.8, z + 1.5, 0.9); arvore(x + 1.8, z + 1.6, 0.8); banco(x - 0.9, z + 1.7, true);
          gentes.push({ tipo: 'fica', x: x + 0.9, z: z + 1.2 }); },
        cassino: (x, z) => { chao(BS - 0.5, BS - 0.5, '#3a2a30', x, 0.065, z); b(3.8, 2.0, 2.6, '#3a1018', x, 0.06, z - 0.6); b(3.9, 0.12, 2.7, '#c9a043', x, 2.06, z - 0.6); b(3.84, 0.1, 2.64, '#c9a043', x, 1.0, z - 0.6);   // (8.0.42) o cassino: o prédio vinho com os frisos dourados, o letreiro aceso, a marquise e o tapete vermelho
          (noite ? cru : b)(2.6, 0.42, 0.06, noite ? '#ffd24a' : '#c9a043', x, 1.4, z + 0.72); for (let i = 0; i < 5; i++) (noite ? cru : b)(0.12, 0.12, 0.06, noite ? '#fff2b0' : '#f4ecd8', x - 1.2 + i * 0.6, 1.9, z + 0.72);
          b(1.5, 0.08, 0.9, '#8a1420', x, 1.06, z + 1.1); for (const sx of [-0.68, 0.68]) b(0.06, 1.0, 0.06, '#c9a043', x + sx, 0.06, z + 1.5); par(true, 0.9, 0.95, noite ? '#f2d890' : '#2a1a1e', x, 0.06, z + 0.708, 1, true); chao(0.9, 1.5, '#a01828', x, 0.07, z + 1.5, true);
          // (8.1.8, pedido do Herick: "um lugar grande no mapa") a torre do cassino atrás e a ala do bar na frente, à esquerda, com o neon rosa e azul
          b(1.7, 1.5, 1.5, '#4a1420', x + 0.9, 2.18, z - 0.9); b(1.8, 0.1, 1.6, '#c9a043', x + 0.9, 3.68, z - 0.9); (noite ? cru : b)(1.2, 0.5, 0.06, noite ? '#ffd24a' : '#c9a043', x + 0.9, 2.75, z - 0.12);
          b(1.5, 1.5, 1.7, '#2a1a4a', x - 1.75, 0.06, z + 0.55); b(1.56, 0.08, 1.76, '#16121e', x - 1.75, 1.56, z + 0.55); (noite ? cru : b)(1.3, 0.07, 0.05, '#ff4fa0', x - 1.75, 1.36, z + 1.42); (noite ? cru : b)(1.3, 0.07, 0.05, '#38d8e8', x - 1.75, 0.98, z + 1.42); (noite ? cru : b)(0.9, 0.24, 0.05, noite ? '#ff8ac0' : '#ff4fa0', x - 1.75, 1.08, z + 1.42); b(0.5, 0.72, 0.05, '#16121e', x - 1.75, 0.06, z + 1.41);
          poste(x + 2.0, z + 2.0); gentes.push({ tipo: 'fica', x: x + 0.9, z: z + 1.6 }); gentes.push({ tipo: 'fica', x: x - 1.2, z: z + 1.9 }); },
        tatu: (x, z) => { chao(BS - 0.6, BS - 0.6, '#5a5a62', x, 0.065, z); b(3.4, 1.6, 2.4, '#1c1c22', x, 0.06, z - 0.7); b(3.5, 0.1, 2.5, '#e83a8a', x, 1.66, z - 0.7);   // (8.0.32) a Tinta Viva: a fachada preta com o neon rosa e azul
          (noite ? cru : b)(2.4, 0.3, 0.06, noite ? '#ff4aa0' : '#e83a8a', x, 1.2, z + 0.52); (noite ? cru : b)(0.3, 0.3, 0.06, noite ? '#4ae8ff' : '#2ab8c8', x + 1.4, 1.2, z + 0.52);
          par(true, 1.0, 0.9, noite ? '#f2b8d8' : '#9ab0c0', x - 0.6, 0.06, z + 0.508, 1, true); b(0.7, 0.95, 0.06, '#2a2a30', x + 0.8, 0.06, z + 0.52); poste(x + 2.0, z + 2.0); arvore(x - 1.9, z + 1.7, 0.9);
          gentes.push({ tipo: 'fica', x: x + 0.4, z: z + 1.2 }); },
        esporte: (x, z) => { chao(BS - 0.5, BS - 0.5, '#d9dcdf', x, 0.065, z); b(4.2, 2.3, 2.8, '#2a2e36', x, 0.06, z - 0.6); b(4.3, 0.14, 2.9, '#f26a1e', x, 2.36, z - 0.6); b(4.24, 0.12, 2.84, '#f26a1e', x, 1.25, z - 0.6);   // (8.0.49) a Sagitário's: a caixa grafite com as duas faixas laranja, a vitrine larga e o letreiro do arco
          par(true, 3.2, 1.0, noite ? '#fff0c0' : '#cfe4ee', x, 0.16, z + 0.808, 1, true); b(0.7, 1.05, 0.06, '#f26a1e', x + 1.7, 0.06, z + 0.82); (noite ? cru : b)(2.6, 0.34, 0.06, noite ? '#ffb060' : '#f4f4f0', x - 0.3, 1.6, z + 0.82);
          for (let i = -3; i <= 3; i++) (noite ? cru : b)(0.08, 0.08, 0.06, '#f26a1e', x + 1.5 - Math.abs(i) * Math.abs(i) * 0.03, 1.77 + i * 0.07, z + 0.84); for (const sx of [-1, 1]) b(0.3, 0.5, 0.3, '#2a5a2a', x + sx * 1.95, 0.06, z + 1.1); poste(x - 2.1, z + 2.0); gentes.push({ tipo: 'fica', x: x + 0.6, z: z + 1.5 }); },
        vet: (x, z) => { chao(BS - 0.6, BS - 0.6, '#cfe4d8', x, 0.065, z); b(3.6, 1.6, 2.4, '#eef6f4', x, 0.06, z - 0.7); b(3.7, 0.14, 2.5, '#2a8a84', x, 1.66, z - 0.7); b(3.64, 0.3, 2.44, '#2a8a84', x, 0.06, z - 0.7);   // (8.6.0) a Pata Amiga: branca e verde-água, a pata laranja na fachada e o cercadinho
          for (const sx of [-1, 1]) par(true, 0.9, 0.7, noite ? '#fff0c0' : '#cfe4ee', x + sx * 1.15, 0.4, z + 0.508, 1, true); b(0.6, 1.0, 0.06, '#f2994a', x, 0.06, z + 0.52); (noite ? cru : b)(0.3, 0.24, 0.06, '#f2994a', x, 1.98, z + 0.4); for (const [a, h] of [[-0.24, 2.2], [-0.08, 2.32], [0.08, 2.32], [0.24, 2.2]]) (noite ? cru : b)(0.11, 0.13, 0.06, '#f2994a', x + a, h, z + 0.4);
          for (let i = 0; i < 6; i++) b(0.06, 0.4, 0.06, '#f4f4f0', x - 2.1 + i * 0.36, 0.06, z + 1.9); b(1.9, 0.05, 0.05, '#f4f4f0', x - 1.2, 0.36, z + 1.9); b(0.42, 0.24, 0.2, '#c8843a', x - 1.3, 0.12, z + 1.4); b(0.18, 0.2, 0.18, '#c8843a', x - 1.05, 0.28, z + 1.4); for (const sx of [-1, 1]) b(0.3, 0.5, 0.3, '#2a5a2a', x + sx * 1.95, 0.06, z + 0.9); poste(x + 2.1, z + 2.0); },
        joia: (x, z) => { chao(BS - 0.6, BS - 0.6, '#e8e2d4', x, 0.065, z); b(3.4, 1.7, 2.4, '#2a1e1a', x, 0.06, z - 0.7); b(3.5, 0.1, 2.5, '#c9a043', x, 1.76, z - 0.7);   // (8.0.32) a Brilho Raro: madeira escura, dourado e as vitrines iluminadas
          for (const sx of [-1, 1]) par(true, 1.0, 0.9, noite ? '#fff0c0' : '#cfe4ee', x + sx * 0.95, 0.06, z + 0.508, 1, true); b(0.6, 1.0, 0.06, '#c9a043', x, 0.06, z + 0.52); (noite ? cru : b)(2.2, 0.24, 0.06, noite ? '#ffd860' : '#c9a043', x, 1.35, z + 0.52);
          for (const sx of [-1, 1]) b(0.3, 0.5, 0.3, '#2a5a2a', x + sx * 1.5, 0.06, z + 0.9); poste(x - 2.0, z + 2.0); gentes.push({ tipo: 'fica', x: x - 0.6, z: z + 1.3 }); },
        cine: (x, z) => { chao(BS - 0.5, BS - 0.5, '#c8c0b0', x, 0.065, z); b(3.8, 1.9, 2.4, '#2a2a34', x, 0.06, z - 0.8); b(3.9, 0.1, 2.5, '#a8202e', x, 1.96, z - 0.8);
          (noite ? cru : b)(2.8, 0.42, 0.5, noite ? '#ffd84a' : '#f2c230', x, 1.2, z + 0.6); for (let q = 0; q < 9; q++) cru(0.08, 0.08, 0.02, noite ? '#ffffff' : '#f4f4f0', x - 1.28 + q * 0.32, 1.24, z + 0.86); for (let q = 0; q < 9; q++) cru(0.08, 0.08, 0.02, noite ? '#ffffff' : '#f4f4f0', x - 1.28 + q * 0.32, 1.52, z + 0.86);
          par(true, 1.2, 0.9, noite ? '#f2e8b0' : '#bfe0f0', x, 0.06, z + 0.408, 1, true); for (const sx of [-1, 1]) { b(0.6, 0.86, 0.06, '#1c1c22', x + sx * 1.35, 0.14, z + 0.42); cru(0.5, 0.74, 0.02, sx < 0 ? '#3f7ad0' : '#c8352b', x + sx * 1.35, 0.2, z + 0.46); }
          for (const sx of [-1, 1]) b(0.06, 1.2, 0.06, '#c9ced4', x + sx * 1.35, 0.06, z + 0.85); poste(x + 2.0, z + 2.0); arvore(x - 1.9, z + 1.7, 1.0);
          for (let q = 0; q < 3; q++) gentes.push({ tipo: 'fica', x: x - 0.3 + q * 0.32, z: z + 1.2 + q * 0.1 }); },
        vila: (x, z) => { chao(BS - 0.5, BS - 0.5, '#56606c', x, 0.065, z); for (let q = 0; q < 3; q++) { chao(0.04, 1.4, '#e8e2c0', x - 1.4 + q * 1.4, 0.068, z + 1.2, true); } b(3.6, 0.1, 1.5, '#3a8a5a', x, 1.3, z - 1.0); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b(0.1, 1.26, 0.1, '#c9ced4', x + sx * 1.6, 0.06, z - 1.0 + sz * 0.6); b(1.4, 0.5, 0.6, '#f4f0e6', x - 0.8, 0.06, z - 1.2); b(0.5, 0.3, 0.04, '#f2c230', x - 0.8, 0.7, z - 0.9); banco(x + 0.8, z - 1.0, true); banco(x + 1.5, z - 1.0, true);
          for (const [dx, c] of [[-0.7, '#f2c230'], [0.9, '#2a64b8']]) { b(1.3, 0.46, 0.5, c, x + dx, 0.14, z + 1.2); par(true, 1.2, 0.18, noite ? '#f2e8b0' : '#bfe0f0', x + dx, 0.36, z + 1.456, 1, true); b(1.34, 0.06, 0.52, '#f4f4f0', x + dx, 0.6, z + 1.2); for (const s of [-1, 1]) b(0.24, 0.2, 0.54, '#1c1c1f', x + dx + s * 0.4, 0.06, z + 1.2); } gentes.push({ tipo: 'fica', x: x + 0.3, z: z - 0.6 }, { tipo: 'fica', x: x - 0.1, z: z - 0.5 }, { tipo: 'vai', x: x - 1.8, z: z + 0.2, ex: true, amp: 3.4 }); },
      };
      for (const [i, j] of quadras) {
        const cx = bc(i), cz = bc(j), t2 = tipoDe[i + ',' + j]; b(BS, 0.06, BS, CAL, cx, 0, cz);
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (rnd() < 0.24) poste(cx + dx * 2.36, cz + dz * 2.36);
        if (t2 === 'ponto') { for (const s of [-1, 1]) { chao(BS, 0.1, '#f2c230', cx, 0.064, cz + s * (BS / 2 - 0.05), true); chao(0.1, BS, '#f2c230', cx + s * (BS / 2 - 0.05), 0.064, cz, true); } continue; }   // (as quadras aonde dá para ir têm a guia amarela)
        if (t2) F[t2](cx, cz); else if (rnd() < 0.42) F.casas(cx, cz); else F.comercio(cx, cz);
        if (t2 !== 'praca' && rnd() < 0.8) for (let q = 0; q < 3; q++) if (rnd() < 0.6) { const lado = Math.floor(rnd() * 4), u = (rnd() - 0.5) * 3.6; arvore(cx + (lado < 2 ? u : (lado === 2 ? 2.32 : -2.32)), cz + (lado < 2 ? (lado ? 2.32 : -2.32) : u), 0.62); }
        gentes.push({ tipo: 'volta', cx, cz }); if (rnd() < 0.6) gentes.push({ tipo: 'volta', cx, cz, inv: true });
      }
      for (const p of pontos) { if (p.solto) continue; tP = MP ? MP.ponto(p.k) : null; P[p.k](p.x, p.z); tP = null; gentes.push({ tipo: 'volta', cx: p.x, cz: p.z }); }
      // ---------------- a orla (o rio ou o mar num dos lados): a areia, os guarda-sóis, o píer e os barcos
      // ---------------- a orla (num dos dois lados de frente para a câmera): a areia, os guarda-sóis, o mar até a borda (a água cai da ilha), o píer da PESCA e os barcos
      const eixoX = rnd() < 0.5, sgO = 1, borda = H + 0.3;
      const orla = (u, v, w, d, h, c, y, puro) => { if (eixoX) (puro ? cru : b)(w, h, d, c, u, y, borda + v); else (puro ? cru : b)(d, h, w, c, borda + v, y, u); };
      orla(0, 0.55, 2 * Hs, 1.1, 0.06, '#e8d8a0', -0.06); G.gt = 2; orla(0, 1.7, 2 * Hs, 1.2, 0.05, AGUA, -0.07, true); G.gt = 0; orla(0, 1.16, 2 * Hs, 0.14, 0.055, noite ? '#5a7a9a' : '#a8d8f0', -0.07, true); G.gt = 6; orla(0, MG - 0.32, 2 * Hs, 0.06, 1.2, noite ? '#3a5a80' : '#6ab0e0', -1.2, true); G.gt = 0;
      for (let u = -H + 2; u < H - 1; u += 2.6 + rnd() * 1.8) { const cl = LOJA[Math.floor(rnd() * LOJA.length)]; orla(u, 0.5, 0.04, 0.04, 0.4, '#f4f4f0', 0); orla(u, 0.5, 0.5, 0.5, 0.05, cl, 0.4); if (rnd() < 0.5) { if (eixoX) palmeira(u + 1.1, borda + 0.3); else palmeira(borda + 0.3, u + 1.1); } }
      const up = bc(2 + Math.floor(rnd() * 2)); orla(up, 1.5, 0.6, 1.5, 0.08, '#8a5a2b', 0.0); orla(up - 0.9, 0.5, 0.9, 0.7, 0.5, '#3f7ab0', 0); orla(up - 0.9, 0.5, 1.0, 0.8, 0.06, '#f4f4f0', 0.5); orla(up + 0.55, 1.6, 0.5, 0.24, 0.12, '#c8352b', -0.02); orla(up - 0.55, 1.9, 0.5, 0.24, 0.12, '#f2c230', -0.02);   // o píer, a casinha da marina e os barquinhos amarrados
      pontos.push({ k: 'pesca', x: eixoX ? up : borda + 1.3, z: eixoX ? borda + 1.3 : up, solto: true });
      const barco = (c) => { const g = new A.Geo(); g.box(0.6, 0.12, 0.26, c, 0, 0, 0); g.box(0.22, 0.1, 0.2, '#f4f4f0', -0.06, 0.12, 0); g.box(0.03, 0.34, 0.03, '#8a5a2b', 0.12, 0.12, 0); g.box(0.2, 0.2, 0.02, '#f4f4f0', 0.22, 0.2, 0); return g; };
      for (let q = 0; q < 2; q++) { const sg = q ? 1 : -1; enx.add(barco(['#c8352b', '#2a64b8'][q]), { yaw: eixoX ? (sg > 0 ? 0 : Math.PI) : (sg > 0 ? -Math.PI / 2 : Math.PI / 2), u: (rnd() - 0.5) * TT, vv: 1.5 + q * 0.5, sg, vel: 0.6 + rnd() * 0.4, fase: q * 2, mov: (it, dt, t) => { it.u += it.sg * it.vel * dt; if (it.u > Hs - 0.5) { it.u = Hs - 0.5; it.sg = -1; } else if (it.u < -Hs + 0.5) { it.u = -Hs + 0.5; it.sg = 1; } if (eixoX) { it.x = it.u; it.z = borda + it.vv; } else { it.z = it.u; it.x = borda + it.vv; } it.y = -0.02 + Math.sin(t * 2 + it.fase) * 0.02; } }); }
      // a margem de grama dos outros lados: árvores, pedras e um banco
      for (let q = 0; q < 26; q++) { const u = -Hs + 0.8 + rnd() * (2 * Hs - 1.6), v = H + 0.9 + rnd() * (MG - 1.4), ld = Math.floor(rnd() * 3); let x, z; if (ld === 0) { x = u; z = -v; } else if (ld === 1) { x = -v; z = u; } else if (eixoX) { x = v; z = u; } else { x = u; z = v; } if (rnd() < 0.2) b(0.5, 0.24, 0.4, '#8a8e96', x, -0.06, z); else arvore(x, z, 0.9 + rnd() * 0.5, rnd() < 0.5 ? '#3f8a3a' : '#357a34'); }
      const zT = rc(1 + Math.floor(rnd() * (N - 1))); b(2 * Hs - 1.2, 0.14, 0.5, '#7a828c', 0, 1.9, zT); for (const s of [-1, 1]) { b(2 * Hs - 1.2, 0.05, 0.04, '#5a626c', 0, 2.04, zT + s * 0.16); b(1.5, 1.1, 1.1, '#6a727c', s * (Hs - 0.8), 1.9, zT); b(1.6, 0.1, 1.2, '#4a525c', s * (Hs - 0.8), 3.0, zT); b(0.6, 1.9, 0.6, '#6a727c', s * (Hs - 0.8), 0, zT); } for (let x = -H; x <= H; x += 3.25) b(0.24, 1.9, 0.24, '#6a727c', x, 0, zT + 0.0);
      for (const ex of [bc(1), bc(4)]) { b(2.4, 0.1, 0.9, '#b8bec6', ex, 1.94, zT - 0.66); b(2.4, 0.06, 1.0, '#2a64b8', ex, 2.7, zT - 0.66); for (const s of [-1, 1]) b(0.06, 0.7, 0.06, '#c9ced4', ex + s * 1.1, 2.04, zT - 1.0); b(0.3, 1.94, 0.5, '#8a9098', ex, 0, zT - 0.9); }
      raizM.add(soDeFrente(G).malha(A.MAT));
      { const g = new A.Geo(); for (let n = 0; n < 3; n++) { g.box(2.2, 0.7, 0.62, '#e8e8e8', n * 2.3 - 2.3, 0, 0); g.box(2.22, 0.12, 0.63, c1, n * 2.3 - 2.3, 0.08, 0); g.box(2.0, 0.24, 0.64, noite ? '#f2d860' : '#2a4a6a', n * 2.3 - 2.3, 0.32, 0); } const tm = g.malha(A.MAT); tm.position.set(0, 2.06, zT); raizM.add(tm); tm.scale.set(0.8, 1, 1); anim.push({ o: tm, eixo: 'x', v: 4.5, lim: Hs + 3, some: Hs - 3.2 }); }
      // ---------------- o trânsito: mão direita, semáforo nos cruzamentos (verde para um eixo de cada vez), fila atrás de quem parou
      const FAR = noite ? '#fff2b0' : '#e8e8d8', modelo = (tp, c) => {
        const g = new A.Geo().porCor((q) => (q === '#2a3442' || q === '#3a4658' ? 8 : q === '#1c1c1f' ? 22 : q === FAR || q === '#f2d860' ? 23 : 11));   // (8.1.15)
        if (tp === 'onibus') { g.box(1.5, 0.4, 0.44, '#f4f4f0', 0, 0.08, 0); g.box(1.52, 0.1, 0.45, c, 0, 0.14, 0); g.box(1.3, 0.14, 0.455, noite ? '#f2d860' : '#2a3442', 0, 0.28, 0); g.box(0.02, 0.08, 0.3, FAR, 0.76, 0.12, 0); for (const s of [-1, 1]) g.box(0.24, 0.14, 0.46, '#1c1c1f', s * 0.48, 0, 0); return g; }
        if (tp === 'caminhao') { g.box(0.4, 0.34, 0.42, c, 0.42, 0.08, 0); g.box(0.26, 0.12, 0.43, '#2a3442', 0.46, 0.26, 0); g.box(0.84, 0.44, 0.44, '#d8dce0', -0.22, 0.08, 0); g.box(0.02, 0.08, 0.3, FAR, 0.63, 0.12, 0); for (const s of [-0.4, 0.42]) g.box(0.2, 0.14, 0.46, '#1c1c1f', s, 0, 0); return g; }
        if (tp === 'moto') { g.box(0.4, 0.1, 0.1, c, 0, 0.1, 0); for (const s of [-1, 1]) g.box(0.14, 0.14, 0.06, '#1c1c1f', s * 0.18, 0, 0); g.box(0.12, 0.2, 0.16, '#3a5a8a', -0.04, 0.2, 0); g.box(0.12, 0.12, 0.14, c, -0.02, 0.4, 0); g.box(0.02, 0.05, 0.06, FAR, 0.21, 0.14, 0); return g; }
        g.box(0.76, 0.16, 0.38, c, 0, 0.07, 0); g.box(0.4, 0.14, 0.34, noite ? '#3a4658' : '#2a3442', -0.04, 0.23, 0); g.box(0.36, 0.02, 0.3, c, -0.04, 0.37, 0); g.box(0.02, 0.06, 0.3, FAR, 0.385, 0.1, 0); g.box(0.02, 0.06, 0.3, '#c8202e', -0.385, 0.1, 0); for (const s of [-1, 1]) g.box(0.18, 0.12, 0.4, '#1c1c1f', s * 0.24, 0, 0); if (tp === 'taxi') g.box(0.14, 0.06, 0.1, '#1c1c1f', -0.04, 0.39, 0);
        return g;
      };
      const frota = [], verdeX = (t) => (t % 10) < 4.4, verdeZ = (t) => { const u = t % 10; return u >= 5 && u < 9.4; };
      const movCarro = (it, dt, t) => {
        let livre = true; const verde = it.ex ? verdeX(t) : verdeZ(t), meia = it.len / 2;
        if (!verde) for (let j = 0; j <= N; j++) { const d = (rc(j) - it.s) * it.dir - 1.02 - meia; if (d > -0.12 && d < 0.5) { livre = false; break; } }
        if (livre) for (const o of it.pista) { if (o === it) continue; let d = (o.s - it.s) * it.dir; if (d < 0) d += 2 * (H + 1.5); if (d < meia + o.len / 2 + 0.3) { livre = false; break; } }
        it.v = livre ? Math.min(it.v0, it.v + 5 * dt) : Math.max(0, it.v - 14 * dt); it.s += it.dir * it.v * dt; if (it.s > H + 1.5) it.s -= 2 * (H + 1.5); else if (it.s < -H - 1.5) it.s += 2 * (H + 1.5); it.vis = Math.abs(it.s) < H + 0.1 - it.len / 2;
        if (it.ex) { it.x = it.s; it.z = it.lat; } else { it.z = it.s; it.x = it.lat; }
      };
      const pistas = {}; let nc = 0;
      for (let i = 0; i <= N; i++) for (const ex of [true, false]) for (const dir of [1, -1]) {
        const lat = rc(i) + (ex ? dir : -dir) * 0.36, chave = i + '|' + ex + '|' + dir, L = pistas[chave] = [], quantos = rnd() < 0.5 ? 1 : (rnd() < 0.6 ? 2 : 0);
        for (let q = 0; q < quantos && nc < 26; q++, nc++) { const r = rnd(), tp = r < 0.1 ? 'onibus' : r < 0.2 ? 'caminhao' : r < 0.36 ? 'moto' : r < 0.46 ? 'taxi' : 'carro', c = tp === 'taxi' ? '#f2c230' : tp === 'onibus' ? ['#2a64b8', '#c8352b', '#4f9a3f'][nc % 3] : CORC[Math.floor(rnd() * CORC.length)];
          const it = enx.add(modelo(tp, c), { yaw: ex ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? -Math.PI / 2 : Math.PI / 2), y: 0.0, ex, dir, lat, s: -H + (q + rnd() * 0.6) * (TT / (quantos + 0.5)), len: tp === 'onibus' ? 1.5 : tp === 'caminhao' ? 1.3 : tp === 'moto' ? 0.42 : 0.78, v0: (tp === 'moto' ? 3.6 : tp === 'onibus' || tp === 'caminhao' ? 2.2 : 2.9) + rnd() * 0.8, v: 2, pista: L, mov: movCarro }); L.push(it); frota.push(it); }
      }
      // os semáforos (um por eixo em cada cruzamento de dentro): a lâmpada acesa troca com a fase
      const lamp = () => { const g = new A.Geo(); g.box(0.09, 0.09, 0.09, '#f4f4f4', 0, 0, 0); return g; }, sinais = [];
      for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) for (const ex of [(i + j) % 2 === 0]) { const x = rc(i) + (ex ? -0.86 : 0.86), z = rc(j) + (ex ? 0.86 : 0.86) * (ex ? 1 : -1); sinais.push({ ex, it: enx.add(lamp(), { x, y: 0.62, z }) }); }
      { const gs = new A.Geo(); for (const s of sinais) { gs.box(0.05, 0.62, 0.05, '#2a2a2e', s.it.x, 0.0, s.it.z); } raizM.add(soDeFrente(gs).malha(A.MAT)); }
      // ---------------- a gente (anda em volta das quadras, vai e vem nas praças, espera nos pontos)
      const PELE = ['#c68a5e', '#8a5a3a', '#e0b088', '#6a4028'], ROUPA = ['#c8352b', '#2a64b8', '#f2c230', '#4f9a3f', '#7a4fb0', '#f4f4ec', '#e8742a', '#3fb7b0', '#e86a9a'];
      const boneco = (cor, peq) => { const g = new A.Geo(), k2 = peq ? 0.75 : 1; g.box(0.13 * k2, 0.29 * k2, 0.1 * k2, cor, 0, 0, 0); g.box(0.1 * k2, 0.1 * k2, 0.1 * k2, PELE[Math.floor(rnd() * 4)], 0, 0.29 * k2, 0); return g; };
      const movVolta = (it, dt, t) => { const L = 4.56, P4 = L * 4; it.s = (it.s + it.vel * dt + P4) % P4; const lado2 = Math.floor(it.s / L), u = it.s - lado2 * L - L / 2, h = L / 2; if (lado2 === 0) { it.x = it.cx + u; it.z = it.cz - h; } else if (lado2 === 1) { it.x = it.cx + h; it.z = it.cz + u; } else if (lado2 === 2) { it.x = it.cx - u; it.z = it.cz + h; } else { it.x = it.cx - h; it.z = it.cz - u; } it.y = 0.06 + Math.abs(Math.sin(t * 9 + it.fase)) * 0.025; };
      const movVai = (it, dt, t) => { const u = Math.sin(t * it.vel / it.amp + it.fase) * 0.5 + 0.5; if (it.ex) it.x = it.x0 + u * it.amp; else it.z = it.z0 + u * it.amp; it.y = 0.07 + Math.abs(Math.sin(t * 9 + it.fase)) * 0.025; };
      let ng = 0; for (const q of emb(gentes)) { if (ng >= 54) break; ng++; const cor = q.cor || ROUPA[Math.floor(rnd() * ROUPA.length)];
        if (q.tipo === 'volta') enx.add(boneco(cor), { cx: q.cx, cz: q.cz, s: rnd() * 18, vel: (q.inv ? -1 : 1) * (0.45 + rnd() * 0.4), fase: rnd() * 6, mov: movVolta });
        else if (q.tipo === 'vai') enx.add(boneco(cor, q.peq), { x: q.x, z: q.z, x0: q.x, z0: q.z, ex: q.ex, amp: q.amp, vel: (q.vel || 0.6) * (0.8 + rnd() * 0.4), fase: rnd() * 6, mov: movVai });
        else enx.add(boneco(cor), { x: q.x, z: q.z, y: 0.07 }); }
      // ---------------- os passarinhos (dois bandos, batendo as asas), o dirigível do clube e o balão
      const passaro = () => { const g = new A.Geo(), c = noite ? '#2a3040' : '#3a3a40'; g.box(0.16, 0.05, 0.06, c, 0, 0, 0); g.quad([-0.05, 0.03, 0.02], [0.05, 0.03, 0.02], [0.03, 0.03, 0.24], [-0.03, 0.03, 0.24], c, [0, 1, 0]); g.quad([-0.05, 0.03, -0.02], [0.05, 0.03, -0.02], [0.03, 0.03, -0.24], [-0.03, 0.03, -0.24], c, [0, 1, 0]); g.quad([-0.05, 0.028, 0.02], [0.05, 0.028, 0.02], [0.03, 0.028, 0.24], [-0.03, 0.028, 0.24], c, [0, -1, 0]); g.quad([-0.05, 0.028, -0.02], [0.05, 0.028, -0.02], [0.03, 0.028, -0.24], [-0.03, 0.028, -0.24], c, [0, -1, 0]); return g; };
      for (let bd = 0; bd < 3; bd++) { const a = rnd() * Math.PI * 2, vx = Math.cos(a), vz = -Math.sin(a), ox = (rnd() - 0.5) * TT, oz = (rnd() - 0.5) * TT, alt2 = 4.6 + bd * 1.1, vel = 2.6 + rnd();
        for (let q = 0; q < 5; q++) { const fila = Math.ceil(q / 2), ld = q % 2 ? 1 : -1; enx.add(passaro(), { yaw: a, asa: 0.1, fase: q * 1.3 + bd, px: ox - vx * fila * 0.5 + vz * ld * fila * 0.36, pz: oz - vz * fila * 0.5 - vx * ld * fila * 0.36, vx: vx * vel, vz: vz * vel, alt2, mov: (it, dt, t) => { it.px += it.vx * dt; it.pz += it.vz * dt; voltaFora(it, Hs + 2, it.alt2); it.x = it.px; it.z = it.pz; it.y = it.alt2 + Math.sin(t * 1.3 + it.fase) * 0.2; } }); } }
      { const g = new A.Geo(); g.box(2.0, 0.6, 0.6, c1, 0, 0, 0); g.box(1.2, 0.74, 0.74, c1, 0, -0.07, 0); g.box(1.5, 0.2, 0.76, c2, 0, 0.2, 0); g.box(0.4, 0.5, 0.06, c2, -1.0, 0.05, 0); g.box(0.4, 0.06, 0.5, c2, -1.0, 0.27, 0); g.box(0.5, 0.16, 0.24, '#3a3a40', 0.1, -0.22, 0);
        enx.add(g, { yaw: 0, px: -H * 0.6, pz: -H * 0.35, mov: (it, dt, t) => { it.px += 0.9 * dt; it.pz = -H * 0.35 + Math.sin(t * 0.2) * 3; voltaFora(it, Hs + 3, 7.2); it.x = it.px; it.z = it.pz; it.y = 7.2 + Math.sin(t * 0.6) * 0.2; } }); }
      // ---------------- os marcadores dos pontos (pulam) e onde ele está agora (o boneco dele e o veículo, na cor dele)
      // (os lugares são marcados pela HUD: os quadradinhos presos a cada ponto)
      const aqui = pontos.find((p) => p.k === (m.onde || 'casa')) || pontos[0];
      { const g = boneco('#f4f4f0'); g.box(0.3, 0.02, 0.3, '#f2c230', 0, -0.01, 0); const ax = aqui.x - 1.9, az = aqui.z + 2.3; enx.add(g, { x: ax, z: az, fase: 0, mov: (it, dt, t) => { it.y = 0.08 + Math.abs(Math.sin(t * 4)) * 0.1; } });
        const v = meuVeic(); if (v) enx.add(modelo(v.tipo === 'moto' ? 'moto' : 'carro', m.veic[v.id] || v.cor), { x: ax + 0.7, y: 0.06, z: az + 0.0 }); }
      raizM.add(enx.fechar());
      const ceu = montarCeuMapa(raizM, Hs, rnd, A);   // (8.0.13) as nuvens (mais, espalhadas, somem devagar longe da ilha), o sol, a lua, as estrelas, a chuva e o raio   // (duas nuvens passam por baixo da ilha)
      const R = { grupo, col: [], colJog: [], pisos: [], assentos: [], pessoas: [], extras: [], ocl: [], fundo: noite ? 0x0c1220 : 0x9ad0ec, cam: { dist: 8, pitch: 0.8 }, lim: { x0: -1, x1: 1, z0: -1, z1: 1 },
        entrada: { x: 0, z: 0, yaw: 0 }, saida: { x: 0, z: 0 }, extra: true, alvos: () => {}, mtMapa: { raiz: raizM, pontos, anim, TT, Hs, enx, sinais, verdeX, verdeZ, fase: -1, frota, ceu },
        ceuVivo: () => (M.mapa && M.mapa.raiz.visible && !M.set ? (M.horaCeu != null ? M.horaCeu : dd().hora) : null) };   // (8.0.13) a luz e a cor do céu do mapa seguem a hora (o cidade.js pergunta a cada quadro)
      return R;
    }
    function tickMapa(dt) {
      const Mp = M.mapa; if (!Mp) return;
      if (Mp.raiz.visible) {
        if (M.hud) { const hn = M.horaCeu != null && (M.horaCeu >= 19 || M.horaCeu < 5.6); if (M.hud.classList.contains('noite') !== hn) M.hud.classList.toggle('noite', hn); }
        if (Mp.ceu && M.set && Mp.ceu.cupula) Mp.ceu.cupula.visible = false;   // (8.0.32) nas cenas montadas em cima do mapa a cúpula some
        if (Mp.ceu && !M.set) try { tickCeuMapa(Mp, dt); } catch (e) { if (!M.erroCeu) { M.erroCeu = true; console.warn('[Metrópole] céu do mapa:', e); } }
        for (const a of Mp.anim) { a.o.position[a.eixo] += a.v * dt; if (a.o.position[a.eixo] > a.lim) a.o.position[a.eixo] = -a.lim; else if (a.o.position[a.eixo] < -a.lim) a.o.position[a.eixo] = a.lim; if (a.some) a.o.visible = Math.abs(a.o.position[a.eixo]) < a.some; }
        const Jg = S().jog; if (Jg.m.raiz.visible) { Jg.m.raiz.visible = false; if (Jg.blob) Jg.blob.visible = false; }   // (o boneco de verdade não aparece na maquete)
                Mp.enx.tick(Math.min(dt, 0.05), M.t);
        const fase = (Mp.verdeX(M.t) ? 1 : 0) + (Mp.verdeZ(M.t) ? 2 : 0); if (fase !== Mp.fase) { Mp.fase = fase; for (const s of Mp.sinais) Mp.enx.pintar(s.it, (s.ex ? fase & 1 : fase & 2) ? '#5af27a' : '#f24a3a'); }
      }
      if ((M.tHud -= dt) <= 0) { M.tHud = 0.5; M.infoCache = info(); pintarHud(); if (Mp.raiz.visible && ajustarCamMapa()) api.camCena(CAM_MAPA); }
    }
    // ---- (8.0.13) O CÉU DO MAPA. Pedido do Herick: mais nuvens em lugares aleatórios; a hora mudando aos poucos, com o pôr do sol e a lua
    //   nascendo; na chuva, as nuvens mais densas e escuras, a chuva saindo da altura delas, raios e trovões. E nada surgindo dentro da tela.
    //   - A HORA DO CÉU (M.horaCeu): ao voltar para o mapa, o céu sai da hora em que ficou da última vez e anda até a de agora em até
    //     2,5 s (o sol desce e fica laranja, o céu escurece, a lua sobe). Pulo para trás ou de mais de 14 h: vai direto.
    //   - A LUZ: o cidade.js usa a mesma tabela da cidadezinha (luzDoDia) enquanto o mapa está na tela (R.ceuVivo).
    //   - O SOL E A LUA andam num arco atrás da ilha (da esquerda para a direita da tela); perto do horizonte ficam alaranjados e somem.
    //   - AS NUVENS: 14 (as 6 últimas só aparecem com o tempo fechando), cada uma com 2 a 4 blocos; somem aos poucos longe da ilha e
    //     voltam pelo outro lado já invisíveis; duas passam por baixo da ilha. Com a chuva ficam maiores, mais opacas e cinza-escuras.
    //   - A CHUVA: 240 riscos que caem da altura das nuvens até o chão da ilha. O RAIO: um zigue-zague de uma nuvem até o chão quando o
    //     clima da cidade dá o clarão (o trovão é o som que a cidade já toca, meio segundo depois).
    function pxTex(w, h, desenhar) { const c = document.createElement('canvas'); c.width = w; c.height = h; desenhar(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; }
    function montarCeuMapa(raiz, Hs, rnd, A) {
      const C = { raiz, Hs, nuvens: [], solto: [] }, base = new THREE.BoxGeometry(1, 1, 1); C.solto.push(base);
      for (let n = 0; n < 14; n++) {
        const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: 0, depthWrite: false }); C.solto.push(mat);
        const nb = 2 + Math.floor(rnd() * 3), w0 = 2.2 + rnd() * 2.4, gq = new A.Geo();   // (os blocos de uma nuvem numa malha só: uma chamada de desenho por nuvem)
        for (let i = 0; i < nb; i++) { const hh = 0.28 + rnd() * 0.3; gq.box(w0 * (0.5 + rnd() * 0.6), hh, w0 * (0.35 + rnd() * 0.4), '#ffffff', (i - nb / 2) * w0 * 0.42 + rnd() * 0.4, rnd() * 0.25 - hh / 2, (rnd() - 0.5) * 0.9); }
        g.add(gq.malha(mat));
        const baixo = n >= 12, L = Hs + 26;
        g.position.set((rnd() * 2 - 1) * L, baixo ? -3.0 - (n - 12) * 0.7 : 7.4 + rnd() * 3.6, (rnd() * 2 - 1) * (Hs + 4));
        raiz.add(g); C.nuvens.push({ g, mat, v: 0.35 + rnd() * 0.45, L, extra: n >= 6 && !baixo ? n - 5 : 0, k0: 0.55 + rnd() * 0.3, esc: g.scale.clone() });
      }
      // o sol, a lua (pixel) e as estrelas
      const sol = new THREE.Sprite(new THREE.SpriteMaterial({ map: pxTex(16, 16, (q) => { q.fillStyle = 'rgba(255,240,170,0.35)'; q.fillRect(1, 3, 14, 10); q.fillRect(3, 1, 10, 14); q.fillStyle = '#fff6c8'; q.fillRect(3, 5, 10, 6); q.fillRect(5, 3, 6, 10); q.fillRect(4, 4, 8, 8); }), transparent: true, depthWrite: false, fog: false }));
      sol.scale.set(6.5, 6.5, 1); raiz.add(sol); C.sol = sol;
      const lua = new THREE.Sprite(new THREE.SpriteMaterial({ map: pxTex(16, 16, (q) => { q.fillStyle = '#eef0f6'; q.fillRect(4, 3, 8, 10); q.fillRect(3, 4, 10, 8); q.fillStyle = '#c8ccd8'; q.fillRect(5, 5, 2, 2); q.fillRect(9, 9, 2, 2); q.fillRect(8, 4, 1, 1); }), transparent: true, depthWrite: false, fog: false }));
      lua.scale.set(4.2, 4.2, 1); raiz.add(lua); C.lua = lua;
      montarCupula(C, rnd);   // (8.0.32) a noite: o espaço inteiro em volta da ilha (as cores, as estrelas e as estrelas cadentes)
      // a chuva (riscos) e o raio
      { const N = 320, pos = new Float32Array(N * 6), dados = new Float32Array(N * 3); for (let i = 0; i < N; i++) { dados[i * 3] = (rnd() * 2 - 1) * (Hs - 0.6); dados[i * 3 + 1] = rnd() * 7.2; dados[i * 3 + 2] = (rnd() * 2 - 1) * (Hs - 0.6); }
        const gc = new THREE.BufferGeometry(), ap = new THREE.BufferAttribute(pos, 3); if (ap.setUsage) ap.setUsage(THREE.DynamicDrawUsage); gc.setAttribute('position', ap);
        C.chuva = new THREE.LineSegments(gc, new THREE.LineBasicMaterial({ color: 0xd8e6f4, transparent: true, opacity: 0, depthWrite: false })); C.chuva.frustumCulled = false; C.chuva.visible = false; raiz.add(C.chuva); C.gotas = dados; C.solto.push(gc); }
      { C.raio = new THREE.Group(); const mr = new THREE.MeshBasicMaterial({ color: 0xfaf8ff, fog: false }), mg = new THREE.MeshBasicMaterial({ color: 0xb8c8ff, transparent: true, opacity: 0.35, depthWrite: false, fog: false }); C.solto.push(mr, mg); C.segs = []; for (let i = 0; i < 8; i++) { const o = new THREE.Mesh(base, mr), gl = new THREE.Mesh(base, mg); gl.scale.set(3.2, 1, 3.2); o.add(gl); C.raio.add(o); C.segs.push(o); } C.raio.visible = false; raiz.add(C.raio); C.tRaio = 0; C.flashAnt = 0; C.pts = []; }   // o raio: 8 caixinhas finas de ponto a ponto (uma linha teria 1 pixel)   // (o miolo branco e o brilho azulado em volta)
      return C;
    }
    // ---- (8.0.32, pedido do Herick) A NOITE NO ESPAÇO: "as estrelas cobrindo todo o espaço, não só o céu do mini mapa; cores bonitas
    //   para a noite e estrelas cadentes de vez em quando". A ilha flutua, então a noite é uma CÚPULA inteira (em cima, dos lados e embaixo)
    //   que anda junto com a câmera (a 300 m dela, atrás da ilha; o far da câmera é esticado enquanto ela aparece) e cobre todo o fundo da tela,
    //   em qualquer ângulo e zoom.
    //   PARALAXE (8.0.48: bem mais forte): cada camada de estrelas gira em volta da câmera conforme ela anda (naCamera); as grandes andam mais.
    //   - AS CORES: azul-marinho no alto, índigo e violeta descendo, uma faixa de brilho roxo e turquesa no horizonte e quase preto embaixo;
    //     a VIA LÁCTEA atravessa inclinada (uma faixa de névoa violeta e turquesa com manchas), tudo nas cores dos vértices (uma malha só).
    //   - AS ESTRELAS: 3 grupos de pontos com o tamanho fixo em pixels (pixel art em qualquer zoom), brancas, azuladas, amareladas e rosadas,
    //     mais densas na Via Láctea; as médias e as grandes piscam (cada grupo no seu ritmo).
    //   - AS CADENTES: uma a cada 4 a 11 s (às vezes duas seguidas), um risco que afina e some no rastro (soma de cor: o preto é transparente).
    //   - Tudo some com o dia (noiteK) e com as nuvens fechando (nuv); a lua, as nuvens e a chuva desenham por cima (renderOrder).
    //   DESEMPENHO: 6 chamadas de desenho (a cúpula, 3 grupos de estrelas, 2 cadentes), 2,3 mil triângulos; nada é criado por quadro.
    const camDoJogo = () => (typeof camera !== 'undefined' ? camera : api.camera && api.camera());   // a câmera que desenha (a do jogo.js)
    const _vp = new THREE.Vector3();
    // em volta da câmera que está desenhando (a posição só é certa na hora de desenhar). par > 0 = PARALAXE.
    //   (8.0.48, pedido do Herick: "o paralaxe das estrelas quase não é visível; deixa consideravelmente mais visível") Antes a camada só
    //   chegava uns metros para o lado da ilha (numa cúpula de 300 m isso dava 1 a 7 pixels). Agora a camada GIRA em volta da câmera
    //   conforme ela anda: para o lado (gira no eixo de cima) e para a frente ou no zoom (gira no eixo da direita da tela). As estrelas
    //   continuam a 291 m (atrás de tudo, dentro do far), e as camadas maiores giram mais: arrastar o mapa 20 m move as grandes uns 80
    //   pixels, as médias uns 45 e as pequenas uns 15.
    const PAR_G = 0.0115, _pUp = new THREE.Vector3(0, 1, 0), _pDir = new THREE.Vector3(1, 0, -1).normalize(), _pq1 = new THREE.Quaternion(), _pq2 = new THREE.Quaternion();
    const naCamera = (o, par, C) => { o.onBeforeRender = (r, sc, cam) => {
      const e = cam.matrixWorld.elements, m = C.raiz.matrixWorld.elements, p = par || 0;
      if (p) { const dx = e[12] - m[12], dy = e[13] - m[13], dz = e[14] - m[14], lado = (dx - dz) * 0.7071, fundo = (dx + dz) * 0.7071 + dy * 0.5;
        _pq1.setFromAxisAngle(_pUp, lado * p * PAR_G); _pq2.setFromAxisAngle(_pDir, fundo * p * PAR_G * 0.6); _pq1.multiply(_pq2); o.matrixWorld.makeRotationFromQuaternion(_pq1); o.matrixWorld.setPosition(e[12], e[13], e[14]); }
      else o.matrixWorld.makeTranslation(e[12], e[13], e[14]);
      o.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld); o.normalMatrix.getNormalMatrix(o.modelViewMatrix); }; };
    const CUP_R = 300, _vc = new THREE.Vector3(), _vd = new THREE.Vector3(), _ve = new THREE.Vector3();
    function montarCupula(C, rnd) {
      const cup = new THREE.Group(); cup.renderOrder = -100; C.raiz.add(cup); C.cupula = cup; cup.visible = false;
      const banda = new THREE.Vector3(0.35, 0.9, 0.25).normalize();   // a normal do plano da Via Láctea (inclinada)
      const mancha = (x, y, z) => 0.5 + 0.5 * Math.sin(x * 5.1 + Math.sin(z * 3.3) * 2) * Math.sin(y * 4.3 + z * 2.7 + Math.sin(x * 2.2));
      // a cúpula (por dentro): a cor de cada vértice pela altura, o brilho do horizonte e a Via Láctea
      const gs = new THREE.SphereGeometry(CUP_R, 64, 32), P = gs.attributes.position, cor = new Float32Array(P.count * 3), c = new THREE.Color(), t = new THREE.Color();
      // (a ilha flutua e a câmera olha para baixo: quase tudo o que aparece é o "embaixo"; por isso ele também tem cor, como o espaço)
      const ALTO = new THREE.Color('#0a1236'), MEIO = new THREE.Color('#1c1650'), HOR = new THREE.Color('#3b1d63'), BRILHO = new THREE.Color('#1d6a7a'), BAIXO = new THREE.Color('#140c34'), FUNDO = new THREE.Color('#0c0a26');
      const VIA1 = new THREE.Color('#6a3f9a'), VIA2 = new THREE.Color('#2f8a96');
      const NEB = [[new THREE.Vector3(-0.6, -0.35, -0.7), '#b0306e', 0.09], [new THREE.Vector3(0.75, -0.5, -0.3), '#1f7f9a', 0.11], [new THREE.Vector3(0.1, -0.8, 0.6), '#5a2fa8', 0.12], [new THREE.Vector3(-0.5, 0.5, 0.6), '#2a4fb0', 0.1], [new THREE.Vector3(0.4, 0.2, 0.9), '#a0407a', 0.07]].map(([v, c2, r]) => [v.normalize(), new THREE.Color(c2), r]);   // as nebulosas
      for (let i = 0; i < P.count; i++) {
        _vc.fromBufferAttribute(P, i).normalize(); const y = _vc.y;
        if (y > 0.35) c.copy(MEIO).lerp(ALTO, (y - 0.35) / 0.65); else if (y > -0.05) c.copy(HOR).lerp(MEIO, (y + 0.05) / 0.4); else if (y > -0.6) c.copy(HOR).lerp(BAIXO, (-0.05 - y) / 0.55); else c.copy(BAIXO).lerp(FUNDO, (-0.6 - y) / 0.4);
        const hz = Math.exp(-(y * y) / 0.012); c.lerp(t.copy(BRILHO), 0.4 * hz * (0.6 + 0.4 * mancha(_vc.x, 0, _vc.z)));   // o brilho turquesa no horizonte
        for (const [v, cn, r] of NEB) { const d = 1 - _vc.dot(v); if (d < r * 4) c.lerp(t.copy(cn), 0.55 * Math.exp(-(d * d) / (r * r * 0.5)) * (0.55 + 0.45 * mancha(_vc.y * 2, _vc.z * 2, _vc.x * 2))); }
        const dv = _vc.dot(banda), via = Math.exp(-(dv * dv) / 0.03) * (0.35 + 0.65 * mancha(_vc.x, _vc.y, _vc.z));
        c.lerp(t.copy(VIA1).lerp(VIA2, mancha(_vc.z, _vc.x, _vc.y)), 0.7 * via);
        cor[i * 3] = c.r; cor[i * 3 + 1] = c.g; cor[i * 3 + 2] = c.b;
      }
      gs.setAttribute('color', new THREE.BufferAttribute(cor, 3));
      const mc = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false });
      const esfera = new THREE.Mesh(gs, mc); esfera.renderOrder = -100; esfera.frustumCulled = false; naCamera(esfera, 0, C); cup.add(esfera); C.solto.push(gs, mc); C.cupMat = mc;
      // as estrelas: 3 grupos (pequenas, médias que piscam devagar, grandes que piscam mais)
      const TONS = ['#ffffff', '#ffffff', '#cfe0ff', '#a8c8ff', '#fff0c8', '#ffd8e8', '#e8fff8'];
      const grupo = (n, tam, naVia, par) => {
        const pos = new Float32Array(n * 3), cs = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          let v; for (let k = 0; k < 6; k++) { const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z); v = _vc.set(r * Math.cos(a), z, r * Math.sin(a)); if (!naVia || Math.abs(v.dot(banda)) < 0.16) break; }   // naVia: sorteia de novo até cair na faixa
          const d = CUP_R * 0.97; pos[i * 3] = v.x * d; pos[i * 3 + 1] = v.y * d; pos[i * 3 + 2] = v.z * d;
          c.set(TONS[Math.floor(rnd() * TONS.length)]).multiplyScalar(0.55 + rnd() * 0.45); cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b;
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
        const m = new THREE.PointsMaterial({ size: tam, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
        const o = new THREE.Points(g, m); o.renderOrder = -99; o.frustumCulled = false; naCamera(o, par, C); cup.add(o); C.solto.push(g, m); return m;
      };
      const k = Math.min(2, window.devicePixelRatio || 1);   // (o tamanho é em pixels da tela: no celular a tela tem mais pixels)
      C.estrelasM = [grupo(900, 1.4 * k, false, 0.2), grupo(420, 1.6 * k, true, 0.2), grupo(260, 2.4 * k, false, 0.55), grupo(46, 3.4 * k, false, 1.0)];   // (8.0.48) o último número é a força do paralaxe (naCamera)   // (as maiores mais perto: paralaxe)
      C.estrelas = { material: C.estrelasM[0] };   // (o nome antigo)
      // as estrelas cadentes: um risco que afina (4 vértices), cabeça branca e rastro que some
      C.cadentes = []; for (let i = 0; i < 2; i++) {
        const g = new THREE.BufferGeometry(), ap = new THREE.BufferAttribute(new Float32Array(12), 3), ac = new THREE.BufferAttribute(new Float32Array([1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0]), 3); if (ap.setUsage) ap.setUsage(THREE.DynamicDrawUsage);
        g.setAttribute('position', ap); g.setAttribute('color', ac); g.setIndex([0, 1, 2, 1, 3, 2]);
        const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
        const o = new THREE.Mesh(g, m); o.renderOrder = -98; o.frustumCulled = false; o.visible = false; naCamera(o, 0, C); cup.add(o); C.solto.push(g, m); C.cadentes.push({ o, m, ap, t: 0, dur: 1, a: new THREE.Vector3(), b: new THREE.Vector3() });
      }
      C.tCad = 3 + rnd() * 4; C.tBrilho = 0;
    }
    function soltarCadente(C) {
      const S0 = C.cadentes.find((q) => !q.o.visible); if (!S0) return;
      // começa na parte de cima da tela (na direção para onde a câmera olha) e cruza um pedaço dela, descendo para um dos lados
      const cam = camDoJogo(); if (!cam) return; const e = cam.matrixWorld.elements, dir = _vd.set(-e[8], -e[9], -e[10]), dir_r = _ve.set(e[0], e[1], e[2]), up = _vp.set(e[4], e[5], e[6]);
      const lado = Math.random() < 0.5 ? -1 : 1, rx = (Math.random() - 0.5) * 1.1 - lado * 0.2, ry = 0.12 + Math.random() * 0.26;
      S0.a.copy(dir).addScaledVector(dir_r, rx).addScaledVector(up, ry).normalize();
      S0.b.copy(S0.a).addScaledVector(dir_r, lado * (0.22 + Math.random() * 0.18)).addScaledVector(up, -0.12 - Math.random() * 0.1).normalize();   // onde a cabeça termina
      S0.t = 0; S0.dur = 0.7 + Math.random() * 0.6; S0.o.visible = true;
    }
    function tickCupula(C, dt, noiteK, nuv) {
      const cup = C.cupula; if (!cup) return; const k = clamp(noiteK * 1.15 - 0.1, 0, 1) * (1 - 0.85 * nuv);
      cup.visible = k > 0.01; if (!cup.visible) { for (const q of C.cadentes) q.o.visible = false; return; }
      { const cam = camDoJogo(); if (cam && cam.far < CUP_R * 1.25) { cam.far = CUP_R * 1.25; cam.updateProjectionMatrix(); } }   // a cúpula fica ATRÁS da ilha (a 300 m): o far precisa alcançar (fora do mapa o cidade.js volta o far a cada quadro)
      C.cupMat.opacity = clamp(noiteK * 1.1, 0, 1) * (1 - 0.7 * nuv);
      const kE = k * (1 - 0.15 * nuv); C.tBrilho += dt; const tb = C.tBrilho;
      C.estrelasM[0].opacity = 0.85 * kE; C.estrelasM[1].opacity = 0.7 * kE;
      C.estrelasM[2].opacity = kE * (0.7 + 0.3 * Math.sin(tb * 1.7)); C.estrelasM[3].opacity = kE * (0.65 + 0.35 * Math.sin(tb * 2.9 + 1.3));   // piscam
      if ((C.tCad -= dt) <= 0) { C.tCad = Math.random() < 0.2 ? 0.6 + Math.random() * 0.6 : 4 + Math.random() * 7; if (k > 0.4) soltarCadente(C); }
      for (const q of C.cadentes) {
        if (!q.o.visible) continue; q.t += dt; const u = q.t / q.dur; if (u >= 1) { q.o.visible = false; continue; }
        const d = CUP_R * 0.95, cab = _vc.copy(q.a).lerp(q.b, Math.min(1, u * 1.1)).normalize(), rab = _vd.copy(q.a).lerp(q.b, Math.max(0, u * 1.1 - 0.42)).normalize();
        const lar = _ve.copy(cab).sub(rab).cross(cab).normalize().multiplyScalar(0.16 * CUP_R / 55), p = q.ap.array;
        const H = [cab.x * d, cab.y * d, cab.z * d], R2 = [rab.x * d, rab.y * d, rab.z * d];
        p[0] = H[0] + lar.x; p[1] = H[1] + lar.y; p[2] = H[2] + lar.z; p[3] = H[0] - lar.x; p[4] = H[1] - lar.y; p[5] = H[2] - lar.z;
        p[6] = R2[0] + lar.x * 0.15; p[7] = R2[1] + lar.y * 0.15; p[8] = R2[2] + lar.z * 0.15; p[9] = R2[0] - lar.x * 0.15; p[10] = R2[1] - lar.y * 0.15; p[11] = R2[2] - lar.z * 0.15;
        q.ap.needsUpdate = true; q.m.opacity = k * Math.min(1, u * 6, (1 - u) * 3);   // acende rápido e apaga no fim
      }
    }
    // a hora que o céu mostra: anda até a de agora em até 2,5 s
    function horaDoCeu(dt) {
      const alvo = dd().hora; if (M.horaCeu == null) M.horaCeu = M.horaCeuAnt != null ? M.horaCeuAnt : alvo;
      const dif = (alvo - M.horaCeu + 24) % 24;
      if (dif > 14) M.horaCeu = alvo; else if (dif > 1e-3) { const passo = Math.min(dif, dt * Math.max(1.2, dif / 2.5)); M.horaCeu = (M.horaCeu + passo) % 24; }
      M.horaCeuAnt = M.horaCeu; return M.horaCeu;
    }
    const _cA = new THREE.Color(), _cB = new THREE.Color(), _v3 = new THREE.Vector3();
    function tickCeuMapa(Mp, dt) {
      const C = Mp.ceu, s = S(), cl = (s && s.clima) || { nuv: 0, chuva: 0, flash: 0 }, h = horaDoCeu(Math.min(dt, 0.1)), nuv = cl.nuv || 0, chuva = cl.chuva || 0, Hs = C.Hs;
      const noiteK = h >= 19.4 || h < 5.2 ? 1 : h >= 18.2 ? (h - 18.2) / 1.2 : h < 6.4 ? (6.4 - h) / 1.2 : 0;   // 0 de dia, 1 de noite
      // o sol e a lua: um arco atrás da ilha (da esquerda para a direita da tela)
      const arco = (a, sp) => { const e = Math.sin(a), x = -Math.cos(a); sp.position.set(-40 + x * 42 * 0.7071, -2 + e * 30, -40 - x * 42 * 0.7071); return e; };
      const eS = arco((h - 6) / 12 * Math.PI, C.sol), eL = arco(((h - 18.3 + 24) % 24) / 12 * Math.PI, C.lua); C.lua.position.y = -2 + eL * 12; C.lua.position.x += 13; C.lua.position.z -= 13;   // (a lua num arco mais baixo: fica na tela a noite toda)
      const kS = clamp((eS + 0.1) / 0.22, 0, 1) * (1 - 0.85 * nuv), kL = clamp((eL + 0.1) / 0.22, 0, 1) * clamp(noiteK * 1.5, 0, 1) * (1 - 0.85 * nuv);
      C.sol.visible = kS > 0.01; C.sol.material.opacity = kS; C.sol.material.color.setRGB(1, clamp(0.55 + eS * 1.3, 0.55, 1), clamp(0.3 + eS * 1.8, 0.3, 1));   // perto do horizonte: laranja
      C.lua.visible = kL > 0.01; C.lua.material.opacity = kL;
      tickCupula(C, dt, noiteK, nuv);   // (8.0.32) as cores da noite, as estrelas piscando e as cadentes
      // as nuvens: brancas de dia, azuladas de noite, cinza-escuras e mais densas com a chuva; somem devagar longe da ilha
      _cA.setHex(0xffffff).lerp(_cB.setHex(0x3c4658), noiteK); _cA.lerp(_cB.setHex(noiteK > 0.5 ? 0x22262e : 0x5a6068), nuv * 0.85);
      const fl = cl.flash || 0;
      for (const N of C.nuvens) {
        const g = N.g; g.position.x += N.v * dt * (1 + nuv * 0.6); if (g.position.x > N.L) g.position.x -= 2 * N.L;
        const borda = clamp((N.L - Math.abs(g.position.x)) / 12, 0, 1), aparece = N.extra ? clamp((nuv - (N.extra - 1) * 0.06 - 0.15) / 0.2, 0, 1) : 1;
        N.mat.opacity = borda * aparece * (N.k0 + (0.95 - N.k0) * nuv); N.mat.color.copy(_cA); if (fl > 0.05) N.mat.color.lerp(_cB.setHex(0xf4f4ff), fl * 0.7);
        g.visible = N.mat.opacity > 0.01; const k = 1 + nuv * 0.45; g.scale.set(N.esc.x * k, N.esc.y * (1 + nuv * 0.3), N.esc.z * k);
      }
      // a chuva: dos 7,2 m (a base das nuvens) até o chão
      C.chuva.visible = chuva > 0.02;
      if (C.chuva.visible) {
        C.chuva.material.opacity = 0.8 * chuva; const P = C.chuva.geometry.attributes.position, p = P.array, D = C.gotas, n = D.length / 3, nAtivas = Math.floor(n * clamp(chuva * 1.2, 0, 1));
        for (let i = 0; i < n; i++) { let y = D[i * 3 + 1] - 13 * dt; if (y < 0.05) { y += 7.15; D[i * 3] = (Math.random() * 2 - 1) * (Hs - 0.6); D[i * 3 + 2] = (Math.random() * 2 - 1) * (Hs - 0.6); } D[i * 3 + 1] = y;
          const on = i < nAtivas, x = D[i * 3], z = D[i * 3 + 2], yy = on ? y : -4000; p[i * 6] = x; p[i * 6 + 1] = yy; p[i * 6 + 2] = z; p[i * 6 + 3] = x - 0.05; p[i * 6 + 4] = yy + 0.75; p[i * 6 + 5] = z - 0.05; }
        P.needsUpdate = true;
      }
      // o raio: quando o clima da cidade dá o clarão (o som do trovão vem da cidade)
      if (fl > 0.6 && fl - C.flashAnt > 0.3) {   // (o clarão acabou de subir: o clima já descontou um quadro dele)
        const vis = C.nuvens.filter((N) => N.g.visible && Math.abs(N.g.position.x) < Hs - 2 && N.g.position.y > 0), N = vis.length ? vis[Math.floor(Math.random() * vis.length)] : null;
        const x0 = N ? N.g.position.x : (Math.random() - 0.5) * Hs, z0 = N ? N.g.position.z : (Math.random() - 0.5) * Hs, y0 = N ? N.g.position.y : 8, pts = [];
        for (let i = 0; i < 9; i++) { const k = i / 8; pts.push(new THREE.Vector3(x0 + (i && i < 8 ? (Math.random() - 0.5) * 1.4 : 0) + k * 0.6, y0 * (1 - k) + 0.05 * k, z0 + (i && i < 8 ? (Math.random() - 0.5) * 1.0 : 0))); }
        for (let i = 0; i < 8; i++) { const a = pts[i], b = pts[i + 1], o = C.segs[i], L = a.distanceTo(b); o.position.copy(a).add(b).multiplyScalar(0.5); o.scale.set(0.16, L, 0.16); o.quaternion.setFromUnitVectors(_v3.set(0, 1, 0), b.clone().sub(a).normalize()); }
        C.tRaio = 0.55;
      }
      C.flashAnt = fl; C.tRaio -= dt; C.raio.visible = C.tRaio > 0 && (C.tRaio > 0.4 || C.tRaio % 0.12 > 0.05);   // pisca algumas vezes
    }
    // quem passa pelo céu (os passarinhos, o dirigível) só volta pelo outro lado quando já saiu da tela, e entra de fora dela
    function voltaFora(it, Lm, y) {
      const fora = (x, z) => { const cam = api.camera && api.camera(); if (!cam) return true; _v3.set(api.OX + x, y, z).project(cam); return Math.abs(_v3.x) > 1.15 || Math.abs(_v3.y) > 1.15 || _v3.z > 1; };
      let px = it.px, pz = it.pz, mudou = false;
      if (Math.abs(px) > Lm && fora(px, pz)) { px = -Math.sign(px) * Lm; mudou = true; }
      if (pz != null && Math.abs(pz) > Lm && fora(px, pz)) { pz = -Math.sign(pz) * Lm; mudou = true; }
      if (mudou) { const vx = it.vx != null ? it.vx : 1, vz = it.vz || 0, d = Math.hypot(vx, vz) || 1; for (let k = 0; k < 40 && !fora(px, pz); k++) { px -= vx / d * 4; pz -= vz / d * 4; } it.px = px; it.pz = pz; }
    }
    const CAM_MAPA = { px: 24, py: 25, pz: 25.2, tx: 0, ty: 0, tz: 1.2 };   // (isométrica: a 45 graus, a maquete vira um losango largo, que enche a tela deitada)
    function ajustarCamMapa() {
      if (M.mapa && M.mapa.ilha) return false;   // (8.8.0) a ilha tem a câmera dela
      const cv = document.getElementById('game'), rc0 = cv ? cv.getBoundingClientRect() : null; if (!rc0 || !rc0.height || !M.mapa) return false; const tp = M.hud && M.hud.querySelector('.topo'), bs = M.hud && M.hud.querySelector('.base'), yT = tp ? tp.getBoundingClientRect().bottom - rc0.top : 50, yB = bs ? rc0.bottom - bs.getBoundingClientRect().top : 56, lt = 1 - 2 * (yT + 30) / rc0.height, lb = -(1 - 2 * (yB + 8) / rc0.height), sfA = areaSegura(), lx = 0.96 - 2 * Math.max(sfA.e, sfA.d) / rc0.width;
      const c0 = { fov: 55, aspect: rc0.width / rc0.height, near: 0.3, far: 320 }, chave = c0.aspect + '|' + Math.round(yT) + '|' + Math.round(yB); if (M.camChave === chave) return false; M.camChave = chave;   // (o campo de visão da cidade é sempre 55)
      // afasta a câmera até a maquete inteira caber entre a barra de cima e a de baixo (em qualquer tela e campo de visão)
      const cam = M.camL || (M.camL = new THREE.PerspectiveCamera(c0.fov, c0.aspect, c0.near, c0.far)), e = M.mapa.Hs, v = new THREE.Vector3(); cam.fov = c0.fov; cam.aspect = c0.aspect; cam.updateProjectionMatrix();
      let melhor = null;
      for (const fy of [25, 21, 17.5]) {                                // (25 = a vista padrão; tela larga e baixa: a ilha mais deitada enche melhor a tela)
        let achou = null;
        for (let k = 0.5; k <= 2.6 && !achou; k += 0.03) for (const dsl of [0, 1.5, 3, 4.5, 6, 7.5, 9]) {   // (o alvo desliza para o canto de perto até o losango ficar centrado entre as barras)
          cam.position.set(api.OX + dsl + 24 * k, fy * k, dsl + 24 * k); cam.lookAt(api.OX + dsl, 0, dsl); cam.updateMatrixWorld(true);
          let ok = true; for (const [x, z, y] of [[-e, -e, 2.4], [e, -e, 0], [-e, e, 0], [e, e, -1.6]]) { v.set(api.OX + x, y, z).project(cam); if (Math.abs(v.x) > lx || v.y > lt || v.y < lb) ok = false; }
          if (ok) { achou = { k, dsl, fy }; break; }
        }
        if (achou && (!melhor || achou.k < melhor.k * 0.93)) melhor = achou;
      }
      M.camBase = melhor || { k: 2.6, dsl: 0, fy: 25 }; aplicarCamMapa();
      return true;
    }
    function esconderJog(sim) { const J = S().jog; J.m.raiz.visible = !sim; if (J.blob) J.blob.visible = !sim; if (J.anel) J.anel.visible = false; if (sim) { J.x = 400; J.z = 0; J.sentado = false; J.poseFn = null; J.andando = false; J.correndo = false; J.rota = null; } }
    async function abrirMapa() {
      const s = S(), J = s.jog; if (M.mapa || s.dentro) return;
      M.ocupado = true;
      try {
        if (J.sentado && api.levantar) { try { api.levantar(); } catch (e) { /* nada */ } }
        s.modo = 'cena'; api.UI().ctl.hidden = true;
        if (M.pIlha) { try { await Promise.race([M.pIlha, api.esperar(5000)]); } catch (e) { /* sem a ilha: a maquete */ } }   // (8.8.0) no começo do save os arquivos da ilha ainda estão chegando
        await api.entrarEm({ nome: 'mtMapa', x: J.x - 0.4, z: J.z, sai: 0 });
      } finally { M.ocupado = false; }
    }
    // sai do mapa (ou do lugar) com a tela preta; a cidadezinha volta por baixo, parada
    async function fechar() { desmontarHud(); legenda(''); const s = S(); if (s.dentro) await api.sairDoLugar(true); esconderJog(false); }
    // (8.4.2) o mapa de volta com a tela ainda preta (o que vem depois monta em cima dele: a chegada no estádio, a marina)
    async function mapaNoEscuro() { const s = S(); if (s.dentro) await fechar(); M.ocupado = false; s.manterPreto = true; try { await abrirMapa(); } finally { s.manterPreto = false; M.ocupado = true; } desmontarHud(); if (M.mapa) M.mapa.raiz.visible = false; }
    async function irPara(nome) { await fechar(); await api.entrarEm({ nome, x: S().jog.x - 0.4, z: S().jog.z, sai: 0 }); api.liberar(); }
    async function voltarAoMapa() {
      if (M.ocupado) return;
      if ((M.lugar === 'mtCassino' || M.lugar === 'mtBar') && M.cas) {    // (8.1.8) o bar também   // (8.0.42) saindo do cassino bêbado e com veículo: a volta para casa é do cassinoMetro.js
        M.ocupado = true; let r = null;
        try { r = await M.cas.saida(false); } catch (e) { console.warn('[Metrópole] saída do cassino:', e); try { await api.preto(false, 200); } catch (e2) { /* nada */ } } finally { M.ocupado = false; }
        if (r === 'fica') return;
        if (r) { const q = S(); if (q && !q.dentro && !M.mapa) await abrirMapa(); return; }
      }
      M.ocupado = true; try { await api.preto(true, 300); await fechar(); } finally { M.ocupado = false; } await abrirMapa();
    }

    // ---- tocar num ponto: confirma a viagem (o tempo e o transporte) e vai
    const LUGAR = { casa: 'mtCasa', ct: 'mtCT', academia: 'mtAcademia', rest: 'mtRest', loja: 'mtLoja', salao: 'mtSalao', conc: 'mtConc', imob: 'mtImob', pesca: 'mtPesca', hosp: 'mtHosp', lazer: 'mtLazer', tatu: 'mtTatu', joia: 'mtJoia', cassino: 'mtCassino', esporte: 'mtEsporte', vet: 'mtVet' };   // (8.0.49)   // (8.0.32)   // (8.0.18) mtLazer: o saguão do complexo (lazerMetro.js)
    // (8.0.28) as ações do modo lesionado (pular a semana, o anúncio do mês, a fisioterapia): uma de cada vez, com o HUD repintado no fim
    async function famaAcao(fn) { if (M.ocupado || !M.fama) return; M.ocupado = true; const s = S(); s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ } try { await fn(); } catch (e) { console.warn('[Metrópole] fama:', e); } finally { M.ocupado = false; M.infoCache = null; M.rotChave = ''; if (M.mapa) pintarHud(true); } }   // (8.0.46) as campanhas (famaMetro.js)
    async function ferAcao(fn) { if (M.ocupado || !M.fer) return; M.ocupado = true; const s = S(); s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ } try { await fn(); } catch (e) { console.warn('[Metrópole] férias:', e); } finally { M.ocupado = false; M.infoCache = null; M.rotChave = ''; if (!M.mapa && !S().dentro) { try { await abrirMapa(); } catch (e) { /* nada */ } } else if (M.mapa) pintarHud(true); } }   // (8.0.29)
    async function selAcao(fn) { if (M.ocupado || !M.sel) return; M.ocupado = true; const s = S(); s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ } try { await fn(); } catch (e) { console.warn('[Metrópole] seleção:', e); } finally { M.ocupado = false; M.infoCache = null; M.rotChave = ''; if (!M.mapa && !S().dentro) { try { await abrirMapa(); } catch (e) { /* nada */ } } else if (M.mapa) pintarHud(true); } }   // (8.0.33)
    // (8.0.58) O AFASTAMENTO: a lesão (lesaoMetro.js) ou a licença-maternidade da jogadora (familia.js): os mesmos botões do mapa (pular a semana e o mês)
    const AF = () => (M.les && M.les.ativa() ? M.les : M.fam && M.fam.licAtiva && M.fam.licAtiva() ? M.fam.lic : null);
    async function lesAcao(fn) { if (M.ocupado || !AF()) return; M.ocupado = true; try { await fn(); } catch (e) { console.warn('[Metrópole] lesão:', e); } finally { M.ocupado = false; M.infoCache = null; M.rotChave = ''; if (M.mapa) pintarHud(true); } }
    // (8.8.0) op: o que já foi escolhido no cartão da ilha ({ v: a loja, ct: 'viagem' ou 'ct', levar: quem mora junto vai }); com ele, nada pergunta de novo
    async function tocarPonto(k, op) {
      if (k === 'fisio') { if (M.les && M.les.ativa()) await lesAcao(() => M.les.fisio()); return; }   // (8.0.28) a clínica de fisioterapia do clube
      const d = dd(), m = mt(), I = info(), e = estadoPonto(k, I), aqui = (m.onde || 'casa') === k && k !== 'estadio' && k !== 'vila';
      if (!e.vis) return;
      M.ocupado = true;
      try {
        if (e.off) { await avisoCard(horarioTxt(k), T(PT[k])); return; }   // (8.0.44) fechado: o cartão diz o horário do lugar
        const v = meuVeic(), min = aqui ? 0 : minViagem(), como = v ? v.nome : T(TX.metro) + ' / ' + T(TX.onibus) + ' / Udder';
        if (k === 'loja' && op && op.v) M.lojaVar = op.v; else if (k === 'loja' && M.roupas && M.lojas) {                         // (8.0.9) as três lojas de roupa: qual delas
          const VAR = ['alf', 'str', 'ger'], rq = await card({ tit: T(TX.lojaQual), ops: [{ t: T(TX.lojaAlf), sub: T(TX.lojaAlfS) }, { t: T(TX.lojaStr), sub: T(TX.lojaStrS) }, { t: T(TX.lojaGer), sub: T(TX.lojaGerS) }, { t: T(TX.cancelar) }] });
          if (rq < 0 || rq > 2) return; M.lojaVar = VAR[rq];
        }
        if (k === 'salao' && op && op.v) M.salaoVar = op.v; else if (k === 'salao' && M.salao && M.lojas) {                        // (8.0.10) os dois salões: qual deles
          const rq = await card({ tit: T(TX.salaoQual), ops: [{ t: T(TX.salaoBar), sub: T(TX.salaoBarS) }, { t: T(TX.salaoSal), sub: T(TX.salaoSalS) }, { t: T(TX.cancelar) }] });
          if (rq !== 0 && rq !== 1) return; M.salaoVar = rq === 0 ? 'bar' : 'sal';
        }
        if (k === 'cassino' && M.bar) { if (!(await M.bar.escolher(op && op.v))) return; }   // (8.1.8, pedido do Herick) "quando a gente clica, aparece a opção: ir para o cassino ou ir para o bar" (a porta confere a idade)
        const noBar = k === 'cassino' && M.bar && M.noiteOnde === 'bar';
        if (k === 'rest' && M.rests && M.lojas) { if (!(await M.rests.escolher(op && op.v))) return; }   // (8.0.16) os três restaurantes: qual deles
        if ((k === 'lazer' || k === 'quadra' || k === 'campo') && M.lazer && M.lazer.escolher) {   // (8.0.19, pedido do Herick) as atividades pela HUD: escolhe a atividade (e o jeito de jogar) aqui no mapa, viaja e volta ao mapa · (8.0.27) cada ponto com as dele
          const plano = await M.lazer.escolher(aqui ? '' : t(TX.viagem, dur(min), como), k); if (!plano || !M.mapa) return;
          M.junto = null; if (!aqui) { await cenaViagem(v, k, min); passar(min / 60); m.onde = k; } else await api.preto(true, 300);
          gravar(); desmontarHud(); await M.lazer.rodar(plano);
          if (S() && !M.mapa && !S().dentro) { M.ocupado = false; await abrirMapa(); }   // (se algo saiu errado no meio: o mapa de volta)
          return;
        }
        if (k === 'cine') {                                               // (8.0.27, pedido do Herick) o cinema: a mesma sala da cidadezinha (cinema.js), com o Herick pagando mais
          const r = op ? 0 : await card({ tit: t(TX.irQ, T(PT.cine)), txt: (aqui ? '' : t(TX.viagem, dur(min), como) + '\n\n') + T(TX.cineTxt), ops: [{ t: T(aqui ? TX.entrarAqui : TX.ir), pri: true }, { t: T(TX.cancelar) }] }); if (r !== 0) return;
          M.junto = null; if (!aqui) { await cenaViagem(v, k, min); passar(min / 60); m.onde = k; } else await api.preto(true, 300);
          gravar(); await fechar(); S().cinemaMetro = true; try { await api.entrarEm({ nome: 'cinema', x: S().jog.x - 0.4, z: S().jog.z, sai: 0 }); } finally { S().cinemaMetro = false; }   // (o entrou do cinema.js roda dentro do entrarEm: o Herick já precisa saber)
          const D = S().dentro; if (D && D.nome === 'cinema') D.voltaMetro = () => voltarAoMapa(); else { M.ocupado = false; await abrirMapa(); return; }
          api.liberar(); return;
        }
        let jaCT = false;
        if (k === 'ct') {                                                 // (8.0.46) o cartão do CT: a viagem da delegação e o pedido para sair do clube
          const Jf = jogoFora(I);                                           // (8.0.48, pedido do Herick) o pedido para sair saiu daqui: agora fica no menu do clube (o escudo na barra, Negociar)
          if (Jf) {
            const ops = []; if (Jf) ops.push({ t: T(TX.delIr), sub: T(Jf.voo ? TX.delIrS : TX.delIrSB), pri: true, id: 'viagem' });
            if (!e.off && abertoK('ct')) ops.push({ t: T(Jf ? TX.delCT : aqui ? TX.entrarAqui : TX.ir), pri: !Jf, id: 'ct' });
            ops.push({ t: T(TX.cancelar), id: 'x' });
            const r = op && op.ct ? ops.findIndex((q) => q.id === op.ct) : await card({ tit: Jf ? (Jf.neutro && Jf.comp ? Jf.comp : T(TX.delTit)) : t(TX.irQ, T(PT.ct)), txt: Jf ? t(Jf.voo ? TX.delTxt : TX.delTxtB, Jf.cidade, Jf.adv, hh(Jf.h)) : (aqui ? '' : t(TX.viagem, dur(min), como)), ops }), esc = ops[r] ? ops[r].id : 'x';
            if (esc === 'viagem') {
              M.junto = null; if (!aqui) { await cenaViagem(v, k, min); passar(min / 60); m.onde = 'ct'; } else await api.preto(true, 300);
              const I2 = info(); if (!jogoFora(I2)) { try { await fechar(); } catch (e) { /* nada */ } M.ocupado = false; M.infoCache = null; await abrirMapa(); multar(I2); await avisoCard(T(TX.delAtras), T(PT.ct)); return; }   // a viagem até o CT passou da hora · (8.0.54, defeito do Herick: "tela de carregamento infinito") o mapa ainda existia, só escondido pela viagem: o abrirMapa via o mapa e não fazia nada, e a tela ficava preta para sempre. Agora fecha o mapa velho antes, como no estádio
              gravar(); await viagemJogo(I2); return;
            }
            if (esc !== 'ct') return; jaCT = true;
          }
        }
        const pc = parCasa(), cp = M.comp, semFam = !!(pc && M.fam && M.fam.naoVai && M.fam.naoVai(k)), sem = k === 'ct' || k === 'estadio' || k === 'vila' || semFam;   // (8.0.58) grávida: nada de academia, boliche, quadra nem campinho   // (8.0.7) no CT (e no estádio) ninguém de fora entra
        const noTrab = pc && M.junto !== pc.id && M.casaPar && M.casaPar.ausente ? M.casaPar.ausente(pc.id) : null;   // (8.0.15) no trabalho: não dá para levar junto
        const podeLevar = !!(pc && cp && !noTrab && !aqui && !sem && k !== 'casa' && ((m.onde || 'casa') === 'casa' || M.junto === pc.id));   // só quem está com ele (em casa ou junto)
        const txt = (aqui ? '' : t(TX.viagem, dur(min), como)) + (semFam && !aqui ? '\n' + M.fam.naoVaiTxt() : '') + (pc && cp && k === 'ct' && !aqui ? '\n' + t(cp._tx.ficaCasa, pc.nome) : '') + (noTrab && cp && !aqui && !sem && k !== 'casa' ? '\n' + t(TX.parTrab, pc.nome, T(noTrab.onde), hh(noTrab.volta)) : '');
        const leva = m.levaPar !== false, ops = podeLevar ? [{ t: t(cp._tx.levar, pc.nome), sub: T(cp._tx.levarS), pri: leva }, { t: t(cp._tx.sozinho), pri: !leva }, { t: T(TX.cancelar) }] : [{ t: T(aqui ? TX.entrarAqui : TX.ir), pri: true }, { t: T(TX.cancelar) }];
        const r = jaCT ? 0 : op ? (podeLevar && !op.levar ? 1 : 0) : await card({ tit: t(TX.irQ, noBar ? M.bar.nome() : k === 'cassino' && M.bar ? 'Sorte Grande' : k === 'rest' && M.rests && M.lojas ? M.rests.nome() : k === 'salao' && M.salao && M.lojas ? T(TX[M.salaoVar === 'bar' ? 'salaoBar' : 'salaoSal']) : k === 'loja' && M.roupas && M.lojas ? T(TX[{ alf: 'lojaAlf', str: 'lojaStr', ger: 'lojaGer' }[M.lojaVar] || 'lojaGer']) : T(PT[k])), txt, ops });
        if (podeLevar) { if (r !== 0 && r !== 1) return; M.junto = r === 0 ? pc.id : null; m.levaPar = r === 0; }
        else { if (r !== 0) return; if (sem || !pc) M.junto = null; }   /* para casa: quem foi junto volta junto (e fica lá) */
        if (!aqui) { await cenaViagem(v, k, min); passar(min / 60); m.onde = k === 'estadio' || k === 'vila' ? 'casa' : k; } else await api.preto(true, 300);
        if (!aqui && M.ev && k !== 'vila') {                              // (8.0.57) um evento de rua no caminho (eventosRua.js): a cena fecha o mapa; para o estádio ele volta (a chegada com a torcida monta em cima do mapa)
          let ev = false; try { const EP = S().esp; if (EP && EP.noCaminho) { try { if (S().rel) S().rel.ligarMetro(CTX_REL); ev = await EP.noCaminho(k); } catch (e) { console.warn('[Metrópole] espectros na rua:', e); } } if (!ev) ev = await M.ev.noCaminho(k); } catch (e) { console.warn('[Metrópole] evento de rua:', e); }
          if (ev === 'mapa') { m.onde = 'casa'; M.junto = null; gravar(); if (S().dentro) await fechar(); M.ocupado = false; M.infoCache = null; await abrirMapa(); return; }   // (8.4.2) ferido no assalto: a viagem acaba, o mapa volta no modo lesionado
          if (ev && (k === 'estadio' || k === 'pesca' || !LUGAR[k])) await mapaNoEscuro();   // (8.4.2, defeito do Herick: "depois que eles acabam, aparece a cidadezinha") a marina também monta em cima do mapa: sem ele a cena quebrava e a cidadezinha ficava na tela
          if (ev && !M.mapa && S().dentro) { try { await fechar(); } catch (e) { /* nada */ } }
        }
        if (k === 'casa') { if (M.junto && M.casaPar && M.casaPar.folga) M.casaPar.folga(M.junto); M.junto = null; }   // (8.0.15) veio junto no horário do trabalho: hoje faltou                                  // chegou em casa: cada um no seu canto (quem mora junto já está lá)
        if (k === 'estadio') { await diaDeJogo(); return; }
        if (k === 'pesca' && M.mar) {                                     // (8.0.1) a marina: a cena do píer com o menu (lojinha, píer, barco)
          gravar(); desmontarHud(); const r = await M.mar.hub();
          if (r === 'fim' || !S() || !M.mapa) return;                      // saiu da cidade no meio da pescaria
          if (r === 'loja') { await irPara(LUGAR[k]); return; }
          await fechar(); M.ocupado = false; await abrirMapa(); return;
        }
        gravar(); await irPara(noBar ? 'mtBar' : LUGAR[k]);
      } catch (er) {
        console.warn('[Metrópole] ponto:', er);
        try { if (!M.mapa && !S().dentro) { M.ocupado = false; await abrirMapa(); } else await api.preto(false, 200); } catch (e2) { /* nada */ }   // (8.4.2) qualquer erro no caminho volta para o mapa, nunca para a cidadezinha
      } finally { M.ocupado = false; }
    }
    // (8.0.3) IR PARA A CIDADEZINHA (o botão da borda esquerda): qualquer dia SEM jogo e sem véspera de jogo, até as 19h. Sempre de ônibus
    //   (a cena do ônibus, 2 h); lá ele desce no ponto da avenida. Bloqueado: o cartão diz o motivo.
    function estadoVila(I) {
      const d = dd(), J = I && I.jogo;
      if (d.pais) return d.pais.vila ? { ok: false, txt: t(TX.vilaPais, d.pais.nome), curto: t(TX.vilaC5, d.pais.nome) } : { ok: false, txt: T(TX.vilaPais0), curto: T(TX.vilaC6) };   // (9.13.0) a carreira do filho: a cidadezinha e a gente de lá são a história de quem veio antes
      if (I && I.fora) return { ok: false, txt: T(TX.vilaFora), curto: T(TX.vilaC4) };   // (8.0.29) morando fora do Brasil não dá para ir de ônibus à cidadezinha
      if (J && J.dia === d.dia && !J.fora && d.hora <= J.h + 0.2) return { ok: false, txt: t(TX.vilaJogo, hh(J.h)), curto: T(TX.vilaC1) };
      if (J && J.dia === d.dia + 1 && !J.fora) return { ok: false, txt: T(TX.vilaVespera), curto: T(TX.vilaC2) };
      if (d.hora >= 19 || d.hora < 5) return { ok: false, txt: T(TX.vilaTarde), curto: T(TX.vilaC3) };
      return { ok: true, txt: '', curto: '' };
    }
    // (8.0.11) se pular tempo faz perder o programa de TV marcado: a linha de aviso no cartão
    function avisoTV(ate) { try { const mk = SB() && SB().tv ? SB().tv.estado().marcado : null, d = dd(); if (mk && mk.dia <= ate && (mk.dia > d.dia || d.hora < mk.h + 1.5)) return '\n' + t(TX.tvPerde, hh(mk.h)); } catch (e) { /* nada */ } return ''; }
    async function tocarVila() {
      const m = mt(), ev = estadoVila(info()); M.ocupado = true;
      try {
        if (!ev.ok) { await avisoCard(ev.txt, T(TX.vilaIr)); return; }
        const r = await card({ tit: T(TX.vilaIr), txt: t(TX.viagem, dur(MIN_SEM), T(TX.onibus)) + '\n' + T(TX.vilaQ) + avisoTV(dd().dia), ops: [{ t: T(TX.ir), pri: true }, { t: T(TX.cancelar) }] });
        if (r !== 0) return;
        M.junto = null; M.forcaModo = 'onibus'; try { await cenaViagem(null, 'vila', MIN_SEM); } finally { M.forcaModo = null; }
        passar(MIN_SEM / 60); m.onde = 'casa'; m.vila = dd().dia; gravar();
        await fechar(); hudDaCidade(false);
        if (api.chegarDeOnibus) await api.chegarDeOnibus(); else { api.liberar(); await api.preto(false, 400); }
      } catch (er) { console.warn('[Metrópole] cidadezinha:', er); try { await api.preto(false, 200); } catch (e2) { /* nada */ } }
      finally { M.ocupado = false; }
    }
    // (8.0.3) o save abre direto aqui: o cidade.js (iniciar) chama ATRÁS DO PRETO, antes de mostrar a cidadezinha
    async function abrirDeInicio() {
      const s = S(), I = info(), m = mt(), d = dd(); if (!s || !K() || !moraAqui(I) || !m.ativa || (I.contratado && m.clube !== I.k) || I.etapa === 'fimTemporada' || I.ocupado) return false;
      if (m.vila && m.vila !== d.dia) m.vila = null; if (m.vila) return false;
      await abrirMapa(); return !!M.mapa;
    }
    // ---- dormir: em casa (a cama) ou pelo botão do mapa. Antes das 22h30 conta como dormir cedo (o hábito do clube)
    // (8.1.1, pedido do Herick) DIA DE JOGO TARDE (começou às 20h ou depois): dormir até 1h não conta como hábito ruim, e ele acorda às 9h
    const jogoTarde = () => { try { const sb = SB(); return !!(sb && sb.jogoTardeHoje && sb.jogoTardeHoje()); } catch (e) { return false; } };
    function dormirAgora(semGravar, forcarCedo) {   // (8.0.6) semGravar: o pulo de dias grava uma vez só, no fim · (8.1.1) forcarCedo: o dia pulado (dormiu às 22h)
      const d = dd(), m = mt(), tarde = jogoTarde(), cedo = !!forcarCedo || (d.hora >= 12 && d.hora <= 22.5) || (tarde && (d.hora >= 12 || d.hora <= 1.02)), h0 = d.hora, acorda = tarde && !forcarCedo ? 9 : 7; M.junto = null;
      if (d.hora >= 4) passar(24 - d.hora + acorda); else { d.hora = acorda; S().hRel = acorda; }
      d.sono = { horas: Math.round(((acorda - h0 + 24) % 24) * 10) / 10, ok: cedo, dia: d.dia, tarde: tarde && !forcarCedo }; d.avisouDormir = false; m.onde = 'casa'; d.acordouHora = d.hora;   // (8.0.3) a hora em que acordou (a conta da fome: 12 h acordado sem comer); o virarDia do passar() gravava a hora de ANTES de dormir
      try { if (typeof Sono !== 'undefined') Sono.registrar(cedo ? 0 : 1, 'cidade grande'); } catch (e) { /* sem sono */ }
      if (!semGravar) gravar();
    }
    M.avisoSonoTarde = () => avisoCard(t(TX.sonoTarde));             // (8.1.1) a casa (casaVida.js) avisa depois da cama
    function multar(I) { const c = (I && I.contrato) || {}, v = Math.max(100, (c.base | 0) + (c.extra | 0)), d = dd(); d.fakes = (d.fakes | 0) - v; mt().multaAviso = v; }
    async function avancarDia() {
      const d = dd(), I = info(), J = I && I.jogo; M.ocupado = true;
      try {
        const temJogo = J && J.dia === d.dia && !J.fora && d.hora <= J.h + 0.2;
        const r = await card({ tit: T(TX.avancar), txt: (temJogo ? t(TX.avancarJogo, hh(J.h)) : T(TX.avancarQ)) + (jogoTarde() ? '\n\n' + T(TX.sonoTardeQ) : '') + avisoTV(dd().dia), ops: [{ t: T(TX.dormir), pri: !temJogo }, { t: T(TX.cancelar), pri: !!temJogo }] });
        if (r !== 0) return;
        await api.preto(true, 500); if (temJogo) multar(I); dormirAgora(); M.infoCache = info(); pintarHud(); await api.esperar(350);
        if (M.mapa) { await fechar(); M.ocupado = false; await abrirMapa(); } else await api.preto(false, 500);     // o mapa é refeito (dia e noite)
        if (dd().sono && dd().sono.tarde) { M.ocupado = true; await avisoCard(t(TX.sonoTarde)); }   // (8.1.1) o jogo foi tarde: ele acordou às 9h, sem prejuízo
      } finally { M.ocupado = false; }
    }
    // (8.0.6) IR PARA O DIA DO JOGO: 1 minuto de anúncio (opcional, como todos) pula direto para o dia da partida. Cada dia pulado conta
    //   como um dia certo: treinou (m.treinoDia), comeu saudável (a fome zera), tomou banho e dormiu cedo (22h, acorda às 7h). Os hábitos
    //   são avaliados dia a dia (a confiança do técnico sobe como se ele tivesse feito tudo) e o que é do dia novo (a renda dos imóveis,
    //   o patrocínio) roda em cada um. Sem anúncio disponível, nada muda.
    // (8.1.1, pedido do Herick: "os dias pulados contam como hábitos não saudáveis") cada dia pulado é um dia CERTO: treinou, comeu
    //   saudável (a comida entra depois das horas do dia, para a fome não voltar antes de dormir) e dormiu às 22h (mesmo que o pulo tenha
    //   começado mais tarde: a noite conta como bem dormida). Antes, o pulo de 30 s não treinava e a primeira noite podia contar como tarde.
    // (8.1.10, pedido do Herick: "o botão de anúncio de 1 minuto sumiu") as duas opções de volta: semTreino = o pulo de 30 s (comeu bem e dormiu cedo, mas não treinou)
    function diaCerto(semTreino) {
      const d = dd(), m = mt(), sb = SB();
      if (!semTreino) { m.treinoDia = d.dia; m.treinoCont = d.dia; } d.ultFisico = d.ativoDia = d.dia;   // (sem treino, as habilidades não caem por causa do pulo)
      if (d.hora < 22 && d.hora >= 4) passar(22 - d.hora);
      d.comeuSaudavelDia = d.comeuDia = d.dia; d.fome = 0; d.diasSemComer = 0; d.precisaBanho = false;
      try { Espectros.mover('saudavel', 2, 'dia pulado: comida saudável'); } catch (e) { /* sem espectros */ }
      try { if (sb && sb.diaPerfeito) sb.diaPerfeito(!semTreino); } catch (e) { /* sem o clube */ }
      dormirAgora(true, true); if (d.sono) d.sono.ok = true;
      try { if (sb && sb.fecharHabitos) sb.fecharHabitos(); } catch (e) { /* sem o clube */ }
      const I = info(); if (m.ultDia !== d.dia) novoDia(I);
    }
    // (9.7.0, pedido do Herick) O PULO DE DIAS PARA NO EVENTO: o casamento, o parto e o jogo da seleção não passam batidos. paradaAte(dia): o que já se
    //   sabe que vem antes (para o cartão avisar); paradaHoje(): conferido a cada dia pulado (a convocação pode sair no meio do pulo)
    function paradaAte(ate) {
      const L = [], h = dd().dia | 0;
      try { const s = M.sel && M.sel.SL(), q = s && s.proximoJogo ? s.proximoJogo(ate) : null; if (q) L.push({ dia: q.dia, txt: T(TX.paraSel) }); } catch (e) { /* sem a seleção */ }
      try { const f = mt().familia, c = f && f.casamento; if (c && !c.feito && mt().parceiro === c.par && (c.dia | 0) > h && (c.dia | 0) <= ate) L.push({ dia: c.dia | 0, txt: T(TX.paraCas) }); if (f && f.gravidez && f.gravidez.conhecida != null && f.gravidez.parto > h && f.gravidez.parto <= ate) L.push({ dia: f.gravidez.parto | 0, txt: T(TX.paraBebe) }); } catch (e) { /* sem a família */ }
      try { const RL = S().rel, q = RL && RL.prazoCrise ? RL.prazoCrise() : null; if (q != null && q > h && q <= ate) L.push({ dia: q, txt: t(TX.paraCrise) }); } catch (e) { /* sem as relações */ }   // (9.11.0)
      if (M.fil) L.push(...M.fil.paradas(ate));   // (9.12.0) o aniversário de um filho
      return L.sort((a, b) => a.dia - b.dia)[0] || null;
    }
    function paradaHoje() {
      const h = dd().dia | 0;
      try { const RL = S().rel, q = RL && RL.prazoCrise ? RL.prazoCrise() : null; if (q != null && h === q) return t(TX.paraCrise); } catch (e) { /* sem as relações */ }
      try { const f = mt().familia; if (f && f.gravidez && f.gravidez.conhecida != null && h >= (f.gravidez.parto | 0)) return T(TX.paraBebe); if (M.fam && M.fam.casamentoAgora && M.fam.casamentoAgora()) return T(TX.paraCas); } catch (e) { /* sem a família */ }
      try { const s = M.sel && M.sel.SL(); if (s && s.jogoDeHoje && s.jogoDeHoje()) return T(TX.paraSel); } catch (e) { /* sem a seleção */ }
      try { const q = M.fil && M.fil.paradaHoje(); if (q) return q; } catch (e) { /* sem os filhos */ }   // (9.12.0)
      return '';
    }
    async function irParaJogo() {
      const d = dd(), I = info(), J = I && I.jogo; if (!J || J.dia <= d.dia || I.ferias || AF()) return; M.ocupado = true;
      try {
        const pa = paradaAte(J.dia - 1);                                  // (9.7.0)
        const n = J.dia - d.dia, quando = typeof Calendario !== 'undefined' ? Calendario.comAno(d, J.dia) : String(J.dia);
        // (8.0.27, pedido do Herick) duas opções: 30 s (comeu e dormiu nos dias pulados) ou 1 min (também treinou: só a confiança do técnico sobe)
        const r = await card({ tit: T(TX.irJogo), txt: t(TX.irJogoTxt, quando, J.adv, n) + (pa ? '\n' + t(TX.irJogoAntes, Calendario.comAno(d, pa.dia), pa.txt) : '') + avisoTV(pa ? pa.dia : J.dia), ops: [{ t: T(TX.irJogoVer30), sub: T(TX.irJogoVer30S) }, { t: T(TX.irJogoVer), sub: T(TX.irJogoVerS), pri: true }, { t: T(TX.cancelar) }] });   // (8.1.10) os dois botões
        if (r !== 0 && r !== 1) return; const curto = r === 0, seg = curto ? 30 : 60;
        let ok = false; try { ok = await Anuncios.filme(seg, { nome: 'pular-para-o-jogo-' + seg, tit: T(TX.irJogo), txt: T(TX.irJogoAd), fim: T(TX.irJogoFim) }); } catch (e) { console.warn('[Metrópole] anúncio:', e); }
        if (!ok || !S() || !S().dados) { await avisoCard(T(TX.irJogoSem), T(TX.irJogo)); return; }
        await api.preto(true, 500); M.junto = null;
        const dia0 = dd().dia; let voltas = 0, parou = ''; while (dd().dia < J.dia && voltas++ < 90) { diaCerto(curto); if (dd().dia < J.dia && (parou = paradaHoje())) break; } const pulados = dd().dia - dia0;
        let conf = (info() || {}).conf | 0; try { const sb = SB(); if (sb && sb.fecharHabitos) conf = sb.fecharHabitos() | 0; } catch (e) { /* nada */ }
        gravar(); M.infoCache = info(); pintarHud(); await api.esperar(350);
        if (M.mapa) { await fechar(); M.ocupado = false; await abrirMapa(); M.ocupado = true; } else await api.preto(false, 500);
        await avisoCard(parou ? t(TX.irJogoParou, parou, pulados, conf) : t(curto ? TX.irJogoOk30 : TX.irJogoOk, pulados, conf), T(TX.irJogo));
      } finally { M.ocupado = false; }
    }

    // ================================================================ A VIAGEM (a cena curta que faz as vezes de tela de carregamento)
    const braco = (b, z, x, c) => { b.rotation.z = z; b.rotation.x = x; usarCotovelo(b, 0, c); };
    const poseBarra = (A, m) => { braco(m.bracoD, 1.5, 0, 0.6); braco(m.bracoE, 0.05, -0.04, 0.2); };
    const poseTorce = (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; const k = Math.sin(A.tT * 6 + A.x) * 0.16; braco(m.bracoE, 2.85 + k, 0.3, 0); braco(m.bracoD, 2.85 - k, -0.3, 0); };   // os braços abertos para fora, por cima da cabeça
    const poseAplaude = (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; const k = (Math.sin(A.tT * 8 + A.x) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.3 * k, 0, 1.2); m.bracoD.rotation.set(0.15 + 0.3 * k, 0, 1.2); usarCotovelo(m.bracoE, -0.6, 0.6); usarCotovelo(m.bracoD, 0.6, 0.6); };   // (8.0.7) palmas (as do autografos.js)
    const poseCelular = (A, m) => { m.bracoD.rotation.set(0.1, 0, 2.2); usarCotovelo(m.bracoD, 0.35, 0.9); m.bracoE.rotation.set(0, 0, 0.1); };   // filmando com o celular no alto
    const poseSelfie = (A, m) => { m.bracoD.rotation.set(0.5, 0, 2.3); usarCotovelo(m.bracoD, 0.3, 0.5); m.bracoE.rotation.set(-0.2, 0, 0.6); usarCotovelo(m.bracoE, -0.6, 1.0); };   // o braço esticado para a selfie
    const poseAceno = (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; braco(m.bracoD, 2.5, 0.5 + Math.sin(A.tT * 7) * 0.25, 0.3); braco(m.bracoE, 0.05, -0.04, 0.2); };
    const escuroC = (c) => { const k = K(); return k ? k.escuro(c) : c; };
    const poseNada = () => {};                                         // (quem tem pose própria não é congelado: senta de verdade)
    const OFF = 300;
    function sentarEm(A, x, z, h, yaw) { if (A !== S().jog) A.tipo = 'senta'; A.x = x; A.z = z; A.y = 0; A.sentado = true; A.assento = h; A.yaw = A.yawAlvo = yaw; A.andando = false; if (!A.poseFn) A.poseFn = poseNada; }
    function emPe(A, x, z, yaw) { if (A.poseFn === poseNada) A.poseFn = null; A.x = x; A.z = z; A.y = 0; A.sentado = false; A.yaw = A.yawAlvo = yaw; A.andando = false; }
    function figurante(seed, fem2, cores) { const A = api.criarNPCFixo(api.apFixa(seed, fem2 ? 'F' : 'M'), !!fem2, 1, cores || ['#5f6f7a', '#2a3a4a', '#f2f2ee', '#3a3a40']); M.temp.push(A); return A; }
    function apParBase(id) {
      const s = S();
      try { if (id === 'lucia') return api.apLucia(); if (id === 'julia') return api.apJulia(); if (id === 'joao') return api.apJoao(); const md = s[id + 'Mod']; if (md && md.ap) return md.ap(); } catch (e) { /* cai no genérico */ }
      return api.apFixa(semDe('par' + id), NPC_HOMEM[id] ? 'M' : 'F');
    }
    // (8.0.12) o corte de cabelo de quem mora junto (salaoMetro.js): metro.cortesPar[id] = { estilo, estiloNome, lista, orig } · provando: M.provaCorte
    function apPar(id) {
      const base = apParBase(id), m = mt(), pv = M.provaCorte && M.provaCorte.id === id ? M.provaCorte : null, ct = pv || (m.cortesPar && m.cortesPar[id]);
      if (!base || !ct || ct.estilo == null || ct.estilo < 0) return base;
      const o = Object.assign({}, base); o.estilo = ct.estilo;
      if (ct.estiloNome && typeof ESTILOS_CABELO !== 'undefined') { const i = ESTILOS_CABELO.findIndex((x) => x && x.nome === ct.estiloNome); if (i >= 0) o.estilo = i; o.estiloNome = ct.estiloNome; } else delete o.estiloNome;
      return o;
    }
    // (8.0.9) quem ganhou roupa de presente (roupasMetro.js: metro.presentes[id] = { id, cores }) usa a roupa; prova = a que está provando na loja
    function criarPar(p, prova) {
      if (p && p.criar) return p.criar(prova);                                // (8.1.8) quem saiu com ele do bar (barMetro.js): M.moca
      const fe = !NPC_HOMEM[p.id], pr = prova || ((mt().presentes || {})[p.id]) || null, ex = pr && (pr.nu || pr.intima) ? { nu: !!pr.nu, intima: !!pr.intima, cor: pr.cor } : pr && pr.id >= 0 ? { roupaId: pr.id, coresId: pr.cores } : null;   // (8.0.53) prova.nu / prova.intima: o banho e a piscina do casaVida.js
      const md = S()[p.id + 'Mod'], PE = md && md.PER && md.PER.roupas ? md.PER : null, Rp = PE && !ex ? PE.roupas[fe || dd().hora < 18 ? 'casual' : 'noite'] || PE.roupas.casual : null;   // (8.4.22) a Violeta, o Índigo e o Breno trazem as próprias roupas (npcMotor.js): o preto, o colete, a camisa
      const A = Rp ? api.criarNPCFixo(apPar(p.id), fe, Rp[0], Rp[1], Rp[2] || null) : api.criarNPCFixo(apPar(p.id), fe, 1, fe ? ['#e86a9a', '#3a3a5a', '#f2f2ee', '#f4f4ec'] : ['#3a7a5a', '#2a3a4a', '#f2f2ee', '#3a3a40'], ex);
      if (PE && PE.vestir && !((mt().cortesPar || {})[p.id]) && !(M.provaCorte && M.provaCorte.id === p.id)) { try { PE.vestir(A, Rp ? 'casual' : 'casa', md.H); } catch (e) { console.warn('[Metrópole] roupa do par:', e); } }   // (com o cabelo cortado no salão a mecha não entra)
      if (M.fam && M.fam.barriga) { try { M.fam.barriga(A, p.id); } catch (e) { /* sem a barriga */ } }   // (8.0.58) grávida: a barriga cresce com os meses (familia.js)
      return A;
    }
    function soltarTemp() { for (const A of M.temp) { try { api.descartarPessoa(A); } catch (e) { /* já saiu */ } try { if (A.m && A.m.raiz && A.m.raiz.parent) A.m.raiz.parent.remove(A.m.raiz); if (A.blob && A.blob.parent) A.blob.parent.remove(A.blob); } catch (e2) { /* nada */ } } M.temp = []; }
    // ---- AS PEÇAS COMUNS (8.0.0): a roda "redonda" (três caixas cruzadas, com a calota) e a coluna inclinada
    const PNEU = '#1c1c1f', CROMO = '#c9ced4', FAROL = '#fff2b0', LANT = '#c8202e', PISCA = '#e8892a';
    const claro = (c) => { const n = parseInt(String(c).slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 170; };
    function pecas(g, noite) {
      const k0 = K(), ACESO = [FAROL, LANT, PISCA], tn = (c) => (noite && k0 && ACESO.indexOf(c) < 0 ? k0.mistura(c, '#0c1220', 0.34) : c), g0 = g; const mat = (c) => (c === PNEU || c === '#2a2a2e' || c === '#3a3a40' ? 22 : c === CROMO || c === '#9aa0a8' || c === '#6a727c' || c === '#d8a82a' || c === '#d8dce0' ? 10 : ACESO.indexOf(c) >= 0 ? 23 : c === '#9ab8cc' || c === '#2a3a4a' || c === '#1c2630' || c === '#9ad0ec' ? 8 : c === '#3a2a1e' || c === '#8a5a2b' || c === '#3a2616' ? 18 : c === '#b8863a' || c === '#6a4a1a' || c === '#a87a34' ? 15 : 11), com = (c, fn) => { const a = g0.gt; g0.gt = mat(c); fn(); g0.gt = a; };   // (8.1.15) do que é cada peça do veículo: o resto é lataria
      g = { box: (w, h, d, c, x, y, z) => com(c, () => g0.box(w, h, d, tn(c), x, y, z)), quad: (a, b2, c2, d2, c, f) => com(c, () => g0.quad(a, b2, c2, d2, tn(c), f)) };
      const b = (w, h, d, c, x, y, z) => g.box(w, h, d, c, x, y, z || 0);
      const roda = (x, z, r, lg, cal) => { b(2 * r, 0.84 * r, lg, PNEU, x, 0.58 * r, z); b(0.84 * r, 2 * r, lg, PNEU, x, 0, z); b(1.5 * r, 1.5 * r, lg, PNEU, x, 0.25 * r, z); b(0.84 * r, 0.84 * r, lg + 0.03, cal || CROMO, x, 0.58 * r, z); b(0.3 * r, 0.3 * r, lg + 0.05, '#6a727c', x, 0.85 * r, z); };
      const pilar = (x0, y0, x1, y1, z, e, c, ez) => {                    // uma barra do ponto de baixo ao de cima (no plano x-y)
        const h = e / 2, k = (ez || e) / 2;
        g.quad([x0 - h, y0, z + k], [x0 + h, y0, z + k], [x1 + h, y1, z + k], [x1 - h, y1, z + k], c, [0, 0, 1]); g.quad([x0 - h, y0, z - k], [x0 + h, y0, z - k], [x1 + h, y1, z - k], [x1 - h, y1, z - k], c, [0, 0, -1]);
        g.quad([x0 + h, y0, z - k], [x0 + h, y0, z + k], [x1 + h, y1, z + k], [x1 + h, y1, z - k], c, [1, 0.2, 0]); g.quad([x0 - h, y0, z - k], [x0 - h, y0, z + k], [x1 - h, y1, z + k], [x1 - h, y1, z - k], c, [-1, -0.2, 0]);
      };
      return { b, roda, pilar, quad: g.quad };
    }
    // o modelo de um veículo (virado para +x): devolve a malha e os lugares { mot, pas, tras } (x, z e a altura do assento). (8.10.0) quem desenha é o veiculos.js; sem ele, uma caixa simples
    function modeloVeiculo(A, V, cor, taxi, noite, op) {
      if (M.vm) return M.vm.modelo(A, V, cor, taxi, noite, op); const g = new A.Geo(), L = (V.forma && V.forma.L) || 3.4, mt2 = V.tipo === 'moto', W = mt2 ? 0.5 : 1.7; g.box(L, mt2 ? 0.5 : 0.7, W, cor, 0, 0.25, 0); if (!mt2) g.box(L * 0.5, 0.7, W - 0.1, '#2a3a4a', -0.2, 0.95, 0);
      return { malha: g.malha(A.MAT), moto: mt2, aberto: true, W, alt: 1.6, porta: { x: 0, y: 0.6 }, zPorta: W / 2, rodas: [], gente: [], girar: () => {}, mot: { x: 0, z: mt2 ? 0 : -0.4, h: mt2 ? 0.75 : 0.5 }, pas: { x: mt2 ? -0.5 : 0, z: mt2 ? 0 : 0.4, h: mt2 ? 0.85 : 0.5 }, tras: null };
    }
    // (8.10.0, pedido do Herick: "nem sempre vai ser um player aparecendo") quem vai no veículo é uma CÓPIA do boneco presa nele (veiculos.js: clonar e tripular): o jogador, quem mora com ele, o
    //   motorista do Udder ou quem ele deixou dirigir. papel: 'dirige', 'carona' ou 'tras'. At = o ator; na moto, com o capacete da cor dada
    function embarcar(A, mod, papel, At, corCap) {
      const P = papel === 'dirige' ? mod.mot : papel === 'tras' ? mod.tras : mod.pas; if (!P || !M.vm || !At || !At.m) return null; const m = M.vm.clonar(At), caps = m.raiz.userData.copia = []; if (mod.moto && corCap) { try { caps.push(capacete(A, { m }, corCap, mod.aberto, true)); } catch (e) { console.warn('[Metrópole] capacete:', e); } } return M.vm.tripular(mod, P, papel, m, M.t);
    }
    const guardar = (At) => { if (At === S().jog) return At; At.oculto = true; At.x = 400; At.z = 0; At.m.raiz.visible = false; if (At.blob) At.blob.visible = false; return At; };   // (o ator de verdade espera longe: as malhas são dele)
    // o capacete (preso à cabeça de quem anda de moto): casco, viseira e queixeira.
    // (8.1.12, pedido do Herick: "de moto o cabelo atravessa o capacete; o modelo deveria ser trocado por um sem cabelo e sem barba, daí o
    //   capacete por cima") A cabeça do boneco (que vem com o cabelo e a barba na mesma malha) é trocada, só durante a cena, pela de um gêmeo
    //   careca e sem barba, com o mesmo rosto; o corpo, a roupa e a estampa continuam os dele. O capacete é filho da cabeça: acompanha a pose
    //   e o balanço. O soltarCapacetes (desmontarSet) devolve a cabeça de antes.
    function cabecaLisa(m) {
      const o = m.opts, i = ESTILOS_CABELO.findIndex((c) => c.careca), T = makeAthlete(Object.assign({}, o, { estilo: Math.max(0, i), barba: 0, enfeites: o.enfeites ? Object.assign({}, o.enfeites, { b: null, t: null }) : null }));   // (sem o brinco, que sairia pelo lado do casco)
      try { ATLETAS.delete(T); } catch (e) { /* nada */ }
      const nova = T.cabeca.children[0]; T.cabeca.remove(nova);
      { const d = m.troncoInteiro.material.defines; if (d && d.GFX_BONECO) nova.material.defines = Object.assign({}, nova.material.defines, { GFX_BONECO: 1 }); }   // (8.1.13) no modo O melhor (graficos.js), a cabeça ganha o mesmo contorno de luz do corpo
      T.raiz.traverse((q) => { if (q.geometry && q.geometry !== SHADOW_GEO) q.geometry.dispose(); if (q.isSprite && q.material) { if (q.material.map) q.material.map.dispose(); q.material.dispose(); } });   // o resto do gêmeo não é usado (o material fica: é o do rosto)
      return nova;
    }
    function mostrarLisa(c) { const m = c.m; m.troncoInteiro.visible = false; m.troncoSemCabeca.visible = true; m.cabeca.visible = true; }
    function capacete(A, P, cor, aberto, copia) {
      const g = new A.Geo().porCor((c) => (c === '#2a3a4a' ? 8 : c === '#1c1c1f' || c === '#2a2a2e' ? 22 : c === '#c9ced4' ? 10 : 11)), b = (w, h, d, c, x, y, z) => g.box(w, h, d, c, x, y, z || 0), fx = claro(cor) ? '#1c1c1f' : '#f4f4ec', m = P.m, k = (m.opts && m.opts.cabecao) || 1;
      b(0.56, 0.07, 0.58, cor, -0.01, 0.5, 0); b(0.46, 0.05, 0.48, cor, -0.02, 0.57, 0); b(0.07, 0.474, 0.58, cor, -0.265, 0.04, 0); b(0.04, 0.38, 0.48, cor, -0.315, 0.1, 0); for (const z of [-1, 1]) { b(0.46, 0.474, 0.04, cor, -0.04, 0.04, z * 0.275); b(0.36, 0.36, 0.02, cor, -0.05, 0.12, z * 0.303); }   // o casco (com os cantos quebrados: redondo)
      b(0.47, 0.012, 0.1, fx, -0.02, 0.617, 0); b(0.012, 0.36, 0.1, fx, -0.34, 0.12, 0); for (const z of [-1, 1]) { b(0.3, 0.06, 0.012, fx, -0.06, 0.32, z * 0.316); b(0.3, 0.02, 0.012, fx, -0.06, 0.27, z * 0.316); b(0.512, 0.03, 0.045, '#1c1c1f', -0.04, 0.02, z * 0.276); b(0.02, 0.46, 0.05, '#1c1c1f', 0.195, 0.04, z * 0.275); }   // a faixa por cima e por trás, os frisos do lado e a borracha
      b(0.075, 0.03, 0.585, '#1c1c1f', -0.265, 0.02, 0);
      if (aberto) { b(0.14, 0.03, 0.5, '#2a2a2e', 0.31, 0.5, 0); for (const z of [-1, 1]) b(0.03, 0.1, 0.02, '#2a2a2e', 0.1, -0.05, z * 0.262); b(0.05, 0.02, 0.5, '#2a2a2e', 0.1, -0.03, 0); }   // a pala e a jugular (aberto)
      else { b(0.08, 0.15, 0.58, cor, 0.24, 0.0, 0); b(0.02, 0.05, 0.3, '#1c1c1f', 0.285, 0.05, 0); b(0.03, 0.1, 0.54, '#2a3a4a', 0.27, 0.42, 0); b(0.04, 0.03, 0.02, '#c9ced4', 0.2, 0.44, 0.3); b(0.04, 0.03, 0.02, '#c9ced4', 0.2, 0.44, -0.3); }   // a queixeira com a entrada de ar e a viseira levantada (fechado)
      const o = g.malha(A.MAT), c = { o, m, velhas: m.cabeca.children.filter((q) => q.visible), lisa: null }; o.scale.setScalar(k); m.cabeca.add(o); m.capV = true; if (!copia) M.caps.push(c);
      try { c.lisa = cabecaLisa(m); m.cabeca.add(c.lisa); for (const q of c.velhas) q.visible = false; } catch (e) { console.warn('[Metrópole] capacete:', e); }
      mostrarLisa(c); if (!copia) M.anim.push({ fn: () => mostrarLisa(c) }); return c;   // (a cada quadro: a pose pode religar o tronco com a cabeça junto)
    }
    function soltarCapacetes() {
      for (const c of M.caps || []) { try {
        const m = c.m, L = !!m.cabecaLigada; m.capV = false; m.cabeca.remove(c.o); c.o.geometry.dispose(); for (const q of c.velhas) q.visible = true;
        if (c.lisa) { m.cabeca.remove(c.lisa); c.lisa.geometry.dispose(); if (c.lisa.material.map) c.lisa.material.map.dispose(); c.lisa.material.dispose(); }
        m.troncoInteiro.visible = !L; m.troncoSemCabeca.visible = L; m.cabeca.visible = L;
      } catch (e) { /* nada */ } } M.caps = [];
    }
    // ---- A CIDADE QUE PASSA (8.0.0): uma faixa de quarteirão numa malha só (prédios com janelas, lojas com toldo, postes, árvores, o
    // mobiliário da calçada, a faixa de pedestres e as marcas do asfalto); duas cópias rolam em laço. lado: para onde ficam os prédios;
    // zc: o z do meio-fio; rw: a largura da rua (0 = sem as marcas do asfalto)
    function faixaCidade(A, o) {
      const { lado, zc, C, rw } = o, noite = o.noite, g = new A.Geo(), rnd = rndDe(o.seed), k = K(), mis = (c, f) => (k ? k.mistura(c, '#0c1220', f) : c), tom = (c) => (noite ? mis(c, 0.5) : c);
      const Z = (d) => zc + lado * d, b = (w, h, d, c, x, y, dz) => g.box(w, h, d, tom(c), x, y, Z(dz)), cru = (w, h, d, c, x, y, dz) => g.box(w, h, d, c, x, y, Z(dz));
      const MPv = M.pais ? M.pais.mapa() : null, PAL = MPv ? MPv.pal : [['#c9b38c', '#a89068'], ['#b8c4cc', '#8a98a4'], ['#d8a080', '#b07a5a'], ['#a8b89c', '#7e9070'], ['#c8c0d8', '#9a90b0'], ['#e0d4b8', '#b8a888'], ['#d8c0a8', '#a88a70']], LOJA = ['#c8352b', '#2a64b8', '#4f9a3f', '#e8742a', '#7a4fb0', '#3fb7b0'];
      const face = (w, h, c, x, y, dz) => { const z = Z(dz); g.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], c, [0, 0, -lado]); };   // (uma face só, virada para a rua: as janelas custam 2 triângulos, não 12)
      const jan = () => (noite ? (rnd() < 0.6 ? '#f2d860' : '#28303c') : (rnd() < 0.25 ? '#d8d2c2' : '#5a7a98')), planos = [];
      for (let x = -C / 2; x < C / 2 - 0.01; x += 2.2) g.quad([x - 0.02, 0.165, Z(0)], [x + 0.02, 0.165, Z(0)], [x + 0.02, 0.165, Z(1.9)], [x - 0.02, 0.165, Z(1.9)], tom('#7a7e86'), [0, 1, 0]);                                  // as juntas da calçada
      if (rw) { for (let x = -C / 2 + 1; x < C / 2; x += 3.4) cru(1.5, 0.012, 0.14, noite ? '#8a8670' : '#e8e2c0', x, 0, -(o.eixo || rw / 2)); for (let x = -C / 2; x < C / 2; x += 4) cru(2.2, 0.03, 0.1, noite ? '#8a7a30' : '#f2c230', x + 1.1, 0.13, -0.02); }   // o tracejado e o meio-fio pintado
      // os prédios (colados): o térreo é loja, garagem ou portaria; em cima, as janelas
      let x = -C / 2, n = 0;
      while (x < C / 2 - 0.5) {
        let w = 3.2 + Math.floor(rnd() * 4) * 0.7; if (x + w > C / 2 - 1.5) w = C / 2 - x; const nf = 1 + Math.floor(rnd() * 5), h = 1.9 + nf * 1.15, xc = x + w / 2, [c1, c2] = PAL[Math.floor(rnd() * PAL.length)], tipo = rnd();
        b(w - 0.06, h, 3.4, c1, xc, 0.16, 3.7); b(w, 0.16, 3.5, c2, xc, h + 0.16, 3.7); face(w - 0.06, 0.1, tom(c2), xc, 1.9, 1.985);
        const nj = Math.max(1, Math.floor((w - 0.5) / 1.05)), pj = (w - 0.4) / nj;
        for (let f = 0; f < nf; f++) for (let j = 0; j < nj; j++) { const jx = x + 0.2 + pj * (j + 0.5), jy = 2.35 + f * 1.15; face(0.52, 0.62, jan(), jx, jy, 1.985); face(0.62, 0.06, tom(c2), jx, jy - 0.06, 1.98); if (rnd() < 0.18) b(0.5, 0.22, 0.2, '#c9ced4', jx, jy - 0.3, 1.9); }   // (algumas com o ar-condicionado)
        if (tipo < 0.62) {                                                // a loja: a vitrine, a porta, a faixa do letreiro e o toldo listrado
          const cl = LOJA[Math.floor(rnd() * LOJA.length)]; cru(w * 0.5, 1.0, 0.06, noite ? '#f2e8b0' : '#a8c8d8', xc - w * 0.16, 0.5, 1.98); b(0.6, 1.3, 0.06, '#3a2616', xc + w * 0.3, 0.16, 1.98); b(w - 0.3, 0.3, 0.08, cl, xc, 1.55, 1.97);
          for (let i = 0; i < Math.floor((w - 0.3) / 0.6); i++) b(0.6, 0.05, 0.7, i % 2 ? '#f4f4ec' : cl, x + 0.45 + i * 0.6, 1.46, 1.62);
          if (rnd() < 0.5) { b(0.5, 0.5, 0.36, '#b8863a', xc - w * 0.2, 0.16, 1.6); for (let i = 0; i < 3; i++) b(0.13, 0.1, 0.13, ['#e8742a', '#c8352b', '#f2c230'][i], xc - w * 0.2 - 0.16 + i * 0.16, 0.66, 1.6); }   // a banquinha de frutas
          if (planos.length < 2 && w > 4.4 && typeof Marcas !== 'undefined') planos.push({ x: xc, y: h + 0.75, d: 2.3, w: 4, hh: 0.5, marca: true });
        } else if (tipo < 0.8) { b(w * 0.56, 1.5, 0.06, '#8a8e96', xc - w * 0.12, 0.16, 1.98); for (let i = 0; i < 5; i++) face(w * 0.56, 0.03, tom('#6a6e76'), xc - w * 0.12, 0.4 + i * 0.26, 1.945); b(0.5, 1.3, 0.06, '#3a2616', xc + w * 0.32, 0.16, 1.98); }   // a garagem
        else { b(0.7, 1.4, 0.06, '#3a2616', xc, 0.26, 1.98); b(1.1, 0.1, 0.5, '#9a9ea6', xc, 0.16, 1.8); cru(0.5, 0.5, 0.06, jan(), xc - w * 0.3, 0.8, 1.98); cru(0.5, 0.5, 0.06, jan(), xc + w * 0.3, 0.8, 1.98); b(1.0, 0.08, 0.5, c2, xc, 1.72, 1.8); }   // a portaria
        const tp = rnd(); if (tp < 0.35) { b(0.8, 0.7, 0.8, '#3f7ab0', xc - w * 0.2, h + 0.32, 3.4); b(0.9, 0.06, 0.9, '#2a5a8a', xc - w * 0.2, h + 1.02, 3.4); } else if (tp < 0.6) { b(0.04, 1.2, 0.04, '#3a3a40', xc + w * 0.2, h + 0.32, 3.2); b(0.5, 0.03, 0.03, '#3a3a40', xc + w * 0.2, h + 1.3, 3.2); b(0.34, 0.03, 0.03, '#3a3a40', xc + w * 0.2, h + 1.1, 3.2); } else if (tp < 0.8) b(1.0, 0.4, 0.6, '#9aa0a8', xc, h + 0.32, 3.0);
        x += w; n++;
      }
      const PELE = ['#c68a5e', '#8a5a3a', '#e0b088', '#6a4028'], ROUPA = ['#c8352b', '#2a64b8', '#f2c230', '#4f9a3f', '#7a4fb0', '#f4f4ec', '#e8742a', '#3fb7b0'];
      const gente = (px, dz, sent) => {                                 // um pedestre de caixas (virado para a rua): em pé ou sentado no banco
        const pe = PELE[Math.floor(rnd() * 4)], ca = ROUPA[Math.floor(rnd() * 8)], cl = rnd() < 0.5 ? '#2a3a4a' : '#3a3a40', cb2 = rnd() < 0.5 ? '#2a1a10' : '#c8a04a', y0 = sent ? 0.5 : 0.55;
        if (sent) for (const s of [-1, 1]) { b(0.2, 0.2, 0.5, cl, px + s * 0.12, 0.63, dz - 0.2); b(0.2, 0.47, 0.2, cl, px + s * 0.12, 0.16, dz - 0.4); } else for (const s of [-1, 1]) b(0.2, 0.55, 0.2, cl, px + s * 0.12, 0.16, dz);
        b(0.5, 0.6, 0.28, ca, px, 0.16 + y0, dz); for (const s of [-1, 1]) { b(0.14, 0.3, 0.16, ca, px + s * 0.33, 0.46 + y0, dz); b(0.13, 0.26, 0.14, pe, px + s * 0.33, 0.2 + y0, dz - (sent ? 0.06 : 0)); }
        b(0.42, 0.44, 0.42, pe, px, 0.76 + y0, dz); b(0.44, 0.13, 0.44, cb2, px, 1.16 + y0, dz); b(0.44, 0.3, 0.1, cb2, px, 0.9 + y0, dz + 0.18); face(0.07, 0.09, '#1c1c1f', px - 0.09, 0.96 + y0, dz - 0.215); face(0.07, 0.09, '#1c1c1f', px + 0.09, 0.96 + y0, dz - 0.215);
      };
      // o mobiliário da calçada, em vagas de 5,5 m
      const itens = ['poste', 'arvore', 'banco', 'arvore', 'poste', 'banca', 'arvore', 'ponto'];
      for (let i = 0, sx2 = -C / 2 + 1.6; sx2 < C / 2 - 1; i++, sx2 += 5.5) {
        const it = itens[(i + (o.seed & 3)) % itens.length], px = sx2 + rnd() * 0.8;
        if (it === 'poste') { b(0.1, 3.3, 0.1, '#3a3a40', px, 0.16, 0.3); b(0.08, 0.08, 1.1, '#3a3a40', px, 3.4, -0.2); cru(0.3, 0.07, 0.34, noite ? '#fff2b0' : '#d8dce0', px, 3.33, -0.6); b(0.3, 0.4, 0.3, '#2a64b8', px + 0.9, 0.16, 0.4); b(0.34, 0.05, 0.34, '#1c3a6a', px + 0.9, 0.56, 0.4); if (rnd() < 0.6) gente(px + 2.2, 0.9); }   // o poste e a lixeira
        else if (it === 'arvore') { b(0.7, 0.03, 0.7, '#5a4a3a', px, 0.16, 0.6); b(0.16, 1.4, 0.16, '#6a4a2a', px, 0.16, 0.6); g.gt = 24; b(1.2, 0.9, 1.2, '#3f8a3a', px, 1.5, 0.6); b(0.8, 0.5, 0.8, '#4f9a3f', px, 2.4, 0.6); b(0.5, 0.3, 0.5, '#5aa848', px + 0.2, 2.9, 0.5); g.gt = 0; if (rnd() < 0.5) { gente(px + 1.6, 0.9); if (rnd() < 0.5) gente(px + 2.3, 1.0); } }
        else if (it === 'banco') { b(1.2, 0.07, 0.36, '#8a5a2b', px, 0.56, 1.3); b(1.2, 0.36, 0.06, '#8a5a2b', px, 0.7, 1.5); for (const s of [-1, 1]) b(0.07, 0.4, 0.34, '#3a3a40', px + s * 0.5, 0.16, 1.3); b(0.22, 0.5, 0.22, '#c8352b', px + 1.4, 0.16, 0.36); b(0.3, 0.08, 0.1, '#c8352b', px + 1.4, 0.44, 0.36); gente(px - 0.25, 1.3, true); }   // o banco e o hidrante
        else if (it === 'banca') { b(1.6, 1.7, 1.0, '#3f7a5a', px, 0.16, 1.2); b(1.9, 0.1, 1.4, '#2a5a40', px, 1.86, 1.1); cru(1.3, 0.7, 0.05, noite ? '#f2e8b0' : '#e8e2d2', px, 0.9, 0.68); for (let i2 = 0; i2 < 5; i2++) b(0.2, 0.26, 0.04, LOJA[i2], px - 0.5 + i2 * 0.25, 1.1, 0.66); b(0.3, 0.9, 0.3, '#f2c230', px + 1.5, 0.16, 0.5); b(0.2, 0.05, 0.02, '#1c1c1f', px + 1.5, 0.86, 0.34); gente(px - 0.2, 0.3); }   // a banca de jornal e a caixa do correio
        else { for (const s of [-1, 1]) b(0.08, 2.2, 0.08, '#3a3a40', px + s * 1.1, 0.16, 1.4); b(2.6, 0.08, 1.2, '#2a64b8', px, 2.36, 1.0); b(2.2, 1.5, 0.05, '#b8c4cc', px, 0.6, 1.42); b(1.8, 0.07, 0.34, '#8a8e96', px, 0.6, 1.2); b(0.08, 2.5, 0.08, '#3a3a40', px - 1.6, 0.16, 0.3); cru(0.5, 0.5, 0.05, '#2a64b8', px - 1.6, 2.4, 0.3); cru(0.3, 0.2, 0.06, '#f4f4ec', px - 1.6, 2.56, 0.3); gente(px - 0.5, 1.05); gente(px + 0.4, 0.95); }   // o ponto de ônibus
      }
      if (rw) {                                                           // a faixa de pedestres, a linha de retenção e o semáforo
        const fxp = C * 0.22; for (let z2 = 0.5; z2 < rw - 0.3; z2 += 0.85) cru(2.2, 0.014, 0.44, noite ? '#8a8a80' : '#e8e2d2', fxp, 0, -z2); cru(0.2, 0.014, rw - 0.4, noite ? '#8a8a80' : '#e8e2d2', fxp - 1.8, 0, -rw / 2);
        b(0.12, 3.0, 0.12, '#3a3a40', fxp + 1.5, 0.16, 0.3); b(0.3, 0.8, 0.26, '#1c1c1f', fxp + 1.5, 2.6, 0.3); cru(0.16, 0.16, 0.04, '#3a1414', fxp + 1.5, 3.14, 0.16); cru(0.16, 0.16, 0.04, '#3a3414', fxp + 1.5, 2.92, 0.16); cru(0.16, 0.16, 0.04, '#5af27a', fxp + 1.5, 2.7, 0.16);
        if (o.vasos) for (let x2 = -C / 2 + 3, q = 0; x2 < C / 2; x2 += 8.8, q++) { b(0.9, 0.4, 0.34, '#8a8e96', x2, 0, -o.vasos); b(0.8, 0.08, 0.24, '#3f8a3a', x2, 0.4, -o.vasos); for (let i = 0; i < 3; i++) b(0.12, 0.1, 0.12, q % 2 ? '#e86a9a' : '#f2c230', x2 - 0.26 + i * 0.26, 0.48, -o.vasos); }   // os canteiros de perto (passam na frente)
        if (!o.semTachao) for (let x2 = -C / 2 + 2; x2 < C / 2; x2 += 4.4) cru(0.2, 0.04, 0.12, '#f2c230', x2, 0, -(o.eixo2 || rw - 0.6));
      }
      const malha = g.malha(A.MAT);
      if (o.destino) planos.push({ x: -C * 0.2, y: 2.75, d: 0.25, w: 2.6, hh: 0.56, txt: o.destino });
      for (const p of planos) {                                           // as placas com textura (a marca no alto do prédio e a placa verde do destino)
        try {
          let tex; if (p.marca) { const ids = Marcas.ids(); tex = new THREE.CanvasTexture(Marcas.placa(ids[Math.floor(rnd() * ids.length)], 2)); tex.magFilter = THREE.NearestFilter; } else tex = api.texLetreiro(p.txt, '#1f6a3a', '#f4f4ec', p.w, p.hh);
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.hh), new THREE.MeshBasicMaterial({ map: tex, color: noite && !p.marca ? 0x9a9a9a : 0xffffff })); pl.position.set(p.x, p.y, Z(p.d)); if (lado > 0) pl.rotation.y = Math.PI; malha.add(pl);
          const gs = new A.Geo(); if (p.marca) { gs.box(p.w + 0.16, p.hh + 0.16, 0.08, '#2a2a2e', p.x, p.y - p.hh / 2 - 0.08, Z(p.d + 0.06)); for (const s of [-1, 1]) gs.box(0.08, 0.5, 0.08, '#3a3a40', p.x + s * 1.5, p.y - p.hh / 2 - 0.58, Z(p.d + 0.1)); } else { gs.box(p.w + 0.1, p.hh + 0.1, 0.06, '#f4f4ec', p.x, p.y - p.hh / 2 - 0.05, Z(p.d + 0.05)); for (const s of [-1, 1]) gs.box(0.1, p.y - p.hh / 2, 0.1, '#6a6e76', p.x + s * 1.0, 0.16, Z(p.d + 0.1)); }
          malha.add(gs.malha(A.MAT));
        } catch (e) { /* sem a placa */ }
      }
      return malha;
    }
    // o horizonte (os prédios altos lá longe, que passam devagar)
    function faixaLonge(A, lado, zc, C, seed, noite) {
      const g = new A.Geo(), rnd = rndDe(seed), CS = noite ? ['#1a2230', '#202a3a', '#161e2a'] : ['#9fb4c8', '#b4c4d4', '#8ea6bc'];
      for (let x = -C / 2; x < C / 2 - 2; ) { const w = 2.4 + rnd() * 3, h = 7 + rnd() * 11; g.box(w, h, 2, CS[Math.floor(rnd() * 3)], x + w / 2, 0, zc + lado * rnd() * 4); if (rnd() < 0.5) g.box(0.1, 1.6, 0.1, CS[0], x + w / 2, h, zc); for (let i = 0; i < 6; i++) if (rnd() < (noite ? 0.8 : 0.3)) g.box(0.3, 0.3, 0.05, noite ? '#f2d860' : '#d8e4ee', x + 0.4 + rnd() * (w - 0.8), 3 + rnd() * (h - 4), zc - lado * 1.03); x += w + rnd() * 1.5; }
      return g.malha(A.MAT);
    }
    const poseColo = (A, m) => { braco(m.bracoE, 0.5, -0.15, 0.6); braco(m.bracoD, 0.5, 0.15, 0.6); };
    const poseVolante = (A, m) => { braco(m.bracoE, 1.2, -0.24, 0.1); braco(m.bracoD, 1.2, 0.24, 0.1); };
    const poseGarupa = (A, m) => { braco(m.bracoE, 0.95, -0.2, 0.3); braco(m.bracoD, 0.95, 0.2, 0.3); };
    // (8.0.13) a alça de quem viaja em pé: dois quadros depois da pose, uma tira do teto até a mão e o aro preto em volta dela
    function alcaNaMao(F, yTeto) {
      let n = 0; M.anim.push({ fn: () => {
        if (n < 0 || ++n < 3 || !M.set || !F.m || !F.m.bracoD || !F.m.bracoD.cotovelo) return; n = -1;
        const v = new THREE.Vector3(0, -0.31, 0); F.m.bracoD.cotovelo.updateWorldMatrix(true, false); F.m.bracoD.cotovelo.localToWorld(v); M.set.updateWorldMatrix(true, false); M.set.worldToLocal(v);
        const g = new M.apiInt.Geo(), top = yTeto - v.y - 0.06; if (top > 0.02) g.box(0.03, top, 0.03, '#1c1c1f', v.x, v.y + 0.06, v.z);
        for (const [dx, dy, w, h] of [[0, 0.06, 0.13, 0.025], [0, -0.065, 0.13, 0.025], [-0.055, -0.065, 0.025, 0.13], [0.055, -0.065, 0.025, 0.13]]) g.box(w, h, 0.035, '#1c1c1f', v.x + dx, v.y + dy, v.z);
        M.set.add(g.malha(M.apiInt.MAT));
      } });
    }
    const poseAlca = (A, m) => { braco(m.bracoD, 2.85, -0.7, 0); braco(m.bracoE, 0.05, -0.04, 0.2); };   // (8.0.13) o braço da alça bem aberto para o lado (antes passava na frente do rosto); a alça vai até a mão (alcaNaMao)
    // monta a cena no grupo do mapa (longe da maquete, que fica escondida): modo = 'metro' | 'onibus' | 'udder' | 'moto' | 'carro'
    function montarSet(modo, V, op) {
      op = op || {};
      const A = M.apiInt, g = new A.Geo(), set = new THREE.Group(), J = S().jog, m = mt(), dia = !(dd().hora >= 18.6 || dd().hora < 5.6), noite = !dia, b = (w, h, d, c, x, y, z) => g.box(w, h, d, c, OFF + x, y, z);
      const par = M.forcaPar != null ? (M.forcaPar ? (parCasa() || { id: 'lucia', nome: 'Lúcia' }) : null) : parJunto(), seed = semDe('via|' + (m.clube || 'x') + '|' + (op.dest || '')) + dd().dia, destino = op.dest ? T(PT[op.dest]).toUpperCase() : '';
      M.mapa.grupoPai.add(set); M.set = set; M.anim = []; M.caps = M.caps || [];
      const rolo = (o, v, C, i, n, d) => { const nn = n || 2, x0 = OFF + (d || 0), lim = nn * C / 2; o.position.set(x0 + (nn > 2 ? (i - (nn - 1) / 2) * C : (i ? -C : 0)), 0, 0); set.add(o); M.anim.push({ o, v, lim, x0 }); };   // (8.0.13) n pedaços em fila; (8.1.12) d empurra a fila para o lado que a câmera vê (o pulo de volta acontece fora do quadro)
      const cidade = (o, v) => {   // (8.0.13) três pedaços de rua e três de prédios ao longe (antes dois: o pedaço que ia para o fim da fila sumia e aparecia dentro da tela)
        const f1 = faixaCidade(A, Object.assign({ C: 44, noite, seed: seed + 77, destino: '' }, o));
        // (8.1.12, pedido do Herick: "ainda é visível o lugar que está tampando a renderização") quatro pedaços de rua, empurrados para o lado
        //   que a câmera enxerga (o fundo da rua, x negativo): a cidade vai até uns 110 m e some na névoa. Os blocos lisos que tapavam o fim saíram
        const f0 = faixaCidade(A, Object.assign({ C: 44, noite, seed, destino }, o)), dc = -44; rolo(f0, v, 44, 2, 4, dc); rolo(f1, v, 44, 1, 4, dc); rolo(faixaCidade(A, Object.assign({ C: 44, noite, seed: seed + 154, destino: '' }, o)), v, 44, 0, 4, dc); rolo(f1.clone(), v, 44, 3, 4, dc);
        if (!o.semLonge) { const l0 = faixaLonge(A, o.lado, o.zc + o.lado * 17, 60, seed + 9, noite), l1 = faixaLonge(A, o.lado, o.zc + o.lado * 17, 60, seed + 10, noite); rolo(l0, v * 0.22, 60, 0, 4, -60); rolo(l1, v * 0.22, 60, 1, 4, -60); rolo(l0.clone(), v * 0.22, 60, 2, 4, -60); rolo(l1.clone(), v * 0.22, 60, 3, 4, -60); }
      };
      const ceu = (zs) => { const pl = (w, h, c, x, y, z) => { const q = [[OFF + x - w / 2, y, z], [OFF + x + w / 2, y, z], [OFF + x + w / 2, y + h, z], [OFF + x - w / 2, y + h, z]]; if (zs > 0) q.reverse(); g.quad(q[0], q[1], q[2], q[3], c, [0, 0, -zs]); }, cn = noite ? '#2a3444' : '#f4f8fc'; for (let i = 0; i < 5; i++) { const w = 3 + (i * 7 % 4), x = -18 + i * 9, y = 13 + (i % 3) * 1.4; pl(w, 0.5, cn, x, y, zs * 24); pl(w * 0.55, 0.35, cn, x + 0.3, y + 0.5, zs * 24); } pl(1.6, 1.6, noite ? '#e8e8d8' : '#fff2b0', 9, 15.5, zs * 25); };   // as nuvens e o sol (ou a lua); (8.1.12) só a face da frente: vista de baixo, a caixa virava uma tábua escura no céu
      esconderJog(false);
      if (modo === 'metro') {
        const cw = '#d4d8de', cb = '#e8742a', esc2 = '#8a9098';
        b(9.4, 0.1, 2.9, '#4a4e56', 0, -0.1, 0); b(9.4, 0.012, 0.16, '#f2c230', 0, 0, 0.95); for (let x = -4.4; x <= 4.4; x += 1.1) b(0.5, 0.008, 0.5, '#565a62', x, 0, 0.1 + (Math.round(x * 10) % 2 ? 0.3 : -0.3));   // o piso (a faixa amarela e as manchas)
        b(9.4, 0.95, 0.12, cw, 0, 0, -1.3); b(9.4, 0.52, 0.12, cw, 0, 1.78, -1.3); b(9.4, 0.06, 0.14, cb, 0, 0.95, -1.29); for (const s of [-1, 1]) b(0.12, 2.3, 2.9, cw, s * 4.7, 0, 0);          // a parede do fundo e as pontas
        for (const x of [-4.4, -1.9, -0.7, 0.7, 1.9, 4.4]) b(0.16, 0.86, 0.12, cw, x, 0.94, -1.3);                                                     // os montantes das janelas
        for (const dx of [-3.15, 3.15]) {                                                                                                               // as duas portas (as folhas, a borracha, a soleira e o aviso)
          b(2.3, 1.82, 0.05, '#b8bec6', dx, 0, -1.22); for (const s of [-1, 1]) { b(0.7, 0.8, 0.03, '#1a2028', dx + s * 0.55, 0.9, -1.19); b(0.06, 1.82, 0.07, '#f2c230', dx + s * 1.14, 0, -1.2); } b(0.06, 1.82, 0.07, '#1c1c1f', dx, 0, -1.2); b(2.3, 0.02, 0.3, '#c9ced4', dx, 0, -1.05); b(0.5, 0.12, 0.02, '#c8352b', dx - 0.5, 1.5, -1.18);
        }
        for (const [x0, x1] of [[-1.9, 1.9]]) { b(x1 - x0 - 0.2, 0.1, 0.5, cb, (x0 + x1) / 2, 0.42, -0.98); b(x1 - x0 - 0.2, 0.46, 0.1, cb, (x0 + x1) / 2, 0.52, -1.2); b(x1 - x0 - 0.2, 0.42, 0.4, esc2, (x0 + x1) / 2, 0, -1.02); for (let x = x0 + 0.1; x <= x1 - 0.09; x += 0.6) b(0.03, 0.12, 0.5, '#b85a1a', x, 0.44, -0.98); for (const s of [x0, x1]) { b(0.06, 1.3, 0.5, '#b8c4cc', s + (s < 0 ? 0.08 : -0.08), 0.0, -0.98); } }   // o banco comprido (os assentos marcados) e os anteparos
        b(0.6, 0.1, 0.5, '#2a64b8', -1.5, 0.425, -0.98);                                                                                                  // o assento preferencial
        for (const x of [-1.6, 1.6]) b(0.06, 2.2, 0.06, '#f2c230', x, 0, 0.3); for (const s of [-1, 1]) b(3.0, 0.05, 0.05, CROMO, s * 3.1, 2.1, 0.3); for (let x = -4; x <= 4; x += 0.8) if (Math.abs(x) > 1.9) { b(0.03, 0.22, 0.03, '#3a3a40', x, 1.88, 0.3); b(0.14, 0.03, 0.03, '#3a3a40', x, 1.86, 0.3); }   // os balaústres, os corrimãos e as alças
        b(9.4, 0.1, 1.9, '#3a3e46', 0, 2.3, -0.4); for (const x of [-3, 0, 3]) b(1.6, 0.03, 0.5, '#f4f8fc', x, 2.275, -0.2); for (const x of [-1.5, 1.5]) b(0.8, 0.04, 0.3, '#2a2e36', x, 2.27, -0.9);   // o teto, as luminárias e o ar
        b(0.3, 0.5, 0.16, '#c8352b', 4.5, 0.2, -0.9); b(0.9, 1.7, 0.04, '#b8bec6', -4.62, 0, 0.1); b(0.5, 0.6, 0.02, '#1a2028', -4.6, 0.95, 0.1);        // o extintor e a porta para o outro carro
           // o mapa da linha (as estações; a nossa, amarela)
        b(18, 7, 0.1, '#0c1014', 0, -0.6, -3.6); fundoCena(0x0a0c10);
        const gt = new A.Geo(); for (let x = -15; x < 15; x += 5) { gt.box(0.4, 4.4, 0.3, '#2a2e36', x, -0.5, -2.9); gt.box(0.3, 0.1, 0.06, '#f2d860', x + 2.5, 1.5, -3.2); } gt.box(30, 0.08, 0.08, '#4a4e58', 0, 2.9, -2.6); gt.box(30, 0.08, 0.08, '#4a4e58', 0, 3.1, -2.6); for (let x = -13; x < 15; x += 7.5) gt.box(0.5, 0.12, 0.2, '#f2d860', x, 3.3, -2.6); gt.box(30, 0.06, 0.06, '#3a3e46', 0, 1.2, -3.2); gt.box(30, 0.06, 0.06, '#3a3e46', 0, 1.05, -3.2); gt.box(30, 0.5, 0.2, '#1a1e24', 0, -0.4, -3.1); gt.box(1.6, 0.9, 0.05, '#7a4fb0', -9, 0.4, -3.3); gt.box(0.9, 0.5, 0.05, '#3fb7b0', -8.4, 0.9, -3.28); gt.box(0.5, 0.2, 0.05, '#5af27a', 8, 1.6, -3.2);
        for (let i = 0; i < 2; i++) { const o = gt.malha(A.MAT); rolo(i ? o.clone() : o, -17, 30, i); }
        try { const ids = typeof Marcas !== 'undefined' ? Marcas.ids() : [], rn = rndDe(seed); for (const x of [-3.15, 3.15]) { if (!ids.length) break; const tx = new THREE.CanvasTexture(Marcas.placa(ids[Math.floor(rn() * ids.length)], 2)); tx.magFilter = THREE.NearestFilter; const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.24), new THREE.MeshBasicMaterial({ map: tx })); pl.position.set(OFF + x, 2.04, -1.21); set.add(pl); }
          if (destino) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.4), new THREE.MeshBasicMaterial({ map: api.texLetreiro(destino, '#14100a', '#f2a020', 2.9, 0.4) })); pl.position.set(OFF, 2.07, -1.2); set.add(pl); } } catch (e) { /* sem as placas */ }
        if (par) { sentarEm(J, OFF + 0.3, -0.98, 0.52, SUL); const P = criarPar(par); M.temp.push(P); sentarEm(P, OFF - 0.3, -0.98, 0.52, SUL); } else { emPe(J, OFF + 1.97, -0.12, SUL); J.poseFn = poseBarra; }
        sentarEm(figurante(701, true, ['#7a4fb0', '#2a2a3a', '#f2f2ee', '#3a3a40']), OFF - 0.95, -0.98, 0.52, SUL); sentarEm(figurante(702, false), OFF + 1.1, -0.98, 0.52, SUL);
        const F3 = figurante(704, false, ['#c8a02a', '#3a3a40', '#f2f2ee', '#2a2a2e']); emPe(F3, OFF - 1.23, -0.12, SUL); F3.poseFn = poseBarra; const F4 = figurante(705, true, ['#3fb7b0', '#2a3a4a', '#f2f2ee', '#f4f4ec']); emPe(F4, OFF - 3.2, -0.48, LESTE); F4.poseFn = poseAlca; alcaNaMao(F4, 2.1);   // (a mão debaixo do corrimão, z 0,3)
        api.camCena({ px: OFF + 0.7, py: 1.75, pz: 4.2, tx: OFF, ty: 1.18, tz: -0.5 }); M.anim.push({ cam: 1, vx: -0.18 });
      } else if (modo === 'delFora') {
        // (8.0.46, pedido do Herick) A VIAGEM DA DELEGAÇÃO, plano 1: o ônibus do clube (o mesmo modelo da chegada ao estádio, serieb.js)
        //   na avenida, visto da calçada, com a cidade passando atrás
        b(188, 0.1, 22, noite ? '#20262e' : '#3a4048', -46, -0.1, 0); ceu(-1); if (noite) fundoCena(0x0c1220);
        b(188, 0.152, 2.6, noite ? '#5a5e66' : '#9a9ea6', -46, 0, -4.3 - 1.3); b(188, 0.152, 4, noite ? '#5a5e66' : '#9a9ea6', -46, 0, 2.3 + 2); cidade({ lado: -1, zc: -4.3, rw: 6.6, eixo: 3.3, vasos: 6.82, semTachao: true }, -11);   // (9.1.0) a calçada parada fica 8 mm abaixo das que andam (0,16): no mesmo plano elas piscavam
        if (op.onibus) { op.onibus.position.set(OFF, 0, -0.6); set.add(op.onibus); M.anim.push({ o: op.onibus, bob: 1 }); }
        if (noite) b(4.2, 0.012, 2.2, '#4a4c44', 8.2, 0, -0.6);
        sentarEm(J, OFF + 1.2, -0.6, 0.9, LESTE);                          // (ele vai dentro: fica tapado pela lataria)
        api.camCena({ px: OFF + 6.5, py: 2.3, pz: 9.6, tx: OFF - 0.6, ty: 1.5, tz: -0.6 }); M.anim.push({ cam: 1, vx: -0.3 });
      } else if (modo === 'delDentro') {
        // (8.0.46) plano 2: dentro do ônibus da delegação. Poltronas nas cores do clube, os companheiros de agasalho sentados (um dorme,
        //   um mexe no celular), o técnico em pé no corredor, virado para o grupo, e o jogador na poltrona do corredor. A cidade passa
        //   nas janelas. Bancos com 1,15 m de passo e corredor de 0,9 m (margem de respiro).
        const c0 = op.c0 || '#c8202e', c1 = op.c1 || '#f4f4f0', cw = '#e4e4e0', ZB = -1.36, est = k0 => (K() ? K().mistura(k0, '#1c1c22', 0.35) : k0);
        b(188, 0.1, 12, noite ? '#20262e' : '#3a4048', -46, -0.32, -1); b(188, 0.16, 2.4, noite ? '#5a5e66' : '#9a9ea6', -46, -0.22, ZB - 2.5); ceu(-1); if (noite) fundoCena(0x0c1220);
        cidade({ lado: -1, zc: ZB - 1.3, rw: 0, semLonge: true }, -9);
        b(10, 0.12, 2.8, '#3a3a42', 0, -0.12, 0); b(10, 0.012, 0.8, est(c0), 0, 0, 0.35);                                        // o piso e o tapete do corredor
        b(10, 0.9, 0.1, cw, 0, 0, ZB); b(10, 0.08, 0.12, c0, 0, 0.62, ZB + 0.01); b(10, 0.42, 0.1, cw, 0, 1.86, ZB); for (let x = -5; x <= 5; x += 1.25) b(0.12, 0.96, 0.1, cw, x, 0.9, ZB);   // a lateral e os montantes
        b(10.2, 0.1, 2.0, '#d8d8d4', 0, 2.28, -0.5); for (const x of [-3, 0, 3]) b(1.4, 0.04, 0.3, '#f4f8fc', x, 2.25, -0.2); b(0.1, 2.3, 2.8, cw, -5, 0, 0);   // o teto, as luzes e o fundo
        b(10, 0.3, 0.5, '#c8c8c4', 0, 1.9, ZB + 0.3); for (let x = -4.4; x < 5; x += 1.15) b(0.03, 0.26, 0.5, '#9aa0a8', x, 1.92, ZB + 0.3);   // o bagageiro
        b(0.1, 0.9, 2.8, cw, 5, 0, 0); for (const z of [ZB + 0.05, 0.0, 1.3]) b(0.1, 1.4, 0.1, '#3a3a40', 5, 0.9, z); b(0.1, 0.1, 2.8, '#3a3a40', 5, 2.2, 0); b(0.5, 0.2, 2.6, '#2a2a2e', 4.72, 0.86, 0);   // a frente
        b(10, 0.3, 0.08, c0, 0, -0.26, 1.4); b(10, 0.06, 0.09, c1, 0, -0.1, 1.4);                                                  // a saia de fora (nas cores do clube)
        const XS = [-3.95, -2.8, -1.65, -0.5, 0.65, 1.8];
        for (const x of XS) for (const z of [-0.98, -0.42]) { b(0.5, 0.12, 0.5, est(c0), x, 0.42, z); b(0.1, 0.78, 0.5, est(c0), x - 0.3, 0.42, z); b(0.12, 0.2, 0.4, c1, x - 0.3, 1.2, z); b(0.06, 0.4, 0.06, '#8a9098', x, 0, z); }   // as poltronas duplas (encosto alto e a capinha)
        b(0.44, 0.1, 0.42, '#3a3a40', 3.9, 0.46, -0.8); b(0.08, 0.7, 0.42, '#3a3a40', 3.62, 0.46, -0.8); b(0.3, 0.46, 0.3, '#3a3a40', 3.9, 0, -0.8);   // o banco de quem dirige
        b(0.05, 0.05, 0.5, PNEU, 4.42, 1.06, -0.8); b(0.05, 0.5, 0.05, PNEU, 4.42, 0.84, -0.57); b(0.05, 0.5, 0.05, PNEU, 4.42, 0.84, -1.03); b(0.3, 0.06, 0.06, '#3a3a40', 4.56, 0.92, -0.8);   // o volante
        b(0.5, 0.36, 0.34, '#2a64b8', 2.9, 0, 1.0); b(0.52, 0.04, 0.36, '#f4f4f0', 2.9, 0.36, 1.0);                                // a caixa térmica (do lado de cá do corredor)
        const Dm = figurante(703, false, ['#b8c4cc', '#2a3a4a', '#f2f2ee', '#3a3a40']); sentarEm(Dm, OFF + 3.9, -0.8, 0.56, LESTE); Dm.poseFn = poseVolante;
        const agas = (i) => (i % 2 ? [c1, '#2a2a2e', c0, '#3a3a40'] : [c0, '#2a2a2e', c1, '#3a3a40']);
        sentarEm(J, OFF - 0.5, -0.42, 0.54, LESTE); J.poseFn = poseColo;                                                          // ele, na poltrona do corredor
        const viz = figurante(741, false, agas(0)); sentarEm(viz, OFF - 0.5, -0.98, 0.54, LESTE); viz.poseFn = poseColo;
        let n = 0; for (const x of XS) for (const z of [-0.98, -0.42]) { if (Math.abs(x + 0.5) < 0.1) continue; n++; if (n % 5 === 0) continue; const F = figurante(742 + n, false, agas(n)); sentarEm(F, OFF + x, z, 0.54, LESTE); F.poseFn = n % 4 === 1 ? poseCelular : poseColo; }
        const Tc = api.criarNPCFixo(op.tecAp || api.apFixa(733, op.tecFem ? 'F' : 'M'), !!op.tecFem, 1, ['#2a2a32', '#2a2a2e', '#f2f2ee', '#1c1c1f']); M.temp.push(Tc); emPe(Tc, OFF + 2.2, 0.3, OESTE);   // o técnico, no corredor, de frente para o grupo
        api.camCena({ px: OFF + 0.9, py: 1.8, pz: 4.3, tx: OFF + 0.6, ty: 1.15, tz: -0.5 }); M.anim.push({ cam: 1, vx: -0.12 });
      } else if (modo === 'onibus') {
        const cw = '#e8e2d2', cb = '#2a64b8', ZB = -1.36;
        b(188, 0.1, 12, noite ? '#20262e' : '#3a4048', -46, -0.32, -1); b(188, 0.16, 2.4, noite ? '#5a5e66' : '#9a9ea6', -46, -0.22, ZB - 2.5); ceu(-1); if (noite) fundoCena(0x0c1220);
        cidade({ lado: -1, zc: ZB - 1.3, rw: 0, semLonge: true }, -6.5);
        b(10, 0.12, 2.8, '#5a5048', 0, -0.12, 0); b(10, 0.012, 0.9, '#6a6058', 0, 0, 0.2); b(10, 0.9, 0.1, cw, 0, 0, ZB); b(10, 0.08, 0.12, cb, 0, 0.6, ZB + 0.01); b(10, 0.42, 0.1, cw, 0, 1.86, ZB); for (let x = -5; x <= 5; x += 1.25) b(0.12, 0.96, 0.1, cw, x, 0.9, ZB);   // o piso, a lateral e os montantes
        b(10.2, 0.1, 2.0, '#d8d2c2', 0, 2.28, -0.5); for (const x of [-3, 0, 3]) b(1.4, 0.04, 0.3, '#f4f8fc', x, 2.25, -0.3); b(0.1, 2.3, 2.8, cw, -5, 0, 0);                                                    // o teto, as luzes e o fundo
        b(0.1, 0.9, 2.8, cw, 5, 0, 0); for (const z of [ZB + 0.05, 0.0, 1.3]) b(0.1, 1.4, 0.1, '#3a3a40', 5, 0.9, z); b(0.1, 0.1, 2.8, '#3a3a40', 5, 2.2, 0); b(0.5, 0.2, 2.6, '#2a2a2e', 4.72, 0.86, 0); b(0.2, 0.36, 2.0, cb, 5.12, 0.3, 0);   // a frente: o para-brisa, o painel e o para-choque
        b(10, 0.3, 0.08, cw, 0, -0.26, 1.4); b(10, 0.06, 0.09, cb, 0, -0.1, 1.4); for (const x of [-3.2, 3.2]) { b(0.8, 0.34, 0.2, PNEU, x, -0.09, 1.46); b(0.34, 0.8, 0.2, PNEU, x, -0.32, 1.46); b(0.6, 0.6, 0.2, PNEU, x, -0.22, 1.46); b(0.3, 0.3, 0.22, CROMO, x, -0.07, 1.47); b(1.1, 0.5, 0.34, '#5a5048', x, 0, 1.24); }   // a saia, as rodas e as caixas de roda
        for (const x of [-3.9, -2.75, -1.6, -0.45, 0.7, 1.85]) for (const z of [-0.98, -0.36]) { b(0.44, 0.1, 0.42, cb, x, 0.42, z); b(0.08, 0.62, 0.42, cb, x - 0.26, 0.42, z); b(0.06, 0.4, 0.06, '#8a9098', x, 0, z); if (z < -0.6) b(0.05, 0.05, 1.04, CROMO, x - 0.26, 1.04, -0.67); }   // os bancos duplos (virados para a frente), com a alça no encosto
        b(0.44, 0.1, 0.42, '#3a3a40', 3.9, 0.46, -0.8); b(0.08, 0.7, 0.42, '#3a3a40', 3.62, 0.46, -0.8); b(0.3, 0.46, 0.3, '#3a3a40', 3.9, 0, -0.8);                                                              // o banco de quem dirige
        b(0.05, 0.05, 0.5, PNEU, 4.42, 1.06, -0.8); b(0.05, 0.5, 0.05, PNEU, 4.42, 0.84, -0.57); b(0.05, 0.5, 0.05, PNEU, 4.42, 0.84, -1.03); b(0.05, 0.05, 0.5, PNEU, 4.42, 0.8, -0.8); b(0.3, 0.06, 0.06, '#3a3a40', 4.56, 0.92, -0.8);   // o volante grande
        b(0.5, 0.06, 0.06, CROMO, 2.9, 0.86, 0.2); b(0.06, 0.92, 0.06, CROMO, 2.9, 0, 0.45); b(0.3, 0.9, 0.3, '#8a9098', 2.9, 0, -0.05); for (const a of [0, 1, 2]) b(0.4, 0.04, 0.04, CROMO, 2.9, 0.6 + a * 0.12, 0.14 + a * 0.06);   // a catraca
        b(7.2, 0.05, 0.05, CROMO, -1.2, 2.08, 0.5); for (const x of [-4, -3.1, -1.95, -0.4, 0.5, 1.4]) { b(0.03, 0.24, 0.03, '#3a3a40', x, 1.84, 0.5); b(0.14, 0.03, 0.03, '#3a3a40', x, 1.82, 0.5); } for (const x of [-4.4, -1.0, 2.3]) b(0.06, 2.2, 0.06, CROMO, x, 0, 0.5);   // o corrimão do teto, as alças e os balaústres
        b(7.0, 0.02, 0.02, '#c8352b', -1.4, 1.98, ZB + 0.1); b(0.14, 0.14, 0.06, '#c8352b', -1.05, 1.3, ZB + 0.08);                                                                                               // a cordinha e o botão de parada
        try { const ids = typeof Marcas !== 'undefined' ? Marcas.ids() : [], rn = rndDe(seed + 3); for (const x of [-3.4, -0.6]) { if (!ids.length) break; const tx = new THREE.CanvasTexture(Marcas.placa(ids[Math.floor(rn() * ids.length)], 2)); tx.magFilter = THREE.NearestFilter; const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 0.28), new THREE.MeshBasicMaterial({ map: tx })); pl.position.set(OFF + x, 2.06, ZB + 0.06); set.add(pl); }
          if (destino) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.36), new THREE.MeshBasicMaterial({ map: api.texLetreiro(destino, '#14100a', '#f2a020', 2.5, 0.36) })); pl.position.set(OFF + 3.6, 2.07, ZB + 0.06); set.add(pl); } } catch (e) { /* sem as placas */ }
        const Dm = figurante(703, false, ['#b8c4cc', '#2a3a4a', '#f2f2ee', '#3a3a40']); sentarEm(Dm, OFF + 3.9, -0.8, 0.56, LESTE); Dm.poseFn = poseVolante;
        if (par) { sentarEm(J, OFF - 0.45, -0.36, 0.52, LESTE); const P = criarPar(par); M.temp.push(P); sentarEm(P, OFF - 0.45, -0.98, 0.52, LESTE); } else sentarEm(J, OFF - 0.45, -0.98, 0.52, LESTE);
        sentarEm(figurante(701, true, ['#7a4fb0', '#2a2a3a', '#f2f2ee', '#3a3a40']), OFF - 2.75, -0.98, 0.52, LESTE); sentarEm(figurante(702, false), OFF + 1.85, -0.36, 0.52, LESTE);
        const F4 = figurante(705, true, ['#3fb7b0', '#2a3a4a', '#f2f2ee', '#f4f4ec']); emPe(F4, OFF - 2.15, -0.28, LESTE); F4.poseFn = poseAlca; alcaNaMao(F4, 2.08);   // (a mão debaixo do corrimão, z 0,5; entre dois bancos)
        api.camCena({ px: OFF + 3.3, py: 2.6, pz: 5.2, tx: OFF + 0.2, ty: 0.95, tz: -0.6 }); M.anim.push({ cam: 1, vx: -0.25 });
      } else {
        // a rua: no carro próprio a câmera fica do lado de quem dirige (a calçada de perto fica atrás do carro); na moto e no Udder, do lado
        // da calçada (a outra pista, com quem vem no sentido contrário, e os prédios do outro lado)
        const sg = modo === 'carro' ? -1 : 1, taxi = modo === 'udder', Vv = taxi ? { tipo: 'carro', min: 80, forma: { L: 3.4, est: 'hatch' } } : V, cor = taxi ? '#2a2a2e' : (op.cor || m.veic[V.id] || V.cor), vel = 8 + (120 - Vv.min) * 0.1;
        b(188, 0.1, 22, noite ? '#20262e' : '#3a4048', -46, -0.1, 0); ceu(-sg); if (noite) fundoCena(0x0c1220);
        if (sg < 0) { b(188, 0.152, 2.6, noite ? '#5a5e66' : '#9a9ea6', -46, 0, 1.9 + 1.3); b(188, 0.152, 1.0, noite ? '#5a5e66' : '#9a9ea6', -46, 0, -2.6); b(188, 0.1, 9, noite ? '#20262e' : '#3a4048', -46, -0.1, -8); cidade({ lado: 1, zc: 1.9, rw: 3.9, eixo: 3.0, vasos: op.semVasos ? 0 : 4.5, semTachao: true }, -vel); }   // (a avenida tem canteiro central: os vasos passam na frente, em cima dele)   // (9.1.0) a calçada parada fica 8 mm abaixo das que andam (0,16): no mesmo plano elas piscavam
        else { b(188, 0.152, 2.6, noite ? '#5a5e66' : '#9a9ea6', -46, 0, -4.3 - 1.3); b(188, 0.152, 4, noite ? '#5a5e66' : '#9a9ea6', -46, 0, 2.3 + 2); cidade({ lado: -1, zc: -4.3, rw: 6.6, eixo: 3.3, vasos: op.semVasos ? 0 : 6.82, semTachao: true }, -vel); }   // (9.1.0) a calçada parada fica 8 mm abaixo das que andam (0,16): no mesmo plano elas piscavam
        const mod = modeloVeiculo(A, Vv, cor, taxi, noite, { gira: true }), comp = mod.L || Vv.forma.L; mod.malha.position.set(OFF, 0, 0); set.add(mod.malha); M.anim.push({ o: mod.malha, bob: 1 }, { fn: (dt) => { mod.girar(M.freio ? 0 : vel * dt); if (M.vm) M.vm.animar(mod, M.t); if (M.tranco) M.tranco(); } });
        { const gs = new A.Geo(); gs.box(comp * 0.94, 0.012, mod.moto ? 0.42 : mod.W - 0.14, noite ? '#151a21' : '#272c34', 0, 0.002, 0); if (noite) gs.box(3.4, 0.012, mod.moto ? 0.9 : 1.5, '#4a4c44', comp / 2 + 1.9, 0, 0); mod.malha.add(gs.malha(A.MAT)); }   // (8.10.0) a sombra e o clarão andam presos no veículo: soltos na rua, na batida eles ficavam no meio da pista
        if (taxi) { try { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.36), new THREE.MeshBasicMaterial({ map: api.texLetreiro('UDDER', '#f2c230', '#1c1c1f', 1.3, 0.36) })); pl.position.set(mod.porta.x + 0.14, mod.porta.y + 0.02, (mod.zPorta || mod.W / 2) + 0.012); mod.malha.add(pl); } catch (e) { /* sem o adesivo */ } }
        if (sg > 0) {                                                     // quem vem na outra pista (os outros carros, com quem dirige)
          const rn = rndDe(seed + 5), outros = VEICULOS.filter((v) => v.tipo === 'carro' && (!V || v.id !== V.id));
          for (let i = 0; i < 2; i++) { const Vo = outros[Math.floor(rn() * outros.length)], mo = modeloVeiculo(A, Vo, CORES_V[Math.floor(rn() * CORES_V.length)], false, noite, { gira: true }); mo.malha.rotation.y = Math.PI; mo.malha.position.set(OFF + (i ? 16 : -12), 0, -2.75); set.add(mo.malha);
const Dv = guardar(figurante(710 + i, i === 1, [CORES_V[(i * 3 + 1) % 10], '#2a2a2e', '#f2f2ee', '#3a3a40'])); embarcar(A, mo, 'dirige', Dv); M.anim.push({ o: mo.malha, v: -(vel + 9), lim: 60, x0: OFF - 40 }, { fn: (dt) => mo.girar((vel + 9 - vel) * dt) }); }
        }
        // quem vai: no Udder, o motorista (com par, ela na frente e ele atrás); na volta de quem bebeu e aceitou, quem dirige é a companhia; senão, ele. (8.10.0) embarcar
        const eu = (papel, c) => embarcar(A, mod, papel, J, c), Pa = par ? criarPar(par) : null, ela = (papel, c) => embarcar(A, mod, papel, Pa, c); if (Pa) { M.temp.push(Pa); }
        if (taxi) { const Dm = figurante(703, false, ['#3a3a40', '#2a2a2e', '#f2f2ee', '#3a3a40']); embarcar(A, mod, 'dirige', Dm); guardar(Dm); eu(mod.tras ? 'tras' : 'carona'); if (Pa && mod.tras) ela('carona'); }
        else if (op.parDirige && Pa && mod.pas) { ela('dirige', cor); eu('carona', '#f4f4ec'); }   // (8.0.42)
        else { eu('dirige', cor); if (Pa && mod.pas) ela('carona', '#f4f4ec'); }
        if (Pa) guardar(Pa); esconderJog(true);
        M.setInfo = { mod, sg, vel, L: comp };   // (8.0.42) a batida da volta do cassino precisa do veículo e da pista
        const lado2 = mod.moto && par;                                    // (moto com garupa: a câmera mais de lado, para os dois aparecerem)
        api.camCena({ px: OFF + (lado2 ? 2.3 : mod.moto ? 3.0 : 3.6), py: mod.moto ? 1.85 : 1.7, pz: sg * (lado2 ? 4.2 : mod.moto ? 3.6 : 4.2), tx: OFF - (mod.moto ? 0.1 : 0.05), ty: mod.moto ? 1.02 : 0.95, tz: 0 }); M.anim.push({ cam: 1, vx: -0.3 });
      }
      // (8.0.51, pedido do Herick: "se a gente está andando de moto, de carro no meio da chuva, tem que aparecer a chuva; de ônibus também;
      //   o metrô não, é embaixo da terra") A chuva que está caindo na cidade aparece nos cenários de rua. Na moto, no carro, no Udder e
      //   no ônibus do clube visto de fora, cai na rua inteira; nos ônibus vistos por dentro (sem a lateral de cá), só do lado de fora,
      //   atrás das janelas. No metrô não chove e o som da chuva se cala (TempoCidade.cena; o desmontarSet devolve).
      try { const TC = window.TempoCidade, kc = TC ? TC.chuva() : 0;
        if (TC && modo === 'metro') TC.cena({ k: 0, som: 0 });
        else if (TC && kc > 0.05) { const dentro = modo === 'onibus' || modo === 'delDentro'; set.add(TC.criarChuva({ x0: OFF - 17, x1: OFF + 17, y0: 0, y1: 9.5, z0: -11, z1: dentro ? -1.75 : 7.5, k: kc, n: dentro ? 640 : 900 })); }
      } catch (e) { /* sem o tempo: o cenário de antes */ }
      if (modo !== 'metro') nevoaCena(noite ? 0x0c1220 : null);   // (8.1.12) a rua some na névoa, na cor do céu
      set.add(g.malha(A.MAT));
      return set;
    }
    function fundoCena(c) { const sc = M.mapa && M.mapa.grupoPai.parent; if (!sc) return; if (c == null) { if (M.fundo0) { sc.background = M.fundo0; M.fundo0 = null; } return; } if (!M.fundo0) M.fundo0 = sc.background; sc.background = new THREE.Color(c); }
    // (8.1.12) a névoa das cenas de rua: a cidade desaparece aos poucos na cor do céu, em vez de acabar num bloco. Não troca material: só a
    //   cor e as distâncias da névoa que a cena já tem (o desmontarSet devolve)
    function nevoaCena(cor) {
      const sc = M.mapa && M.mapa.grupoPai.parent, f = sc && sc.fog; if (!f) return;
      if (cor === false) { if (M.nevoa0) { f.color.setHex(M.nevoa0.c); f.near = M.nevoa0.n; f.far = M.nevoa0.f; M.nevoa0 = null; } return; }
      if (!M.nevoa0) M.nevoa0 = { c: f.color.getHex(), n: f.near, f: f.far };
      if (cor != null) f.color.setHex(cor); else if (sc.background && sc.background.isColor) f.color.copy(sc.background); f.near = 46; f.far = 106;
    }
    // (8.10.0) as cópias saem antes de o cenário ser descartado: as malhas e o material são do boneco de verdade (só o capacete e a cabeça sem cabelo são delas)
    function soltarCopias(g) { const L = []; g.traverse((o) => { if (o.userData && o.userData.copia) L.push(o); }); for (const o of L) { if (o.parent) o.parent.remove(o); for (const c of o.userData.copia) { try { c.o.geometry.dispose(); if (c.lisa) { c.lisa.geometry.dispose(); if (c.lisa.material.map) c.lisa.material.map.dispose(); c.lisa.material.dispose(); } } catch (e) { /* já foi */ } } } }
    function desmontarSet() {
      nevoaCena(false); fundoCena(null); soltarCapacetes(); try { if (window.TempoCidade) window.TempoCidade.cena(null); } catch (e) { /* nada */ } const set = M.set; M.freio = false; M.tranco = null; if (!set) return; soltarCopias(set); soltarTemp(); M.anim = []; M.set = null;
      set.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== M.apiInt.MAT && !(o.material.userData && o.material.userData.fixo) && o.material.dispose) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
      if (set.parent) set.parent.remove(set); esconderJog(true);
    }
    async function cenaViagem(V, dest, min) {
      const modo = V ? V.tipo : (M.forcaModo || pk(['metro', 'onibus', 'udder'])), pv = parJunto(); if (M.pVeic) await M.pVeic;   // (8.10.0) o transporte é escolhido antes: é ele que aparece no mapa
      if (dest && M.ilhaM && M.mapa && M.mapa.ilha && M.hud) { try { await M.ilhaM.partir(dest, { modo, V, cor: V ? mt().veic[V.id] || V.cor : null, par: pv }); } catch (e) { console.warn('[Metrópole] saída pela ilha:', e); } }   // (8.8.0) ele sai pela rua da ilha e a cena entra por cima
      await api.preto(true, 300); desmontarHud(); M.mapa.raiz.visible = false;
      if (M.ilhaM && M.ilhaM.soltarMini) M.ilhaM.soltarMini();
      montarSet(modo, V, { dest });
      const pj = parJunto(), fj = pj && !pj.criar && M.comp ? M.comp.linha('viagem') : '';   // (8.0.7) quem foi junto comenta a viagem
      legenda((dest ? t(TX.rumo, T(PT[dest]), dur(min || 0)) + '\n' : '') + (V ? t(TX.naEstrada, V.nome) : T(modo === 'metro' ? TX.noMetro : modo === 'onibus' ? TX.noOnibus : TX.noUdder)) + (fj ? '\n' + pj.nome + ': ' + fj : ''));
      await api.preto(false, 300); await api.esperar(3300); await api.preto(true, 300);
      desmontarSet(); legenda('');
    }
    // ---- (8.0.46, pedido do Herick) A VIAGEM PARA O JOGO FORA DE CASA: "ao invés de irmos para o estádio, temos que ir para o CT para
    //   a partida começar, de lá começa a cena do time em um ônibus, depois a cena do avião e a gente chegando do aeroporto. Daí que
    //   vem a tela de enfrentamento com o resto." ADENDO DELE: "se for um jogo fora de casa no mesmo estado, cidade... o ideal seria ter
    //   apenas a cena de ônibus e a entrevista ser a da gente descendo do ônibus" (jogo.voo falso: sem avião; o serieb.js usa o cenário
    //   'chegada'). Todo jogo fora (info().jogo.viaja): o ponto do estádio some e o do CT ganha a
    //   hora da viagem. Aqui: o ônibus por fora, o ônibus por dentro (o técnico fala conforme o momento: última vitória, última derrota,
    //   pedido de saída, capitão), o avião (mudanca.js: cenaAviao, sem quem mora junto) e, no serieb.js, a entrevista no saguão do
    //   aeroporto de lá (viagemJogo marca; as perguntas são as AERO do imprensa.js). O "Pular cena" vale para os planos daqui.
    const jogoFora = (I) => { const J = I && I.jogo, d = dd(); return J && J.dia === d.dia && !J.fora && !J.casa && J.viaja && d.hora <= J.h + 0.2 ? J : null; };
    async function cenaDelegacao(I) {
      const Jg = I.jogo, uni = (I.time && I.time.uni) || ['#c8202e', '#f4f4f0'], c0 = uni[0], c1 = uni[1] || '#f4f4f0', tecN = I.tecnico || '';
      const esp = (ms) => (typeof Cena !== 'undefined' ? Cena.esperar(ms) : api.esperar(ms));
      const roda = async () => {
        await api.preto(true, 300); desmontarHud(); if (M.mapa) M.mapa.raiz.visible = false;
        let bus = null; try { bus = SB().onibus ? SB().onibus() : null; } catch (e) { bus = null; }
        montarSet('delFora', null, { onibus: bus }); legenda(Jg.voo ? t(TX.delSai, I.time.nome, Jg.cidade) : t(Jg.neutro ? TX.delSaiN : TX.delSaiB, I.time.nome, Jg.adv));
        await api.preto(false, 300); await esp(3200); await api.preto(true, 300); desmontarSet();
        montarSet('delDentro', null, { c0, c1, tecFem: /^(Dona|Doña|Ms\.|Madame|Frau|Signora) /.test(tecN) });
        const nomeJ = (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.apelido || PERSONAGEM.nome)) || '';
        const fala = I.saiu ? t(TX.delF_s, nomeJ) : I.capitao ? t(TX.delF_c, nomeJ) : I.ult === 'v' ? T(TX.delF_v) : I.ult === 'd' ? T(TX.delF_d) : T(I.jogo && I.jogo.neutro ? TX.delF_m : TX.delF_n);
        legenda((tecN ? tecN + ': ' : '') + fala);
        await api.preto(false, 300); await esp(4600); await api.preto(true, 300); desmontarSet(); legenda('');
        if (Jg.voo && M.mud && M.mud.cenaAviao) { try { await M.mud.cenaAviao({ cor: c0, agasalho: [c0, c1], par: null, para: { cidadeNome: Jg.cidade, paisNome: '' }, falaVoo: false, curta: true, legVoo: t(TX.delVoo, Jg.cidade, Jg.adv) }); } catch (e) { console.warn('[Metrópole] avião da delegação:', e); try { desmontarSet(); } catch (e2) { /* nada */ } } }   // (adendo do Herick) mesmo estado ou cidade: só o ônibus, sem avião
      };
      if (typeof Cena !== 'undefined' && Cena.rodar) await Cena.rodar(roda); else await roda();
    }
    async function viagemJogo(I) {                                       // (a tela já está preta e ele já está no CT)
      const d = dd(), Jg = I.jogo;
      try { await cenaDelegacao(I); } catch (e) { console.warn('[Metrópole] viagem da delegação:', e); try { desmontarSet(); legenda(''); } catch (e2) { /* nada */ } }
      try { await api.preto(true, 10); } catch (e) { /* nada */ }
      d.hora = Math.max(d.hora, Math.min(Jg.h - 0.3, d.hora + (Jg.voo ? 2.5 : 0.8)));   // o voo gasta a tarde (o ônibus, menos de uma hora), mas nunca passa da hora do jogo
      try { if (SB().viagemJogo) SB().viagemJogo(); } catch (e) { /* sem o gancho: a chegada é a comum */ }
      mt().onde = 'casa'; await diaDeJogo();                             // (depois do jogo ele volta para casa, como no jogo em casa)
    }
    // (8.16.0) uma cena que começa e termina no preto, com o mapa desmontado por baixo (as cenas dos espectros); o mapa volta no fim
    async function cenaForaDoMapa(fn) { M.ocupado = true; await cenaSaida(fn); }
    // (8.0.46) o pedido para sair e a conversa que o técnico marcou (serieb.js: saidaApi): fecha o mapa, roda a cena do banco e volta
    async function cenaSaida(fn) {
      try { await api.preto(true, 400); desmontarHud(); await fechar(); await fn(); } catch (e) { console.warn('[Metrópole] saída do clube:', e); }
      try { await api.preto(true, 10); } catch (e) { /* nada */ }
      M.ocupado = false; await seguir();                                 // (8.2.0) escolheu o clube do empréstimo: a despedida e a mudança vêm em seguida
    }
    // (8.0.42) A VOLTA DO CASSINO DEPOIS DE BEBER (pedido do Herick; quem decide é o cassinoMetro.js): sai do cassino, monta a cena da
    //   rua (o veículo dele, com quem veio junto dirigindo; o Udder; ou ele ao volante) e, se "bate", o poste: a rua desliza para o
    //   lado (o carro sai da faixa), o poste chega, tudo para de uma vez, a tela treme e pisca, o poste entorta e sai fumaça do capô.
    //   Termina com a tela preta e o mapa montado por baixo (escondido): quem chamou decide o que vem depois (a casa ou o hospital).
    async function voltaBebado(o) {
      const s = S(), V = o.V, min = o.udder ? MIN_SEM : (V ? V.min : MIN_SEM);
      await api.preto(true, 300); await fechar(); M.junto = o.parId || null;
      s.manterPreto = true; try { await abrirMapa(); } finally { s.manterPreto = false; } M.ocupado = true;
      if (!M.mapa) { passar(min / 60); mt().onde = 'casa'; return; }
      if (M.pVeic) await M.pVeic;
      if (M.ilhaM && M.mapa.ilha && (mt().onde || 'casa') !== 'casa') {   // (8.10.0) a volta também aparece no mapa, com quem está mesmo ao volante: o motorista do Udder, a companhia ou ele
        try { if (M.ilhaM._L.hud) M.ilhaM._L.hud.el.style.opacity = '0'; await api.preto(false, 250); await M.ilhaM.partir('casa', { modo: o.udder ? 'udder' : V.tipo, V, cor: V ? mt().veic[V.id] || V.cor : null, par: parJunto(), dirige: o.parDirige ? 'par' : 'eu' }); } catch (e) { console.warn('[Metrópole] volta pela ilha:', e); }
        await api.preto(true, 300); if (M.ilhaM.soltarMini) M.ilhaM.soltarMini();
      }
      desmontarHud(); M.mapa.raiz.visible = false; M.setInfo = null;
      montarSet(o.udder ? 'udder' : V.tipo, o.udder ? null : V, { dest: 'casa', parDirige: !!o.parDirige, semVasos: !!o.bate });
      legenda(o.legenda || '');
      await api.preto(false, 300);
      if (o.bate && M.setInfo && !o.udder) { try { await batidaNoPoste(); } catch (e) { console.warn('[Metrópole] batida:', e); } } else await api.esperar(3600);
      await api.preto(true, o.bate ? 900 : 300);
      const fl = document.getElementById('mtClarao'); if (fl) fl.remove();
      desmontarSet(); legenda(''); M.setInfo = null; passar(min / 60); mt().onde = 'casa';
    }
    function batidaNoPoste() {
      return new Promise((ok) => {
        const A = M.apiInt, set = M.set, I = M.setInfo, mod = I.mod, s = S(), noite = dd().hora >= 18.6 || dd().hora < 5.6;
        const zMeio = I.sg < 0 ? 1.9 : 2.3, desvio = -(zMeio - 0.3), frente = (I.L || 3.4) / 2 + 0.12, T_BATE = 3.6, T_FIM = 6.6;   // a calçada mais perto do veículo; a rua desliza até o meio-fio ficar na frente dele
        const g = new A.Geo(); g.box(0.2, 3.4, 0.2, '#b4b8c0', 0, 0, 0); g.box(0.34, 0.3, 0.34, '#8a8e96', 0, 0, 0); g.box(1.1, 0.09, 0.1, '#b4b8c0', -0.5, 3.25, 0);   // (poste claro e mais baixo: lê contra os prédios escuros e a luminária cabe no quadro)
        const poste = g.malha(A.MAT); { const lm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.26), new THREE.MeshBasicMaterial({ color: noite ? 0xfff2b0 : 0xe8ecf0 })); lm.position.set(-0.95, 3.18, 0); poste.add(lm); } poste.position.set(OFF + frente + I.vel * T_BATE, 0, zMeio + 0.1); set.add(poste);
        const rolos = M.anim.filter((a) => a.o && a.v), camA = M.anim.find((a) => a.cam), bob = M.anim.find((a) => a.bob), npcs = M.anim.filter((a) => a.npc);
        npcs.forEach((a) => { a.z0 = a.npc.z; });
        const fum = [], gf = new THREE.BoxGeometry(0.3, 0.3, 0.3), mf = new THREE.MeshBasicMaterial({ color: 0x6a6e76, transparent: true, opacity: 0.75 });
        let c0 = null;
        let tt = 0, bateu = false, fim = false;
        M.anim.push({ fn: (dt) => {
          if (fim) return; tt += dt;
          if (!bateu) {
            const zig = tt < 2.4 ? Math.sin(tt * 2.6) * 0.42 * (tt / 2.4) : 0, k = tt < 2.4 ? 0 : Math.min(1, (tt - 2.4) / (T_BATE - 2.4)), dz = zig + desvio * k * k;
            set.position.z = dz; mod.malha.position.z = -dz; npcs.forEach((a) => { a.npc.z = a.z0 + dz; });   // a rua desliza: o veículo e quem está nele ficam no lugar
            poste.position.x = OFF + frente + I.vel * (T_BATE - tt);
            if (tt >= T_BATE) {
              bateu = true; poste.position.x = OFF + frente; if (s.camCena && typeof s.camCena === 'object') c0 = { px: s.camCena.px, py: s.camCena.py };   // (a câmera vinha deslizando: o tremor parte de onde ela está agora)
              // quem está no veículo reage: o tronco vai para a frente no tranco; quem vai de carona levanta os braços
              M.freio = true; for (const a of rolos) a.v = Math.abs(a.v) > I.vel + 0.5 ? a.v + I.vel : 0; if (camA) camA.vx = 0; if (bob) { const kB = M.anim.indexOf(bob); if (kB >= 0) M.anim.splice(kB, 1); mod.malha.position.y = 0; }
              M.tranco = () => { const kq = Math.min(1, (tt - T_BATE) / 0.18); for (const q of mod.gente || []) { const m2 = q.m, eu = q.papel === 'dirige'; m2.corpo.rotation.z -= (mod.moto ? (eu ? 0.34 : 0.24) : eu ? 0.17 : 0.13) * kq; if (!eu && !mod.moto) { braco(m2.bracoE, 2.5 * kq, -0.3, 0.2); braco(m2.bracoD, 2.5 * kq, 0.3, 0.2); } } };   // (8.10.0) o tranco entra depois da pose das cópias; e na batida a rua, a câmera e o balanço param (antes os prédios seguiam passando com o carro parado no poste)
              try { const fl = document.createElement('div'); fl.id = 'mtClarao'; fl.style.cssText = 'position:fixed;inset:0;z-index:6;pointer-events:none;background:#fff;opacity:.9;transition:opacity .5s'; raiz().appendChild(fl); setTimeout(() => { fl.style.opacity = '0'; }, 60); setTimeout(() => fl.remove(), 700); } catch (e) { /* sem o clarão */ }
              try { const As = typeof Som !== 'undefined' && !Som.mudo ? Som.audio : null; if (As) { const a = As.ctx, n = Math.floor(a.sampleRate * 0.5), bf = a.createBuffer(1, n, a.sampleRate), ch = bf.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2); const src = a.createBufferSource(), gn = a.createGain(); gn.gain.value = 0.5; src.buffer = bf; src.connect(gn); gn.connect(As.efeitos || As.mestre); src.start();   /* (8.2.1) no áudio do jogo: antes abria outro contexto */ } } catch (e) { /* sem som */ }
              legenda('');
              for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(gf, mf); m.position.set(OFF + frente - (mod.moto ? 0.1 : 0.5) + (i % 3) * 0.2, (mod.moto ? 0.6 : 0.9) + i * 0.45, 0.2 * ((i % 2) ? 1 : -1) - set.position.z); set.add(m); fum.push(m); }
            }
          } else {
            const u = tt - T_BATE;
            poste.rotation.z = -Math.min(0.24, u * 1.2); mod.malha.rotation.z = Math.min(0.03, u * 0.2);   // o poste entorta para a frente e o veículo afunda de bico
            if (c0 && s.camCena && typeof s.camCena === 'object') { const q = Math.max(0, 1 - u / 0.6) * 0.16; s.camCena.px = c0.px + (Math.random() - 0.5) * q; s.camCena.py = c0.py + (Math.random() - 0.5) * q; }
            for (const m of fum) { m.position.y += dt * 0.7; m.position.x += dt * 0.12; m.rotation.y += dt; if (m.position.y > 3.6) { m.position.y = mod.moto ? 0.6 : 0.9; m.position.x = OFF + frente - (mod.moto ? 0.1 : 0.5) + Math.random() * 0.5; } m.scale.setScalar(0.6 + (m.position.y - 0.9) * 0.45); }   // a fumaça sobe do capô e abre
            if (tt >= T_FIM) { fim = true; ok(); }
          }
        } });
      });
    }
    // ---- O DIA DE JOGO: a chegada ao estádio (os torcedores com a placa do nosso nome), a partida (serieb.js) e a volta para o mapa
    //   (8.0.7) A TORCIDA MAIS CHEIA: a fachada com o portão e a faixa do clube, o gradil com a faixa "VAI, NOME!", três fileiras de
    //   torcedores (a da frente com plaquinhas variadas: o nome, o número, "VAI, NOME!", "CRAQUE!"; os de trás pulando, batendo palmas
    //   e filmando com o celular, com flashes), as bandeiras balançando e papel picado caindo. O jogador vem pela calçada, para no meio,
    //   acena, ouve dois torcedores, vai até o gradil para uma selfie (o flash) e entra pelo portão. Só roda quando o serieb.js não tem
    //   outra chegada para hoje (o autógrafo ou a imprensa já mostram o ônibus chegando: chegar duas vezes não faz sentido).
    async function cenaTorcida(I) {
      const A = M.apiInt, g = new A.Geo(), set = new THREE.Group(), J = S().jog, uni = I.time.uni || ['#c8202e', '#f4f4f0'], c0 = uni[0], c1 = uni[1] || '#f4f4f0', b = (w, h, d, c, x, y, z) => g.box(w, h, d, c, OFF + x, y, z);
      M.mapa.grupoPai.add(set); M.set = set; M.anim = []; esconderJog(false);
      const noite = dd().hora >= 18.6 || dd().hora < 5.6, solto = []; fundoCena(noite ? '#0b1322' : '#8ec5ea');   // (geometrias e materiais fora do set: descartados no fim)
      // o chão, a fachada (colunas, a faixa do clube, o portão escuro com o letreiro) e o gradil com os pedestais
      // (8.0.13) o cenário vai bem além do que a câmera mostra (antes: 30 m de largura, e no plano final aparecia o céu azul no fim da fachada)
      const LG = 240;   // (8.0.13) 120 m para cada lado: as câmeras que olham ao longo da fachada não chegam no fim
      b(LG, 0.1, 14, '#9a9ea6', 0, -0.1, 0); b(LG, 0.02, 2.4, '#b4b6ba', 0, 0, 1.4); b(LG, 0.12, 0.2, '#7a7c80', 0, 0, 2.7);
      b(LG, 0.06, 12, noite ? '#22262e' : '#3a3e46', 0, -0.1, 12.9); for (let x = -118; x < 118; x += 3.4) b(1.6, 0.01, 0.14, '#e8e2c0', x, -0.04, 10.6);   // a avenida do outro lado (com o tracejado)
      b(LG, 0.12, 2.6, '#9a9ea6', 0, -0.1, 20.2);
      { const rn = rndDe(91), CS = noite ? ['#1a2230', '#232c3c', '#2a2430'] : ['#c9b38c', '#b8c4cc', '#d8a080', '#a8b89c', '#c8c0d8']; for (let x = -118; x < 118; ) { const w = 4 + rn() * 4, h = 6 + rn() * 10; b(w - 0.3, h, 4, CS[Math.floor(rn() * CS.length)], x + w / 2, 0, 23.5); if (Math.abs(x) < 60) for (let y = 1.6; y < h - 1; y += 2.2) for (let k = 0.8; k < w - 1; k += 1.6) b(0.8, 1.0, 0.05, noite ? (rn() < 0.6 ? '#f2d860' : '#28303c') : '#5a7a98', x + k + 0.3, y, 21.48); x += w; } }   // os prédios do outro lado da avenida
      b(LG, 7, 0.5, '#a8a49c', 0, 0, -5.8); b(LG, 0.9, 0.06, c0, 0, 3.8, -5.53); b(LG, 0.16, 0.06, c1, 0, 4.7, -5.52); b(LG, 0.16, 0.06, c1, 0, 3.64, -5.52);
      for (let x = -116; x <= 116; x += 4) if (Math.abs(x - 7.5) > 2) b(0.7, 7, 0.4, '#948f86', x, 0, -5.45);
      for (const sx of [-1, 1]) for (let z = -16; z < 28; z += 7) b(6.5, 14 + ((z + 16) % 3) * 3, 6.6, noite ? '#1e2634' : '#a8b4c0', sx * 121, 0, z + 3.3);   // as pontas fechadas (prédios atravessados)
      // o estádio por trás da fachada: o anel da arquibancada, a cobertura e as torres de luz (enchem o céu dos planos de baixo)
      b(LG, 6.5, 6, '#8f8a82', 0, 7, -9.2); b(LG, 0.25, 0.1, c0, 0, 9.8, -6.25); for (let x = -60; x < 60; x += 2.2) b(0.08, 6.5, 0.1, '#7a766e', x, 7, -6.18);
      b(LG + 2, 0.5, 8.5, '#d4d6da', 0, 13.5, -9.8); for (let x = -116; x <= 116; x += 8) b(0.35, 0.9, 0.35, '#a8aab0', x, 13.0, -6.4);
      for (const x of [-70, -30, -6, 20, 40, 80]) { b(0.6, 22, 0.6, '#6a6e76', x, 0, -13); b(4.2, 2.2, 0.5, '#4a4e56', x, 21.5, -12.8); b(3.8, 1.8, 0.1, noite ? '#fffbe0' : '#f2f0e0', x, 21.7, -12.5); }
      for (const x of [-26, -18, 18, 26, 34]) { b(0.08, 3.2, 0.08, '#b8bcc2', x, 0, -4.6); b(1.4, 0.95, 0.04, x % 4 ? c1 : c0, x + 0.74, 2.1, -4.6); }   // mais bandeiras ao longo da fachada
      for (const x of [-15, 15]) { b(2.6, 2.4, 1.6, '#5a5e66', x, 0, -4.7); b(2.2, 0.9, 0.05, '#1a1c22', x, 1.2, -3.88); b(2.8, 0.25, 1.8, c0, x, 2.4, -4.7); }   // as bilheterias
      b(3, 3.1, 0.06, '#0a0b0d', 7.5, 0, -5.52); for (const s2 of [-1, 1]) b(0.3, 3.1, 0.3, '#5a5d63', 7.5 + s2 * 1.65, 0, -5.4); b(3.6, 0.3, 0.3, '#5a5d63', 7.5, 3.1, -5.4);
      b(12.4, 0.06, 0.06, '#c9ced4', -0.6, 1.0, -0.9); b(12.4, 0.05, 0.05, '#c9ced4', -0.6, 0.3, -0.9);
      for (let x = -6.8; x <= 5.6; x += 0.24) b(0.035, 0.98, 0.035, '#c9ced4', x, 0.03, -0.9);
      for (let x = -6.8; x <= 5.6; x += 2.48) { b(0.08, 1.04, 0.08, '#9aa0a8', x, 0, -0.9); b(0.5, 0.04, 0.14, '#6c7178', x, 0.01, -0.9); }
      for (const x of [-11, 11]) { b(0.16, 5.5, 0.16, '#5c6066', x, 0, 3.4); b(1.1, 0.12, 0.3, '#5c6066', x + (x < 0 ? 0.45 : -0.45), 5.4, 3.4); }
      set.add(g.malha(A.MAT));
      const nome = (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.nomeCamisa || PERSONAGEM.apelido || PERSONAGEM.nome)) || 'CRAQUE', NOME = String(nome).toUpperCase(), num = (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.numero) || 10;
      const placa = (txt, fundo, cor, w, h, x, y, z, ry) => { const tx = api.texLetreiro(txt, fundo, cor, w, h), pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, color: noite ? 0xd8d8d8 : 0xffffff })); pl.position.set(OFF + x, y, z); if (ry) pl.rotation.y = ry; set.add(pl); return pl; };
      placa(t(TX.plVai, NOME), c0, c1, 4.2, 0.62, -2.4, 0.62, -0.86);              // a faixa amarrada no gradil
      placa(T(TX.plDeleg), '#16181c', '#f2f2ee', 2.8, 0.4, 7.5, 3.5, -5.5);         // o letreiro do portão
      for (const x of [-15, 15]) placa(T(TX.plBilh), '#16181c', '#f2c230', 2.2, 0.36, x, 2.24, -3.83);   // (8.0.13) as bilheterias
      // as bandeiras nos mastros, atrás da torcida
      for (const [x, k] of [[-5.6, 0], [-1.2, 1], [3.2, 0]]) {
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95, 8, 1), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, color: k ? c1 : c0 }));
        fl.position.set(OFF + x + 0.78, 3.7, -4.2); set.add(fl); const base = Float32Array.from(fl.geometry.attributes.position.array);
        M.anim.push({ fn: () => { const P = fl.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const u = base[i * 3] + 0.75; P.setZ(i, Math.sin(u * 3.2 - M.t * 5 + x) * 0.1 * u); } P.needsUpdate = true; } });
      }
      { const g2 = new A.Geo(); for (const [x] of [[-5.6], [-1.2], [3.2]]) g2.box(0.06, 4.2, 0.06, '#b8bcc2', OFF + x, 0, -4.2); set.add(g2.malha(A.MAT)); }
      // a torcida: a fileira da frente com as plaquinhas, a do meio (pulando, palmas, celular) e a de trás (quieta: vira 1 malha)
      const n0 = clamp(8 + Math.floor((I.gols | 0) / 4), 8, 11), fas = [], cel = [];
      const cores = (i) => (i % 3 === 2 ? [c1, '#2a2a2e', c0, '#3a3a40'] : [c0, '#2a2a2e', c1, '#3a3a40']);
      const txtPl = [NOME, '#' + num, t(TX.plVai, NOME), T(TX.plCraque)];
      for (let i = 0; i < n0; i++) {
        const x = -5.9 + i * (11 / (n0 - 1)), F = figurante(720 + i, i % 2 === 1, cores(i)); emPe(F, OFF + x, -1.35 - (i % 2) * 0.08, SUL); fas.push(F);
        if (i % 2 === 0) { F.poseFn = poseTorce; const k = (i / 2) % txtPl.length, pl = placa(txtPl[k], k % 2 ? '#f2c230' : '#f4f4f0', '#c8202e', 1.05, 0.4, x, 2.28, -1.15); M.anim.push({ o: pl, pula: 1, y0: 2.28 }); }
        else F.poseFn = i % 4 === 1 ? poseAplaude : poseAceno;
      }
      const gCel = new THREE.BoxGeometry(0.03, 0.15, 0.08), mCel = new THREE.MeshLambertMaterial({ color: 0x1a1c22 }), mFlash = new THREE.SpriteMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
      solto.push(gCel, mCel, mFlash);
      for (let i = 0; i < 9; i++) {
        const x = -5.4 + i * 1.3 + (i % 2) * 0.2, F = figurante(760 + i, i % 3 === 0, cores(i + 1)); emPe(F, OFF + x, -2.25, SUL); fas.push(F);
        if (i % 3 === 1) { F.poseFn = poseCelular; try { const c = new THREE.Mesh(gCel, mCel); c.position.set(0.05, -0.36, 0); F.m.bracoD.cotovelo.add(c); const fl = new THREE.Sprite(mFlash); fl.scale.set(0.35, 0.35, 1); fl.position.set(0.08, -0.45, 0.06); fl.visible = false; F.m.bracoD.cotovelo.add(fl); cel.push({ fl, prox: 0.5 + i * 0.37 }); } catch (e) { /* sem braço */ } }
        else if (i % 3 === 0) F.poseFn = poseTorce;
      }
      for (let i = 0; i < 7; i++) { const F = figurante(790 + i, i % 2 === 0, cores(i)); emPe(F, OFF - 4.6 + i * 1.55, -3.1, SUL); fas.push(F); }   // (sem pose: congela)
      M.anim.push({ fn: () => { for (const f of cel) { f.fl.visible = M.t > f.prox && M.t < f.prox + 0.09; if (M.t > f.prox + 0.09) f.prox = M.t + 0.6 + Math.random() * 1.6; } } });
      // o papel picado (1 malha de pontos: 80 papeizinhos nas cores do clube caindo e voltando para cima)
      { const N = 80, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), cA = new THREE.Color(c0), cB = new THREE.Color(c1), vel = [];
        for (let i = 0; i < N; i++) { pos[i * 3] = OFF - 6.5 + Math.random() * 13; pos[i * 3 + 1] = Math.random() * 4.5; pos[i * 3 + 2] = -0.6 - Math.random() * 3; const cc = i % 2 ? cA : cB; col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; vel.push(0.5 + Math.random() * 0.6); }
        const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gp.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const pts = new THREE.Points(gp, new THREE.PointsMaterial({ size: 0.07, vertexColors: true })); pts.frustumCulled = false; set.add(pts);
        M.anim.push({ fn: (dt) => { const p = gp.attributes.position.array; for (let i = 0; i < N; i++) { const k = i * 3; p[k + 1] -= vel[i] * dt; p[k] += Math.sin(M.t * 2 + i) * dt * 0.25; if (p[k + 1] < 0.02) p[k + 1] = 4.2 + Math.random() * 0.5; } gp.attributes.position.needsUpdate = true; } }); }
      // a cena: vem pela calçada (a câmera acompanha), as plaquinhas de perto, o aceno, duas falas, a selfie no gradil e o portão
      J.sentado = false; J.x = OFF - 10; J.z = 1.3; J.yaw = J.yawAlvo = LESTE; J.poseFn = null;
      api.camCena({ px: OFF - 2.5, py: 2.4, pz: 7.2, tx: OFF - 5.5, ty: 1.3, tz: -0.6 }); legenda(T(TX.chegada));
      await api.preto(false, 350);
      const vem = api.andar(J, [[OFF - 1.0, 1.3]], 1.7);
      await api.esperar(1800); legenda('');
      api.camCena({ px: OFF + 1.6, py: 2.1, pz: 1.4, tx: OFF - 1.6, ty: 1.9, tz: -1.4 }); await api.esperar(2100);   // as plaquinhas de perto
      api.camCena({ px: OFF + 3.4, py: 1.9, pz: 4.4, tx: OFF - 0.8, ty: 1.4, tz: -0.9 });
      await vem; J.yawAlvo = NORTE; J.poseFn = poseAceno;
      const s = S(); s.falantesExtra = s.falantesExtra || {}; const quem = fas[Math.floor(n0 / 2) - 1] || fas[0]; s.falantesExtra.mtFa = { A: quem, nome: T(TX.torcida), voz: 1 };
      const L = [TX.fa1, TX.fa2, TX.fa3, TX.fa4, TX.fa5, TX.fa6, TX.fa7].sort(() => Math.random() - 0.5).slice(0, 2);
      for (const k of L) await api.fala('mtFa', t(k, nome));
      // a selfie: vai até o gradil, vira de costas para a torcida, o celular do torcedor dispara
      // (8.0.13) ele responde DE FRENTE para a torcida (a câmera de lado, os dois de perfil); só depois vira de costas para a selfie
      J.poseFn = null; await api.andar(J, [[quem.x + 0.25, -0.35]], 1.3); J.yawAlvo = Math.atan2(-(quem.z - J.z), quem.x - J.x);
      api.camCena({ px: quem.x + 2.6, py: 1.95, pz: 1.9, tx: quem.x - 0.2, ty: 1.5, tz: -1.35 });   // por cima do ombro dele (de lado o bastante para a cabeça dele não tapar o torcedor): o rosto do torcedor e ele de frente para a torcida
      await api.esperar(350);
      await api.fala('jog', t([TX.jg1, TX.jg2, TX.jg3][Math.floor(Math.random() * 3)], nome));
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
      J.yawAlvo = SUL; quem.poseFn = poseSelfie;
      api.camCena({ px: quem.x + 0.7, py: 1.85, pz: 2.9, tx: quem.x + 0.1, ty: 1.45, tz: -0.8 });
      await api.esperar(700); for (const f of cel) f.prox = M.t + Math.random() * 0.3; try { api.som(); } catch (e) { /* sem som */ }
      await api.esperar(1100);
      quem.poseFn = poseTorce; api.camCena({ px: OFF + 2.0, py: 2.3, pz: 5.2, tx: OFF + 5.5, ty: 1.4, tz: -3.0 });
      const vai = api.andar(J, [[OFF + 6.4, 0.4], [OFF + 7.5, -1.2], [OFF + 7.5, -5.0]], 1.6); await api.esperar(2600);
      await api.preto(true, 350); vai.catch(() => {}); delete s.falantesExtra.mtFa; desmontarSet(); for (const o of solto) o.dispose();
    }
    async function diaDeJogo() {                                        // (a tela já está preta e o HUD do mapa já saiu)
      const d = dd(), I = info(), Jg = I && I.jogo;
      if (!Jg || Jg.dia !== d.dia || d.hora > Jg.h + 0.2) { await fechar(); M.ocupado = false; await abrirMapa(); multar(I); await avisoCard(Tg(TX.atrasou), T(PT.estadio));   /* (8.0.53) o texto tem a forma feminina: com T() aparecia o "|" e as duas frases */ return; }
      let outra = null; try { outra = SB().chegadaHoje ? SB().chegadaHoje() : null; } catch (e) { outra = null; }   // (8.0.7) hoje o autógrafo ou a imprensa já mostram a chegada
      if (S().esp && S().esp.vaiAtrasar(!!Jg.casa)) outra = outra || 'atraso';   // (8.16.0) os catorze telefonemas: ele ainda está em casa, não chega ao estádio agora
      if (!outra) try { await cenaTorcida(I); } catch (e) { console.warn('[Metrópole] torcida:', e); desmontarSet(); }
      await fechar();
      try { const sb = SB(); if (sb && sb.definirVestiario) sb.definirVestiario(async (r0) => { if (!r0 || r0.lesao || !M.lazer) return false; r0.vestTentou = true; return M.lazer.depoisDoJogo(r0); }); } catch (e) { /* sem o gancho: o vestiário fica depois, como antes */ }   // (8.0.45) o vestiário antes da entrevista (serieb.js chama)
      let res = null; try { res = await SB().jogarHoje(); } catch (e) { console.warn('[Metrópole] jogo:', e); }
      try { await api.preto(true, 10); } catch (e) { /* nada */ }
      if (res && res.lesao && M.les) {                                   // (8.0.28) saiu machucado: o departamento médico (o diagnóstico) e o mapa no modo lesionado
        try { await M.les.lesionou(res.lesao); } catch (e) { console.warn('[Metrópole] lesão:', e); M.ocupado = false; if (!M.mapa) await abrirMapa(); }
        M.ocupado = false; if (!M.mapa) await abrirMapa(); M.rotChave = ''; pintarHud(true);
        if (res.pagamento) { try { api.somDinheiro(); } catch (e) { /* nada */ } await avisoCard(t(TX.jogoPago, res.pagamento), T(PT.estadio)); }
        return;
      }
      if (res && M.lazer && !res.vestTentou) { try { await M.lazer.depoisDoJogo(res); } catch (e) { console.warn('[Metrópole] vestiário:', e); } }   // (8.0.18) um colega vem elogiar (às vezes passa o contato)
      try { if (SB().fimTemporadaAgora && SB().fimTemporadaAgora()) { await SB().fimTemporada(); await api.preto(true, 10); } } catch (e) { console.warn('[Metrópole] fim da temporada:', e); }   // (8.2.0) foi o último jogo do ano: a festa vem direto depois dele
      // (9.4.0) num Mundial de clubes a delegação não volta para casa entre um jogo e outro: os dias passam na concentração (cada um conta como um dia certo) e o próximo jogo vem em seguida
      let fc = null; try { fc = res && !res.lesao && SB().ficaNaSede ? SB().ficaNaSede() : null; } catch (e) { fc = null; }
      if (fc) {
        M.ocupado = true; if (res.pagamento) { try { api.somDinheiro(); } catch (e) { /* nada */ } await avisoCard(t(TX.jogoPago, res.pagamento), T(PT.estadio)); }
        let n = 0; while (dd().dia < fc.dia && n++ < 12) diaCerto(false); dd().hora = Math.max(dd().hora, Math.min(fc.h - 0.8, 9)); gravar(); M.infoCache = null;
        await card({ tit: T(TX.mcConc), txt: t(TX.mcFica, fc.pais, typeof Calendario !== 'undefined' ? Calendario.comAno(dd(), fc.dia) : '', hh(fc.h), fc.comp, fc.adv), ops: [{ t: T(TX.mcVai), pri: true }] });
        const sF = S(); sF.manterPreto = true; try { M.ocupado = false; await abrirMapa(); } finally { sF.manterPreto = false; } M.ocupado = true;   // (as cenas do ônibus são montadas em cima do mapa; ele fica escondido no preto)
        await viagemJogo(info()); return;
      }
      M.ocupado = false; M.infoCache = null; await seguir();
      if (M.mapa && res && res.pagamento) { try { api.somDinheiro(); } catch (e) { /* nada */ } await avisoCard(t(TX.jogoPago, res.pagamento), T(PT.estadio)); }
    }

    // ================================================================ OS LUGARES (pedaços 3D andáveis, montados com o kit do casas.js)
    //   sala(): a obra com R.extra (só as nossas interações); B.ac(x, z, raio, texto, fn) = um alvo; B.npc({...}) = alguém parado lá dentro
    const acao = (fn) => async () => {
      if (M.ocupado) return; M.ocupado = true; const s = S(); s.modo = 'cena'; api.UI().ctl.hidden = true;
      try { await fn(); } catch (e) { console.warn('[Metrópole] ação:', e); }
      finally { M.ocupado = false; const q = S(); if (q && q.dentro && /^mt/.test(q.dentro.nome) && q.dentro.nome !== 'mtMapa' && (q.modo === 'cena' || (q.modo === 'livre' && api.UI().ctl.hidden))) api.liberar(); }   // (8.0.45) a ação que voltou sozinha para 'livre' também recebe o direcional de volta
    };
    function sala(A, cfg) {
      const PS = window.FutebolJS._pais, B = K().obra(A, cfg); B.R.extra = true; B.R.mtAcoes = []; B.R.mtNpcs = [];
      B.R.alvos = (v) => { v.push({ x: B.R.saida.x, z: B.R.saida.z, r: 1.4, txt: T(TX.sair), fn: voltarAoMapa, y: 2.6 }); for (const a of B.R.mtAcoes) v.push({ x: a.x, z: a.z, r: a.r, txt: typeof a.txt === 'function' ? a.txt() : T(a.txt), fn: a.fn, y: 2.4 }); if (B.R.alvosVivos) B.R.alvosVivos(v); };   /* (8.0.6) alvosVivos: as ações que andam junto com alguém (os colegas do CT) */
      B.ac = (x, z, r, txt, fn) => B.R.mtAcoes.push({ x, z, r, txt, fn: acao(fn) }); B.npc = (o) => B.R.mtNpcs.push(PS ? PS.pessoa(o) : o);   // (8.1.2) quem atende muda com o país e com o clube
      return B;
    }
    const pronto = (B) => { const PS = window.FutebolJS._pais; if (PS) PS.fechar(B);   /* (8.1.2) a arrumação e os objetos típicos do país (paisMetro.js) */ if (window.FutebolJS._festasMetro) window.FutebolJS._festasMetro.sala(B);   /* (8.11.0) os enfeites do feriado do país */ K().fecharAtlas(B); B.grupo.add(B.Gc.malha(B.A.MAT)); return B.R; };
    const pxl = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const PISO = {
      madeira: (a, b2) => ({ gt: 16, m: 1.2, d: (g, w, h) => { pxl(g, a, 0, 0, w, h); for (let i = 0; i < 4; i++) pxl(g, b2, 0, i * 8, w, 1); pxl(g, b2, 12, 0, 1, 8); pxl(g, b2, 24, 8, 1, 8); pxl(g, b2, 6, 16, 1, 8); pxl(g, b2, 20, 24, 1, 8); } }),
      lajota: (a, b2) => ({ gt: 20, m: 0.9, d: (g, w, h) => { pxl(g, a, 0, 0, w, h); pxl(g, b2, 0, 0, w, 1); pxl(g, b2, 0, 0, 1, h); } }),
      borracha: (a, b2) => ({ gt: 14, m: 1.0, d: (g, w, h) => { pxl(g, a, 0, 0, w, h); for (let i = 0; i < 16; i++) pxl(g, b2, (i * 7) % 32, (i * 13) % 32, 1, 1); } }),
    };
    // ---- a comida, o banho e os treinos (valem para a casa, o CT e as lojas)
    function comer(nomeK, saudavel, enche) {
      const d = dd(); d.fome = Math.max(0, (d.fome || 0) - (enche || 1)); d.comidas = (d.comidas || 0) + 1; d.comeuDia = d.dia;
      try { if (saudavel) { d.comeuSaudavelDia = d.dia; Espectros.mover('saudavel', 2, 'comeu na cidade grande'); } else if (saudavel === 0) Espectros.mover('saudavel', -2, 'refeição pesada'); } catch (e) { /* ok */ }
      try { api.tickHorario(0.5 / api.H_POR_S); } catch (e) { passar(0.5); }
      return avisoCard(t(TX.comeu, (TX[nomeK] ? T(TX[nomeK]) : nomeK).replace(/ \(.*\)$/, '')));   /* (8.0.6) nomeK pode ser o nome já traduzido (o prato do refeitório do CT) */
    }
    async function cardapio(lista) {
      const r = await card({ tit: t(TX.comerQ, dd().fakes | 0), ops: lista.map(([k, p]) => ({ t: T(TX[k]), sub: t(TX.fakes, p) })).concat([{ t: T(TX.cancelar) }]) });
      if (r < 0 || r >= lista.length) return; const [k, p, sd] = lista[r]; if (!pagar(p)) return semGrana(); await comer(k, sd, 1);
    }
    // (8.0.24, pedido do Herick) o carinho no Grão: uma vez por dia (a primeira vez de todas ainda conta que ele se acostumou com a casa)
    async function carinhoGrao() {
      const m = mt(), d = dd(), GP = M.casaPar && M.casaPar.grao; if (!M.gato) return;
      if (m.graoCarinho === d.dia) { const G = M.gato; if (G && !G.pulo && G.y < 0.25 && G.estado !== 'dorme') G.yaw = Math.atan2(-(S().jog.z - G.z), S().jog.x - G.x); return avisoCard(T(TX.graoJa)); }
      const ok = GP ? await GP.carinho() : true; if (!ok) return;
      m.graoCarinho = d.dia; try { api.Amizade.somar('lucia', 1); } catch (e) { /* nada */ } gravar();
      if (!m.graoVisto) { m.graoVisto = 1; gravar(); await avisoCard(T(TX.graoOk)); }
    }
    // (8.0.24, pedido do Herick) o banho no CT: o chuveiro livre, a cena no boxe (ctVida.banhoJog); ocupados, avisa
    async function banhoCT(e) {
      let r = null; try { r = M.ctV && M.ctV.banhoJog ? await M.ctV.banhoJog(e) : null; } catch (e) { console.warn('[Metrópole] banho no CT:', e); r = null; }
      if (r === 'ocupado') return avisoCard(T(M.ctV._V && M.ctV._V.est && M.ctV._V.est.filter((q) => q.tipo === 'banho').length > 1 ? TX.chuvOcup : TX.chuvOcup1));
      if (!r) return banho();
      dd().precisaBanho = false; gravar(); await avisoCard(T(TX.banhoOk));
    }
    async function banho() { await api.preto(true, 300); dd().precisaBanho = false; await api.esperar(500);   /* (8.0.48, pedido do Herick) o banho não pula mais 15 min: dentro do lugar só conta o tempo que ele fica lá, como na cidadezinha */ await api.preto(false, 300); await avisoCard(T(TX.banhoOk)); }
    const NOME_AT = { passe: 'tPasse', finalizacao: 'tChute', cruzamento: 'tCruz', forca: 'tForca', resistencia: 'tRes', velocidade: 'tVel' };
    // (8.0.2) o = { k, h }: a academia do CT é de graça, mas rende menos (k) e demora mais (h horas) que a academia da cidade
    async function treinar(attr, extra, o) {
      const d = dd(), m = mt(); if (m.treinoCont !== d.dia) { m.treinoCont = d.dia; m.treinos = 0; }
      if ((m.treinos | 0) >= TREINOS_DIA) return avisoCard(T(TX.treinoMax));
      await api.preto(true, 350);
      let k = 1; try { k = Espectros.efeito('treino', true); } catch (e) { /* ok */ }
      const at = api.atributosJogador(), g = Math.round(GANHO * k * ((o && o.k) || 1) * 100) / 100;
      for (const n of [attr].concat(extra || [])) at[n] = Math.min(10, Math.round(((+at[n] || 5) + (n === attr ? g : g / 2)) * 100) / 100);
      try { PERSONAGEM.atributos = Object.assign({}, at); Espectros.mover('ativo', 2, 'treinou'); if (m.discDia !== d.dia) { m.discDia = d.dia; Espectros.mover('disciplinado', 1.5, 'treinou'); } } catch (e) { /* ok */ }
      m.treinos = (m.treinos | 0) + 1; m.treinoDia = d.dia; d.precisaBanho = true; d.ultFisico = d.ativoDia = d.dia;
      const hT = (o && o.h) || 0.75; try { api.tickHorario(hT / api.H_POR_S); } catch (e) { passar(hT); }
      await api.esperar(600); await api.preto(false, 350); gravar();
      await avisoCard(t(TX.treinoOk, g.toFixed(2), T(TX[NOME_AT[attr]]), m.treinos));
    }
    async function treinoFisico(preco, o) {
      const r = await card({ tit: preco ? t(TX.acadQ, preco) : o ? T(TX.acadCTQ) : T(TX.treinoQ), ops: [{ t: T(TX.tForca) }, { t: T(TX.tRes) }, { t: T(TX.tVel) }, { t: T(TX.cancelar) }] });
      if (r < 0 || r > 2) return; const m = mt(), d = dd(); if (m.treinoCont === d.dia && (m.treinos | 0) >= TREINOS_DIA) return avisoCard(T(TX.treinoMax));
      if (preco && !pagar(preco)) return semGrana(); await treinar(['forca', 'resistencia', 'velocidade'][r], null, o);
    }

    // ---- A CASA (8.0.0, rodada 3): quatro plantas DIFERENTES, cada uma contando em que pé está a carreira dele
    //   0 a casa do clube (quitinete emprestada: caixas da mudança ainda fechadas, a flâmula, a tabela de jogos)
    //   1 o apartamento no centro (banheiro à parte, o janelão com os prédios, o balcão americano, a escrivaninha)
    //   2 a casa com quintal (o quintal de verdade: grama, churrasqueira, golzinho, varal com as camisas)
    //   3 a mini-mansão (a suíte com closet e banheira, o balcão de sucos, os troféus, o fliperama, a piscina)
    const CASA_COR = [{ b: '#b8c8d4', a: '#f0ece0', f: '#5a6a7a', p: ['#c8a070', '#b48c5c'], sofa: '#4a6a8a', col: '#3a6a8a', mad: '#8a6a4a' }, { b: '#d8c8b0', a: '#f6f0e4', f: '#7a5a3a', p: ['#a87850', '#946a44'], sofa: '#8a4a3a', col: '#7a3a3a', mad: '#6a4428' },
      { b: '#a8c4a0', a: '#f4f0e2', f: '#4a6a4a', p: ['#c89a6a', '#b48858'], sofa: '#3a7a5a', col: '#2f6a4a', mad: '#7a5a3a' }, { b: '#2a3448', a: '#f4f0e6', f: '#c9a43a', p: ['#5a4030', '#4a3426'], sofa: '#e8e2d0', col: '#c9a43a', mad: '#2a2a2e' }];
    function construirCasa(A) {
      const k = K(), m = mt(), nv = clamp(m.casa | 0, 0, 3), C = CASAS[nv], cc = CASA_COR[nv], I = info(), uni = (I && I.time && I.time.uni) || ['#c8202e', '#f4f4f0'], u1 = uni[0], u2 = uni[1] || '#f4f4f0';
      const noite = dd().hora >= 18.6 || dd().hora < 5.6, nt = (c, f) => (noite ? k.mistura(c, '#0a1020', f == null ? 0.34 : f) : c), fora = (c) => nt(c, 0.5);
      const B = sala(A, { W: C.W, D: C.D, fundo: noite ? 0x080a10 : 0x0e1218, dist: 7.1 + nv * 0.4, baixo: nt(cc.b), alto: nt(cc.a), friso: nt(cc.f), porta: '#5a3a22', capacho: cc.col, piso: PISO.madeira(nt(cc.p[0]), nt(cc.p[1])) }), { x0, x1, z0, z1 } = B, bx = (w, h, d, c, x, y, z) => B.box(w, h, d, c, x, y, z);
      const dv = (xp, za, zb) => k.divisoria(B, xp, za, zb, { baixo: nt(cc.b), alto: nt(cc.a), friso: nt(cc.f), batente: cc.f }), ceuN = (g, W, H, dia_) => { if (!dia_) for (let i = 0; i < 5; i++) pxl(g, '#f2d860', 4 + i * 9, H - 6 - (i * 5) % 9, 2, 2); pxl(g, dia_ ? '#5a8a4a' : '#16241c', 0, H - 4, W, 4); }, CR = '#c9ced4', LOU = '#f4f4f0';
      // o RECORTE: tira um retângulo de um canto ('NE', 'NO', 'SE', 'SO'), para a planta não ser um retângulo. No norte, o vazio é um bloco escuro
      // com as paredes de dentro pintadas nas faces; no sul (perto da câmera), o piso some, a parede de fora ganha uma capa escura e sobra a parede lateral.
      const ESC = noite ? '#0d1019' : '#161c26', recorte = (canto, w, d) => {
        const ex = canto[1] === 'E' ? 1 : -1, norte = canto[0] === 'N', cx = ex > 0 ? x1 - w / 2 : x0 + w / 2, cz = norte ? z0 + d / 2 : z1 - d / 2, xi = ex > 0 ? x1 - w : x0 + w, zi = norte ? z0 + d : z1 - d, H2 = B.H;
        const lateral = () => { bx(0.07, 1.0, d, nt(cc.b), xi - ex * 0.035, 0, cz); bx(0.07, H2 - 1.0, d, nt(cc.a), xi - ex * 0.035, 1.0, cz); bx(0.09, 0.04, d, nt(cc.f), xi - ex * 0.045, 0.98, cz); bx(0.09, 0.1, d, nt(cc.f), xi - ex * 0.045, 0, cz); };
        if (norte) { bx(w + 0.06, H2 + 0.08, d + 0.06, ESC, cx + ex * 0.03, 0, cz - 0.03); bx(w, 1.0, 0.07, nt(cc.b), cx, 0, zi + 0.035); bx(w, H2 - 1.0, 0.07, nt(cc.a), cx, 1.0, zi + 0.035); bx(w, 0.04, 0.09, nt(cc.f), cx, 0.98, zi + 0.045); bx(w, 0.1, 0.09, nt(cc.f), cx, 0, zi + 0.045); lateral(); }
        else { bx(w + 0.02, 0.03, d + 0.02, ESC, cx + ex * 0.01, 0, cz + 0.01); bx(0.1, H2 + 0.06, d + 0.04, noite ? '#090b12' : '#0f131b', ex > 0 ? x1 - 0.03 : x0 + 0.03, 0, cz + 0.02); bx(0.1, H2, d, noite ? '#090b12' : '#0f131b', xi + ex * 0.06, 0, cz); lateral(); bx(w, 0.12, 0.08, nt(cc.f), cx, 0, zi + 0.04); }
        B.bloq(cx, cz, w + 0.1, d + 0.1); return { xi, zi };
      };
      const lajota = (cx, cz, w, d, a, b2) => k.tapete(B, cx, cz, w, d, (g, W, H) => { pxl(g, a, 0, 0, W, H); for (let i = 0; i < W; i += 8) pxl(g, b2, i, 0, 1, H); for (let j = 0; j < H; j += 8) pxl(g, b2, 0, j, W, 1); }, 16);
      const tap = (cx, cz, w, d, c1, c2) => k.tapete(B, cx, cz, w, d, (g, W, H) => { pxl(g, c1, 0, 0, W, H); pxl(g, c2, 2, 2, W - 4, H - 4); pxl(g, c1, 4, 4, W - 8, H - 8); });
      // ---------- as peças do banheiro
      const vaso = (x, z, f) => { k.bxL(B, x, z, f, 0.06, 0, 0, 0.5, 0.38, 0.4, LOU); k.bxL(B, x, z, f, 0.06, 0, 0.4, 0.46, 0.36, 0.03, '#e0e0dc'); k.bxL(B, x, z, f, -0.22, 0, 0, 0.18, 0.42, 0.84, LOU); k.bxL(B, x, z, f, -0.22, 0, 0.84, 0.2, 0.44, 0.03, '#e0e0dc'); k.bxL(B, x, z, f, -0.2, 0.1, 0.87, 0.05, 0.05, 0.03, CR); k.bloqL(B, x, z, f, 0.72, 0.46); };
      const pia = (x, z, f, larg, cor) => { larg = larg || 0.7; k.bxL(B, x, z, f, 0, 0, 0, 0.44, larg, 0.8, cor || '#f4f0e6'); k.bxL(B, x, z, f, 0.01, 0, 0.8, 0.48, larg + 0.04, 0.04, '#e8e8e4'); k.bxL(B, x, z, f, 0.04, 0, 0.842, 0.26, larg * 0.5, 0.006, '#a8c0cc'); k.bxL(B, x, z, f, -0.14, 0, 0.84, 0.04, 0.04, 0.2, CR); k.bxL(B, x, z, f, -0.08, 0, 1.02, 0.14, 0.04, 0.03, CR);
        k.bxL(B, x, z, f, -0.2, 0, 1.2, 0.02, larg + 0.06, 0.66, '#8a9098'); k.bxL(B, x, z, f, -0.185, 0, 1.23, 0.012, larg, 0.6, '#bfe0f0'); k.bxL(B, x, z, f, 0.1, larg * 0.32, 0.842, 0.07, 0.07, 0.12, '#3fb7b0'); k.bxL(B, x, z, f, 0.223, 0, 0.3, 0.012, 0.02, 0.4, k.escuro(cor || '#f4f0e6')); k.bloqL(B, x, z, f, 0.5, larg + 0.06); };
      const boxe = (cx, cz, w, d, fx, fz) => {                            // o boxe: a base, os perfis, o vidro fosco até meia altura nos lados abertos (o da frente é meia folha: a outra metade é a entrada), o chuveiro na parede (fz: de que lado fica a parede do chuveiro; fx: de que lado fica a parede lateral, 0 = as duas)
        bx(w, 0.05, d, '#e8e8e4', cx, 0, cz); lajota(cx, cz, w - 0.1, d - 0.1, '#d8e8ec', '#a8c0cc'); bx(0.1, 0.012, 0.1, '#8a9098', cx, 0.05, cz);
        const zf = cz - fz * (d / 2 - 0.02), xl = cx - fx * (w / 2 - 0.02);
        for (const sx of [-1, 1]) bx(0.04, 1.95, 0.04, CR, cx + sx * (w / 2 - 0.02), 0, zf); bx(w, 0.04, 0.04, CR, cx, 1.93, zf); bx(w * 0.5, 1.0, 0.02, '#cfe4ec', cx - w * 0.25, 0.05, zf); bx(0.04, 1.0, 0.04, CR, cx, 0.05, zf); B.bloq(cx - w * 0.25, zf, w * 0.5, 0.08);
        if (fx) { bx(0.04, 0.04, d, CR, xl, 1.93, cz); bx(0.02, 1.0, d - 0.08, '#cfe4ec', xl, 0.05, cz); bx(0.04, 1.95, 0.04, CR, xl, 0, cz + fz * (d / 2 - 0.02)); B.bloq(xl, cz, 0.08, d); }
        const zp = cz + fz * (d / 2 - 0.06); bx(0.04, 0.5, 0.04, CR, cx, 1.7, zp); bx(0.2, 0.04, 0.2, CR, cx, 2.14, cz + fz * (d / 2 - 0.2)); bx(0.1, 0.06, 0.06, CR, cx - 0.2, 1.1, zp); bx(0.3, 0.03, 0.1, CR, cx + 0.25, 1.2, zp - fz * 0.01); bx(0.07, 0.16, 0.07, '#e86a9a', cx + 0.18, 1.23, zp - fz * 0.01); bx(0.07, 0.13, 0.07, '#f2c230', cx + 0.3, 1.23, zp - fz * 0.01);
      };
      const toalha = (x, z, ex, cor) => { bx(ex ? 0.6 : 0.03, 0.03, ex ? 0.03 : 0.6, CR, x, 1.3, z); bx(ex ? 0.4 : 0.05, 0.5, ex ? 0.05 : 0.4, cor, x, 0.82, z); };
      const cesto = (x, z) => { k.prisma(B, x, z, 0.2, 0, 0.5, '#c8a878', 8); k.prisma(B, x, z, 0.16, 0.5, 0.56, '#f4f4ec', 8); B.bloq(x, z, 0.4, 0.4); };
      // ---------- as peças da casa
      const caixa = (x, z, y, w) => { w = w || 0.5; bx(w, w * 0.8, w * 0.8, '#b8935a', x, y || 0, z); bx(w + 0.004, 0.05, w * 0.2, '#e8d8a8', x, (y || 0) + w * 0.8 - 0.048, z); bx(w * 0.4, w * 0.3, 0.006, '#f4f4ec', x, (y || 0) + 0.12, z + w * 0.4); };
      const mala = (x, z, cor) => { bx(0.7, 0.46, 0.26, cor, x, 0.04, z); bx(0.72, 0.03, 0.28, k.escuro(cor), x, 0.26, z); bx(0.2, 0.05, 0.04, '#2a2a2e', x, 0.5, z); for (const s of [-1, 1]) bx(0.06, 0.04, 0.06, '#1c1c1f', x + s * 0.28, 0, z); B.bloq(x, z, 0.72, 0.3); };
      const chuteiras = (x, z) => { for (const s of [-1, 1]) { bx(0.1, 0.07, 0.26, '#1c1c1f', x + s * 0.08, 0, z); bx(0.1, 0.07, 0.1, u1, x + s * 0.08, 0.07, z + 0.07); } };
      const banqueta = (x, z, cor) => { k.prisma(B, x, z, 0.17, 0.62, 0.68, cor, 8); k.prisma(B, x, z, 0.03, 0.03, 0.62, '#3a3a40', 6); k.prisma(B, x, z, 0.14, 0, 0.03, '#3a3a40', 8); B.bloq(x, z, 0.3, 0.3); };
      const trofeu = (x, y, z, t2) => { t2 = t2 || 1; bx(0.14 * t2, 0.05 * t2, 0.14 * t2, '#3a3a40', x, y, z); bx(0.05 * t2, 0.14 * t2, 0.05 * t2, '#e8c040', x, y + 0.05 * t2, z); bx(0.16 * t2, 0.12 * t2, 0.12 * t2, '#e8c040', x, y + 0.19 * t2, z); for (const s of [-1, 1]) bx(0.03 * t2, 0.08 * t2, 0.03 * t2, '#e8c040', x + s * 0.1 * t2, y + 0.21 * t2, z); };
      const camisa = (x, y, z, ex, c1, c2) => { bx(ex ? 0.4 : 0.03, 0.42, ex ? 0.03 : 0.4, c1, x, y, z); bx(ex ? 0.14 : 0.034, 0.42, ex ? 0.034 : 0.14, c2, x, y, z); bx(ex ? 0.6 : 0.03, 0.14, ex ? 0.03 : 0.6, c1, x, y + 0.28, z); };   // uma camisa do clube (pendurada ou no quadro)
      const mesinha = (x, z, w, d, cor) => { bx(w, 0.05, d, cor, x, 0.34, z); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(0.05, 0.34, 0.05, k.escuro(cor), x + a * (w / 2 - 0.05), 0, z + c * (d / 2 - 0.05)); B.bloq(x, z, w, d); };
      const console2 = (x, z, mxz) => { bx(0.24, 0.08, 0.34, '#f4f4ec', x, 0.48, z); bx(0.25, 0.02, 0.08, '#2a64b8', x, 0.51, z); bx(0.02, 0.02, 0.02, '#5af27a', x - 0.12, 0.5, z + 0.1); bx(0.09, 0.04, 0.15, '#2a64b8', x - 0.02, 0.48, z + 0.34); if (mxz) { bx(0.1, 0.04, 0.16, '#c8352b', mxz[0], 0.39, mxz[1]); for (const e of [-1, 1]) bx(0.04, 0.05, 0.04, '#1c1c1f', mxz[0], 0.4, mxz[1] + e * 0.06); } };   // (o segundo controle fica na mesinha de centro)
      const forma = (g, pts, cor) => { g.fillStyle = cor; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }, ct = claro(u1) ? '#1c1c1f' : '#f4f4ec', u2v = u2.toLowerCase() === u1.toLowerCase() ? ct : u2;
      const flamula = (g, W, H) => { g.clearRect(0, 0, W, H); pxl(g, '#8a5a2b', 0, 0, W, 3); forma(g, [[1, 2], [W - 1, 2], [W - 1, H * 0.62], [W / 2, H - 1], [1, H * 0.62]], '#1c1c1f'); forma(g, [[3, 3], [W - 3, 3], [W - 3, H * 0.6], [W / 2, H - 4], [3, H * 0.6]], u1); forma(g, [[W * 0.36, 3], [W * 0.64, 3], [W * 0.64, H * 0.74], [W / 2, H - 4], [W * 0.36, H * 0.74]], u2v); pxl(g, '#f2c230', Math.floor(W / 2) - 2, Math.floor(H * 0.3), 4, 4); };
      const escudo = (g, W, H) => { g.clearRect(0, 0, W, H); forma(g, [[1, 1], [W - 1, 1], [W - 1, H * 0.55], [W / 2, H - 1], [1, H * 0.55]], '#1c1c1f'); forma(g, [[3, 3], [W - 3, 3], [W - 3, H * 0.53], [W / 2, H - 4], [3, H * 0.53]], u1); forma(g, [[3, 3], [W / 2, 3], [W / 2, H - 4], [3, H * 0.53]], u2v); pxl(g, '#f2c230', Math.floor(W / 2) - 3, Math.floor(H * 0.2), 6, 6); pxl(g, '#1c1c1f', Math.floor(W / 2) - 1, Math.floor(H * 0.2) + 2, 2, 2); };
      const camisaQ = (g, W, H) => { const f = claro(u1) ? '#2a3448' : '#f4f4ec', cx = W / 2; pxl(g, f, 0, 0, W, H); forma(g, [[cx - 9, 5], [cx + 9, 5], [cx + 15, 9], [cx + 12, 15], [cx + 8, 13], [cx + 8, H - 5], [cx - 8, H - 5], [cx - 8, 13], [cx - 12, 15], [cx - 15, 9]], '#1c1c1f'); forma(g, [[cx - 8, 6], [cx + 8, 6], [cx + 13, 9], [cx + 11, 13], [cx + 7, 11], [cx + 7, H - 6], [cx - 7, H - 6], [cx - 7, 11], [cx - 11, 13], [cx - 13, 9]], u1); pxl(g, u2v, cx - 8, H - 9, 16, 2); pxl(g, u2v, cx - 13, 9, 3, 3); pxl(g, u2v, cx + 10, 9, 3, 3); pxl(g, u2v, cx - 3, 6, 6, 2); pxl(g, f, cx - 2, 5, 4, 2); };
      const tabela = (g, W, H) => { pxl(g, '#f4f4ec', 0, 0, W, H); pxl(g, u1, 0, 0, W, 6); for (let j = 0; j < 5; j++) { pxl(g, '#c8ccd4', 3, 10 + j * 5, W - 6, 1); pxl(g, j < 2 ? '#4f9a3f' : '#9aa0a8', W - 8, 8 + j * 5, 4, 3); pxl(g, '#3a3a40', 4, 8 + j * 5, 10 + (j * 5) % 9, 2); } };
      const campo = (g, W, H) => { pxl(g, '#4f9a3f', 0, 0, W, H); pxl(g, '#f4f4f0', 2, 2, W - 4, 1); pxl(g, '#f4f4f0', 2, H - 3, W - 4, 1); pxl(g, '#f4f4f0', 2, 2, 1, H - 4); pxl(g, '#f4f4f0', W - 3, 2, 1, H - 4); pxl(g, '#f4f4f0', Math.floor(W / 2), 2, 1, H - 4); pxl(g, '#f4f4f0', Math.floor(W / 2) - 3, Math.floor(H / 2) - 3, 7, 1); pxl(g, '#f4f4f0', Math.floor(W / 2) - 3, Math.floor(H / 2) + 3, 7, 1); for (const [a, b2] of [[0.25, 0.3], [0.3, 0.7], [0.7, 0.4], [0.62, 0.75]]) pxl(g, '#f2c230', Math.floor(W * a), Math.floor(H * b2), 2, 2); };   // a lousa tática
      const predios = (g, W, H, dia_, tarde) => { const c = dia_ ? ['#8a98a8', '#a8b4c0', '#6a7a8c'] : tarde ? ['#6a4a5a', '#8a5a5a', '#4a3a4a'] : ['#1a2434', '#243044', '#141c2a']; for (let i = 0; i < 7; i++) { const w2 = Math.floor(W / 7), h2 = Math.floor(H * (0.3 + ((i * 37) % 50) / 100)); pxl(g, c[i % 3], i * w2, H - h2, w2 - 1, h2); for (let y = H - h2 + 3; y < H - 2; y += 5) for (let x = i * w2 + 2; x < (i + 1) * w2 - 3; x += 4) pxl(g, dia_ ? '#d8e4ee' : ((x + y + i) % 3 ? '#f2d860' : '#2a3442'), x, y, 2, 2); } };
      // (8.0.17, pedido do Herick: "não tenho animação deitado em casa") Dormir: ele deita do lado dele da cama (o outro lado é de quem mora junto),
      //   de costas, a raiz no pé da cama; um instante deitado e a tela escurece. Acorda de pé do lado da cama.
      const poseDormir = (A, m, r) => { r.rotation.z = Math.PI / 2; r.position.y = 0.48 + 0.09; m.pernaE.rotation.z = m.pernaD.rotation.z = 0; usarJoelhos(m, 0, 0); m.corpo.rotation.z = 0; for (const b2 of [m.bracoE, m.bracoD]) { b2.rotation.z = 0.06; b2.rotation.x = 0; usarCotovelo(b2, 0, 0); } if (m.cabecaLigada) usarCabeca(m, 0); };
      const dormir = async () => {
        const r = await card({ tit: T(TX.cama), txt: T(TX.avancarQ), ops: [{ t: T(TX.dormir), pri: true }, { t: T(TX.cancelar) }] }); if (r !== 0) return;
        const s = S(), J = s.jog, cb = B.R.mtCamaJog, antes = { x: J.x, z: J.z, yaw: J.yaw, modo: s.modo };
        if (J && cb) {
          s.modo = 'cena'; J.rota = null; J.andando = false; J.correndo = false;
          await api.preto(true, 280);
          J.x = cb.x; J.z = cb.z; J.yaw = J.yawAlvo = SUL; J.sentado = true; J.assento = 0.5; J.poseFn = poseDormir;
          if (!cb.cob && s.dentro && s.dentro.grupo) { const G = new api.Geo(), cor = cb.cor || '#e8e0cc'; const W = cb.w || 1.1; G.box(W, 0.48, 0.7, cor, 0, 0, -0.4); G.box(W, 0.45, 0.8, cor, 0, 0, 0.3); G.box(W + 0.02, 0.05, 0.16, '#f4f2ec', 0, 0.47, -0.68); cb.cob = G.malha(api.MAT); cb.cob.position.set(cb.xc != null ? cb.xc : cb.x, 0.48, cb.z - 0.65); s.dentro.grupo.add(cb.cob); }   // (8.0.17, revisão) coberto como o par (casaPar.js cobertor)
          if (cb.cob) cb.cob.visible = true;
          await api.preto(false, 320); await api.esperar(1500);
        }
        await api.preto(true, 500); dormirAgora();
        if (cb && cb.cob) cb.cob.visible = false;
        if (J && cb) { J.poseFn = null; J.sentado = false; J.assento = 0; if (J.m && J.m.raiz) J.m.raiz.rotation.z = 0; J.x = antes.x; J.z = antes.z; J.yaw = J.yawAlvo = antes.yaw; s.modo = antes.modo; }   // (8.0.45, defeito visto pelo Herick: "ao dormir em casa não dá para andar") ele voltava para 'livre' aqui, e quem chamou (acao) só devolve o direcional de quem ainda está em 'cena': a tela ficava sem o direcional
        await api.esperar(400); await api.preto(false, 500);
      };
      const geladeira = () => (M.casaV ? M.casaV.geladeira() : lanche()), banhoCasa = () => (M.casaV ? M.casaV.banho('chuveiro') : banho()), camaCasa = () => (M.casaV ? M.casaV.cama(dormir) : dormir());   // (8.0.50) a casa com vida (casaVida.js); sem o arquivo, o de antes
      const lanche = async () => { const d = dd(); d.fome = Math.max(0, (d.fome || 0) - 0.5); d.comeuDia = d.dia; /* (8.0.48) o lanche não pula mais o relógio */ await avisoCard(T(TX.comeuCasa)); };
      const quarto = (bxc, larg, criadoDx) => { camaXZ = [bxc + larg * 0.22, z0 + 1.3]; B.R.mtCamaJog = { x: bxc - larg * 0.22, z: z0 + 2.2, cor: cc.col, xc: bxc - larg / 4 - 0.05, w: Math.min(1.3, larg / 2 + 0.1) }; camaCob = { x: bxc + larg / 4 + 0.05, w: Math.min(1.3, larg / 2 + 0.1) }; k.cama(B, { x: bxc, z: z0 + 1.2, w: larg, l: 2.0, colcha: cc.col, madeira: cc.mad, trav: [{ dx: -larg * 0.25, cor: '#f2f2ee', w: larg * 0.38 }, { dx: larg * 0.25, cor: '#f2f2ee', w: larg * 0.38 }] }); k.criado(B, bxc - criadoDx, z0 + 0.3, cc.mad); k.criado(B, bxc + criadoDx, z0 + 0.3, cc.mad); k.abajur(B, bxc - criadoDx, z0 + 0.3, 0.55, '#f2d890'); bx(0.12, 0.16, 0.08, '#2a2a2e', bxc + criadoDx, 0.55, z0 + 0.3); bx(0.1, 0.1, 0.006, '#5af27a', bxc + criadoDx, 0.58, z0 + 0.342); B.ac(bxc + larg / 2 + 0.5, z0 + 1.9, 1.3, TX.cama, camaCasa); };   // (8.0.17) mtCamaJog: o lado dele da cama (a raiz no pé)
      const sofaL = (o) => { const ls = k.sofa(B, o), fx = Math.round(Math.cos(o.f)), fz = -Math.round(Math.sin(o.f)); for (const q of ls) B.sentar(q.x, q.z, fx, fz, 0.46, 'sofa'); };
      const cadeiras = (mx, mz, L) => { for (const [dx, dz, f, fx, fz] of L) { k.cadeira(B, mx + dx, mz + dz, f, cc.mad); B.sentar(mx + dx, mz + dz, fx, fz, 0.5); } };
      const muro = (xa, xb, zN) => { const w = xb - xa, xc = (xa + xb) / 2, zm = zN == null ? z0 : zN; bx(w, 2.7, 0.05, fora('#ece6d8'), xc, 0, zm + 0.03); bx(0.05, 2.7, B.D, fora('#ece6d8'), x1 - 0.03, 0, 0); bx(w, 0.1, 0.12, fora('#b8553a'), xc, 2.6, zm + 0.06); bx(0.12, 0.1, B.D, fora('#b8553a'), x1 - 0.06, 2.6, 0); if (noite) { bx(0.3, 0.1, 0.1, '#fff2b0', xc, 2.2, zm + 0.1); bx(0.06, 0.3, 0.06, '#3a3a40', xc, 2.3, zm + 0.08); } for (let x = xa + 0.4; x < xb - 0.2; x += 0.9) bx(0.6, 0.5 + ((x * 7) % 3) * 0.14, 0.2, fora('#3f8a3a'), x, 0, zm + 0.16); for (let z = zm + 1.6; z < z1 - 0.3; z += 1.1) bx(0.2, 0.46 + ((z * 5 + 9) % 3) * 0.14, 0.7, fora('#3f8a3a'), x1 - 0.16, 0, z); };   // o muro do quintal (branco, com a fiada de tijolo e a cerca-viva)
      const tvCasa = (...a) => (B.R.mtTV = k.televisao(...a));   // (8.0.34) a tela da TV da sala fica guardada (a cena da convocação passa o programa nela: selecaoMetro.js)
      let parXZ = null, gatoXZ = null, camaXZ = null, camaCob = null, CV = null; const nTrof = M.casaV ? M.casaV.nTrofeus() : 3;   // (8.0.50) CV: os pontos da casa (casaVida.js); nTrof: a estante mostra os troféus que ele tem de verdade   // (8.0.12) camaXZ: o lado da cama de quem mora junto (a rotina da casa: casaPar.js)
      if (nv === 0) {
        // ======== 0 · A CASA DO CLUBE: uma quitinete emprestada, com cara de quem acabou de chegar
        const xq = x0 + 3.6; dv(xq, z0 + 3.0, z0 + 4.0); quarto(x0 + 1.8, 1.5, 1.12);
        k.guardaRoupa(B, x0 + 0.33, z0 + 3.5, LESTE, 1.2, 0.58, 1.9, '#9aa4ae'); mala(x0 + 2.0, z0 + 2.75, '#2a64b8'); tap(x0 + 2.1, z0 + 3.7, 1.4, 0.8, cc.col, cc.a);
        k.quadro(B, 'N', x0 + 1.8, 1.75, 0.6, 0.9, flamula, { ppm: 40 });
        // o banheirinho no canto (a mureta, o boxe, o vaso e a pia)
        const zb = z1 - 1.8; lajota(x0 + 1.4, z1 - 0.9, 2.8, 1.75, '#e4ecee', '#b4c4cc'); bx(1.45, 1.25, 0.08, cc.b, x0 + 0.725, 0, zb); bx(1.5, 0.04, 0.12, cc.f, x0 + 0.75, 1.25, zb); B.bloq(x0 + 0.725, zb, 1.46, 0.1);
        boxe(x0 + 0.55, z1 - 0.6, 1.0, 1.0, -1, 1); vaso(x0 + 1.35, z1 - 0.42, NORTE); bx(0.08, 1.95, 0.8, nt(cc.b), x0 + 2.8, 0, zb + 0.5); bx(0.12, 0.04, 0.84, cc.f, x0 + 2.8, 1.95, zb + 0.5); B.bloq(x0 + 2.8, zb + 0.5, 0.1, 0.82); pia(x0 + 2.55, zb + 0.5, OESTE, 0.56); toalha(x0 + 0.07, zb + 0.35, false, u1);   // (a pia tem a sua meia-parede, onde fica o espelho)
        B.ac(x0 + 0.95, zb + 0.55, 1.0, TX.banho, banhoCasa);
        // a cozinha pequena, a mesa de dois, o sofá e a TV
        k.cozinha(B, xq + 0.4, xq + 2.8, { base: '#dfe4e8', tampo: '#5a6068', fogao: xq + 1.0, pia: xq + 2.2 }); k.geladeira(B, xq + 3.3, '#f4f4ec', 1.5); B.ac(xq + 3.3, z0 + 1.1, 1.1, TX.geladeira, geladeira);
        recorte('NE', 1.7, 1.5); const mx = x1 - 0.95, mz = z0 + 2.4; k.mesaRedonda(B, mx, mz, 0.42, '#b8a07a'); cadeiras(mx, mz, [[-0.72, 0, LESTE, 1, 0], [0, 0.72, NORTE, 0, -1]]); bx(0.16, 0.1, 0.16, '#f2c230', mx, 0.74, mz);
        const sx0 = 1.9; sofaL({ x: sx0, z: z1 - 2.1, f: LESTE, len: 2.0, cor: cc.sofa, lugares: 2 }); tvCasa(B, x1 - 0.26, z1 - 2.1, OESTE, { rack: 1.2, corRack: '#9aa4ae', tipo: 'crt' }); tap((sx0 + x1 - 0.26) / 2, z1 - 2.1, 1.3, 1.9, '#8a98a8', '#c8d0d8');   // (8.0.12) o sofá em x fixo, longe da porta (com a casa maior, xq + 2,2 caía em cima da entrada)
        k.quadro(B, 'Dl', z0 + 1.7, 1.6, 0.7, 0.9, tabela, { moldura: '#3a3a40', ppm: 40, xp: xq }); k.quadro(B, 'L', z0 + 3.6, 1.7, 0.6, 0.7, escudo, { ppm: 40 });
        caixa(x1 - 0.45, z1 - 0.45, 0, 0.6); caixa(x1 - 0.45, z1 - 0.45, 0.48, 0.5); caixa(x1 - 1.1, z1 - 0.4, 0, 0.5); B.bloq(x1 - 0.75, z1 - 0.45, 1.3, 0.6); caixa(x0 + 0.4, z0 + 2.5, 0, 0.5); B.bloq(x0 + 0.4, z0 + 2.5, 0.5, 0.42);
        chuteiras(0.95, z1 - 0.35); k.bola(B, 1.4, 0.24, z1 - 0.4, 0.12); k.janela(B, 'L', z0 + 2.4, 1.0, { vista: ceuN, cortina: '#8a98a8', h: 0.9, y0: 1.25 }); k.luz(B, 0xfff0d8, 0.5, 9, xq + 2.4, 2.4, 0); parXZ = [xq + 1.7, z0 + 1.25]; gatoXZ = [xq + 0.5, z0 + 2.2];
        CV = { nv, trofeu: { x: x1 - 0.95, z: z1 - 1.05, olho: [x1 - 0.6, 0.6, z1 - 0.45], fx: 0, fz: -1, lx: -1 }, guarda: { x: x0 + 1.0, z: z0 + 3.5, fx: 1 }, tv: { x: (1.9 + x1 - 0.26) / 2, z: z1 - 1.25 }, festa: { x: x1 - 0.95, z: z0 + 2.4 }, chuveiro: { x: x0 + 0.55, z: z1 - 0.6 }, sala: { x: (1.9 + x1 - 0.26) / 2, z: z1 - 2.1 }, caixas: [[x1 - 1.1, z1 - 0.4, 0.42], [x0 + 0.4, z0 + 2.5, 0.42]] };   // (8.0.50) os pontos da casa para o casaVida.js (a estante: na quitinete, os troféus ainda na caixa da mudança)
      } else if (nv === 1) {
        // ======== 1 · O APARTAMENTO NO CENTRO: banheiro à parte, o janelão, o balcão americano
        const xb = x0 + 1.7, xq = -0.9; dv(xb, -0.7, 0.2); dv(xq, -0.2, 0.8); const zSO = recorte('SO', 1.7, 2.6).zi;   // (8.0.12) zSO: onde o recorte começa (a lajota do banheiro vai até ele)
        lajota((x0 + xb) / 2 - 0.02, (z0 + zSO) / 2, 1.56, zSO - z0 - 0.1, '#e8eef0', '#b8c8d0'); boxe((x0 + xb) / 2, z0 + 0.62, 1.5, 1.1, 0, -1); vaso(x0 + 0.34, z0 + 1.9, LESTE); pia(x0 + 0.26, -0.2, LESTE, 0.8); toalha(xb - 0.1, -1.3, false, u1); cesto(xb - 0.35, 0.55); tap((x0 + xb) / 2 + 0.3, z0 + 1.55, 0.8, 0.5, '#3fb7b0', '#e8eef0');
        B.ac((x0 + xb) / 2, z0 + 1.55, 1.0, TX.banho, banhoCasa);
        quarto((xb + xq) / 2, 1.5, 1.02); k.guardaRoupa(B, xb + 0.36, 1.9, LESTE, 1.2, 0.58, 2.0, '#8a6a4a'); tap((xb + xq) / 2, z0 + 3.0, 1.6, 0.9, cc.col, cc.a);
        k.mesa(B, xq - 0.36, 2.2, 0.6, 1.2, '#8a6a4a'); bx(0.24, 0.015, 0.34, '#3a3a40', xq - 0.36, 0.74, 2.2); bx(0.02, 0.22, 0.34, '#3a3a40', xq - 0.26, 0.755, 2.2); bx(0.006, 0.18, 0.3, '#7ab8e8', xq - 0.272, 0.775, 2.2); bx(0.14, 0.1, 0.1, '#e8742a', xq - 0.4, 0.74, 2.65); cadeiras(xq - 0.95, 2.2, [[0, 0, LESTE, 1, 0]]);
        k.quadro(B, 'N', (xb + xq) / 2, 1.8, 0.9, 0.5, campo, { moldura: '#3a3a40', ppm: 40 }); k.quadro(B, 'Do', 2.2, 1.6, 0.7, 0.5, tabela, { moldura: '#3a3a40', ppm: 40, xp: xq }); k.bola(B, xb + 0.5, 0.24, z1 - 0.5, 0.12); bx(0.5, 0.3, 0.36, '#2a64b8', xb + 1.2, 0, z1 - 0.45); bx(0.3, 0.06, 0.04, '#1c1c1f', xb + 1.2, 0.3, z1 - 0.45); B.bloq(xb + 1.2, z1 - 0.45, 0.5, 0.4);   // a bola e a bolsa de treino
        // a sala: a cozinha com o balcão americano, a mesa de quatro sob o janelão, o sofá de três e a TV
        k.cozinha(B, xq + 0.4, xq + 2.9, { base: '#f0e8d8', tampo: '#3a3a40', fogao: xq + 1.0, pia: xq + 2.3 }); k.geladeira(B, xq + 3.35, '#c9ced4'); B.ac(xq + 3.35, z0 + 1.1, 1.1, TX.geladeira, geladeira);
        const ix = xq + 1.6, iz = z0 + 2.05; bx(1.9, 0.9, 0.5, '#f0e8d8', ix, 0, iz); bx(2.0, 0.05, 0.62, '#3a3a40', ix, 0.9, iz); B.bloq(ix, iz, 2.0, 0.62); for (const s of [-1, 1]) banqueta(ix + s * 0.5, iz + 0.6, '#c8352b'); bx(0.24, 0.1, 0.24, '#f2c230', ix + 0.55, 0.95, iz); bx(0.1, 0.1, 0.1, '#e8742a', ix + 0.55, 1.05, iz); bx(0.1, 0.22, 0.1, '#3fb7b0', ix - 0.6, 0.95, iz);
        k.janela(B, 'N', x1 - 1.6, 2.4, { vista: predios, cortina: '#c8d0d8', moldura: '#f2f2ee', h: 1.1 });
        const mx = x1 - 1.6, mz = z0 + 1.5; k.mesa(B, mx, mz, 1.4, 0.8, '#8a6a4a'); cadeiras(mx, mz, [[-1.0, 0, LESTE, 1, 0], [1.0, 0, OESTE, -1, 0], [-0.35, 0.68, NORTE, 0, -1], [0.35, 0.68, NORTE, 0, -1]]); bx(0.12, 0.2, 0.12, '#f4f4ec', mx, 0.74, mz); bx(0.2, 0.14, 0.2, '#4f8a3a', mx, 0.94, mz);
        sofaL({ x: xq + 2.3, z: z1 - 2.1, f: LESTE, len: 2.6, cor: cc.sofa, lugares: 3, almofadas: [{ b: -0.8, cor: '#f2c230' }, { b: 0.8, cor: '#f4f4ec' }] }); mesinha(xq + 3.7, z1 - 2.1, 0.6, 1.0, '#8a6a4a'); tap(xq + 3.7, z1 - 2.1, 2.0, 2.4, '#8a4a3a', '#e8d8c0');
        tvCasa(B, x1 - 0.26, z1 - 2.1, OESTE, { rack: 1.8, corRack: '#5a3a22' }); console2(x1 - 0.3, z1 - 2.75, [xq + 3.7, z1 - 2.4]);
        bx(0.3, 1.9, 1.5, '#7a5a3a', xq + 0.21, 0, z0 + 2.3 + 0.0); for (const [y, n, cs] of [[0.35, 8, ['#c8352b', '#2a64b8', '#f2c230', '#1f7a4d']], [0.9, 7, ['#7a4fb0', '#e8742a', '#f4f4ec']], [1.45, 6, ['#2a64b8', '#f2c230']]]) { bx(0.32, 0.03, 1.5, '#5a3a22', xq + 0.22, y - 0.03, z0 + 2.3); k.fileiraLivros(B, xq + 0.28, y, z0 + 1.62, 'z', n, cs, 0.2, 1.3); } B.bloq(xq + 0.21, z0 + 2.3, 0.34, 1.52); if (nTrof > 0) trofeu(xq + 0.28, 1.9, z0 + 2.3, 1.1);
        k.quadro(B, 'L', z0 + 2.6, 1.7, 0.9, 1.0, camisaQ, { moldura: '#c9a43a', ppm: 40 });   // a camisa emoldurada
        k.planta(B, x1 - 0.4, z1 - 0.5, 1.2); k.planta(B, xq + 0.4, z1 - 0.45, 0.9); chuteiras(0.95, z1 - 0.35); k.luz(B, 0xfff0d8, 0.5, 10, xq + 3.2, 2.4, 0); parXZ = [xq + 1.6, z0 + 1.25]; gatoXZ = [x1 - 0.5, -0.1, -1];
        CV = { nv, trofeu: { x: xq + 0.8, z: z0 + 2.3, olho: [xq + 0.25, 1.2, z0 + 2.3], fx: 1, fz: 0, lz: 1 }, guarda: { x: xb + 1.0, z: 1.9, fx: 1 }, tv: { x: (xq + 2.3 + x1 - 0.26) / 2, z: z1 - 1.0 }, festa: { x: x1 - 1.6, z: z0 + 1.5 }, chuveiro: { x: (x0 + xb) / 2, z: z0 + 0.62 }, sala: { x: (xq + 2.3 + x1 - 0.26) / 2, z: z1 - 2.1 }, balcao: { x: xq + 1.6, z: z0 + 2.05 }, janela: { x: x1 - 1.6, z: z0 + 0.9 } };   // (8.0.50)
      } else if (nv === 2) {
        // ======== 2 · A CASA COM QUINTAL: os cômodos e, a leste, o quintal de verdade
        const xb = x0 + 1.9, xq = -1.2, xy = x1 - 3.2; dv(xb, 0.8, 1.7); dv(xq, -0.2, 0.8); dv(xy, -1.2, 1.2);
        lajota((x0 + xb) / 2 - 0.02, 0, 1.76, B.D - 0.1, '#e4eee8', '#a8c4b4'); boxe((x0 + xb) / 2, z0 + 0.66, 1.7, 1.2, 0, -1); vaso(x0 + 0.34, z0 + 2.1, LESTE); pia(x0 + 0.26, 0.1, LESTE, 0.9, '#e8e2d2'); toalha(xb - 0.1, -1.0, false, u1); toalha(xb - 0.1, -1.7, false, u2); cesto(xb - 0.4, z1 - 0.5); tap((x0 + xb) / 2, z0 + 1.7, 1.0, 0.5, '#4f9a3f', '#e4eee8'); k.planta(B, x0 + 0.32, z1 - 0.45, 1.0);
        B.ac((x0 + xb) / 2, z0 + 1.65, 1.0, TX.banho, banhoCasa);
        quarto((xb + xq) / 2, 1.6, 1.12); k.guardaRoupa(B, xb + 0.36, -0.5, LESTE, 1.5, 0.58, 2.0, '#7a5a3a'); tap((xb + xq) / 2, z0 + 3.1, 2.0, 1.0, cc.col, cc.a);
        k.mesa(B, xq - 0.36, 2.6, 0.6, 1.3, '#7a5a3a'); bx(0.24, 0.015, 0.34, '#3a3a40', xq - 0.36, 0.74, 2.6); bx(0.02, 0.22, 0.34, '#3a3a40', xq - 0.26, 0.755, 2.6); bx(0.006, 0.18, 0.3, '#7ab8e8', xq - 0.272, 0.775, 2.6); cadeiras(xq - 0.95, 2.6, [[0, 0, LESTE, 1, 0]]);
        bx(0.2, 0.04, 1.3, '#7a5a3a', xq - 0.16, 1.5, 2.6); for (let i = 0; i < Math.min(3, nTrof); i++) trofeu(xq - 0.16, 1.54, 2.2 + i * 0.4, 0.9); k.quadro(B, 'N', (xb + xq) / 2, 1.8, 1.0, 0.55, campo, { moldura: '#3a3a40', ppm: 40 }); k.bola(B, xq - 0.35, 0.24, z1 - 0.35, 0.12); chuteiras(xq - 0.85, z1 - 0.35); k.janela(B, 'O', 1.9, 1.0, { vista: ceuN, h: 0.8, y0: 1.3 });
        { const tx = (xb + xq) / 2 - 0.5, tz = z1 - 1.5; tap(tx, tz, 1.7, 0.7, '#3a6a8a', '#5a8aaa'); for (const s2 of [-1, 1]) { bx(0.3, 0.1, 0.1, '#3a3a40', tx + 0.55, 0, tz + 0.75 + s2 * 0.0 + (s2 > 0 ? 0.18 : 0)); for (const e of [-1, 1]) bx(0.08, 0.16, 0.16, '#1c1c1f', tx + 0.55 + e * 0.15, 0, tz + 0.75 + (s2 > 0 ? 0.18 : 0)); } k.prisma(B, tx - 0.6, tz + 0.75, 0.2, 0.0, 0.12, '#c8352b', 8); k.prisma(B, tx - 0.6, tz + 0.75, 0.3, 0.12, 0.44, '#d8483a', 8); k.prisma(B, tx - 0.6, tz + 0.75, 0.2, 0.44, 0.56, '#e05a4a', 8); B.bloq(tx - 0.6, tz + 0.75, 0.56, 0.56); }   // o cantinho de treino: o colchonete, os halteres e a bola de pilates
        // a sala: a cozinha, a mesa de quatro, o pebolim, o sofá de três de frente para a TV
        k.cozinha(B, xq + 0.4, xq + 3.0, { base: '#e8e2d2', tampo: '#4a4a50', fogao: xq + 1.0, pia: xq + 2.4 }); k.geladeira(B, xq + 3.45, '#f4f4ec'); B.ac(xq + 3.45, z0 + 1.1, 1.1, TX.geladeira, geladeira);
        const mx = xq + 3.3, mz = z0 + 2.0; k.mesa(B, mx, mz, 1.3, 0.8, '#8a5a2b'); cadeiras(mx, mz, [[-0.95, 0, LESTE, 1, 0], [0.95, 0, OESTE, -1, 0], [-0.3, 0.68, NORTE, 0, -1], [0.3, 0.68, NORTE, 0, -1]]); bx(0.3, 0.08, 0.3, '#b8935a', mx, 0.74, mz); for (const [dx, c] of [[-0.07, '#e8742a'], [0.07, '#c8352b'], [0, '#f2c230']]) bx(0.1, 0.1, 0.1, c, mx + dx, 0.8, mz + dx * 0.6);
        { const px = xq + 2.0, pz = -0.15; bx(1.3, 0.16, 0.74, '#5a3a22', px, 0.74, pz); bx(1.2, 0.02, 0.64, '#4f9a3f', px, 0.9, pz); for (const [dx, dz] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) bx(0.07, 0.74, 0.07, '#3a2a1a', px + dx, 0, pz + dz); for (let i = 0; i < 4; i++) { bx(0.02, 0.02, 0.9, CR, px - 0.45 + i * 0.3, 0.98, pz); for (const s of [-1, 0, 1]) bx(0.05, 0.1, 0.05, i % 2 ? u1 : '#2a64b8', px - 0.45 + i * 0.3, 0.9, pz + s * 0.2); bx(0.05, 0.05, 0.08, '#1c1c1f', px - 0.45 + i * 0.3, 0.965, pz + (i % 2 ? 0.49 : -0.49)); } B.bloq(px, pz, 1.32, 0.76); }
        sofaL({ x: xq + 2.3, z: z1 - 1.7, f: LESTE, len: 2.6, cor: cc.sofa, lugares: 3, almofadas: [{ b: -0.8, cor: '#f2c230' }, { b: 0.8, cor: u1 }] }); mesinha(xq + 3.45, z1 - 1.7, 0.5, 1.0, '#8a5a2b'); tap(xq + 3.45, z1 - 1.7, 1.6, 2.4, '#3a7a5a', '#e8e2c8');
        tvCasa(B, xy - 0.28, z1 - 1.7, OESTE, { rack: 1.8, corRack: '#5a3a22' }); console2(xy - 0.32, z1 - 2.35, [xq + 3.45, z1 - 2.0]);
        bx(0.3, 1.5, 1.4, '#7a5a3a', xq + 0.21, 0, z0 + 2.4); for (const [y, n, cs] of [[0.35, 8, ['#c8352b', '#2a64b8', '#f2c230', '#1f7a4d']], [0.9, 7, ['#7a4fb0', '#e8742a', '#f4f4ec']]]) { bx(0.32, 0.03, 1.4, '#5a3a22', xq + 0.22, y - 0.03, z0 + 2.4); k.fileiraLivros(B, xq + 0.28, y, z0 + 1.76, 'z', n, cs, 0.2, 1.2); } B.bloq(xq + 0.21, z0 + 2.4, 0.34, 1.42); k.planta(B, xq + 0.28, z0 + 2.4, 0.5, '#b5552e'); k.planta(B, xq + 0.4, z1 - 0.45, 1.0);
        k.quadro(B, 'Do', z1 - 1.7, 1.8, 0.6, 0.9, flamula, { ppm: 40, xp: xy });
        // o quintal: a grama, o muro com a cerca-viva, a churrasqueira, a mesa de fora, o varal com as camisas, o golzinho
        const qx = (xy + x1) / 2, zN = recorte('NE', x1 - xy - 0.05, 2.2).zi; k.tapete(B, qx + 0.03, (zN + z1) / 2, x1 - xy - 0.12, z1 - zN - 0.1, (g, W, H) => { pxl(g, fora('#5aa848'), 0, 0, W, H); for (let i = 0; i < 90; i++) pxl(g, fora(i % 2 ? '#4f9a3f' : '#6ab858'), (i * 37) % W, (i * 53) % H, 1, 2); }, 12); muro(xy + 0.06, x1, zN);
        bx(1.0, 0.9, 0.7, '#b8553a', x1 - 0.62, 0, zN + 0.6); bx(0.9, 0.04, 0.6, '#3a3a40', x1 - 0.62, 0.9, zN + 0.6); for (let i = 0; i < 4; i++) bx(0.02, 0.02, 0.56, CR, x1 - 0.92 + i * 0.2, 0.96, zN + 0.6); bx(1.0, 0.5, 0.7, '#b8553a', x1 - 0.62, 1.5, zN + 0.6); bx(0.4, 0.9, 0.4, '#a8482f', x1 - 0.62, 2.0, zN + 0.6); for (const s of [-1, 1]) bx(0.1, 0.56, 0.7, '#b8553a', x1 - 0.62 + s * 0.45, 0.94, zN + 0.6); bx(0.2, 0.06, 0.1, '#8a4a2a', x1 - 0.7, 0.97, zN + 0.6); B.bloq(x1 - 0.62, zN + 0.6, 1.02, 0.72);
        k.mesaRedonda(B, xy + 1.7, zN + 1.7, 0.45, '#e8e2d2'); banqueta(xy + 1.7, zN + 2.45, '#8a5a2b'); banqueta(xy + 0.95, zN + 1.7, '#8a5a2b'); bx(0.06, 1.5, 0.06, '#8a5a2b', xy + 1.7, 0.74, zN + 1.7); bx(1.3, 0.06, 1.3, u1, xy + 1.7, 2.2, zN + 1.7); bx(0.5, 0.062, 1.3, claro(u1) === claro(u2) ? ct : u2, xy + 1.7, 2.2, zN + 1.7);
        for (const zz of [0.2, 2.2]) { bx(0.06, 1.9, 0.06, '#8a9098', x1 - 0.5, 0, zz); bx(0.4, 0.04, 0.04, '#8a9098', x1 - 0.5, 1.86, zz); } bx(0.012, 0.012, 2.0, '#f4f4ec', x1 - 0.5, 1.84, 1.2); camisa(x1 - 0.5, 1.26, 0.7, false, u1, u2); camisa(x1 - 0.5, 1.26, 1.25, false, u2, u1); bx(0.03, 0.34, 0.3, '#2a3a4a', x1 - 0.5, 1.48, 1.8); B.bloq(x1 - 0.5, 1.2, 0.2, 2.1);
        { const gx = qx - 0.1, gz = z1 - 0.5; for (const s of [-1, 1]) bx(0.06, 1.0, 0.06, '#f4f4f0', gx + s * 0.8, 0, gz); bx(1.66, 0.06, 0.06, '#f4f4f0', gx, 1.0, gz); for (let i = 0; i <= 8; i++) bx(0.02, 0.96, 0.02, '#e8ecf0', gx - 0.8 + i * 0.2, 0.02, gz + 0.3); for (let j = 1; j <= 4; j++) bx(1.6, 0.02, 0.02, '#e8ecf0', gx, j * 0.22, gz + 0.3); for (const s of [-1, 1]) { bx(0.03, 0.03, 0.3, '#f4f4f0', gx + s * 0.8, 0.98, gz + 0.15); bx(0.03, 0.03, 0.3, '#f4f4f0', gx + s * 0.8, 0, gz + 0.15); } B.bloq(gx, gz + 0.1, 1.7, 0.5); k.bola(B, gx - 0.3, 0.24, gz - 1.3, 0.12); for (let i = 0; i < 3; i++) bx(0.12, 0.16, 0.12, '#e8742a', gx - 0.5 + i * 0.5, 0, gz - 2.2); }
        // (9.3.0) o canto vazio do quintal: o presente que ele escolheu na visita do presidente (m.quintalPres: 0 o banco de reservas antigo, 1 a rede, 2 o refletor do estádio velho)
        const lq = k.luz(B, 0xfff4e0, 0.35, 8, qx, 2.4, 1), pqx = xy + 0.42, pqz = 2.35, qp = m.quintalPres;
        if (qp === 0) { bx(0.62, 0.1, 2.1, '#8a9098', pqx + 0.08, 0, pqz); for (const s of [-1, 0, 1]) { bx(0.42, 0.08, 0.5, s ? u1 : u2v, pqx + 0.08, 0.38, pqz + s * 0.62); bx(0.08, 0.56, 0.5, s ? u1 : u2v, pqx - 0.14, 0.44, pqz + s * 0.62); bx(0.1, 0.3, 0.1, '#5a5e66', pqx + 0.08, 0.1, pqz + s * 0.62); B.sentar(pqx + 0.12, pqz + s * 0.62, 1, 0, 0.46, 'cadeira'); } for (const s of [-1, 1]) bx(0.5, 1.9, 0.05, '#cfe4ec', pqx + 0.02, 0.1, pqz + s * 1.02); bx(0.8, 0.06, 2.12, '#e8e8e4', pqx + 0.1, 2.0, pqz); bx(0.04, 0.16, 2.12, u1, pqx + 0.5, 1.94, pqz); B.bloq(pqx, pqz, 0.6, 2.1); }
        else if (qp === 1) { for (const s of [-1, 1]) { bx(0.12, 1.5, 0.12, '#7a5a3a', pqx + 0.1, 0, pqz + s * 1.12); bx(0.5, 0.08, 0.14, '#5a3a22', pqx + 0.1, 0, pqz + s * 1.12); for (const e of [-1, 0, 1]) bx(0.025, 0.025, 0.3, '#f4f0e2', pqx + 0.1 + e * 0.12, 1.06, pqz + s * 0.98); } for (let i = 0; i < 9; i++) { const q = (i - 4) / 4; bx(0.66, 0.05, 0.235, i % 2 ? u2v : u1, pqx + 0.1, 0.44 + q * q * 0.6, pqz + q * 0.86); for (const e of [-1, 1]) bx(0.05, 0.16, 0.235, i % 2 ? u1 : u2v, pqx + 0.1 + e * 0.33, 0.44 + q * q * 0.6, pqz + q * 0.86); } bx(0.34, 0.12, 0.28, '#f4f4ec', pqx + 0.1, 0.86, pqz - 0.66); B.sentar(pqx + 0.2, pqz, 1, 0, 0.5, 'sofa'); B.bloq(pqx + 0.06, pqz, 0.66, 2.3); }
        else if (qp === 2) {
          const rx = xy + 0.38, rz = 3.0; bx(0.56, 0.16, 0.56, '#8a8f98', rx, 0, rz); bx(0.16, 2.2, 0.16, '#6a7078', rx, 0.16, rz); for (let i = 0; i < 5; i++) bx(0.24, 0.03, 0.03, '#4a4e56', rx, 0.5 + i * 0.36, rz + 0.1); bx(0.12, 0.62, 1.1, '#3a3e46', rx + 0.08, 2.0, rz); for (const y of [2.06, 2.34]) for (const s of [-1, 0, 1]) bx(0.08, 0.22, 0.28, '#d8dce0', rx + 0.16, y, rz + s * 0.35); bx(0.14, 0.24, 0.12, u1, rx + 0.12, 0.9, rz); B.bloq(rx, rz, 0.56, 0.56);
          const G2 = new api.Geo(); for (const y of [2.08, 2.36]) for (const s of [-1, 0, 1]) G2.box(0.03, 0.18, 0.24, '#fff6d0', rx + 0.215, y, rz + s * 0.35); const mt2 = api.guardar(new THREE.MeshBasicMaterial({ color: 0xfff6d0 })), lam = G2.malha(mt2); B.grupo.add(lam); const acende = (on) => { lam.visible = on; lq.intensity = on ? 0.75 : 0.35; lq.color.setHex(on ? 0xfffbe8 : 0xfff4e0); }; acende(m.reflOn !== false); B.R.mtRefl = acende;
          B.ac(rx + 0.3, rz - 0.1, 1.0, TX.refl, async () => { m.reflOn = m.reflOn === false; acende(m.reflOn); try { api.som && api.som('clique'); } catch (e) { /* sem som */ } gravar(); });
        }
        k.planta(B, xy + 0.4, z1 - 0.5, 1.3); k.luz(B, 0xfff0d8, 0.5, 11, xq + 2.4, 2.4, 0); parXZ = [xq + 1.7, z0 + 1.25]; gatoXZ = [xy - 0.5, z1 - 0.45, -1];
        CV = { nv, trofeu: { x: xq - 0.75, z: 2.0, olho: [xq - 0.2, 1.6, 2.6], fx: -1, fz: 0, lz: 1 }, guarda: { x: xb + 1.0, z: -0.5, fx: 1 }, tv: { x: (xq + 2.3 + xy - 0.28) / 2, z: z1 - 0.75 }, festa: { x: xq + 3.3, z: z0 + 2.0 }, chuveiro: { x: (x0 + xb) / 2, z: z0 + 0.66 }, sala: { x: (xq + 2.3 + xy - 0.28) / 2, z: z1 - 1.7 }, quintal: { x: qx, z: (zN + z1) / 2, churr: [x1 - 0.62, zN + 0.6], mesa: [xy + 1.7, zN + 1.7], gol: [qx - 0.1, z1 - 0.5] } };   // (8.0.50)
      } else {
        // ======== 3 · A MINI-MANSÃO: a suíte com closet e banheira, a sala grande, o balcão de sucos, os troféus, a piscina
        const xb = x0 + 2.4, xq = -1.2, xp = x1 - 4.0, GD = '#c9a43a', PT = '#2a2a2e'; dv(xb, 1.0, 1.9); dv(xq, -0.2, 0.8); dv(xp, -1.4, 1.4); const zB = recorte('NO', 2.4, 2.4).zi;
        lajota((x0 + xb) / 2 - 0.02, (zB + z1) / 2, 2.26, z1 - zB - 0.1, '#f0ece4', '#c8bca0'); { const tx = (x0 + xb) / 2, tz = zB + 0.62; bx(2.0, 0.44, 0.95, LOU, tx, 0, tz); bx(1.8, 0.02, 0.75, '#7ac8ec', tx, 0.44, tz); for (const e of [-1, 1]) { bx(2.04, 0.16, 0.1, LOU, tx, 0.44, tz + e * 0.44); bx(0.1, 0.16, 0.8, LOU, tx + e * 0.97, 0.44, tz); } bx(0.3, 0.02, 0.3, '#f4f4f4', tx + 0.3, 0.462, tz + 0.1); bx(0.2, 0.02, 0.16, '#f4f4f4', tx - 0.2, 0.462, tz - 0.15); bx(0.06, 0.2, 0.06, GD, tx - 0.8, 0.6, tz - 0.3); bx(0.2, 0.04, 0.06, GD, tx - 0.72, 0.78, tz - 0.3); for (let i = 0; i < 3; i++) bx(0.08, 0.14 + i * 0.03, 0.08, ['#e86a9a', '#f2c230', '#3fb7b0'][i], tx + 0.6 + i * 0.12, 0.6, tz - 0.34); B.bloq(tx, tz, 2.04, 1.0); B.ac(tx, tz + 1.0, 1.0, TX.banho, () => (M.casaV ? M.casaV.banho('banheira') : banho())); }
        vaso(x0 + 0.34, 2.0, LESTE); pia(x0 + 0.26, 0.0, LESTE, 0.72, PT); pia(x0 + 0.26, 0.82, LESTE, 0.72, PT); k.janela(B, 'O', 3.3, 1.0, { vista: ceuN, h: 0.8, y0: 1.3, moldura: GD }); toalha(xb - 0.1, -0.7, false, u1); toalha(xb - 0.1, 0.0, false, '#f4f4ec'); cesto(xb - 0.4, z1 - 0.5); tap((x0 + xb) / 2, zB + 1.75, 1.3, 0.6, GD, '#f0ece4'); k.planta(B, x0 + 0.35, z1 - 0.5, 1.3);
        const sc = (xb + xq) / 2; quarto(sc, 1.9, 1.32); bx(1.6, 0.42, 0.5, '#e8e2d0', sc, 0, z0 + 2.55); bx(1.5, 0.04, 0.44, GD, sc, 0.42, z0 + 2.55); B.bloq(sc, z0 + 2.55, 1.6, 0.5); tap(sc, z0 + 3.6, 3.0, 1.3, '#2a3448', GD);
        k.guardaRoupa(B, xb + 0.36, -0.6, LESTE, 1.9, 0.6, 2.2, PT, GD); k.quadro(B, 'N', sc, 1.85, 1.2, 0.6, campo, { moldura: GD, ppm: 40 });
        // o closet (sul da suíte): a arara com as roupas e as camisas do clube, a sapateira, a penteadeira com o espelho
        { const ax = xb + 0.32; for (const zz of [2.4, 4.3]) bx(0.05, 1.7, 0.05, CR, ax, 0, zz); bx(0.04, 0.04, 1.94, CR, ax, 1.68, 3.35); const RP = [u1, '#f4f4ec', '#2a3a4a', u2, '#7a4fb0', u1, '#3a3a40', '#e8742a']; RP.forEach((c, i) => { bx(0.36, 0.6 + (i % 3) * 0.12, 0.08, c, ax, 1.62 - 0.6 - (i % 3) * 0.12, 2.6 + i * 0.22); }); B.bloq(ax, 3.35, 0.4, 2.0);
          bx(0.05, 1.0, 1.3, PT, xq - 0.08, 0, 3.7); for (let r = 0; r < 3; r++) { bx(0.36, 0.03, 1.3, GD, xq - 0.24, 0.02 + r * 0.33, 3.7); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) bx(0.24, 0.08, 0.09, ['#f4f4ec', '#c8352b', '#3a3a40', '#2a64b8'][(i + r) % 4], xq - 0.26, 0.05 + r * 0.33, 3.22 + i * 0.32 + e * 0.055); } B.bloq(xq - 0.23, 3.7, 0.38, 1.32); tap(sc + 0.6, 3.3, 1.6, 1.6, GD, '#e8e2d0'); k.prisma(B, sc + 0.6, 3.3, 0.26, 0, 0.36, '#e8e2d0', 8); B.bloq(sc + 0.6, 3.3, 0.5, 0.5);   // a sapateira (os pares nas prateleiras), o tapete e o pufe do closet
          k.mesa(B, xq - 0.36, 2.0, 0.6, 1.2, PT); bx(0.03, 0.8, 0.9, GD, xq - 0.09, 0.78, 2.0); bx(0.012, 0.7, 0.8, '#bfe0f0', xq - 0.106, 0.83, 2.0); for (let i = 0; i < 3; i++) bx(0.07, 0.12 + i * 0.03, 0.07, ['#e86a9a', '#f2c230', '#3fb7b0'][i], xq - 0.4, 0.74, 1.7 + i * 0.14); banqueta(xq - 0.95, 2.0, '#e8e2d0'); }
        // a sala: a cozinha escura com a ilha, a mesa de seis, o sofá em L de frente para a TV grande
        k.cozinha(B, xq + 0.4, xq + 3.4, { base: PT, tampo: GD, fogao: xq + 1.0, pia: xq + 2.6, armario: '#3a4458' }); k.geladeira(B, xq + 3.9, '#c9ced4', 1.9); bx(0.012, 1.86, 0.02, '#8a9098', xq + 3.9, 0.02, z0 + 0.64); B.ac(xq + 3.9, z0 + 1.1, 1.1, TX.geladeira, geladeira);
        const ix = xq + 2.1, iz = z0 + 2.1; /* a ilha é o balcão de sucos: a fruteira, o liquidificador e as banquetas */ bx(1.9, 0.9, 0.6, PT, ix, 0, iz); bx(2.0, 0.05, 0.72, GD, ix, 0.9, iz); B.bloq(ix, iz, 2.0, 0.72); for (const s of [-1, 0, 1]) banqueta(ix + s * 0.6, iz + 0.66, '#e8e2d0'); bx(0.3, 0.1, 0.3, '#f4f4ec', ix - 0.6, 0.95, iz); for (const [dx, c] of [[-0.07, '#e8742a'], [0.07, '#c8352b'], [0, '#f2c230']]) bx(0.1, 0.1, 0.1, c, ix - 0.6 + dx, 1.02, iz + dx * 0.5); bx(0.14, 0.26, 0.14, '#9ad8f0', ix + 0.6, 0.95, iz); bx(0.16, 0.06, 0.16, PT, ix + 0.6, 1.21, iz);   // a fruteira e o liquidificador
        const mx = xp - 1.6, mz = z0 + 3.7; k.mesa(B, mx, mz, 0.9, 1.9, '#5a4030'); cadeiras(mx, mz, [[-0.7, -0.6, LESTE, 1, 0], [-0.7, 0, LESTE, 1, 0], [-0.7, 0.6, LESTE, 1, 0], [0.7, -0.6, OESTE, -1, 0], [0.7, 0, OESTE, -1, 0], [0.7, 0.6, OESTE, -1, 0]]); bx(0.14, 0.24, 0.14, GD, mx, 0.74, mz); bx(0.24, 0.16, 0.24, '#4f8a3a', mx, 0.98, mz);
        // (o lustre) e a estante de troféus iluminada na parede norte
        bx(0.05, 0.56, 0.05, GD, mx, 2.14, mz); for (const e of [0, 1]) bx(e ? 0.08 : 0.9, 0.05, e ? 0.9 : 0.08, GD, mx, 2.1, mz); for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) bx(0.16, 0.2, 0.16, '#fff8d0', mx + dx * 0.4, 1.9, mz + dz * 0.4);
        { const tx = xp - 0.75; bx(1.34, 1.36, 0.05, PT, tx, 0.9, z0 + 0.05); for (const e of [-1, 1]) bx(0.05, 1.36, 0.3, PT, tx + e * 0.67, 0.9, z0 + 0.17); for (let r = 0; r < 2; r++) { bx(1.3, 0.04, 0.3, GD, tx, 0.96 + r * 0.62, z0 + 0.17); for (let i = 0; i < 3; i++) if (r * 3 + i < nTrof) trofeu(tx - 0.4 + i * 0.4, 1.0 + r * 0.62, z0 + 0.2, r ? 1.3 : 1.5); } bx(1.3, 0.04, 0.3, '#fff2b0', tx, 2.22, z0 + 0.17); }
        sofaL({ x: xq + 2.5, z: z1 - 1.9, f: LESTE, len: 2.6, cor: cc.sofa, lugares: 3, almofadas: [{ b: -0.8, cor: GD }, { b: 0.8, cor: '#2a3448' }] }); sofaL({ x: xq + 3.2, z: z1 - 3.61, f: SUL, len: 2.1, cor: cc.sofa, lugares: 2, almofadas: [{ b: 0.6, cor: GD }] });
        mesinha(xq + 4.0, z1 - 1.9, 0.7, 1.1, PT); bx(0.2, 0.04, 0.3, GD, xq + 4.0, 0.39, z1 - 1.9); tap(xq + 3.9, z1 - 2.1, 3.0, 3.2, '#2a3448', GD);
        tvCasa(B, xp - 0.3, z1 - 1.9, OESTE, { rack: 2.2, corRack: PT }); console2(xp - 0.34, z1 - 2.7, [xq + 4.0, z1 - 2.25]); bx(0.46, 0.03, 2.24, GD, xp - 0.3, 0.48, z1 - 1.9); for (const s of [-1, 1]) bx(0.2, 0.9, 0.2, PT, xp - 0.28, 0, z1 - 1.9 + s * 1.35);
        // o fliperama
        { const fx2 = xq + 0.42, fz2 = 1.7; bx(0.7, 1.7, 0.7, '#7a4fb0', fx2, 0, fz2); bx(0.04, 0.4, 0.5, '#3fb7b0', fx2 + 0.36, 1.1, fz2); bx(0.3, 0.06, 0.6, '#1c1c1f', fx2 + 0.42, 0.9, fz2); bx(0.05, 0.1, 0.05, '#c8352b', fx2 + 0.46, 0.96, fz2 - 0.15); for (let i = 0; i < 2; i++) bx(0.06, 0.03, 0.06, i ? '#f2c230' : '#5af27a', fx2 + 0.46, 0.96, fz2 + 0.08 + i * 0.12); bx(0.72, 0.2, 0.72, '#f2c230', fx2, 1.7, fz2); B.bloq(fx2 + 0.1, fz2, 0.9, 0.72); }
        k.quadro(B, 'Do', z1 - 1.9, 1.95, 0.7, 1.0, flamula, { ppm: 40, xp }); k.planta(B, xq + 0.45, z1 - 0.5, 1.3); k.planta(B, xp - 0.45, z1 - 0.5, 1.2); chuteiras(0.95, z1 - 0.35);
        // a área da piscina: o deque, a piscina, as espreguiçadeiras, o guarda-sol, as palmeiras
        const qx = (xp + x1) / 2, alm = !claro(u1) ? u1 : !claro(u2) ? u2 : '#2a64b8'; lajota(qx + 0.03, 0, x1 - xp - 0.12, B.D - 0.1, fora('#e8dcc0'), fora('#c8b890')); muro(xp + 0.06, x1);
        { const px = x1 - 1.55, pz = -0.9, pw = 2.3, pd = 4.6; bx(pw + 0.3, 0.1, pd + 0.3, '#f4f0e6', px, 0, pz); k.tapete(B, px, pz, pw, pd, (g, W, H) => { pxl(g, fora('#3fb0e8'), 0, 0, W, H); for (let i = 0; i < 60; i++) pxl(g, fora(i % 2 ? '#7ad0f4' : '#2a98d4'), (i * 29) % W, (i * 41) % H, 3, 1); }, 12).y = 0.104; B.bloq(px, pz, pw + 0.3, pd + 0.3);
          { const mA = new THREE.Mesh(B.guardar(new THREE.PlaneGeometry(pw, pd)), B.guardar(new THREE.MeshLambertMaterial({ color: 0x3fb0e8 }))); mA.rotation.x = -Math.PI / 2; mA.position.set(px, 0.112, pz); mA.visible = false; mA.userData.agua = { tipo: 'piscina', soGfx: true }; B.grupo.add(mA); }   // (8.1.11) a água de verdade: só aparece nos modos Bonito e O melhor (graficos.js)
          for (const s of [-1, 1]) { bx(0.05, 0.8, 0.05, CR, px - pw / 2 + 0.06, 0.1, pz + s * 0.24); bx(0.34, 0.05, 0.05, CR, px - pw / 2 - 0.08, 0.88, pz + s * 0.24); bx(0.05, 0.8, 0.05, CR, px - pw / 2 - 0.24, 0.1, pz + s * 0.24); } for (let j = 0; j < 2; j++) bx(0.05, 0.04, 0.48, CR, px - pw / 2 + 0.06, 0.2 + j * 0.24, pz); /* a escada, no meio da borda de dentro, à vista; (8.0.53, pedido do Herick) a bola parada no meio da água saiu */ bx(0.5, 0.08, 0.5, '#f2c230', px - 0.4, 0.1, pz + 1.2); bx(0.3, 0.082, 0.3, '#3fb0e8', px - 0.4, 0.1, pz + 1.2); }
        { const lx = xp + 1.15; for (const zz of [2.7, 3.7]) { bx(1.5, 0.16, 0.56, '#8a6a4a', lx, 0.12, zz); bx(0.4, 0.32, 0.56, '#8a6a4a', lx - 0.62, 0.2, zz); bx(1.0, 0.04, 0.5, alm, lx + 0.2, 0.28, zz); bx(0.36, 0.04, 0.5, alm, lx - 0.6, 0.52, zz); for (const s of [-1, 1]) bx(0.06, 0.12, 0.5, '#5a4030', lx + s * 0.6, 0, zz); B.bloq(lx, zz, 1.5, 0.58); } bx(0.06, 2.2, 0.06, '#8a5a2b', lx + 1.15, 0, 3.2); bx(1.5, 0.06, 1.5, alm, lx + 0.9, 2.2, 3.2); bx(0.5, 0.062, 1.5, '#f4f4ec', lx + 0.9, 2.2, 3.2); bx(0.06, 0.06, 0.3, '#8a5a2b', lx + 1.02, 2.14, 3.2); bx(0.4, 0.3, 0.4, '#e8e2d0', lx + 1.15, 0, 3.2); bx(0.14, 0.16, 0.14, '#f2a040', lx + 1.24, 0.3, 3.3); B.bloq(lx + 1.15, 3.2, 0.4, 0.4); }
        for (const [px2, pz2] of [[xp + 1.05, z0 + 1.0], [x1 - 1.0, z1 - 0.7]]) { k.prisma(B, px2, pz2, 0.24, 0, 0.4, '#e8e2d0', 8); bx(0.1, 1.5, 0.1, '#8a6a3a', px2, 0.4, pz2); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) bx(dx ? 0.7 : 0.2, 0.06, dz ? 0.7 : 0.2, '#3f8a3a', px2 + dx * 0.38, 1.86, pz2 + dz * 0.38); bx(0.24, 0.14, 0.24, '#4f9a3f', px2, 1.9, pz2); B.bloq(px2, pz2, 0.5, 0.5); }
        k.luz(B, 0xfff0d8, 0.5, 12, xq + 3.0, 2.4, 0); k.luz(B, 0xfff4e0, 0.4, 9, qx, 2.4, 0); k.luz(B, 0xfff0d8, 0.3, 7, sc, 2.4, 0.5); parXZ = [xq + 1.9, z0 + 1.3]; gatoXZ = [xq + 0.45, z0 + 3.9];
        CV = { nv, trofeu: { x: xp - 0.75, z: z0 + 1.0, olho: [xp - 0.75, 1.5, z0 + 0.2], fx: 0, fz: 1, lx: 1 }, guarda: { x: xb + 1.0, z: -0.6, fx: 1 }, tv: { x: (xq + 2.5 + xp - 0.3) / 2, z: z1 - 0.95 }, festa: { x: xp - 1.6, z: z0 + 3.7 }, banheira: { x: (x0 + xb) / 2, z: zB + 0.62, w: 2.0, d: 0.95 }, piscina: { x: x1 - 1.55, z: -0.9, w: 2.3, d: 4.6 }, sala: { x: xq + 3.9, z: z1 - 2.1 } };   // (8.0.50)
      }
      if (gatoXZ) B.R.mtGatoXZ = gatoXZ;   // (8.0.57) o canto do bicho adotado (eventosRua.js: cantoBicho) fica perto do lugar reservado para gato
      if (parCasa() && parCasa().id === 'lucia' && gatoXZ) { const [gx, gz] = gatoXZ, pl = (gatoXZ[2] || 1) * 0.5; k.prisma(B, gx, gz, 0.3, 0, 0.06, '#e86a9a', 10); k.prisma(B, gx, gz, 0.23, 0.005, 0.075, '#f4c8d8', 10); bx(0.2, 0.05, 0.2, '#3fb7b0', gx + pl, 0, gz + 0.1); bx(0.14, 0.02, 0.14, '#8a5a2b', gx + pl, 0.05, gz + 0.1); /* o potinho fica do lado livre: o terceiro número do lugar do gato */ B.R.mtGato = { x: gx, z: gz, guardar: B.guardar, pote: { x: gx + pl, z: gz + 0.1 }, lado: gatoXZ[2] || 1 }; }   // (8.0.24) o carinho virou alvo que anda com ele (casaPar.js: o Grão tem vida própria)
      const par = parEmCasa(); if (par && parXZ) B.npc({ id: 'mtPar', par, x: parXZ[0], z: parXZ[1], yaw: SUL, nome: par.nome, voz: (par.vis ? !par.fem : NPC_HOMEM[par.id]) ? 3 : 0, txt: () => t(TX.parFalar, par.nome), fn: M.casaPar ? null : falarPar });
      B.R.mtCasaPar = { coz: parXZ, cama: camaXZ, nv, colcha: cc.col, cobX: camaCob ? camaCob.x : null, cobW: camaCob ? camaCob.w : null };
      if (M.fam && CV) { try { M.fam.montarCasa(B, CV); } catch (e) { console.warn('[Metrópole] berço:', e); } } if (M.fil) { try { M.fil.montarCasa(B); } catch (e) { console.warn('[Metrópole] quarto dos filhos:', e); } }   // (8.0.58) o berço de balanço perto da cama (familia.js)
      if (M.casaV && CV) { try { M.casaV.montar(B, CV); } catch (e) { console.warn('[Metrópole] casa com vida:', e); } }   // (8.0.50) os troféus, o guarda-roupa, a TV, a festa, a banheira e a piscina   // (8.0.12) os cantos da rotina de quem mora junto (casaPar.js): a cozinha (o lugar de sempre) e a cama
      return pronto(B);
    }
    async function falarPar() {
      if (M.visita && M.bar) return M.bar.falarVisita();                   // (8.1.10)
      if (M.casaV && M.lugar === 'mtCasa') { await M.casaV.conversar(); return; }   // (8.0.50, pedido do Herick) a conversa com resposta: carinhosa, neutra ou grossa, e os corações
      const pc0 = parCasa(); if (pc0 && M.falasPar) { const ln = M.falasPar.conversar(pc0.id, { voltou: M.casaPar && M.casaPar.voltou ? M.casaPar.voltou() : null }); if (ln) { await api.fala('mtPar', ln); try { Dialogo.esconder(); } catch (e) { /* nada */ } return; } }   // (8.0.15) as 30 falas de cada um (falasPar.js)
      const d = dd(), I = info(), jogo = I && I.jogo && I.jogo.dia === d.dia, c = jogo ? 'j' : d.hora < 12 ? 'm' : d.hora >= 18 ? 'n' : 'x';
      const L = FALAS_PAR.filter(([q]) => q === c || q === 'x'), m = mt(); let k = pk(L)[1]; if (k === m.ultPar && L.length > 1) k = L.find(([, x]) => x !== k)[1]; m.ultPar = k;
      await api.fala('mtPar', t(k)); try { Dialogo.esconder(); } catch (e) { /* nada */ }
    }

    // ---- O CT DO CLUBE (8.0.2): 8 plantas = 4 portes (0 o mais simples, 3 o mais robusto) x 2 formas. O porte vem da divisão (Série B: 0 ou 1,
    //   Série A: 2 ou 3) e da semente do clube; a forma decide o espelho e os cantos recortados (o contorno nunca é um retângulo: 2 ou 3 cantos
    //   saem, como nas casas). O CONTEÚDO é o mesmo em todas: o salão de treino com o portão do CAMPO (o treino de verdade, no treinoCT.js),
    //   a academia do CT (de graça, mas mais lenta e rende menos que a da cidade), o vestiário com o chuveiro, o refeitório por conta do clube,
    //   a sala de estar, a estante de troféus e o escudo. O porte muda o tamanho e a fartura (mais aparelhos, mais mesas, maca, banheira de gelo).
    //   Coordenadas da planta (antes do espelho): x > 1 é o salão; −1 < x < 1 o corredor da entrada (a porta no sul, x = 0); x < −1 as salas
    //   (academia no noroeste, vestiário no norte, refeitório no sudoeste, estar no sul), ligadas pelo corredor de dentro (−1,2 < z < 1,2).
    //   Os aparelhos ficam sempre fora dos 4 quadrados de canto (rw x rd): qualquer canto pode sair sem cortar nada.
    function ctPlanta() {
      const I = info(), sd = semDe('ct|' + ((I && I.k) || 'x'));
      if (M.ctForcar) return { t: clamp(M.ctForcar.t | 0, 0, 3), f: M.ctForcar.f ? 1 : 0 };   // (para os testes)
      return { t: (I && (I.div === 'A' || I.fora || mt().ctA === I.k) ? 2 : 0) + (sd % 2),   /* (9.8.0) ctA: o clube que caiu continua com o CT que tinha */ f: Math.floor(sd / 2) % 2 };
    }
    async function cardapioCT(porte) {
      const lista = PRATOS_CT.slice(0, 2 + Math.min(2, porte));
      const r = await card({ tit: T(TX.ctComerQ), ops: lista.map(([k]) => ({ t: T(TX[k]), sub: T(TX.gratis) })).concat([{ t: T(TX.cancelar) }]) });
      if (r < 0 || r >= lista.length) return; const [k, , sd] = lista[r]; await comer(k, sd, 1);
    }
    async function campoCT() {
      let mod = null; try { mod = await Fases.carregar('treinoCT'); } catch (e) { console.warn('[Metrópole] treinoCT.js não veio:', e); }
      if (!mod || !mod.criar) return avisoCard(T(TX.ctSemCampo));
      const fundoCT = () => { const R = S().dentro; if (R && R.nome === 'mtCT' && typeof scene !== 'undefined') { scene.background = new THREE.Color(R.fundo); if (scene.fog) { scene.fog.near = 200; scene.fog.far = 400; } } };
      if (!M.ctCampo) M.ctCampo = mod.criar({ api, card, avisoCard, mt, dd, gravar, passar, T: (k) => fx(T(k)), info, SB, Fases, voltou: fundoCT });
      try { await M.ctCampo.menuCampo(); }
      finally { fundoCT(); }   // a partida devolve o céu da cidade: dentro do CT, o fundo escuro da sala volta (o treinoCT chama antes do cartão, aqui é a garantia)
    }
    function construirCT(A) {
      const k = K(), I = info(), tm = (I && I.time) || { uni: ['#c8202e', '#f4f4f0'], sigla: 'CT', nome: 'Clube' }, c1 = tm.uni[0], c2 = tm.uni[1] === c1 ? '#f4f4f0' : (tm.uni[1] || '#f4f4f0');
      const { t: P, f: F } = ctPlanta(), s = F ? -1 : 1, W = 22 + 2 * P, D = 14 + P, rw = 2.6 + 0.3 * P, rd = 2.2 + 0.2 * P;
      const noite = dd().hora >= 18.6 || dd().hora < 5.6, nt = (c, f) => (noite ? k.mistura(c, '#0a1020', f == null ? 0.3 : f) : c);   // à noite as paredes e o piso escurecem (como nas casas)
      const claro = (h) => { const n = parseInt(String(h).slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) > 200; };
      const forte = !claro(c1) ? c1 : !claro(c2) ? c2 : '#2a3448', tope = forte === c1 ? c2 : c1;   // camisa branca: o corpo das muretas, o sofá e as cadeiras usam a cor que aparece
      const PB = nt(k.mistura(forte, '#ffffff', 0.25)), PA = nt('#eef0ee'), FR = nt(c2 === '#f4f4f0' ? k.escuro(forte) : c2);
      const B = sala(A, { W, D, H: 3, fundo: 0x0c1016, dist: 8.2 + P * 0.35, baixo: PB, alto: PA, friso: FR, porta: k.escuro(c1), capacho: c1, piso: PISO.lajota(nt('#c4c8cc'), nt('#aeb2b8')) }), { x0, x1, z0, z1 } = B;
      // x0/x1 são simétricos: na planta, x0 continua sendo o oeste (o espelho só troca o sinal na hora de pôr cada peça)
      const bx = (w, h, d, c, x, y, z) => B.box(w, h, d, c, s * x, y, z), bq = (x, z, w, d) => B.bloq(s * x, z, w, d), fy = (a) => (s > 0 ? a : Math.PI - a);
      const ld = (l) => (s > 0 ? l : l === 'L' ? 'O' : l === 'O' ? 'L' : l), dc = (o) => B.decal(Object.assign({}, o, { x: s * o.x }));
      const L = -1 - 0.42 * (W / 2 - 1), hA = 1.0, gx = (hA + x1 - rw) / 2, gz = z0 + 0.5;   // (8.0.2) o campinho é um retângulo entre a mureta e a faixa leste (fora dos cantos recortados), com o gol no meio
      let emb = null; try { emb = SB() && SB().emblema ? SB().emblema() : null; } catch (e) { emb = null; }
      const escudo = (g, x, y, w, h) => {
        if (emb && typeof desenharEmblema === 'function') { try { desenharEmblema(g, x, y, w, h, emb); return; } catch (e) { /* o escudo simples */ } }
        g.fillStyle = c1; g.beginPath(); g.moveTo(x + 1, y + 1); g.lineTo(x + w - 1, y + 1); g.lineTo(x + w - 1, y + h * 0.55); g.lineTo(x + w / 2, y + h - 1); g.lineTo(x + 1, y + h * 0.55); g.fill();
        g.fillStyle = c2; g.fillRect(x + w * 0.2, y + h * 0.12, w * 0.6, Math.max(1, h * 0.06)); k.texto(g, (tm.sigla || 'CT').slice(0, 3), x + w / 2, y + h * 0.42, Math.max(4, Math.round(h * 0.24)), c2);
      };
      // os nomes de verdade (o elenco e o técnico do clube; os mesmos do treino no campo)
      let cols = ['Dudu', 'Marlon', 'Jota'], tec = tm.tecnico || T('Técnico'), tecAp = null, tecFem = false;
      try { const q = SB() && SB().tecnicoClube ? SB().tecnicoClube() : null; if (q) { tecAp = q.ap; tecFem = !!q.fem; } } catch (e) { /* o boneco de sempre */ }   // (8.0.51, defeito que o Herick mostrou) o técnico do CT era o mesmo boneco em todos os clubes (semente 815, sempre homem); agora é o do clube, igual ao da beira do campo e ao da coletiva
      try { const tt = SB() && SB().timeTreino ? SB().timeTreino() : null, eu = typeof PERSONAGEM !== 'undefined' ? (PERSONAGEM.apelido || PERSONAGEM.nome || '') : ''; if (tt) { const el = (tt.elenco || []).filter((j) => j && j.nome && j.nome !== eu && j.pos !== 'GK'); if (el.length >= 3) cols = [el[1].nome, el[4 % el.length].nome, el[7 % el.length].nome]; if (tt.tecnico && tt.tecnico.nome) tec = tt.tecnico.nome; } } catch (e) { /* os nomes de sempre */ }

      // ---- o CONTORNO: 2 cantos recortados (3 nos portes 1 e 3). No ramo sul a parede de dentro do recorte tem a altura da mureta (não tapa a sala na câmera)
      const ESC = '#141a22', CAPA = '#0f131b', recorte = (canto, w, d) => {
        const ex = (canto[1] === 'E' ? 1 : -1) * s, norte = canto[0] === 'N', cx = ex > 0 ? x1 - w / 2 : x0 + w / 2, cz = norte ? z0 + d / 2 : z1 - d / 2, xi = ex > 0 ? x1 - w : x0 + w, zi = norte ? z0 + d : z1 - d, H2 = B.H;
        const lateral = () => { B.box(0.07, 1.0, d, PB, xi - ex * 0.035, 0, cz); B.box(0.07, H2 - 1.0, d, PA, xi - ex * 0.035, 1.0, cz); B.box(0.09, 0.04, d, FR, xi - ex * 0.045, 0.98, cz); B.box(0.09, 0.1, d, FR, xi - ex * 0.045, 0, cz); };
        if (norte) { B.box(w + 0.06, H2 + 0.08, d + 0.06, ESC, cx + ex * 0.03, 0, cz - 0.03); B.box(w, 1.0, 0.07, PB, cx, 0, zi + 0.035); B.box(w, H2 - 1.0, 0.07, PA, cx, 1.0, zi + 0.035); B.box(w, 0.04, 0.09, FR, cx, 0.98, zi + 0.045); B.box(w, 0.1, 0.09, FR, cx, 0, zi + 0.045); lateral(); }
        else { B.box(w + 0.02, 0.03, d + 0.02, ESC, cx + ex * 0.01, 0, cz + 0.01); B.box(0.1, H2 + 0.06, d + 0.04, CAPA, ex > 0 ? x1 - 0.03 : x0 + 0.03, 0, cz + 0.02); B.box(0.1, 1.18, d, CAPA, xi + ex * 0.06, 0, cz); B.box(0.07, 1.0, d, PB, xi - ex * 0.035, 0, cz); B.box(0.07, 0.18, d, PA, xi - ex * 0.035, 1.0, cz); B.box(0.2, 0.05, d, FR, xi + ex * 0.03, 1.18, cz); B.box(0.09, 0.1, d, FR, xi - ex * 0.045, 0, cz); B.box(w, 0.12, 0.08, FR, cx, 0, zi + 0.04); }
        B.bloq(cx, cz, w + 0.1, d + 0.1);
      };
      const cortes = ['NE'].concat(P % 2 ? ['NO'] : []);   // (8.1.10, pedido do Herick) só os cantos do FUNDO: o do refeitório (sul) virava um paredão preto da altura do teto no meio das muretas
      for (const c of cortes) recorte(c, c === 'NO' ? rw - 0.6 : rw, c === 'NO' ? rd - 0.4 : rd);
      const cortou = (c) => cortes.indexOf(c) >= 0;

      // ---- as MURETAS (meia parede nas cores do clube) com os vãos das portas
      const murX = (x, a, b2) => { if (b2 - a < 0.1) return; bx(0.14, 1.1, b2 - a, forte, x, 0, (a + b2) / 2); bx(0.18, 0.08, b2 - a, tope, x, 1.1, (a + b2) / 2); bq(x, (a + b2) / 2, 0.16, b2 - a); };
      const murZ = (z, a, b2) => { if (b2 - a < 0.1) return; bx(b2 - a, 1.1, 0.14, forte, (a + b2) / 2, 0, z); bx(b2 - a, 0.08, 0.18, tope, (a + b2) / 2, 1.1, z); bq((a + b2) / 2, z, b2 - a, 0.16); };
      const VAO_N = [[L - 2.2, L - 0.3], [L + 0.2, L + 2.1]], VAO_S = [[L - 2.2, L - 0.45], [-2.7, -1.1]];
      const comVaos = (f, fixo, a, b2, vaos) => { let p = a; for (const [v0, v1] of vaos.slice().sort((m, n) => m[0] - n[0])) { f(fixo, p, v0); p = v1; } f(fixo, p, b2); };
      comVaos(murX, hA, z0, z1 - 2.2, [[-0.9, 0.9]]); comVaos(murX, -1.0, z0, z1 - 2.2, [[-0.9, 0.9]]);                 // o corredor da entrada (o vão do meio liga as salas ao salão)
      comVaos(murZ, -1.2, x0, -1.0, VAO_N); comVaos(murZ, 1.2, x0, -1.0, VAO_S);   // as portas das 4 salas ((8.0.6) vãos de 1,6 a 1,9 m: duas pessoas passam juntas)
      murX(L, z0, -1.2); murX(L, 1.2, z1);

      // ================================ O SALÃO DE TREINO (o gramado sintético, o gol, os bonecos, os cones, a escada, o portão do campo)
      const tw = x1 - rw - hA - 0.3, th = D - 0.3, tcx = gx;   // o gramado não entra nos cantos: do lado leste sobra uma faixa de piso com o portão, o banco e as estacas
      for (const [w2, d2, x2, z2] of [[tw + 0.16, 0.08, tcx, z0 + 0.11], [tw + 0.16, 0.08, tcx, z1 - 0.11], [0.08, th + 0.16, tcx - tw / 2 - 0.04, 0], [0.08, th + 0.16, tcx + tw / 2 + 0.04, 0]]) bx(w2, 0.025, d2, '#2a2e34', x2, 0, z2);   // a borda de borracha do campinho
      dc({ x: tcx, y: 0.012, z: 0, w: tw, h: th, ry: 0, plano: 'h', ppm: 14, d: (g, w, h) => {
        const p = w / tw, ug = w / 2, lin = (x, y, a, b2) => pxl(g, '#f4f4f0', Math.round(x), Math.round(y), Math.max(2, Math.round(a)), Math.max(2, Math.round(b2)));
        for (let i = 0; i < 10; i++) pxl(g, nt(i % 2 ? '#4f9a3f' : '#58a848', 0.25), 0, Math.round(i * h / 10), w, Math.ceil(h / 10));
        const mx = 3, gl = (gz - z0 - 0.15) * p, aw = Math.min(w - 8, 10 * p), ah = 4.2 * p, pw = 6 * p, ph = 1.8 * p;
        lin(mx, 3, w - 6, 2); lin(mx, h - 5, w - 6, 2); lin(3, 3, 2, h - 6); lin(w - 5, 3, 2, h - 6);
        const ax = clamp(ug - aw / 2, 4, w - 4 - aw); lin(ax, gl, aw, 2); lin(ax, gl, 2, ah); lin(ax + aw - 2, gl, 2, ah); lin(ax, gl + ah, aw, 2);
        lin(ug - pw / 2, gl, pw, 2); lin(ug - pw / 2, gl, 2, ph); lin(ug + pw / 2 - 2, gl, 2, ph); lin(ug - pw / 2, gl + ph, pw, 2); pxl(g, '#f4f4f0', Math.round(ug) - 1, Math.round(gl + 3.6 * p), 3, 3);
        g.strokeStyle = '#f4f4f0'; g.lineWidth = 2; g.beginPath(); g.arc(ug, gl + ah, 1.4 * p, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.beginPath(); g.arc(w / 2, h - 4, 2.2 * p, Math.PI, 0); g.stroke();
      } });
      // o gol (5 m) com a rede, a faixa com o nome do clube em cima
      for (const sx of [-1, 1]) { bx(0.1, 2.2, 0.1, '#f4f4f0', gx + sx * 2.4, 0, gz); bx(0.05, 2.2, 0.05, '#c9ced4', gx + sx * 2.4, 0, gz - 0.35); bx(0.04, 0.04, 0.4, '#c9ced4', gx + sx * 2.4, 2.16, gz - 0.18); }
      bx(4.9, 0.1, 0.1, '#f4f4f0', gx, 2.2, gz); for (let i = 0; i < 9; i++) bx(0.02, 2.2, 0.02, '#e8e8e8', gx - 2.4 + 0.15 + i * 0.57, 0, gz - 0.35); for (let i = 0; i < 4; i++) bx(4.8, 0.02, 0.02, '#e8e8e8', gx, 0.45 + i * 0.5, gz - 0.35); bq(gx, gz - 0.2, 5, 0.5);
      k.quadro(B, 'N', s * gx, 2.66, 4.4, 0.42, (g, w, h) => { pxl(g, c1, 0, 0, w, h); pxl(g, c2, 0, 0, w, 2); pxl(g, c2, 0, h - 2, w, 2); escudo(g, 3, 2, h - 4, h - 4); escudo(g, w - h + 1, 2, h - 4, h - 4); k.texto(g, String(tm.nome || 'CT').toUpperCase().slice(0, 26), w / 2, h / 2 + 1, Math.round(h * 0.5), c2); }, { ppm: 40 });
      // os dois bonecos amarelos na área (o alvo do cruzamento) e a barreira nas cores do clube
      for (const dx of [-0.9, 0.9]) { bx(0.42, 1.2, 0.2, '#f2c230', gx + dx, 0.3, gz + 1.5); bx(0.26, 0.26, 0.2, '#f4f4f0', gx + dx, 1.5, gz + 1.5); bx(0.5, 0.3, 0.3, '#2a2a2e', gx + dx, 0, gz + 1.5); bq(gx + dx, gz + 1.5, 0.5, 0.3); }
      const nb = 3 + (P >= 2 ? 1 : 0); for (let i = 0; i < nb; i++) { const xb = gx - (nb - 1) * 0.3 + i * 0.6; bx(0.42, 1.2, 0.2, forte, xb, 0.3, gz + 3.6); bx(0.26, 0.26, 0.2, tope, xb, 1.5, gz + 3.6); bx(0.5, 0.3, 0.3, '#2a2a2e', xb, 0, gz + 3.6); } bq(gx, gz + 3.6, nb * 0.6 + 0.1, 0.32);
      // o carrinho de bolas e o quadro tático em cima dele
      { const cx = hA + 0.75, cz = z0 + 0.85; bx(1.0, 0.5, 0.6, '#3a3a40', cx, 0.2, cz); for (const [dx, dz] of [[-0.4, -0.24], [0.4, -0.24], [-0.4, 0.24], [0.4, 0.24]]) bx(0.08, 0.2, 0.08, '#1c1c1f', cx + dx, 0, cz + dz); for (let i = 0; i < 6; i++) k.bola(B, s * (cx - 0.3 + (i % 3) * 0.3), 0.92 + Math.floor(i / 3) * 0.06, cz - 0.12 + Math.floor(i / 3) * 0.24, 0.12); bq(cx, cz, 1.02, 0.62); }
      k.quadro(B, 'N', s * (hA + 0.9), 1.78, 1.3, 0.8, (g, w, h) => { pxl(g, '#2f6a3a', 0, 0, w, h); g.strokeStyle = '#e8f0e0'; g.lineWidth = 1; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(w / 2, 3); g.lineTo(w / 2, h - 3); g.stroke(); for (let i = 0; i < 5; i++) { pxl(g, c1, 8 + (i * 9) % (w / 2 - 12), 8 + (i * 7) % (h - 16), 4, 4); pxl(g, '#f4f4f0', w / 2 + 6 + (i * 11) % (w / 2 - 12), 8 + (i * 5) % (h - 16), 4, 4); } g.strokeStyle = '#f2c230'; g.beginPath(); g.moveTo(14, h - 10); g.lineTo(w / 2 - 6, h / 2); g.lineTo(w / 2 + 14, 14); g.stroke(); }, { moldura: '#c9ced4', ppm: 44 });
      // a escada de agilidade no chão, as barreirinhas (porte 1+), os cones do zigue-zague
      { const lx = hA + 1.0, l0 = 1.7, lz = Math.min(3.3, z1 - 2.4 - l0); for (const dx of [-0.32, 0.32]) bx(0.05, 0.02, lz, '#f2c230', lx + dx, 0.012, l0 + lz / 2); for (let z = l0; z <= l0 + lz + 0.01; z += 0.45) bx(0.64, 0.02, 0.05, '#f2c230', lx, 0.012, z); }
      if (P >= 1) { for (let i = 0; i < 5; i++) { const hz = 1.8 + i * 0.6, hx = hA + 2.4; bx(0.05, 0.32, 0.05, '#f4f4f0', hx - 0.4, 0, hz); bx(0.05, 0.32, 0.05, '#f4f4f0', hx + 0.4, 0, hz); bx(0.85, 0.05, 0.05, c1, hx, 0.32, hz); } bq(hA + 2.4, 3.0, 0.9, 2.6); }
      for (let i = 0; i < 5; i++) { const cx = gx + 1.0 + (i % 2) * 0.9, cz = 1.7 + i * 0.7; bx(0.26, 0.04, 0.26, '#e8742a', cx, 0, cz); bx(0.14, 0.18, 0.14, '#e8742a', cx, 0.04, cz); bx(0.08, 0.1, 0.08, '#f4f4f0', cx, 0.22, cz); }
      // o rebatedor (a parede do passe) encostado na mureta, de frente para o salão; o golzinho do passe no sul; o pêndulo de cabeceio; as estacas do zigue-zague
      { const rx = hA + 0.3, rz = -2.9; bx(0.1, 0.9, 1.9, '#f4f4f0', rx, 0.1, rz); bx(0.14, 0.08, 2.0, c1, rx, 1.0, rz); for (const dz of [-0.85, 0.85]) bx(0.5, 0.1, 0.08, '#3a3a40', rx + 0.1, 0, rz + dz);
        dc({ x: rx + 0.052, y: 0.55, z: rz, w: 1.7, h: 0.6, ry: s > 0 ? Math.PI / 2 : -Math.PI / 2, ppm: 30, d: (g, w, h) => { pxl(g, '#e8e8e0', 0, 0, w, h); for (let i = 0; i < 3; i++) { g.strokeStyle = [c1, '#2a2a2e', '#e8742a'][i]; g.lineWidth = 2; g.strokeRect(6 + i * (w - 12) / 3, 6, (w - 12) / 3 - 4, h - 12); } } });
        bq(rx + 0.05, rz, 0.3, 2.0); k.bola(B, s * (rx + 0.7), 0.12, rz + 0.5, 0.12); }
      { const mx = gx, mz = z1 - 0.8; for (const dx of [-0.75, 0.75]) { bx(0.06, 0.9, 0.06, '#f4f4f0', mx + dx, 0, mz); bx(0.04, 0.04, 0.5, '#c9ced4', mx + dx, 0, mz + 0.25); bx(0.03, 0.9, 0.03, '#c9ced4', mx + dx, 0, mz + 0.5); } bx(1.56, 0.06, 0.06, '#f4f4f0', mx, 0.9, mz); for (let i = 0; i < 5; i++) bx(0.015, 0.9, 0.015, '#e0e0e0', mx - 0.6 + i * 0.3, 0, mz + 0.5); bx(1.5, 0.015, 0.015, '#e0e0e0', mx, 0.45, mz + 0.5); bq(mx, mz + 0.25, 1.6, 0.6); k.bola(B, s * (mx - 0.4), 0.12, mz - 1.4, 0.12); k.bola(B, s * (mx + 0.5), 0.12, mz - 2.0, 0.12); }
      { const px = gx + 2.2, pz = gz + 1.4; bx(0.4, 0.06, 0.4, '#3a3a40', px, 0, pz); bx(0.07, 2.4, 0.07, '#c9ced4', px, 0, pz); bx(0.9, 0.06, 0.06, '#c9ced4', px - 0.42, 2.34, pz); bx(0.01, 0.5, 0.01, '#1c1c1f', px - 0.82, 1.86, pz); k.bola(B, s * (px - 0.82), 1.86, pz, 0.12); bq(px, pz, 0.42, 0.42); }
      for (let i = 0; i < 5; i++) { const ex2 = x1 - 2.0, ez2 = 1.6 + i * 0.7; bx(0.2, 0.04, 0.2, '#2a2a2e', ex2, 0, ez2); bx(0.04, 1.5, 0.04, i % 2 ? c1 : '#f2c230', ex2, 0.04, ez2); bq(ex2, ez2, 0.1, 0.1); }
      for (const sx of [-1, 1]) dc({ x: gx + sx * 1.85, y: 1.8, z: gz - 0.05, w: 0.6, h: 0.56, ry: 0, ppm: 40, d: (g, w, h) => { pxl(g, '#f4f4f0', 0, 0, w, h); g.fillStyle = '#c8352b'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.38, 0, 7); g.fill(); g.fillStyle = '#f4f4f0'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.24, 0, 7); g.fill(); g.fillStyle = '#c8352b'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.1, 0, 7); g.fill(); } });
      // a parede leste: o PORTÃO DO CAMPO (vidro, a vista do campo lá fora), as faixas com o escudo, o banco com as garrafas e o bebedouro (porte 2+)
      k.janela(B, ld('L'), 0, 2.4, { y0: 0.06, h: 2.3, moldura: c1, vista: (g, Wv, Hv, dia_, tarde) => {
        const gr = (y, c) => pxl(g, c, 0, Math.round(y), Wv, Hv - Math.round(y)); gr(Hv * 0.52, dia_ ? '#3f7a3a' : tarde ? '#3a6232' : '#183a20');
        for (let i = 0; i < 6; i++) pxl(g, dia_ ? (i % 2 ? '#4f9a3f' : '#58a848') : (i % 2 ? '#1f4a26' : '#24522a'), 0, Math.round(Hv * 0.6 + i * Hv * 0.067), Wv, Math.ceil(Hv * 0.067));
        pxl(g, '#f4f4f0', Wv * 0.32, Hv * 0.5, 2, Hv * 0.12); pxl(g, '#f4f4f0', Wv * 0.68, Hv * 0.5, 2, Hv * 0.12); pxl(g, '#f4f4f0', Wv * 0.32, Hv * 0.5, Wv * 0.36 + 2, 2);
        for (const xt of [0.08, 0.9]) { pxl(g, '#9aa0a8', Wv * xt, Hv * 0.12, 2, Hv * 0.5); pxl(g, dia_ ? '#d8d8d0' : '#fff6c8', Wv * xt - 4, Hv * 0.1, 10, 4); }
        pxl(g, '#f4f4f0', 0, Hv * 0.6, Wv, 1); for (let i = 0; i < 5; i++) pxl(g, dia_ ? '#2f5a2a' : '#102414', Wv * (0.18 + i * 0.16), Hv * 0.4, 8, Hv * 0.12);
      } });
      k.quadro(B, ld('L'), 0, 2.66, 1.4, 0.4, (g, w, h) => { pxl(g, c1, 0, 0, w, h); pxl(g, '#58a848', 4, 3, h * 1.6, h - 6); g.strokeStyle = '#f4f4f0'; g.lineWidth = 1; g.strokeRect(5, 4, h * 1.6 - 2, h - 8); g.beginPath(); g.moveTo(4 + h * 0.8, 4); g.lineTo(4 + h * 0.8, h - 4); g.stroke(); escudo(g, w - h - 2, 2, h - 4, h - 4); k.texto(g, (tm.sigla || 'CT'), w * 0.55, h / 2 + 1, Math.round(h * 0.5), c2); }, { ppm: 40 });
      dc({ x: x1 - 0.7, y: 0.016, z: 0, w: 1.0, h: 2.4, ry: 0, plano: 'h', ppm: 16, d: (g, w, h) => { pxl(g, k.escuro(c1), 0, 0, w, h); pxl(g, c1, 2, 2, w - 4, h - 4); escudo(g, w * 0.2, h * 0.35, w * 0.6, h * 0.3); } });
      for (const sz of [-1, 1]) for (let j = 0; j < (P >= 1 ? 2 : 1); j++) { const zb = sz * (1.9 + j * 0.9); k.quadro(B, ld('L'), zb, 1.95, 0.62, 1.1, (g, w, h) => { pxl(g, j % 2 ? c2 : c1, 0, 0, w, h); pxl(g, j % 2 ? c1 : c2, 0, h - 5, w, 3); escudo(g, 3, h * 0.2, w - 6, w - 6); }, { ppm: 40 }); }
      { const zb = -2.6; bx(0.4, 0.08, 1.8, '#8a5a2b', x1 - 0.3, 0.42, zb); for (const dz of [-0.75, 0.75]) bx(0.36, 0.42, 0.08, '#6a4428', x1 - 0.3, 0, zb + dz); for (let i = 0; i < 4; i++) bx(0.08, 0.2, 0.08, i % 2 ? c1 : '#3fb7b0', x1 - 0.3, 0.5, zb - 0.6 + i * 0.4); bq(x1 - 0.3, zb, 0.42, 1.82); }
      if (P >= 2) { const wz = 2.6; bx(0.36, 0.95, 0.36, '#dfe6ec', x1 - 0.32, 0, wz); bx(0.28, 0.4, 0.28, '#7ab8e8', x1 - 0.32, 0.95, wz); bx(0.06, 0.06, 0.06, '#c8352b', x1 - 0.52, 0.7, wz); for (let i = 0; i < 3; i++) bx(0.07, 0.04, 0.07, '#f4f4f0', x1 - 0.32, 0.6 + i * 0.045, wz + 0.215); bq(x1 - 0.32, wz, 0.38, 0.38); }
      B.ac(s * (x1 - 1.1), 0, 1.6, TX.campoCT, campoCT);

      // ================================ O CORREDOR DA ENTRADA: o escudo grande, a estante de troféus, os vasos e o tapete (porte 2+)
      k.quadro(B, 'N', 0, 2.05, 1.2, 1.3, (g, w, h) => escudo(g, 0, 0, w, h), { ppm: 52 });
      // (8.0.6) a estante: embaixo as taças da história do clube; no meio as NOSSAS (os títulos conquistados com este clube, SB().resenha());
      //   sem nenhuma, a plaquinha "reservado". Tocar abre a sala de troféus (ctVida.js)
      const nHist = [1, 2, 3, 3][P]; let meus = []; try { const rs = SB() && SB().resenha ? SB().resenha() : null; meus = rs && rs.titulos ? rs.titulos.slice().sort((a, b) => b.n - a.n) : []; } catch (e) { meus = []; }
      { const ez = z0 + 0.3, COR = { A: '#f2c230', B: '#c9ced4', est: '#e8a040', reg: '#d89a5a', cdb: '#f2c230' };
        bx(1.8, 1.05, 0.06, '#5a3a22', 0, 0, ez - 0.2); for (const dx of [-0.88, 0.88]) bx(0.06, 1.05, 0.48, '#5a3a22', dx, 0, ez); for (const y of [0, 0.5, 1.02]) bx(1.82, 0.04, 0.48, '#6a4428', 0, y, ez); bq(0, ez, 1.9, 0.52);
        const taca = (tx, ty, c, gr, faixa) => { const k2 = gr ? 1.2 : 1; bx(0.16 * k2, 0.05, 0.16 * k2, '#3a2a1a', tx, ty, ez); bx(0.05, 0.12 * k2, 0.05, c, tx, ty + 0.05, ez); bx(0.2 * k2, 0.16 * k2, 0.2 * k2, c, tx, ty + 0.05 + 0.12 * k2, ez); bx(0.05, 0.1 * k2, 0.03, c, tx - 0.13 * k2, ty + 0.21 * k2, ez); bx(0.05, 0.1 * k2, 0.03, c, tx + 0.13 * k2, ty + 0.21 * k2, ez); if (faixa) bx(0.21 * k2, 0.03, 0.21 * k2, faixa, tx, ty + 0.13 + 0.12 * k2, ez); };
        for (let i = 0; i < nHist; i++) taca(-0.6 + i * 0.6, 0.04, ['#c9a43a', '#b8bcc2', '#c9a43a'][i], false, null);
        if (meus.length) meus.slice(0, 3).forEach((x, i) => taca(-0.6 + i * 0.6, 0.54, COR[x.c] || '#f2c230', x.c === 'A' || x.c === 'cdb', x.c === 'A' ? '#2a8a4d' : x.c === 'cdb' ? '#2a64b8' : c1));
        else { bx(0.5, 0.2, 0.03, '#2a2a2e', 0, 0.56, ez + 0.05); dc({ x: 0, y: 0.66, z: ez + 0.068, w: 0.46, h: 0.16, ry: 0, ppm: 120, d: (g, w, h) => { pxl(g, '#1c2c3e', 0, 0, w, h); g.strokeStyle = '#f2c230'; g.lineWidth = 2; g.setLineDash([4, 3]); g.strokeRect(2, 2, w - 4, h - 4); g.setLineDash([]); k.texto(g, T(TX.ctReservado), w / 2, h / 2 + 1, Math.round(h * 0.42), '#f2c230'); } }); }
        bx(0.5, 0.06, 0.3, c1, 0.55, 1.06, ez); bx(0.3, 0.2, 0.02, '#f4f4f0', -0.5, 1.06, ez - 0.1);   // a flâmula dobrada e o porta-retrato do elenco
      }
      B.ac(0, z0 + 1.35, 1.3, TX.ctTrofeus, () => (M.ctV ? M.ctV.painelTrofeus() : avisoCard(t(TX.ctTrofeusTxt, nHist + meus.length, tm.nome || 'CT'), T(TX.ctTrofeus))));
      if (P >= 1) for (const sx of [-1, 1]) k.planta(B, s * sx * 0.72, z1 - 2.45, 1.1);
      if (P >= 2) k.tapete(B, 0, z1 - 1.55, 1.5, 1.1, (g, w, h) => { pxl(g, c1, 0, 0, w, h); pxl(g, c2, 2, 2, w - 4, 2); pxl(g, c2, 2, h - 4, w - 4, 2); escudo(g, w / 2 - h * 0.3, h * 0.2, h * 0.6, h * 0.6); }, 28);

      // ================================ O CORREDOR DE DENTRO: o pôster do elenco na parede oeste e o bebedouro
      k.quadro(B, ld('O'), 0, 1.75, 1.9, 1.0, (g, w, h) => { pxl(g, '#8fc8ec', 0, 0, w, h * 0.5); pxl(g, '#58a848', 0, h * 0.5, w, h * 0.5); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const px = 6 + i * (w - 12) / 7 + r * 4, py = h * 0.34 + r * h * 0.24; pxl(g, '#e0b090', px + 2, py, 4, 4); pxl(g, c1, px, py + 4, 8, 8); pxl(g, c2, px + 3, py + 5, 2, 6); } escudo(g, w / 2 - 6, 3, 12, 12); }, { moldura: k.escuro(c1), ppm: 44 });
      for (let x = x0 + 0.8; x < -1.5; x += 1.1) { const vao = VAO_N.some(([a, b2]) => x > a - 0.3 && x < b2 + 0.3); if (vao) continue; const i = Math.round(x * 3) & 1; dc({ x, y: 0.72, z: -1.2 + 0.075, w: 0.34, h: 0.46, ry: 0, ppm: 40, d: (g, w, h) => { g.fillStyle = i ? tope : forte; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w / 2, h); g.fill(); escudo(g, w * 0.25, 2, w * 0.5, w * 0.5); } }); }   // as flâmulas na meia parede do corredor de dentro
      { const bz = 0.78; bx(0.36, 0.9, 0.36, '#c9ced4', x0 + 0.3, 0, bz); bx(0.3, 0.06, 0.3, '#8a9098', x0 + 0.3, 0.9, bz); bx(0.04, 0.06, 0.04, '#5a6068', x0 + 0.36, 0.96, bz); bq(x0 + 0.3, bz, 0.38, 0.38); }

      // ================================ A ACADEMIA DO CT (noroeste): esteiras, o rack de halteres com o espelho, o supino, a bicicleta   // (8.0.32) sem o leg press (não tinha uso)
      const gcx = (x0 + L) / 2, gcz = (z0 - 1.2) / 2;
      dc({ x: gcx, y: 0.012, z: gcz, w: L - x0 - 0.1, h: -1.2 - z0 - 0.1, ry: 0, plano: 'h', ppm: 10, d: (g, w, h) => { pxl(g, '#2e3238', 0, 0, w, h); for (let i = 0; i < w; i += 10) pxl(g, '#3a3e46', i, 0, 1, h); for (let i = 0; i < h; i += 10) pxl(g, '#3a3e46', 0, i, w, 1); } });
      const nE = 1 + (P >= 1 ? 1 : 0) + (P >= 3 ? 1 : 0);
      for (let i = 0; i < nE; i++) { const ex = L - 0.75 - i * 1.2, ez = z0 + 1.2; bx(0.7, 0.2, 1.7, '#2a2a2e', ex, 0, ez); bx(0.56, 0.02, 1.4, '#56606c', ex, 0.2, ez); bx(0.06, 1.2, 0.06, '#c9ced4', ex - 0.3, 0, ez - 0.8); bx(0.06, 1.2, 0.06, '#c9ced4', ex + 0.3, 0, ez - 0.8); bx(0.7, 0.3, 0.1, c1, ex, 1.2, ez - 0.8); bx(0.4, 0.14, 0.02, '#3fb7b0', ex, 1.28, ez - 0.74); bq(ex, ez, 0.72, 1.72); }
      k.quadro(B, 'N', s * (L - 0.75 - (nE - 1) * 0.6), 2.3, Math.max(1.4, nE * 1.2), 0.38, (g, w, h) => { pxl(g, c1, 0, 0, w, h); for (let i = 0; i * h < w; i++) escudo(g, 2 + i * h * 1.6, 2, h - 4, h - 4); }, { ppm: 40 });
      { const zr = (z0 + rd + 0.3 - 1.6) / 2; bx(0.4, 0.9, 1.8, '#3a3a40', x0 + 0.25, 0, zr); for (let i = 0; i < 5; i++) { if (i !== 2) { bx(0.3, 0.12, 0.12, '#1c1c1f', x0 + 0.3, 0.94, zr - 0.7 + i * 0.35); bx(0.1, 0.18, 0.18, i % 2 ? c1 : '#56606c', x0 + 0.3, 0.92, zr - 0.78 + i * 0.35); } bx(0.1, 0.16, 0.16, i % 2 ? '#56606c' : c1, x0 + 0.3, 0.46, zr - 0.7 + i * 0.35); } bq(x0 + 0.25, zr, 0.42, 1.82);
        if (P >= 2) k.quadro(B, ld('O'), zr, 1.75, 1.8, 0.9, (g, w, h) => { pxl(g, '#bcd4e0', 0, 0, w, h); for (let i = 0; i < 4; i++) pxl(g, '#e4f0f6', 6 + i * 14, 3, 3, h - 6); }, { moldura: '#c9ced4', ppm: 30 }); }
      { const sx2 = x0 + 1.8, sz = -2.5; bx(0.5, 0.42, 1.5, '#2a2a2e', sx2, 0, sz); bx(0.44, 0.08, 1.4, c1, sx2, 0.42, sz); for (const d2 of [-0.5, 0.5]) bx(0.06, 1.2, 0.06, '#c9ced4', sx2 + d2, 0, sz - 0.5); bq(sx2, sz, 1.2, 1.5); }   // (8.0.27) o bloqueio do supino era 1,6 m de largura e pegava o lugar da rosca na frente do rack (o jogador ficava preso): agora 1,2 m, só o banco e os pés da barra   // (8.0.24) a barra e o par do meio do rack de halteres são peças soltas: o ctVida monta (o treino de verdade)
      { const bxx = L - 2.6, Sz = -2.1;   // (8.0.32, pedido do Herick) a bicicleta com as MESMAS medidas da da Pulso (academiaMetro.js), a partir do selim (Sz): o volante e o pedal na frente, o guidão a 1 m de altura e 0,45 m à frente do selim. Antes o guidão ficava a 1,2 m e o volante atrás do selim: a pose (feita para a da Pulso) não pegava no guidão nem pedalava no pedal
        bx(0.36, 0.08, 1.1, '#2a2a2e', bxx, 0, Sz - 0.35); bx(0.08, 0.5, 0.5, '#1c1c1f', bxx, 0.18, Sz - 0.7); bx(0.1, 0.1, 0.1, '#56606c', bxx, 0.38, Sz - 0.7);   // a base, o volante e o eixo do pedal
        bx(0.06, 0.78, 0.06, '#c9ced4', bxx, 0.08, Sz); bx(0.24, 0.06, 0.3, c1, bxx, 0.86, Sz);   // o selim (em cima a 0,92 m)
        bx(0.06, 0.92, 0.06, '#c9ced4', bxx, 0.08, Sz - 0.57); bx(0.46, 0.05, 0.05, '#1c1c1f', bxx, 1.0, Sz - 0.53); for (const e of [-0.21, 0.21]) bx(0.05, 0.05, 0.14, '#1c1c1f', bxx + e, 1.0, Sz - 0.45);   // o guidão e as pegas
        bx(0.2, 0.12, 0.02, '#3fb7b0', bxx, 1.08, Sz - 0.59); bq(bxx, Sz - 0.35, 0.5, 1.12); }
      if (P >= 1) for (let i = 0; i < 4; i++) { const kx = x0 + 0.55 + i * 0.26; bx(0.18, 0.16, 0.18, i % 2 ? c1 : '#3a3a40', kx, 0, -1.55); bx(0.1, 0.06, 0.04, '#1c1c1f', kx, 0.16, -1.55); }
      // (8.0.32, pedido do Herick) o leg press saiu: era o único aparelho do meio da academia sem uso (ficava no caminho)
      if (!cortou('NO')) { for (let i = 0; i < 3; i++) dc({ x: x0 + 0.7 + i * 0.75, y: 0.016, z: z0 + 1.2, w: 0.6, h: 1.6, ry: 0, plano: 'h', ppm: 16, d: (g, w, h) => { pxl(g, [c1, '#3fb7b0', '#7a4fb0'][i], 0, 0, w, h); pxl(g, '#1c1c1f', 0, 0, w, 1); } }); for (let i = 0; i < 3; i++) bx(0.26, 0.26, 0.26, ['#5a3a22', '#2a2a2e', c1][i], x0 + 0.5 + i * 0.4, 0, z0 + 2.4); bq(x0 + 0.9, z0 + 2.4, 1.2, 0.3); }

      // ================================ O VESTIÁRIO (norte): os armários nas cores, o banco, os chuveiros, o cesto de toalhas, a maca (2+), a banheira de gelo (3)
      { const nL = Math.floor((-1 - L - 0.3) / 0.56); for (let i = 0; i < nL; i++) { const lx = L + 0.35 + i * 0.56; bx(0.52, 1.9, 0.4, i % 2 ? c2 : c1, lx, 0, z0 + 0.2); bx(0.4, 0.02, 0.02, '#2a2a2e', lx, 1.7, z0 + 0.41); bx(0.4, 0.02, 0.02, '#2a2a2e', lx, 1.62, z0 + 0.41); bx(0.16, 0.08, 0.02, '#f4f4f0', lx, 1.4, z0 + 0.41); bx(0.04, 0.1, 0.02, '#2a2a2e', lx + 0.18, 1.0, z0 + 0.41); } bq(L + 0.35 + (nL - 1) * 0.28, z0 + 0.2, nL * 0.56, 0.42); }
      { const bl = -1 - L - 2.0, bcx = (L + 0.5 - 1.5) / 2; bx(bl, 0.08, 0.4, '#8a5a2b', bcx, 0.42, z0 + 1.7); for (const dx of [-bl / 2 + 0.1, bl / 2 - 0.1]) bx(0.08, 0.42, 0.36, '#6a4428', bcx + dx, 0, z0 + 1.7); bq(bcx, z0 + 1.7, bl, 0.4); }
      k.tapete(B, s * ((L - 1) / 2), Math.max(z0 + 2.6, -4.6), 1.1, 1.1, (g, w, h) => escudo(g, 2, 2, w - 4, h - 4), 30);   // o escudo no piso do vestiário
      for (let i = 0; i < 3; i++) bx(0.3, 0.04, 0.24, i % 2 ? tope : forte, (L + 0.5 - 1.5) / 2 - 0.6 + i * 0.6, 0.5, z0 + 1.7);   // as toalhas dobradas no banco
      const nCh = P >= 1 ? 2 : 1; for (let i = 0; i < nCh; i++) { const cx = -1.75 - i * 1.2, cz = -2.95; bx(1.1, 0.04, 1.1, '#bcdcea', cx, 0, cz); bx(0.12, 0.012, 0.12, '#7a8a94', cx + 0.2, 0.04, cz + 0.2); bx(1.1, 2.1, 0.06, '#9cc8dc', cx, 0, cz - 0.55); for (let j = 0; j < 6; j++) bx(1.1, 0.012, 0.07, '#e8f4fa', cx, 0.3 + j * 0.3, cz - 0.55); for (let j = 0; j < 3; j++) bx(0.012, 2.1, 0.07, '#e8f4fa', cx - 0.27 + j * 0.27, 0, cz - 0.55); bx(0.05, 2.0, 1.1, '#bfe0f0', cx - 0.58, 0, cz); bx(0.04, 0.4, 0.04, '#c9ced4', cx, 1.8, cz - 0.48); bx(0.2, 0.04, 0.2, '#c9ced4', cx, 2.2, cz - 0.4); bx(0.08, 0.08, 0.04, c1, cx + 0.3, 1.1, cz - 0.5); bq(cx, cz - 0.55, 1.1, 0.08); bq(cx - 0.58, cz, 0.08, 1.1); }
      { const kx = L + 0.3, kz = -3.85; bx(0.4, 0.45, 0.4, '#8a6a4a', kx, 0, kz); bx(0.34, 0.1, 0.34, c1, kx, 0.45, kz); bx(0.3, 0.08, 0.3, '#f4f4f0', kx, 0.55, kz); bq(kx, kz, 0.42, 0.42); }   // o cesto de toalhas ao lado da pia
      { const px = L + 0.3, pz = -2.7; bx(0.5, 0.85, 1.2, '#e8eef2', px, 0, pz); bx(0.54, 0.05, 1.24, '#c9ced4', px, 0.85, pz); for (const dz of [-0.3, 0.3]) { bx(0.3, 0.04, 0.3, '#f4f4f0', px, 0.88, pz + dz); bx(0.04, 0.16, 0.04, '#c9ced4', px - 0.18, 0.9, pz + dz); } bx(0.04, 0.32, 1.2, '#dfe6ec', px - 0.22, 0.88, pz); bx(0.1, 0.95, 1.3, PA, L, 1.18, pz); bx(0.12, 0.05, 1.34, FR, L, 2.13, pz); bx(0.04, 0.8, 1.1, '#bcd4e0', px - 0.2, 1.2, pz); bx(0.05, 0.84, 1.14, '#c9ced4', px - 0.23, 1.18, pz); bq(px, pz, 0.52, 1.24); }   // a pia dupla com o espelho (na meia parede da academia)
      if (P >= 2) { const mx = L + 0.85, mz = z0 + 2.9; bx(0.7, 0.72, 1.8, '#3a4a5a', mx, 0, mz); bx(0.66, 0.06, 1.76, '#f4f4f0', mx, 0.72, mz); bx(0.4, 0.06, 0.3, '#f4f4f0', mx, 0.78, mz - 0.7); bq(mx, mz, 0.72, 1.82); }
      if (P >= 3) { const bxx = -2.3, bz = z0 + 3.4; bx(1.5, 0.6, 0.8, '#f4f4f0', bxx, 0, bz); bx(1.36, 0.02, 0.66, '#7ab8e8', bxx, 0.56, bz); for (let i = 0; i < 4; i++) bx(0.1, 0.06, 0.1, '#e8f4fa', bxx - 0.5 + i * 0.32, 0.57, bz - 0.15 + (i % 2) * 0.25); bq(bxx, bz, 1.52, 0.82); }
      if (!M.ctV) { B.ac(s * -1.75, -2.85, 0.9, TX.banho, banhoCT); if (nCh > 1) B.ac(s * -2.95, -2.85, 0.9, TX.banho, banhoCT); }   // (8.0.24) os dois chuveiros · (8.0.27) com o ctVida cada chuveiro tem o rótulo dele (livre ou ocupado)

      // ================================ O REFEITÓRIO (sudoeste): a geladeira, o balcão do bufê com a vitrine, o quadro do cardápio, as mesas
      dc({ x: (x0 + L) / 2, y: 0.012, z: (1.2 + z1) / 2, w: L - x0 - 0.1, h: z1 - 1.2 - 0.1, ry: 0, plano: 'h', ppm: 8, d: (g, w, h) => { pxl(g, nt('#e8e4da'), 0, 0, w, h); const xd = nt(k.mistura(forte, '#e8e4da', 0.3)); for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < w; x += 16) pxl(g, xd, x, y, 8, 8); } });
      { const fz2 = 1.72; bx(0.6, 1.9, 0.8, '#dfe6ec', x0 + 0.35, 0, fz2); bx(0.03, 1.5, 0.66, '#7ab8e8', x0 + 0.66, 0.3, fz2); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) bx(0.06, 0.26, 0.12, ['#4f9a3f', '#f2c230', '#e8742a'][j], x0 + 0.6, 0.4 + i * 0.46, fz2 - 0.22 + j * 0.22); bq(x0 + 0.35, fz2, 0.62, 0.82); }
      const cz0 = 2.15, cz1 = Math.min(5.0, z1 - rd - 0.3), czm = (cz0 + cz1) / 2, cl = cz1 - cz0;
      bx(0.6, 1.0, cl, '#e8e2d2', x0 + 1.15, 0, czm); bx(0.7, 0.05, cl + 0.1, c1, x0 + 1.15, 1.0, czm); bx(0.02, 0.3, cl - 0.2, '#cfe8f4', x0 + 1.42, 1.1, czm); bx(0.3, 0.02, cl - 0.2, '#cfe8f4', x0 + 1.28, 1.4, czm);
      for (let i = 0; i < Math.floor(cl / 0.5); i++) { bx(0.36, 0.06, 0.4, '#c9ced4', x0 + 1.15, 1.05, cz0 + 0.3 + i * 0.5); bx(0.3, 0.05, 0.32, ['#4f9a3f', '#f4f0e0', '#a8642a', '#e8742a', '#c8352b'][i % 5], x0 + 1.15, 1.09, cz0 + 0.3 + i * 0.5); }
      bq(x0 + 1.15, czm, 0.7, cl + 0.1);
      k.quadro(B, ld('O'), czm, 1.95, 1.4, 0.7, (g, w, h) => { pxl(g, '#24402c', 0, 0, w, h); escudo(g, 3, 3, h * 0.42, h * 0.42); for (let i = 0; i < 4; i++) { pxl(g, ['#4f9a3f', '#f4f0e0', '#a8642a', '#e8742a'][i], w * 0.32, 6 + i * (h - 10) / 4, 5, 5); pxl(g, '#dfe8e0', w * 0.32 + 8, 8 + i * (h - 10) / 4, w * 0.5, 1); } }, { moldura: '#6a4428', ppm: 44 });
      const mesas = [[L - 1.2, 2.7]].concat(P >= 1 ? [[L - 1.2, z1 - 1.5]] : [], P >= 2 ? [[L - 2.95, 4.4]] : [], [[x0 + 1.75, z1 - 1.35]]);   // (8.1.10) a última: a mesa do canto que antes era cortado
      for (const [mxx, mzz] of mesas) { k.mesaRedonda(B, s * mxx, mzz, 0.42, '#f4f0e8'); bx(0.16, 0.08, 0.16, ['#4f9a3f', '#e8742a'][(mxx * 3 | 0) & 1], mxx, 0.76, mzz); for (const sd of [-1, 1]) { k.cadeira(B, s * (mxx + sd * 0.74), mzz, fy(sd > 0 ? OESTE : LESTE), forte, '#f4f0e8'); B.sentar(s * (mxx + sd * 0.74), mzz, -sd * s, 0, 0.5); } }
      k.planta(B, s * (x0 + 0.42), z1 - 0.45, 1.2); k.quadro(B, ld('O'), z1 - 1.35, 1.95, 1.1, 0.7, (g, w, h) => { pxl(g, c1, 0, 0, w, h); pxl(g, c2, 0, h - 5, w, 3); escudo(g, w * 0.32, 4, w * 0.36, h - 12); }, { moldura: '#2a2a2e', ppm: 40 });   // (8.1.10) o canto do refeitório
      const lxz = (2.7 + z1 - 1.5) / 2; for (let i = 0; i < 3; i++) { bx(0.24, 0.6, 0.24, ['#2a64b8', '#c8352b', '#f2c230'][i], L - 0.3, 0, lxz - 0.27 + i * 0.27); bx(0.26, 0.04, 0.26, '#3a3a40', L - 0.3, 0.6, lxz - 0.27 + i * 0.27); } bq(L - 0.3, lxz, 0.26, 0.8);   // no meio entre a primeira e a segunda mesa; as lixeiras da coleta seletiva ((8.0.6) no meio da parede leste, longe da porta: é ali que os colegas devolvem a bandeja)   (8.1.4: este comando estava dentro do comentário)
      B.npc({ id: 'mtAt', seed: 811, fem: true, x: s * (x0 + 0.45), z: czm, yaw: fy(LESTE), cores: [c1, '#2a2a2e', c2, '#f4f4f0'], nome: T(TX.lanch), voz: 0, ax: s * (x0 + 1.95), az: czm, txt: TX.lanch, fn: () => (M.ctV ? M.ctV.cardapio() : cardapioCT(P)) });

      // ================================ A SALA DE ESTAR (sul): a TV com o jogo, o sofá, o tapete, o pebolim (1+), as poltronas (3)
      const xt = Math.min(Math.max(L + 2.1, (L - 1) / 2 - 0.3), -3.51);   // o sofá deixa passagem até a meia parede e a TV não invade a porta
      dc({ x: xt, y: 0.014, z: 2.7, w: 2.2, h: 1.7, ry: 0, plano: 'h', ppm: 20, d: (g, w, h) => { pxl(g, k.escuro(c1), 0, 0, w, h); pxl(g, c1, 3, 3, w - 6, h - 6); pxl(g, c2, 3, h / 2 - 1, w - 6, 2); } });
      bx(1.5, 0.45, 0.4, '#2a2a2e', xt, 0, 1.55); bx(1.3, 0.76, 0.06, '#1c1c1f', xt, 0.55, 1.5); bq(xt, 1.55, 1.52, 0.42);
      dc({ x: xt, y: 0.93, z: 1.535, w: 1.2, h: 0.66, ry: 0, ppm: 40, d: (g, w, h) => { pxl(g, '#3f8a3a', 0, 0, w, h); pxl(g, '#f4f4f0', w / 2, 0, 1, h); g.strokeStyle = '#f4f4f0'; g.strokeRect(1, 1, w - 2, h - 2); pxl(g, c1, w * 0.3, h * 0.4, 3, 4); pxl(g, '#2a64b8', w * 0.62, h * 0.55, 3, 4); pxl(g, '#14202e', 0, 0, w, 6); pxl(g, '#f4f4f0', 3, 2, 20, 2); } });
      { const sz = 3.7; bx(2.3, 0.3, 0.8, forte, xt, 0.12, sz); bx(2.3, 0.5, 0.2, k.escuro(forte), xt, 0.42, sz + 0.32); for (const dx of [-1.05, 1.05]) bx(0.2, 0.32, 0.8, k.escuro(forte), xt + dx, 0.42, sz); bx(2.3, 0.12, 0.8, '#2a2a2e', xt, 0, sz); bx(0.4, 0.3, 0.12, c2, xt - 0.5, 0.48, sz + 0.18); bq(xt, sz, 2.3, 0.8); for (const dx of [-0.5, 0.5]) B.sentar(s * (xt + dx), sz - 0.05, 0, -1, 0.45); }
      { const mz = 2.65; bx(0.9, 0.36, 0.5, '#6a4428', xt, 0, mz); bx(0.94, 0.04, 0.54, '#8a5a2b', xt, 0.36, mz); bx(0.24, 0.02, 0.18, c1, xt - 0.2, 0.4, mz); bx(0.2, 0.02, 0.16, '#f4f4f0', xt + 0.18, 0.4, mz + 0.05); bq(xt, mz, 0.94, 0.54); }   // a mesinha com as revistas do clube
      if (P >= 1) { const px = L + 1.25, pz = z1 - 1.4;   /* (8.0.6) 0,5 m mais para o leste: cabe um jogador em cada lado dos varões */ bx(0.74, 0.16, 1.3, '#5a3a22', px, 0.74, pz); bx(0.64, 0.02, 1.2, '#4f9a3f', px, 0.9, pz); for (const [dx, dz] of [[-0.3, -0.55], [0.3, -0.55], [-0.3, 0.55], [0.3, 0.55]]) bx(0.07, 0.74, 0.07, '#3a2a1a', px + dx, 0, pz + dz); for (let i = 0; i < 4; i++) bx(0.9, 0.02, 0.02, '#c9ced4', px, 0.98, pz - 0.45 + i * 0.3); bq(px, pz, 0.76, 1.32); }
      if (P >= 3) for (const pz of [5.0, 5.9]) {   /* (8.0.6) mais ao sul: a faixa entre o sofá e as poltronas fica com 1,8 m */ bx(0.7, 0.32, 0.7, '#3a3a40', -1.55, 0.1, pz); bx(0.16, 0.5, 0.7, '#2a2a2e', -1.27, 0.32, pz); B.sentar(s * -1.6, pz, -s, 0, 0.42); bq(-1.55, pz, 0.72, 0.72); }
      B.ac(s * xt, 3.0, 1.8, TX.lazer, async () => { await api.preto(true, 350); try { Espectros.mover('tranquilo', 1, 'lazer no CT'); Espectros.mover('confiante', 1, 'lazer no CT'); api.tickHorario(1 / api.H_POR_S); } catch (e) { passar(1); } await api.esperar(500); await api.preto(false, 350); await avisoCard(T(TX.lazerOk)); });

      // ================================ QUEM ESTÁ LÁ: o técnico (de olho no salão), dois colegas nos exercícios e um no corredor de dentro
      const falaCol = (i) => async () => { await api.fala('mtCol' + i, t(FALAS_COLEGA[(i + (dd().dia | 0)) % FALAS_COLEGA.length])); try { Dialogo.esconder(); } catch (e) { /* nada */ } };
      B.npc({ id: 'mtTec', seed: 815, ap: tecAp, fem: tecFem, x: s * (hA + 1.8), z: z0 + 1.9, yaw: SUL, cores: ['#2a2a2e', '#2a2a2e', c1, '#f4f4f0'], nome: tec, voz: 1, ax: s * (hA + 1.8), az: z0 + 2.8, txt: TX.tecnico, fn: async () => { const cf = (info() || {}).conf | 0; await api.fala('mtTec', t(cf >= 60 ? TX.tec2 : TX.tec1, cf)); try { Dialogo.esconder(); } catch (e) { /* nada */ } } });
      const lz = Math.min(3.3, z1 - 2.4 - 1.7);
      if (!M.ctV) [[hA + 1.0, 1.7 + lz + 0.4, NORTE, null, null], [gx + 2.4, 2.8, fy(OESTE), null, null], [gx + 1.3, gz + 2.5, NORTE, gx + 2.2, gz + 2.5]].forEach(([x, z, yw, ax, az], i) =>
        B.npc({ id: 'mtCol' + i, seed: 820 + i, fem: false, x: s * x, z, yaw: yw, cores: [c1, k.escuro(c1), c2, c2], nome: cols[i], voz: 2 + i, ax: s * (ax != null ? ax : x), az: az != null ? az : z + 0.9, txt: TX.colega, fn: falaCol(i) }));
      // (8.0.6) a vida no CT (ctVida.js): os colegas que entram, treinam, comem, tomam banho, conversam e vão embora
      if (M.ctV) {
        let nomes = cols.slice(); try { const tt = SB() && SB().timeTreino ? SB().timeTreino() : null, eu = typeof PERSONAGEM !== 'undefined' ? (PERSONAGEM.apelido || PERSONAGEM.nome || '') : ''; if (tt) { const el = (tt.elenco || []).filter((j) => j && j.nome && j.nome !== eu).map((j) => j.nome); if (el.length >= 4) nomes = el; } } catch (e) { /* os nomes de sempre */ }
        const zr0 = (z0 + rd + 0.3 - 1.6) / 2;
        M.ctV.planta(B, { s, P, x0, x1, z0, z1, L, hA, gx, gz, rw, rd, c1, c2, forte, nomes, nHist, nomeClube: tm.nome,
          esteiras: Array.from({ length: nE }, (_, i) => [L - 0.75 - i * 1.2, z0 + 1.2]), bike: [L - 2.6, -2.3], rack: [x0 + 0.25, zr0], sup: [x0 + 1.8, -2.5], tapetes: !cortou('NO'),
          escada: { x: hA + 1.0, z0: 1.7, lz }, estacas: { x: x1 - 2.0, z0: 1.6, n: 5 }, reb: { x: hA + 0.3, z: -2.9 },
          chuveiros: Array.from({ length: nCh }, (_, i) => [-1.75 - i * 1.2, -2.95]), banco: { x: (L + 0.5 - 1.5) / 2, z: z0 + 1.7 },
          bufe: { x: x0 + 1.15, z0: cz0, z1: cz1 }, lixo: { x: L - 0.3, z: (2.7 + z1 - 1.5) / 2 }, cadeiraPts: mesas.flatMap(([mx, mz]) => [[mx - 0.74, mz], [mx + 0.74, mz]]),
          sofaPts: [[xt - 0.5, 3.65], [xt + 0.5, 3.65]].concat(P >= 3 ? [[-1.6, 5.0], [-1.6, 5.9]] : []), pebolim: P >= 1 ? [L + 1.25, z1 - 1.4] : null,
          conv: [[gx + 2.6, 0.5], [x0 + 1.25, 0.25]], porta: { x: 0, z: z1 } });
      }
      k.luz(B, 0xfff4e0, 0.45, 16, s * gx, 2.8, 0); k.luz(B, 0xfff4e0, 0.42, 14, s * (x0 + L) / 2 + s * 1.5, 2.8, 0);
      return pronto(B);
    }

    // ---- AS LOJAS (salas pequenas: o balcão com quem atende e os objetos de cada uma)
    const TEMA = { mtAcademia: { b: '#e8742a', a: '#f0ece4', f: '#2a2a2e', piso: PISO.borracha('#34383e', '#454a52'), W: 9 }, mtRest: { b: '#8a3a2a', a: '#f4ecd8', f: '#c9a43a', piso: PISO.madeira('#a87850', '#946a44'), W: 9 },
      mtLoja: { b: '#e8a0b8', a: '#f8f4f0', f: '#1c1c1f', piso: PISO.lajota('#e8e4e0', '#cfcac4'), W: 9 }, mtSalao: { b: '#8ad0cc', a: '#f6f8f8', f: '#2a8a84', piso: PISO.lajota('#dfe6ec', '#c4ccd4'), W: 8 },
      mtConc: { b: '#b8c8d8', a: '#f4f6f8', f: '#2a64b8', piso: PISO.lajota('#d8dce0', '#bcc2c8'), W: 12 }, mtImob: { b: '#f2d890', a: '#f8f4e8', f: '#b88a10', piso: PISO.madeira('#b89068', '#a47e58'), W: 8 },
      mtPesca: { b: '#3f7ab0', a: '#eef4f6', f: '#8a5a2b', piso: PISO.madeira('#b89a70', '#9a8058'), W: 10 },
      mtTatu: { b: '#1c1c22', a: '#33333e', f: '#e83a8a', piso: PISO.lajota('#4a4a52', '#3e3e46'), W: 9 }, mtJoia: { b: '#2a1e1a', a: '#f4ede2', f: '#c9a043', piso: PISO.lajota('#f4f0ea', '#e4ddd4'), W: 9 }, mtEsporte: { b: '#2a2e36', a: '#eef0f2', f: '#f26a1e', piso: PISO.lajota('#d9dcdf', '#c8ccd0'), W: 12 } };   // (8.0.32) (o molde de reserva: as plantas de verdade ficam no lojasMetro.js)
    const FN_LOJA = { mtAcademia: () => (M.acad && M.acad._L.A ? M.acad.recepcao() : treinoFisico(PRECO_ACAD)),   /* (8.0.14) a Academia Pulso (academiaMetro.js): a recepção da Tainá */
      mtRest: () => cardapio(PRATOS_REST), mtLoja: () => (M.roupas && M.roupas._L.rm ? M.roupas.atender() : menuGrife()), mtSalao: () => (M.salao && M.salao._L.rs && M.roupas && M.roupas._ui ? M.salao.atender() : menuSalao()), mtConc: menuConc, mtImob: menuImob, mtTatu: () => (M.estilo && M.estilo._L.re ? M.estilo.atender() : Promise.resolve()), mtJoia: async () => { if (M.fam && M.fam.joalheria && await M.fam.joalheria()) return; return M.estilo && M.estilo._L.re ? M.estilo.atender() : undefined; },   /* (8.0.58) com quem mora junto: os anéis de noivado antes dos acessórios */ mtEsporte: () => (M.esp && M.esp._L.re ? M.esp.atender() : Promise.resolve()),   /* (8.0.49) o Téo (esporteMetro.js) */   /* (8.0.32) o Dante e a Valentina (estiloMetro.js) */ mtPesca: () => (M.mar ? (M.mar.atenderLoja ? M.mar.atenderLoja() : M.mar.abrirLoja()) : Promise.resolve()) };   /* (8.0.5) o Seu Dito fala antes de abrir a loja */
    function construirLoja(A, nome) {
      // (8.0.4) as seis lojas têm planta própria no lojasMetro.js; o molde antigo abaixo fica de reserva se o arquivo não vier
      if (M.lojas && M.lojas.tem(nome)) { try { const R = M.lojas.construir(A, nome); if (R) return R; } catch (e) { console.warn('[Metrópole] loja nova:', nome, e); } }
      const k = K(), Tm = TEMA[nome], B = sala(A, { W: Tm.W, D: 6.6, fundo: 0x10141a, dist: 6.2, baixo: Tm.b, alto: Tm.a, friso: Tm.f, porta: Tm.f, capacho: Tm.b, piso: Tm.piso }), { x0, x1, z0, z1 } = B;
      const marina = nome === 'mtPesca' && M.mar;                       // (8.0.1) a lojinha do píer é montada pelo pescamar.js (balcão próprio, aquário, varas, carta náutica)
      if (!marina) { B.box(2.6, 1.0, 0.55, k.escuro(Tm.b), 0, 0, z0 + 1.4); B.box(2.7, 0.05, 0.65, Tm.f, 0, 1.0, z0 + 1.4); B.box(0.3, 0.22, 0.26, '#2a2a2e', 0.8, 1.05, z0 + 1.4); B.bloq(0, z0 + 1.4, 2.7, 0.65); }
      const FN = FN_LOJA;
      B.npc({ id: 'mtAt', seed: semDe(nome) % 900 + 50, fem: nome === 'mtLoja' || nome === 'mtSalao' || nome === 'mtImob', x: 0, z: z0 + 0.7, yaw: SUL, cores: marina ? ['#2a5a8a', '#3a3a40', '#f4f4f0', '#f2c230'] : [Tm.f === '#1c1c1f' ? '#f4f4f0' : Tm.f, '#2a2a2e', '#f4f4f0', '#3a3a40'], nome: marina && M.mar.nomeVendedor ? M.mar.nomeVendedor() : T(PT[{ mtAcademia: 'academia', mtRest: 'rest', mtLoja: 'loja', mtSalao: 'salao', mtConc: 'conc', mtImob: 'imob', mtPesca: 'pesca' }[nome]]), voz: 0, ax: 0, az: z0 + 2.3, txt: marina && M.mar.txtVendedor ? M.mar.txtVendedor : TX.atend, fn: FN[nome] });
      if (nome === 'mtAcademia') { for (const dx of [-3.4, -2.2]) { B.box(0.7, 0.2, 1.7, '#2a2a2e', dx, 0, z0 + 1.2); B.box(0.7, 0.3, 0.1, '#e8742a', dx, 1.2, z0 + 0.4); for (const e of [-0.3, 0.3]) B.box(0.06, 1.2, 0.06, '#c9ced4', dx + e, 0, z0 + 0.4); B.bloq(dx, z0 + 1.2, 0.72, 1.72); } B.box(0.4, 0.9, 1.8, '#3a3a40', x1 - 0.4, 0, 0); for (let i = 0; i < 5; i++) B.box(0.3, 0.14, 0.14, '#1c1c1f', x1 - 0.42, 0.94, -0.7 + i * 0.35); B.bloq(x1 - 0.4, 0, 0.42, 1.82); B.box(0.5, 0.42, 1.5, '#2a2a2e', 2.6, 0, z0 + 1.3); B.box(1.6, 0.05, 0.05, '#c9ced4', 2.6, 1.15, z0 + 0.8); for (const e of [-0.5, 0.5]) B.box(0.06, 1.2, 0.06, '#c9ced4', 2.6 + e, 0, z0 + 0.8); B.bloq(2.6, z0 + 1.3, 1.6, 1.5); }
      if (nome === 'mtRest') { for (const [mx, mz] of [[-2.9, 0.6], [2.9, 0.6], [-2.9, -1.4]]) { k.mesaRedonda(B, mx, mz, 0.42, '#f4f0e8'); B.box(0.1, 0.14, 0.1, '#c8202e', mx, 0.76, mz); for (const sd of [-1, 1]) { k.cadeira(B, mx + sd * 0.74, mz, sd > 0 ? OESTE : LESTE, '#6a3a22', '#c8202e'); B.sentar(mx + sd * 0.74, mz, -sd, 0, 0.5); } } k.planta(B, x1 - 0.5, z0 + 0.5, 1.2); k.quadro(B, 'N', 2.6, 1.6, 0.7, 0.5, (g, w, h) => { pxl(g, '#f4ecd8', 0, 0, w, h); pxl(g, '#c8202e', 4, 4, w - 8, 3); for (let i = 0; i < 4; i++) pxl(g, '#5a4030', 5, 11 + i * 4, w - 10, 1); }, { moldura: '#c9a43a', ppm: 44 }); }
      if (nome === 'mtLoja') { for (const [rx, cs] of [[-3.2, ['#c8202e', '#2a64b8', '#f2c230', '#1c1c1f']], [3.2, ['#e86a9a', '#f4f4f0', '#4f9a3f', '#7a4fb0']]]) { B.box(0.05, 1.5, 0.05, '#c9ced4', rx, 0, -1.0); B.box(0.05, 1.5, 0.05, '#c9ced4', rx, 0, 0.8); B.box(0.05, 0.05, 1.9, '#c9ced4', rx, 1.5, -0.1); cs.forEach((c, i) => B.box(0.5, 0.8, 0.12, c, rx, 0.66, -0.85 + i * 0.5)); B.bloq(rx, -0.1, 0.5, 1.9); } B.box(0.9, 2.0, 0.9, '#f4ecd8', x0 + 0.6, 0, z0 + 0.6); B.box(0.8, 1.8, 0.04, '#e86a9a', x0 + 0.6, 0.1, z0 + 1.06); B.bloq(x0 + 0.6, z0 + 0.6, 0.92, 0.92); B.box(0.4, 1.0, 0.24, '#1c1c1f', 2.4, 0.6, z0 + 0.4); B.box(0.28, 0.28, 0.24, '#e8d0b0', 2.4, 1.6, z0 + 0.4); B.box(0.3, 0.6, 0.2, '#3a3a40', 2.4, 0, z0 + 0.4); B.bloq(2.4, z0 + 0.4, 0.42, 0.3); }
      if (nome === 'mtSalao') { for (const cx of [-2.6, 2.6]) { B.box(0.6, 0.12, 0.6, '#2a2a2e', cx, 0.42, z0 + 1.0); B.box(0.6, 0.6, 0.1, '#2a2a2e', cx, 0.54, z0 + 0.72); B.box(0.1, 0.42, 0.1, '#c9ced4', cx, 0, z0 + 1.0); B.box(0.5, 0.05, 0.5, '#c9ced4', cx, 0, z0 + 1.0); B.bloq(cx, z0 + 1.0, 0.62, 0.62); k.quadro(B, 'N', cx, 1.55, 0.8, 1.0, (g, w, h) => { pxl(g, '#cfe8f4', 0, 0, w, h); pxl(g, '#e8f4fa', 3, 3, 6, h - 10); }, { moldura: '#2a8a84', ppm: 30 }); } B.box(0.7, 0.8, 0.6, '#f4f4f0', x1 - 0.5, 0, 0.6); B.box(0.5, 0.1, 0.4, '#8ad0cc', x1 - 0.5, 0.8, 0.6); B.bloq(x1 - 0.5, 0.6, 0.72, 0.62); k.planta(B, x0 + 0.5, z0 + 0.5, 1.1); }
      if (nome === 'mtConc') { const m = mt(); [[-4.2, VEICULOS.find((v) => !m.veic[v.id]) || VEICULOS[7]], [4.2, VEICULOS[4]]].forEach(([vx, V]) => { B.box(V.tipo === 'moto' ? 2.6 : 4.4, 0.12, 2.3, '#3a4048', vx, 0, -0.6); const md = modeloVeiculo(A, V, m.veic[V.id] || V.cor); md.malha.position.set(vx, 0.12, -0.6); md.malha.rotation.y = vx < 0 ? 0.35 : -0.35; B.grupo.add(md.malha); B.bloq(vx, -0.6, V.tipo === 'moto' ? 2.2 : 3.8, 2.0); }); }
      if (nome === 'mtImob') { B.box(1.4, 0.74, 0.8, '#8a5a2b', -2.4, 0, 0.4); B.box(1.1, 0.06, 0.6, '#5aa848', -2.4, 0.74, 0.4); for (const [dx, h, c] of [[-0.3, 0.3, '#f2e2c0'], [0.1, 0.5, '#c9b38c'], [0.36, 0.22, '#d8a080']]) B.box(0.22, h, 0.22, c, -2.4 + dx, 0.8, 0.4); B.bloq(-2.4, 0.4, 1.42, 0.82);
        [[-2.6, '#c8552b'], [-1.6, '#5a6a7a'], [1.9, '#4a6a4a'], [2.9, '#c9a43a']].forEach(([qx, c]) => k.quadro(B, 'N', qx, 1.65, 0.7, 0.5, (g, w, h) => { pxl(g, '#9ad0ec', 0, 0, w, h); pxl(g, '#5aa848', 0, h - 6, w, 6); pxl(g, '#f2e2c0', w / 2 - 8, h - 16, 16, 10); pxl(g, c, w / 2 - 10, h - 20, 20, 4); }, { moldura: '#b88a10', ppm: 44 })); k.planta(B, x1 - 0.5, z0 + 0.5, 1.2); }
      if (marina) { try { for (const a2 of M.mar.decorarLoja(B, k)) B.ac(a2.x, a2.z, a2.r, a2.txt, a2.fn); } catch (e) { console.warn('[Metrópole] lojinha do píer:', e); } return pronto(B); }
      k.luz(B, 0xfff4e0, 0.45, 9, 0, 2.4, 0);
      return pronto(B);
    }
    // ---- A PESCA: a partir da 8.0.1 fica no pescamar.js (a marina, o píer, o barco, os 60 peixes de mar)
    // ---- os menus das lojas
    async function menuGrife() {
      const m = mt(), r = await card({ tit: t(TX.lojaQ, dd().fakes | 0), ops: GRIFE.map(([k2, p]) => ({ t: T(TX[k2]), sub: m.grife.includes(k2) ? T(TX.lojaTem) : t(TX.fakes, p), off: m.grife.includes(k2) })).concat([{ t: T(TX.cancelar) }]) });
      if (r < 0 || r >= GRIFE.length) return; const [k2, p] = GRIFE[r]; if (!pagar(p)) return semGrana();
      m.grife.push(k2); try { Espectros.mover('confiante', 2, 'roupa de grife'); } catch (e) { /* ok */ } gravar(); await avisoCard(t(TX.lojaOk, T(TX[k2])));
    }
    async function menuSalao() {
      const r = await card({ tit: t(TX.salaoQ, dd().fakes | 0), ops: SALAO.map(([k2, p]) => ({ t: T(TX[k2]), sub: t(TX.fakes, p) })).concat([{ t: T(TX.cancelar) }]) });
      if (r < 0 || r >= SALAO.length) return; const [, p, n] = SALAO[r]; if (!pagar(p)) return semGrana();
      await api.preto(true, 350); dd().precisaBanho = false; try { Espectros.mover('confiante', n, 'salão'); api.tickHorario(1 / api.H_POR_S); } catch (e) { passar(1); } await api.esperar(500); await api.preto(false, 350); gravar(); await avisoCard(T(TX.salaoOk));
    }
    // (8.10.0) o vendedor entrega a chave, com a frase do veículo que ele levou
    async function falaCompra(v) {
      const L = v.tipo === 'moto' ? [TX.cvM1, TX.cvM2] : v.preco >= 95000 ? [TX.cvA1, TX.cvA2] : [TX.cvC1, TX.cvC2]; try { await api.fala('mtAt', t(pk(L), v.nome)); if (typeof Dialogo !== 'undefined') Dialogo.esconder(); } catch (e) { /* sem o vendedor na sala */ }
    }
    async function menuConc(op) {
      const m = mt();
      if (M.conc && M.vm) { let r = null; try { r = await M.conc.abrir(op); } catch (e) { console.warn('[Metrópole] concessionária:', e); } if (r) { pintarHud(); if (r.comprou) await falaCompra(r.comprou); return; } }   // (8.10.0, pedido do Herick) o carrossel em 3D (concessionaria.js); sem ele, o cartão de antes
      const r = await card({ tit: t(TX.concQ, dd().fakes | 0), ops: VEICULOS.map((v) => ({ t: t(TX.vLinha, v.nome, dur(v.min)), sub: m.veic[v.id] ? T(m.usa === v.id ? TX.vUsando : TX.vSeu) : t(TX.fakes, v.preco) })).concat([{ t: T(TX.cancelar) }]) });
      if (r < 0 || r >= VEICULOS.length) return; const v = VEICULOS[r], tem = !!m.veic[v.id];
      const ops = tem ? [{ t: T(TX.vUsar), off: m.usa === v.id, pri: m.usa !== v.id }, { t: t(TX.vPintar, PINTAR(v)) }, { t: T(TX.cancelar) }] : [{ t: t(TX.vComprar, v.preco), pri: true }, { t: T(TX.cancelar) }];
      const r2 = await card({ tit: t(TX.vOpQ, v.nome), txt: T(v.tipo === 'moto' ? TX.vMoto : TX.vCarro) + ' · ' + dur(v.min), ops });
      if (!tem) { if (r2 !== 0) return; if (!pagar(v.preco)) return semGrana(); m.veic[v.id] = v.cor; m.usa = v.id; gravar(); await avisoCard(t(TX.vOk, v.nome, dur(v.min))); return; }
      if (r2 === 0) { m.usa = v.id; gravar(); return; }
      if (r2 === 1) { const c = await card({ tit: T(TX.vCor), cores: true, ops: CORES_V.map((cor) => ({ cor })) }); if (c < 0) return; if (!pagar(PINTAR(v))) return semGrana(); m.veic[v.id] = CORES_V[c]; gravar(); await avisoCard(T(TX.vPintou)); }
    }
    const rendaLote = (im) => Math.round((LOTES[im.lote] || 22000) * RENDA_SEM * (im.par ? K_PAR : (NEGOCIOS.find((n) => n[0] === im.neg) || [0, 1])[1]) / 5) * 5;
    const nomeNeg = (im) => (im.par ? t(TX.nPar, T(TX[im.neg]), T((PARES.find((p) => p[0] === im.par) || [0, ''])[1])) : T(TX[im.neg]));
    async function menuImob() {
      const m = mt(), d = dd(); m.casasTem = m.casasTem || [0];
      // (8.0.11) os imóveis de renda (imoveisMetro.js): gerenciar o que já tem e o presente para quem namora
      const IM = M.imoveis, nInv = IM ? IM.contaInvest() : m.imoveis.length, pp = IM ? IM.presentePossivel() : null;
      const extra = [], nPend = IM && IM.nPend ? IM.nPend() : 0;
      if (nPend) extra.push({ k: 'pend', o: { t: '! ' + t(IM._tx ? IM._tx.menuRes : 'Resolver nos pontos ({0})', nPend), pri: true } });   // (8.0.46) o que espera o jogador (os imprevistos viraram pendência com prazo)
      if (IM && IM.daqui().length) extra.push({ k: 'ger', o: { t: T(TX.iGerir), pri: !nPend } });
      if (pp) extra.push({ k: 'pres', o: { t: t(TX.iPresente, pp.nome), sub: T(TX[NEG_PAR[pp.id]]) } });
      const r00 = await card({ tit: t(TX.imobQ, d.fakes | 0), ops: [{ t: T(TX.iCasas) }, { t: t(TX.iLotes, nInv) }].concat(extra.map((x) => x.o)).concat([{ t: T(TX.cancelar) }]) });
      const ex = r00 >= 2 ? extra[r00 - 2] : null;
      if (ex && ex.k === 'pend') { await IM.menuPendencias(); return; }
      if (ex && ex.k === 'ger') { await IM.painel(); return; }
      if (ex && ex.k === 'pres') {
        const par = await IM.oferecerPresente(); if (!par) return;
        if (M.cenas) { await api.preto(true, 450); await fechar(); }
        if (!M.cenas) await cenaPresente(par);   // (sem o cenasMetro.js: a cena antiga, dentro da imobiliária; ela já soma a amizade)
        let ok = false; try { ok = M.cenas ? await M.cenas.presente({ par, noite: dd().hora >= 18.5 || dd().hora < 5.6 }) : false; } catch (e) { console.warn('[Metrópole] presente:', e); }
        if (M.cenas) try { api.Amizade.somar(par.id, ok ? 12 : 8); Espectros.mover('humilde', 3, 'presenteou quem ama'); } catch (er) { /* ok */ }
        if (M.cenas) { M.ocupado = false; await abrirMapa(); M.ocupado = true; }
        await avisoCard(t(TX.loteOk, nomeNeg({ par: par.id, neg: NEG_PAR[par.id] }))); return;
      }
      const r0 = r00 >= 2 ? -1 : r00;
      if (r0 === 0) {
        const r = await card({ tit: T(TX.iCasas), ops: CASAS.map((c, i) => ({ t: T(TX[c.k]), sub: m.casa === i ? T(TX.cMora) : m.casasTem.includes(i) ? T(TX.cMudar) : t(TX.fakes, c.preco), off: m.casa === i })).concat([{ t: T(TX.cancelar) }]) });
        if (r < 0 || r >= CASAS.length) return; if (!m.casasTem.includes(r)) { if (!pagar(CASAS[r].preco)) return semGrana(); m.casasTem.push(r); }
        m.casa = r; gravar(); await avisoCard(t(TX.cOk, T(TX[CASAS[r].k]))); return;
      }
      if (r0 !== 1) return;
      // (8.1.1, pedido do Herick: "a HUD está muito feia e tem pouco texto") uma linha por ponto: o nome com a rua, como é o lugar e, à
      //   direita, o preço, quanto rende por semana e em quantas semanas o dinheiro volta; o que já é seu aparece em verde com o negócio
      const r = await card({ tit: t(TX.iLotes, nInv), rica: true, txt: t(TX.lotesTxt, d.fakes | 0), ops: LOTES.map((p, i) => { const im = m.imoveis.find((x) => x.lote === i && !x.cidade), rs = im ? rendaLote(im) : Math.round(p * RENDA_SEM / 5) * 5;
        return { t: t(TX.lote, i + 1) + ' · ' + T(TX['loteN' + i]), sub: im ? t(TX.loteSeu, nomeNeg(im)) : T(TX['loteD' + i]), tem: !!im, off: !!im || (nInv >= 5),
          chips: im ? [[T(TX.loteRendeC), t(TX.fakesSem, rs)]] : [[T(TX.lotePreco), t(TX.fakes, p)], [T(TX.loteRendeC), t(TX.fakesSem, rs)]] }; }).concat([{ t: T(TX.cancelar) }]) });
      if (r < 0 || r >= LOTES.length || nInv >= 5) return; if ((d.fakes | 0) < LOTES[r] && !d.devInfinito) return semGrana();
      const par = parAtual(), lista = NEGOCIOS.map(([k2]) => ({ k: k2, par: null })); if (!IM && par && NEG_PAR[par.id] && !m.imoveis.some((x) => x.par === par.id)) lista.unshift({ k: NEG_PAR[par.id], par: par.id });   // (8.0.11) com o imoveisMetro.js o presente tem opção própria
      const r2 = await card({ tit: T(TX.negQ), ops: lista.map((o, i) => ({ t: o.par ? t(TX.nPar, T(TX[o.k]), par.nome) : T(TX[o.k]), pri: !!o.par && i === 0 })).concat([{ t: T(TX.cancelar) }]) });
      if (r2 < 0 || r2 >= lista.length) return; if (!pagar(LOTES[r])) return semGrana();
      const im = { lote: r, neg: lista[r2].k, par: lista[r2].par }; if (IM) IM.norm(im); m.imoveis.push(im); if (!m.rendaDia) m.rendaDia = d.dia; gravar();
      if (im.par) await cenaPresente(par);
      await avisoCard(t(TX.loteOk, nomeNeg(im)) + '\n' + t(TX.loteRende, rendaLote(im)));
    }
    // a CENA do presente: o jogador conta para quem namora que comprou um ponto para ele(a); a alegria, o pulo, o abraço de longe
    async function cenaPresente(par) {
      const s = S(), J = s.jog, R = s.dentro; if (!R || !par) return;
      await api.preto(true, 400);
      const P = criarPar(par); M.temp.push(P); const e = R.entrada; emPe(J, e.x - 0.7, e.z - 0.6, LESTE); emPe(P, e.x + 0.7, e.z - 0.6, OESTE);
      s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.mtPar = { A: P, nome: par.nome, voz: NPC_HOMEM[par.id] ? 3 : 0 };
      api.camCena({ px: e.x, py: 1.6, pz: e.z + 2.6, tx: e.x, ty: 1.15, tz: e.z - 0.6 });
      await api.preto(false, 400);
      await api.fala('jog', t(TX.par1)); P.poseFn = poseTorce; await api.fala('mtPar', t(TX.par2)); P.poseFn = null; await api.andar(P, [[e.x - 0.05, e.z - 0.6]], 1.6).catch(() => {}); P.poseFn = (A, m2) => { braco(m2.bracoE, 1.2, -0.5, 0.2); braco(m2.bracoD, 1.2, 0.5, 0.2); }; await api.fala('mtPar', t(TX.par3));
      try { Dialogo.esconder(); api.Amizade.somar(par.id, 10); Espectros.mover('humilde', 3, 'presenteou quem ama'); } catch (er) { /* ok */ }
      await api.preto(true, 400); soltarTemp(); delete s.falantesExtra.mtPar; api.camCena(null); emPe(J, e.x, e.z, e.yaw); await api.preto(false, 400);
    }

    // ================================================================ A VIDA NA CIDADE GRANDE: a mudança, o dia novo, o patrocínio, as férias
    async function ativar(I) {
      const m = mt(), d = dd(), troca = !!m.ativa && m.clube !== I.k; M.ocupado = true;
      try {
        S().modo = 'cena'; api.UI().ctl.hidden = true; await api.preto(true, 500);
        const SBm = SB(), cidK = (k) => (SBm && SBm.chaveCidade ? SBm.chaveCidade(k) : 'clube|' + k), k0 = m.clube, cid0 = m.cidadeK || (k0 ? cidK(k0) : ''), cid1 = I.cidadeK || cidK(I.k);
        const usaMud = !!M.mud && !!(SBm && SBm.mundo && SBm.mundo());   // (8.0.29) sem o mundo.js não há cidade de verdade: a regra antiga
        const mudou = usaMud && ((!!cid0 && cid0 !== cid1) || (!m.ativa && !!I.fora));   // (8.0.29) outra cidade (também voltando da Série B ou direto da cidadezinha para fora do Brasil): a mudança com o avião
        const L0 = k0 && SBm && SBm.lugarDe ? SBm.lugarDe(k0) : null;
        if (troca && !usaMud) { (m.antigas = m.antigas || []).push({ clube: m.clube, casas: (m.casasTem || [0]).filter((c) => c > 0) }); for (const im of m.imoveis) if (!im.cidade) im.cidade = m.clube; m.casa = 0; m.casasTem = [0]; }   // (sem o mudanca.js: a regra antiga)
        Object.assign(m, { ativa: true, clube: I.k, vila: null, onde: 'casa', ultDia: d.dia }); m.cidadeK = cid1; if (!usaMud) m.semMapa = I.k; else if (!m.semMapa || mudou || !troca) m.semMapa = cid1;   // (8.0.29) sem o mundo.js: a semente de antes (a do clube)
        if (mudou) {
          const pc = parCasa(); S().manterPreto = true; try { await abrirMapa(); } finally { S().manterPreto = false; M.ocupado = true; }   // (o mapa da cidade nova, ainda no preto: a cena do avião usa o grupo dele)
          try { await M.mud.mudar({ de: L0 ? Object.assign({}, L0) : null, para: Object.assign({}, I.lugar || {}), deK: cid0, paraK: cid1, par: pc, clube: I.time.nome, cor: (I.time.uni || ['#c8202e'])[0] }); }
          catch (e) { console.warn('[Metrópole] mudança:', e); }
          await fechar();
        } else if (I.div !== 'A' && !I.fora) await card(k0 === I.k ? { tit: T(TX.voltaB1), txt: t(TX.voltaB2, I.time.nome, lugarTxt(I)) } : { tit: I.liga, txt: t(TX.mud2C, I.time.nome, lugarTxt(I)) });   // (9.8.0) um clube do Brasileirão B, com ele já morando na cidade grande
        else if (!(await chamadoDoPresidente(I))) await card(I.fora && I.liga ? { tit: I.liga + '!', txt: t(TX.mud2F, I.time.nome, lugarTxt(I)) } : { tit: T(TX.mud1), txt: t(TX.mud2, I.time.nome, lugarTxt(I)) });   // (8.1.4) outro clube da mesma cidade, fora do Brasil: a liga de lá
        if (k0 && !m.avisarNivel) { m.nivelA = true; if (k0 === I.k && !m.ctA && I.div !== 'A') m.ctA = I.k; }   // (9.8.0) save antigo que tinha voltado para a cidadezinha: ele já passou pelo nível de cima, as habilidades não caem de novo, e o clube que caiu com ele continua com o CT que tinha
        if (!m.nivelA && (I.div === 'A' || I.fora)) { m.nivelA = true; let mudou = false; try { mudou = SB().subirNivel(); } catch (e) { /* nada */ } if (mudou || m.avisarNivel) await avisoCard(T(TX.nivel), I.fora && I.liga ? I.liga + '!' : T(TX.mud1)); m.avisarNivel = false; }   // (8.0.29) fora: o nome da liga de lá
        if (!k0 && (!troca || mudou)) { await avisoCard(T(TX.mud3)); if (!I.fora && !dd().pais) await avisoCard(T(TX.mud4)); } else if (troca && !usaMud && (m.imoveis.length || (m.antigas[m.antigas.length - 1].casas || []).length)) await avisoCard(T(TX.mudCasa));   // (8.0.29) a 1ª vez na cidade grande (também direto para fora); fora não tem ônibus para a cidadezinha
        await convidarPar(); gravar();
      } finally { M.ocupado = false; }
      await abrirMapa();
    }
    // (8.5.2, pedido do Herick) O PRESIDENTE (presidente.js): subiu da 2ª para a 1ª divisão com o clube. A sala da presidência e a casa nova na cidade grande; quem já tem casa boa ganha um
    //   bônus. Devolve true quando a cena rodou (a tela termina preta).
    async function chamadoDoPresidente(I) {
      const sb = SB(), m = mt(); if (!sb || !sb.presidentePendente || !sb.presidentePendente()) return false; m.casasTem = m.casasTem || [0]; let r = null;
      try { r = await sb.presidenteChama({ temCasa: m.casasTem.some((c) => c >= 2), cidade: lugarTxt(I), fora: !!I.fora, mora: !!parCasa() }); } catch (e) { console.warn('[Metrópole] presidente:', e); }
      if (r && r.casa) { if (!m.casasTem.includes(2)) m.casasTem.push(2); m.casa = 2; m.casaPres = dd().dia; m.quintalPres = null; gravar(); try { await visitaPresidente(!!r.pulou); } catch (e) { console.warn('[Metrópole] a visita à casa:', e); } } else if (r && r.bonus) { try { api.somDinheiro(); api.ganhoNaTela(r.bonus); } catch (e) { /* nada */ } } gravar(); return !!r;
    }
    // (9.3.0) A VISITA À CASA NOVA (a segunda metade da cena do presidente, na casa de verdade): a sala, o quintal, o canto vazio que ELE decide e, no fim da tarde, o presente entregue. O canto fica
    //   assim para sempre (m.quintalPres, desenhado no construirCasa). Começa e termina com a tela preta. curta: a cena foi pulada, fica só a escolha
    async function visitaPresidente(curta) {
      const RL = S().rel, sb = SB(), m = mt(); if (!RL || !RL.emCasa || !sb || !sb.presidenteClube || (m.casa | 0) !== 2 || m.quintalPres != null) return; RL.ligarMetro(CTX_REL);
      const pr = sb.presidenteClube(), par = parCasa(), esp = (ms) => api.esperar(ms), CAN = () => { const R = S().dentro, V = R && R.mtCasaV; return V && V.quintal; }, cala = () => { try { Dialogo.esconder(); } catch (e) { /* nada */ } }, yawPara = (dx, dz) => Math.atan2(-dz, dx);
      const ap0 = { genero: pr.fem ? 'F' : 'M' }, RP = (S().f2 && S().f2._roupas && S().f2._roupas.ROUPAS) || {}, terno = Math.max(0, (RP[pr.fem ? 'F' : 'M'] || []).findIndex((x) => x && x.n === (pr.fem ? 'Terno feminino marinho' : 'Terno azul-marinho')));   // (o mesmo terno da presidência, sem os acessórios)
      for (const c of ['pele', 'cabelo', 'estilo', 'barba', 'rosto', 'labio', 'corBarba']) if (pr.ap && pr.ap[c] != null) ap0[c] = pr.ap[c];
      const cT = pr.fem ? ['#1f2a44', '#1f2a44', '#f2f2ee', '#1c1c1f'] : ['#1c1c26', '#1c1c26', '#f2f2ee', ((info() || {}).time || { uni: [] }).uni[0] || '#a3162a'], ator = () => api.criarNPCFixo(ap0, pr.fem, 1, cT, { roupaId: terno, coresId: cT }); let e = -1;
      const escolhe = async () => { while (e < 0 || e > 2) e = await card({ tit: T(TX.vpT), txt: T(TX.vpQ), ops: TX.vpO.map((x, i) => ({ t: T(x), pri: i === 0 })) }); return e; };
      if (curta) {                                                         // (já no quintal: com o cartão por cima do preto aberto, aparecia a rua da cidadezinha)
        await RL.emCasa({ id: 'presid', nome: '', ator, vazio: true }, async (st) => { const q = CAN(); st.k.dePe(st.J, q.x - 1.0, -0.1, yawPara(0, 1)); st.k.cam(q.x + 0.75, 1.95, 1.35, q.x - 1.0, 0.6, 2.1); await esp(300); m.quintalPres = await escolhe(); gravar(); }, true);
        if (m.quintalPres == null) { m.quintalPres = 0; gravar(); } return;
      }
      await RL.emCasa({ id: 'presid', nome: pr.nome, fem: pr.fem, mora: false, ator }, async (st) => {
        const { k, A, J } = st, q = CAN(), ir = (a, x, z, v) => { const nav = k.nav(), r = nav && nav.caminho ? nav.caminho(a.x, a.z, x, z) : null; return Promise.race([api.andar(a, r && r.length ? r.map((p) => [p.x, p.z]) : [[x, z]], v || 1.3).catch(() => {}), esp(7000)]); }, olha = (a, b) => { a.yawAlvo = yawPara(b.x - a.x, b.z - a.z); };
        A.poseFn = null; st.leg(T(TX.vpLeg)); await esp(1500); st.leg(''); await api.fala(st.voz, T(TX.vp1)); st.rosto(); await api.fala(st.voz, T(TX.vp2)); cala();
        // para o quintal: o presidente na frente, ele atrás; a câmera já espera lá fora
        await api.preto(true, 300); k.dePe(A, q.x - 0.45, -0.1, SUL); k.dePe(J, q.x - 1.35, -0.55, SUL); k.cam(q.x + 0.9, 1.95, q.z + 2.7, q.x - 0.7, 0.85, q.z - 1.2); await api.preto(false, 350);
        await Promise.all([ir(A, q.x + 0.05, 0.75, 1.1), ir(J, q.x - 0.7, 0.35, 1.1)]); olha(A, J); olha(J, A); await api.fala(st.voz, T(TX.vp3)); cala();
        const cx = q.x - 1.2, cz = 2.4; k.cam(q.x + 0.75, 1.95, 1.35, cx, 0.45, cz + 0.1); A.yawAlvo = yawPara(cx - A.x, cz - A.z); J.yawAlvo = yawPara(cx - J.x, cz - J.z); await esp(900); k.cam(q.x - 1.2, 1.6, 2.75, q.x - 0.3, 1.02, 0.5); olha(A, J); A.yawAlvo += 0.5; olha(J, A); J.yawAlvo -= 0.45; await api.fala(st.voz, T(TX.vp4)); cala();
        m.quintalPres = await escolhe(); gravar(); await api.fala('jog', T(TX.vpO[e]) + '.'); await api.fala(st.voz, T(TX.vpR[e])); await api.fala(st.voz, t(TX.vp5)); cala(); await ir(A, q.x - 1.3, -0.4, 1.3);
      }, true);
      if (m.quintalPres == null) { m.quintalPres = 0; gravar(); return; }
      if (dd().hora < 17.4) passar(17.4 - dd().hora);                      // (o presente chega no fim da tarde: o relógio acompanha)
      const o2 = par ? { id: par.id, nome: par.nome, fem: !NPC_HOMEM[par.id], mora: true } : { id: 'presid', nome: '', ator, vazio: true };
      await RL.emCasa(o2, async (st) => {   // no fim da tarde: a casa montada de novo, já com o presente
        const { k, A, J } = st, q = CAN(), px = q.x - 1.2, pz = 2.35, X = [[px + 0.02, pz, 0.46], [px + 0.08, pz, 0.5], [q.x - 0.35, 2.15, 0]][m.quintalPres | 0], rf = m.quintalPres === 2; A.poseFn = null; if (par) { k.dePe(A, q.x + (rf ? 0.5 : 0.15), rf ? 2.3 : 3.2, yawPara(-0.8, rf ? 0.35 : -0.75)); }
        if (m.quintalPres === 2) { k.dePe(J, X[0], X[1], yawPara(-0.7, 0.7)); if (S().dentro.mtRefl) S().dentro.mtRefl(false); } else { k.dePe(J, X[0], X[1], LESTE); J.sentado = true; J.assento = X[2]; }
        if (rf) k.cam(q.x + 0.5, 1.8, -0.35, q.x - 0.25, 1.2, 2.9); else k.cam(q.x + 1.1, 1.75, 0.5, q.x - 0.7, 0.8, 2.3); st.leg(T(TX.vpD)); await esp(2200); st.leg(''); if (m.quintalPres === 2) { if (S().dentro.mtRefl) S().dentro.mtRefl(true); await esp(900); J.yawAlvo = yawPara(0.75, -0.8); if (par) A.yawAlvo = yawPara(-0.6, -0.8); }
        if (rf) k.cam(q.x + 0.5, 1.7, 0.0, q.x - 0.2, 1.15, 2.6); else k.cam(q.x + 0.75, 1.35, 1.0, q.x - 0.75, 0.95, 2.35); await api.fala('jog', t(TX.vpU[m.quintalPres | 0])); cala(); k.cam(q.x + (rf ? 0.4 : 1.15), 1.95, rf ? -0.5 : 0.1, q.x - 0.4, rf ? 1.1 : 0.7, 2.6); await esp(1500); J.sentado = false; J.assento = 0;
      }, true);
      try { Espectros.mover('tranquilo', 3, 'a casa nova do presidente'); } catch (er) { /* nada */ } gravar();
    }
    // (8.5.2) o que o melhorMundo.js usa daqui
    const ctxMdo = (I) => ({ M, I, RL: S().rel, card, avisoCard, abrirMapa: async () => { M.ocupado = false; await abrirMapa(); M.ocupado = true; }, fechar, desmontarHud, passar, mt, par: parAtual, parVisual: () => (SB().parGala ? SB().parGala() : null), moraJunto: () => !!parCasa(),
      // em casa: a Bola do Mundo na mão dele (devolve quem tira) e o abraço dos dois
      taca: (st) => { const L = []; try { const J = st.J, b = J.m.bracoD, G = new api.Geo(), bx = (w, h, d, c, x, y, z) => G.box(w, h, d, c, x, y, z); bx(0.13, 0.06, 0.13, '#1b1d24', 0, 0, 0); bx(0.05, 0.12, 0.05, '#b8861a', 0, 0.09, 0); bx(0.16, 0.16, 0.16, '#e8b830', 0, 0.22, 0); bx(0.19, 0.09, 0.09, '#ffe07a', 0, 0.255, 0); bx(0.09, 0.19, 0.09, '#f2c230', 0, 0.205, 0); bx(0.09, 0.09, 0.19, '#ffe07a', 0, 0.255, 0); G.gt = 10; const q = G.malha(api.MAT); q.scale.setScalar(1.1); if (typeof usarCotovelo === 'function') try { usarCotovelo(b, 0.001, 0.001); } catch (e) { /* nada */ } (b.cotovelo || b).add(q); q.position.set(0.05, b.cotovelo ? -0.4 : -0.68, 0); q.rotation.z = -1.25; J.poseFn = (A, m2) => { braco(m2.bracoD, 0.95, 0.06, 0.75); }; L.push(q); } catch (e) { console.warn('[Metrópole] a taça em casa:', e); }
        return () => { for (const q of L) { if (q.parent) q.parent.remove(q); q.geometry.dispose(); } }; },
      abraco: (st) => { try { const { k, A, J, p0, p1 } = st, mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, n = Math.hypot(p1.x - p0.x, p1.z - p0.z) || 1, dx = (p1.x - p0.x) / n * 0.3, dz = (p1.z - p0.z) / n * 0.3, y0 = Math.atan2(-(p1.z - p0.z), p1.x - p0.x), po = M.fam && M.fam._POSE ? M.fam._POSE.abraco : k.POSE && k.POSE.abraco; k.dePe(J, mx - dx, mz - dz, y0, po); k.dePe(A, mx + dx, mz + dz, y0 + Math.PI, po); for (let i = 0; i < 9; i++) k.emitir('coracao', mx + (Math.random() - 0.5) * 0.8, 1.6, mz + (Math.random() - 0.5) * 0.8, { s: 0.12 + Math.random() * 0.08, vy: 0.3 + Math.random() * 0.2, v: 2 }); } catch (e) { /* sem o abraço */ } } });
    M.mdoAtivo = () => { try { return !!(SB() && SB().mdoAtivo && SB().mdoAtivo()); } catch (e) { return false; } };   // (as falas soltas da rua perguntam)
    async function convidarPar() {
      const m = mt(), p = parAtual(); if (p && m.parceiro === p.id) return; if (!p) m.parceiro = null; if (!p && api.parAtual && api.parAtual()) return;   // (8.6.0) quem namora um dos jovens do bairro (que ficam na cidadezinha) não chama outra pessoa para morar junto
      let q = p; if (!q) { let melhor = 59; for (const [id, nome] of PARES) { let v = -999; try { v = api.Amizade.valor(id); } catch (e) { /* não conhece */ } if (v > melhor) { melhor = v; q = { id, nome: T(nome), amigo: true }; } } }   // sem namoro: a pessoa mais próxima (60 corações ou mais)
      if (!q) return;
      const r = await card({ tit: q.nome, txt: t(TX.convQ, q.nome), ops: [{ t: T(TX.convSim), pri: true }, { t: fx(T(TX.convNao)) }] }); m.convidou = dd().dia;
      if (r !== 0) return;
      if (q.amigo) { try { api.Amizade.somar(q.id, -3); } catch (e) { /* nada */ } await card({ tit: q.nome, txt: T(TX.convNem) }); return; }
      m.parceiro = q.id; try { api.mariposa('historia'); } catch (e) { /* sem o aviso */ }   // (8.16.0) alguém vem morar junto
      if (await cenaMorar(q)) { try { api.Amizade.somar(q.id, 5); } catch (e) { /* nada */ } return; }   // (8.0.12) a cena do convite (as falas dela já dizem o sim)
      await card({ tit: q.nome, txt: T(TX.convOk) });
    }
    // (8.0.12) a cena de convidar para morar junto (cenasMetro.moraJunto): na calçada do prédio novo. Do mapa: fecha e volta para ele.
    async function cenaMorar(q) {
      if (!M.cenas || !M.cenas.moraJunto) return false;
      const s = S(), noMapa = !!(s.dentro && s.dentro.nome === 'mtMapa'); let ok = false;
      try { await api.preto(true, 450); if (s.dentro) await fechar(); ok = await M.cenas.moraJunto({ par: { id: q.id, nome: q.nome }, noite: dd().hora >= 18.5 || dd().hora < 5.6 }); }
      catch (e) { console.warn('[Metrópole] morar junto:', e); }
      if (noMapa) { const oc = M.ocupado; M.ocupado = false; await abrirMapa(); M.ocupado = oc; }
      return ok;
    }
    function novoDia(I) {
      const m = mt(), d = dd(); m.ultDia = d.dia;
      try { Espectros.buffDia(d.dia); } catch (e) { /* ok */ }   // (8.0.16) o efeito de um prato vence com os dias
      if (m.imoveis.length && d.dia - (m.rendaDia || d.dia) >= 7) {
        m.rendaDia = d.dia;
        if (M.imoveis) { const R = M.imoveis.semana(); d.fakes = (d.fakes | 0) + R.tot; m.rendaAviso = (m.rendaAviso | 0) + R.tot; m.rendaRel = M.imoveis.textoRel(R); }   // (8.0.11) a semana de cada ponto
        else { const v = m.imoveis.reduce((a, im) => a + rendaLote(im), 0); d.fakes = (d.fakes | 0) + v; m.rendaAviso = (m.rendaAviso | 0) + v; }
      }
      if (M.imoveis) M.imoveis.sortearEvento(d.dia);
      const valido = m.patro && d.dia <= (m.patro.ate | 0);
      if (!valido && !m.patroOferta && I && I.jogos >= 2 && d.dia - (m.patroDia || 0) >= 12 && typeof Marcas !== 'undefined' && typeof Calendario !== 'undefined') {
        const ids = Marcas.ids(), k = 1 + Math.min(1, (I.gols | 0) / 12);
        m.patroOferta = { id: ids[Math.floor(Math.random() * ids.length)], gol: Math.round(40 * k / 5) * 5, ass: Math.round(20 * k / 5) * 5, ate: Calendario.data(d).jan1 + 334 }; m.patroDia = d.dia;
      }
      const p = parAtual(); if (p && m.parceiro !== p.id && d.dia - (m.convidou || 0) >= 30) m.reconvidar = true;
    }

    // ================================================================ (8.0.11) A TV CHAMA (o serieb.js decide; aqui o celular, a cena e o dia)
    async function dadosTV(emi) {
      const imp = await Fases.carregar('imprensa').catch(() => null); if (!imp) { M.tvFalhaAte = performance.now() + 30000; return null; }
      const E = imp.EMISSORAS.find((e) => e.id === emi) || imp.EMISSORAS[0], rep = imp.REPORTERES.find((r) => r.emi === E.id) || imp.REPORTERES[0];
      return { E, rep, programa: ((imp.PROGRAMAS || {})[E.id] || {}).nome || E.nome };
    }
    async function eventoTV() {
      const sb = SB(); if (!sb || !sb.tv) return false;
      if (M.les && M.les.ativa()) return false;                          // (8.0.28) lesionado: a TV espera
      const st = sb.tv.estado(), d = dd();
      if ((st.marcado || st.pend) && M.tvFalhaAte && performance.now() < M.tvFalhaAte) return false;   // (o imprensa.js não veio: tenta de novo em 30 s)
      if (st.marcado) {
        const mk = st.marcado, passou = d.dia > mk.dia || (d.dia === mk.dia && d.hora >= mk.h + 1.5);
        const I = info(), Jg = I && I.jogo;
        if (!passou && d.dia === mk.dia && Jg && Jg.dia === d.dia && !Jg.fora) {   // caiu jogo no dia (copa sorteada depois): remarca sem punir
          const D = await dadosTV(mk.emi); const nv = sb.tv.remarcar(); await avisoCard(nv ? t(TX.tvRemarcou, D ? D.programa : '', typeof Calendario !== 'undefined' ? Calendario.longo(d, nv.dia) : nv.dia) : t(TX.tvCancelou, D ? D.programa : '')); return true;
        }
        if (!passou && d.dia === mk.dia && d.hora < mk.h - 2.5 && mk.lembrou !== d.dia) { const D = await dadosTV(mk.emi); if (!D) return false; sb.tv.lembrou(d.dia); await avisoCard(t(TX.tvLembra, D.programa, hh(mk.h)), D.programa); return true; }
        if (passou) { const D = await dadosTV(mk.emi); sb.tv.faltou(); await avisoCard(t(TX.tvFaltou, D ? D.programa : '')); return true; }
        if (d.dia === mk.dia && d.hora >= mk.h - 2.5) {
          const D = await dadosTV(mk.emi); if (!D) return false;
          const r = await card({ tit: D.programa, txt: t(TX.tvHoje, D.programa, hh(mk.h)), ops: [{ t: T(TX.tvIr), pri: true }, { t: T(TX.tvNaoVou) }] });
          if (r !== 0) { sb.tv.faltou(); await avisoCard(t(TX.tvFaltou, D.programa)); return true; }
          await api.preto(true, 400); await fechar(); d.hora = Math.max(d.hora, mk.h);
          let res = null; try { res = await sb.tv.programa(); } catch (e) { console.warn('[Metrópole] programa de TV:', e); }
          d.hora = Math.max(d.hora, mk.h + 1.4); gravar();
          M.ocupado = false; await abrirMapa(); M.ocupado = true; pintarHud();
          if (res) { try { api.somDinheiro(); } catch (e) { /* nada */ } await avisoCard(t(TX.tvCache, res.cache)); }
          return true;
        }
        return false;
      }
      if (st.pend && d.hora >= 8 && d.hora < 21) {
        const p = st.pend, D = await dadosTV(p.emi); if (!D) return false;
        const r = await card({ tit: T(TX.tvCel), txt: t(TX.tvMsg, D.programa, nomeJ()), ops: [{ t: T(TX.tvDescer), pri: true }, { t: T(TX.tvAgoraNao) }] });
        if (r !== 0) { sb.tv.recusar(); return true; }
        const dias = sb.tv.diasLivres().map((dia) => ({ dia, txt: typeof Calendario !== 'undefined' ? Calendario.longo(d, dia) : String(dia) }));
        await api.preto(true, 400); await fechar();
        let out = null; try { out = M.cenas ? await M.cenas.conviteTV({ motivo: p.motivo, adv: p.adv, gols: p.gols | 0, tipo: p.tipo, emi: p.emi, rep: D.rep, programa: D.programa, emissora: D.E.nome, van: { cor: D.E.cor, cor2: D.E.cor2, txt: D.E.txt }, dias, h: sb.tv.H ? sb.tv.H[p.tipo] : (p.tipo === 'estudio' ? 21 : 19), hTxt: hh(sb.tv.H ? sb.tv.H[p.tipo] : (p.tipo === 'estudio' ? 21 : 19)), noite: d.hora >= 18 || d.hora < 6 }) : await conviteSoCartao(D, dias, sb.tv.H[p.tipo]); } catch (e) { console.warn('[Metrópole] convite da TV:', e); }
        if (out && out.aceitou) sb.tv.aceitar(out.dia, D.rep.id); else sb.tv.recusar();
        M.ocupado = false; await abrirMapa(); M.ocupado = true;
        return true;
      }
      return false;
    }
    const nomeJ = () => { try { return PERSONAGEM.nome || ''; } catch (e) { return ''; } };
    // sem o cenasMetro.js: o convite vira só cartão (aceitar e o dia)
    async function conviteSoCartao(D, dias, h) {
      if (!dias.length) return { aceitou: false };
      const r = await card({ tit: D.programa, txt: t(TX.tvMsg, D.programa, nomeJ()), ops: [{ t: T(TX.tvIr), pri: true }, { t: T(TX.tvAgoraNao) }] }); if (r !== 0) return { aceitou: false };
      const r2 = await card({ tit: D.programa, ops: dias.map((x) => ({ t: x.txt + ' · ' + hh(h) })) }); return { aceitou: true, dia: (dias[r2] || dias[0]).dia };
    }
    // o que aparece no mapa quando ele está parado: a renda da semana, a proposta de patrocínio, o convite de novo, as férias
    async function eventosDoMapa(I) {
      const m = mt(), d = dd();
      if (SB() && SB().apresentacaoPendente && SB().apresentacaoPendente() && !(M.les && M.les.ativa())) {   // (8.0.28) lesionado: a apresentação espera a volta   // (8.0.25) a apresentação no clube novo: o estádio e a coletiva, e volta ao mapa
        try { await api.preto(true, 400); desmontarHud(); await fechar(); await SB().apresentacao(); await api.preto(true, 10); } catch (e) { console.warn('[Metrópole] apresentação:', e); }
        M.ocupado = false; await abrirMapa(); return;
      }
      if (SB() && SB().saida && SB().saida.pendente() && !(M.les && M.les.ativa()) && !jogoFora(I) && !(I.jogo && I.jogo.dia === d.dia && d.hora > I.jogo.h - 3)) { await cenaSaida(() => SB().saida.chamada()); return; }   // (8.0.46) o técnico chama: o empréstimo de quem forçou a saída, ou a conversa de quem recusou a renovação (não perto da hora do jogo)
      { const EP = S().esp; if (EP && EP.pendente() && !(M.les && M.les.ativa() && !EP._M.inf)) { let ev = false; try { if (S().rel) S().rel.ligarMetro(CTX_REL); ev = await EP.evento(); } catch (e) { console.warn('[Metrópole] espectros:', e); } if (ev || (!M.mapa && !S().dentro)) { if (!M.mapa && !S().dentro) { M.ocupado = false; await abrirMapa(); M.ocupado = true; } return; } } }   // (8.16.0, pedido do Herick) os espectros na história · (8.18.0) com ele em casa: alguém bate na porta, e a conversa é na sala dele de verdade
      if (M.fam && await M.fam.eventoMapa(I)) return; if (M.fil) { let fv = false; try { fv = await M.fil.eventoMapa(I); } catch (e) { console.warn('[Metrópole] filhos:', e); } if (fv) { if (!M.mapa && !S().dentro) { M.ocupado = false; await abrirMapa(); M.ocupado = true; } return; } }   // (8.0.58) o parto, o casamento nas férias, os enjoos, a imprensa e a volta da licença (familia.js)
      if (M.pen) { let pv = false; try { if (S().rel) S().rel.ligarMetro(CTX_REL); pv = await M.pen.evento(I); } catch (e) { console.warn('[Metrópole] pensão:', e); } if (pv) { if (!M.mapa && !S().dentro) { M.ocupado = false; await abrirMapa(); M.ocupado = true; } return; } }   // (8.1.11, pedido do Herick) a gravidez, a pensão e a prisão (pensaoMetro.js)
      { const MD = SB() && SB().mdo ? SB().mdo() : null; if (MD && !(M.les && M.les.ativa())) { let mv = false; try { if (S().rel) S().rel.ligarMetro(CTX_REL); mv = await MD.evento(ctxMdo(I)); } catch (e) { console.warn('[Metrópole] melhor do mundo:', e); } if (mv) { if (!M.mapa && !S().dentro) { M.ocupado = false; await abrirMapa(); M.ocupado = true; } return; } } }   // (8.5.2, pedido do Herick) o Melhor do Mundo (melhorMundo.js); antes dos convites: a noite do prêmio e a volta para casa não são cortadas por outro evento
      if (M.cri) { let cv = false; try { if (S().rel) S().rel.ligarMetro(CTX_REL); cv = await M.cri.evento(); } catch (e) { console.warn('[Metrópole] crimes:', e); } if (cv) { if (!M.mapa && !S().dentro) { M.ocupado = false; await abrirMapa(); M.ocupado = true; } return; } }   // (8.1.15, pedido do Herick) as propostas erradas, a investigação, o julgamento e a prisão (crimesMetro.js)
      { const RL = S().rel; if (RL) { RL.ligarMetro(CTX_REL); let rl = false; try { rl = await RL.evento(I); } catch (e) { console.warn('[Metrópole] relações:', e); } if (rl) { if (!M.mapa && !S().dentro) { M.ocupado = false; await abrirMapa(); M.ocupado = true; } return; } } }   // (8.1.8, pedido do Herick) mais de um relacionamento (relacoes.js): a manchete, a conversa em casa, o término, o amante que cobra
      if (SB() && SB().presidentePendente && SB().presidentePendente() && !(I.jogo && I.jogo.dia === d.dia)) {   // (8.5.2) subiu com o clube já morando na cidade grande (fora do Brasil): o presidente chama do mesmo jeito
        try { await api.preto(true, 400); desmontarHud(); await fechar(); await chamadoDoPresidente(I); } catch (e) { console.warn('[Metrópole] presidente:', e); } M.ocupado = false; await abrirMapa(); return;
      }
      if (M.bar && await M.bar.evento()) return;   // (8.1.8) a conta do hospital de quem estava no carro e a mensagem do dia seguinte (barMetro.js)
      if (M.cas && await M.cas.evento()) return;   // (8.0.42) a imprensa depois de dirigir bêbado ou da batida
      if (M.casaV && await M.casaV.eventoMapa()) return;   // (8.0.50) a festa perdida e a imprensa da "farra"
      if (await eventoTV()) return;                                     // (8.0.11) a TV: o programa de hoje, o que ele perdeu, o convite novo
      if (M.ev) { let ev = false; try { ev = await M.ev.mapa(I); } catch (e) { console.warn('[Metrópole] evento do mapa:', e); } if (ev) { if (!M.mapa && !S().dentro) { M.ocupado = false; await abrirMapa(); M.ocupado = true; } return; } }   // (8.0.57) a mensagem do hospital (eventosRua.js)
      if (m.multaAviso) { const v = m.multaAviso; m.multaAviso = 0; pintarHud(); await avisoCard(t(TX.multa, v), T(PT.estadio)); return; }
      if (m.rendaAviso) { const v = m.rendaAviso, rel = m.rendaRel; m.rendaAviso = 0; m.rendaRel = null; try { api.somDinheiro(); } catch (e) { /* nada */ } pintarHud(); await avisoCard(rel || t(TX.renda, v), T(PT.imob)); return; }
      if (M.imoveis && M.imoveis.avisar) { M.imoveis.avisar(); if (await M.imoveis.mostrarVencido()) return; }   // (8.0.46) o imprevisto avisa no celular e espera na imobiliária; o que venceu o prazo aparece aqui
      else if (M.imoveis && m.imovEv) { if (await M.imoveis.mostrarEvento()) return; }   // (8.0.11) um imprevisto num dos pontos
      if (m.patroOferta) {
        const o = m.patroOferta; m.patroOferta = null; let tela = null, nome = o.id; try { tela = Marcas.cartao(o.id, 2); nome = Marcas.porId[o.id].nome; } catch (e) { /* sem marca */ }
        const r = await card({ tit: T(TX.pat1), tela, txt: t(TX.pat2, nome, o.gol, o.ass), ops: [{ t: T(TX.patSim), pri: true }, { t: T(TX.patNao) }] });
        if (r === 0) { m.patro = Object.assign({ ini: d.dia | 0, ganho: 0 }, o); pintarHud(); } gravar(); return;   // (8.0.26) o dia em que começou (a multa de cancelamento usa)
      }
      if (m.reconvidar) { m.reconvidar = false; await convidarPar(); gravar(); return; }
      if (I.ferias && !M.fer && typeof Calendario !== 'undefined') {   // (8.0.29) com o feriasMetro.js carregado, as férias são dele (o mesmo mt().ferias)
        const ano = Calendario.data(d).ano; if (m.ferias && m.ferias.ano === ano) return;
        const p = parCasa() || parAtual(), ops = [TX.fPraia, TX.fPesca, TX.fCasa].map((k2) => ({ k: k2, t: T(k2) })); if (p) ops.unshift({ k: 'fDois', t: t(TX.fDois, p.nome), pri: true });
        const r = await card({ tit: T(TX.fer1), txt: t(TX.fer2, t(TX.idade, I.idade)), ops }); if (r < 0) return;
        m.ferias = { ano, o: ops[r].k === 'fDois' ? 'dois' : ops[r].k, par: ops[r].k === 'fDois' ? p.id : null };
        try { Espectros.mover('tranquilo', 3, 'férias'); if (ops[r].k === 'fDois') api.Amizade.somar(p.id, 6); } catch (e) { /* ok */ }
        gravar(); await avisoCard(t(TX.ferOk, ops[r].t), T(TX.fer1));                                // (o espaço das cenas e minigames das férias fica aqui)
      }
    }
    // ---- o governo: liga e desliga a cidade grande, abre o mapa quando ele está "na rua" e cuida do que não pode ficar parado
    // (8.2.0) depois de uma cena do serieb.js, com a tela ainda preta: a próxima cena da fila ou o lugar certo (o mapa, a mudança, a cidadezinha), sem mostrar nada no meio
    // (9.8.0) ele mora na cidade grande? Clube do Brasileirão A ou de fora: sim. Brasileirão B: só quem já tinha se mudado antes. Sem clube (o clube caiu para a C): quem está aqui fica
    const moraAqui = (I) => !!I && ((I.contratado && (I.div === 'A' || !!I.fora || !!mt().clube)) || (I.etapa === 'semClube' && !!mt().ativa));
    async function seguir() {
      if (!S() || S().paraFilho || !dd().pro) return;                       // (9.13.0) a carreira acabou de passar para o filho: a fase vai recomeçar
      try { if (SB().despedidaPendente && SB().despedidaPendente()) { M.ocupado = true; S().modo = 'cena'; await SB().despedida(); await api.preto(true, 10); } } catch (e) { console.warn('[Metrópole] despedida:', e); } finally { M.ocupado = false; }
      M.infoCache = null; const I = info(), m = mt(), deve = moraAqui(I) && I.contratado;
      const chega = () => { try { return !!(I && I.contratado && SB().apresentacaoPendente() && !(M.les && M.les.ativa())); } catch (e) { return false; } };
      if (I && deve && m.ativa && m.clube === I.k) {
        if (chega()) { M.ocupado = true; try { S().modo = 'cena'; await SB().apresentacao(); await api.preto(true, 10); } catch (e) { console.warn('[Metrópole] apresentação:', e); } finally { M.ocupado = false; } }
        return abrirMapa();
      }
      if (I && deve) return ativar(I);
      if (I && moraAqui(I)) return abrirMapa();                          // (9.8.0) sem clube: espera as propostas aqui (governar)
      hudDaCidade(false); api.liberar(); await api.preto(false, 400);
    }
    async function governar() {
      const s = S(); if (!s || !s.dados || M.ocupado || s.pausado) return; const I = info(); if (!I) return; const m = mt(), d = dd();
      M.noAr = moraAqui(I) && I.etapa !== 'fimTemporada'; if (I.contratado && I.div === 'A' && !I.fora && m.ctA !== I.k) m.ctA = I.k;   // (8.0.29) fora do Brasil: em qualquer divisão   // (8.0.3) fora disso (a festa do título, o rebaixamento) o mapa fecha e a cidadezinha volta a rodar (cidade.js: longeAgora)
      const livreRua = s.modo === 'livre' && !s.dentro && !s.intro, noMapa = !!M.mapa && s.dentro && s.dentro.nome === 'mtMapa';
      if (I.ocupado) return;
      if (m.ativa && I.etapa === 'fimTemporada') {                       // a festa do título e a virada do ano são do serieb.js. (8.2.0) Do mapa (ou do lugar) direto para a festa e de volta ao mapa: antes a rua da cidadezinha aparecia antes e depois
        if (!(noMapa || (M.lugar && s.modo === 'livre'))) return;
        if (I.fila > 0) { if (noMapa && s.modo !== 'livre') s.modo = 'livre'; return; }                // a mensagem do clube primeiro
        M.ocupado = true; try { s.modo = 'cena'; api.UI().ctl.hidden = true; await api.preto(true, 400); await fechar(); await SB().fimTemporada(); } catch (e) { console.warn('[Metrópole] fim da temporada:', e); } finally { M.ocupado = false; }
        return seguir();
      }
      const desp = !!(I.contratado && SB().despedidaPendente && SB().despedidaPendente());   // (8.2.0) assinou com outro clube: a despedida do antigo antes da mudança de cidade
      if (desp && m.ativa && !m.vila && !I.fila && (noMapa || livreRua)) {
        M.ocupado = true; try { s.modo = 'cena'; api.UI().ctl.hidden = true; await api.preto(true, 400); await fechar(); await SB().despedida(); } catch (e) { console.warn('[Metrópole] despedida:', e); } finally { M.ocupado = false; }
        return seguir();
      }
      if (m.ativa && I.etapa === 'semClube') {                           // (9.8.0) o clube caiu para a C: as propostas chegam com ele no mapa daqui, sem voltar para a cidadezinha
        m.vila = null; if (livreRua) return abrirMapa(); if (!noMapa || !SB().semClubeFluxo) return;
        if (I.fila > 0) { if (s.modo !== 'livre') s.modo = 'livre'; return; }   // as mensagens que o clube deixou são lidas antes (o serieb.js só lê no modo livre)
        M.ocupado = true; s.modo = 'cena'; api.UI().ctl.hidden = true; try { await SB().semClubeFluxo(); } catch (e) { console.warn('[Metrópole] sem clube:', e); } finally { M.ocupado = false; M.infoCache = null; } return;
      }
      const deve = moraAqui(I);   // (8.0.29) fora do Brasil não tem cidadezinha: mora aqui em qualquer divisão
      if (!desp && deve && (!m.ativa || m.clube !== I.k) && (livreRua || noMapa)) { if (noMapa) { M.ocupado = true; try { await api.preto(true, 300); await fechar(); } finally { M.ocupado = false; } } return ativar(I); }
      if (!m.ativa || !I.contratado) return;
      if (m.ultDia !== d.dia) novoDia(I);
      if (m.vila && m.vila !== d.dia && livreRua && !s.turno && !s.turnoPizza && !s.turnoMercado && !s.trabalhando) m.vila = null;   // o dia na cidadezinha acabou. (8.0.3) Só com ele livre na rua: dentro de uma loja, em cena ou no trabalho a noite continua sendo a da cidadezinha (senão ela congelava com ele lá dentro)
      if (livreRua && !m.vila) return abrirMapa();
      // (a guarda) ficou parado "em cena" na rua, sem ninguém cuidando dele (um erro no meio de uma viagem): o mapa volta sozinho
      if (!s.dentro && !m.vila && s.modo === 'cena' && !s.intro) { M.parado = (M.parado | 0) + 1; if (M.parado >= 10) { M.parado = 0; try { await api.preto(true, 200); } catch (e) { /* nada */ } return abrirMapa(); } } else M.parado = 0;
      // (8.0.3) a FOME é daqui (o cidade.js não roda a dele para quem mora longe): 2 dias sem comer avisa; no 3º, a internação no hospital daqui
      if (M.hosp && (noMapa || (M.lugar && s.modo === 'livre'))) {
        const fm = M.hosp.fome();
        if (fm) { M.ocupado = true; s.modo = 'cena'; api.UI().ctl.hidden = true; try { if (fm === 'aviso') await M.hosp.avisar(); else await M.hosp.internar(); } catch (e) { console.warn('[Metrópole] fome:', e); try { await api.preto(false, 200); } catch (e2) { /* nada */ } } finally { M.ocupado = false; const q = S(); if (q && q.dentro && q.dentro.nome !== 'mtMapa' && /^mt/.test(q.dentro.nome) && q.modo === 'cena') api.liberar(); } return; }
      }
      if (noMapa) {
        if (I.fila > 0) { if (s.modo !== 'livre') s.modo = 'livre'; return; }                       // as mensagens do clube (serieb.js) precisam do modo livre
        if (s.modo === 'livre') { s.modo = 'cena'; api.UI().ctl.hidden = true; }
        M.ocupado = true; try { await eventosDoMapa(I); } catch (e) { console.warn('[Metrópole] eventos:', e); } finally { M.ocupado = false; }
        return;
      }
      { const ko = mt().onde, hq = HORARIO[ko];                           // (8.0.44) o lugar fechou com ele lá dentro (20 min de tolerância): avisa e volta para o mapa. O cassino tem a saída dele (abaixo)
        const antes = hq && d.hora < hq[0] - 0.02 && d.hora >= 5;          // (8.1.1, bug do Herick: "a imobiliária abria antes das 9") dentro de um lugar que ainda não abriu: volta para o mapa com o horário
        if (M.lugar && M.lugar !== 'mtCasa' && M.lugar !== 'mtCassino' && M.lugar !== 'mtBar' && ko !== 'ct' && hq && LUGAR[ko] && s.modo === 'livre' && ((d.hora >= hq[1] + 0.34 && d.hora < 23.3) || (antes && LUGAR[ko] === M.lugar)) && !document.querySelector('#mtCard')) {
          M.ocupado = true; try { s.modo = 'cena'; await avisoCard(antes ? horarioTxt(ko) : t(TX.hFechou, T(PT[ko]), hh(hq[1])), T(PT[ko])); await api.preto(true, 300); await fechar(); } finally { M.ocupado = false; } await abrirMapa(); return; } }
      if (M.lugar && M.lugar !== 'mtHosp' && s.modo === 'livre' && (d.hora >= 23.3 || d.hora < 5)) {                        // ficou até tarde num lugar: vai para casa dormir   // (8.0.44) menos no hospital, que funciona 24 h
        if ((M.lugar === 'mtCassino' || M.lugar === 'mtBar') && M.cas && !document.getElementById('csP')) {   // (8.0.42) o cassino fechou: bêbado e com veículo, a volta é a do cassinoMetro.js (dirigir, a chave, o Udder)
          M.ocupado = true; let r = null; s.modo = 'cena';
          try { await avisoCard(T(TX.tarde)); r = await M.cas.saida(true); } catch (e) { console.warn('[Metrópole] cassino fechou:', e); } finally { M.ocupado = false; }
          if (r) { const q = S(); if (q && !q.dentro && !M.mapa) await abrirMapa(); return; }
          M.ocupado = true; try { await api.preto(true, 500); dormirAgora(); await fechar(); } finally { M.ocupado = false; } await abrirMapa(); return;
        }
        if (document.getElementById('csP')) return;                       // (8.0.42) no meio de uma rodada: o próprio jogo avisa que é a última
        if (jogoTarde() && d.hora < 1.0) return;                          // (8.1.1) dia de jogo tarde: ele tem até 1h para ir dormir
        if (M.lugar === 'mtCasa' && M.visita && M.casaV) {                 // (8.1.10) com visita em casa a noite é ali mesmo: ele deita (e chama ou não) e acorda na casa, sem ir para o mapa
          M.ocupado = true; const V = M.visita; try { s.modo = 'cena'; await avisoCard(T(TX.tardeCasa)); await M.casaV.cama(); if (!V.dormiu) { await api.preto(true, 500); dormirAgora(); V.acordou(); await api.preto(false, 500); } } catch (e) { console.warn('[Metrópole] noite com visita:', e); } finally { M.ocupado = false; } try { api.liberar(); } catch (e) { /* nada */ } return;
        }
        M.ocupado = true; try { s.modo = 'cena'; await avisoCard(T(M.lugar === 'mtCasa' ? TX.tardeCasa : TX.tarde)); await api.preto(true, 500); dormirAgora(); await fechar(); } finally { M.ocupado = false; } await abrirMapa();   // (8.0.50) em casa o aviso é outro ("ir para casa" com ele já em casa não fazia sentido)
      }
    }

    // ================================================================ o que o cidade.js chama
    const tem = (nome) => /^mt[A-Z]/.test(nome) && !!K();
    // (8.1.2) durante a obra de um lugar, o paisMetro.js fica à mão em FutebolJS._pais (o casas.js e o lojasMetro.js pintam por ele)
    function construir(nome, A) {
      const P = M.pais; if (!P) return construir2(nome, A);
      try { P.comecar(nome); window.FutebolJS._pais = P; return construir2(nome, A); } finally { window.FutebolJS._pais = null; P.terminar(); }
    }
    function construir2(nome, A) {
      M.apiInt = A;
      if (nome === 'mtMapa') { if (M.ilhaM && M.ilhaM.pode()) { try { return M.ilhaM.obra(A); } catch (e) { console.warn('[Metrópole] mapa em ilha:', e); M.ilhaM._L.falhou = true; } } return montarMapa(A); }   // (8.8.0) a ilha; a maquete antiga é a reserva
      if (nome === 'mtCasa') return construirCasa(A);
      if (nome === 'mtCT') return construirCT(A);
      if (nome === 'mtHosp') return M.hosp ? M.hosp.construir(A) : null;
      if (nome === 'mtVet') return S().adocao ? S().adocao.construirMetro(A, { K, sala, pronto, PISO }) : null;   // (8.6.0) a clínica com a adoção (adocao.js)
      if (nome === 'mtCassino') return M.cas ? M.cas.construir(A) : null;   // (8.0.42)
      if (M.pen && M.pen.tem(nome)) return M.pen.construir(A);           // (8.1.11) a calçada, a cela e o portão (pensaoMetro.js)
      if (M.cri && M.cri.tem(nome)) return M.cri.construir(A);           // (8.1.15) a sala, a garagem, a blitz, a delegacia, o tribunal e a calçada (crimesMetro.js)
      if (M.bar && M.bar.tem(nome)) return M.bar.construir(nome, A);     // (8.1.8) o bar e os encontros (barMetro.js)
      if (M.les && M.les.tem(nome)) return M.les.construir(nome, A);     // (8.0.28) o departamento médico
      if (M.lazer && M.lazer.tem(nome)) return M.lazer.construir(nome, A);   // (8.0.18) o saguão do complexo e o vestiário do estádio
      return TEMA[nome] ? construirLoja(A, nome) : null;
    }
    function hudDaCidade(esconde) { if (!!M.hudOff === !!esconde) return; M.hudOff = !!esconde; try { api.esconderHud(!!esconde); } catch (e) { /* nada */ } }
    function entrou(nome, R) {
      if (!/^mt[A-Z]/.test(nome)) return; const s = S();
      if (nome === 'mtMapa') { M.mapa = R.mtMapa; M.mapa.grupoPai = R.grupo; M.lugar = null; M.zoom = 1; M.pan.x = M.pan.z = 0; M.aberto = null; esconderJog(true); hudDaCidade(true); try { api.aviso(''); } catch (e) { /* nada */ } s.modo = 'cena'; api.UI().ctl.hidden = true; M.camChave = ''; M.infoCache = info(); montarHud(); if (M.mapa.ilha) return; ajustarCamMapa(); api.camCena(CAM_MAPA); M.rotChave = ''; posicionarRotulos(); return; }
      M.lugar = nome; hudDaCidade(false); try { api.mostrarDinheiro(false); } catch (e) { /* nada */ }
      M.gato = null; if (R.mtGato) { try { const nm = s.namoro, G = nm && nm._criarGrao ? nm._criarGrao(R.mtGato.guardar) : null; if (G && nm._poseGrao) { G.x = R.mtGato.x; G.z = R.mtGato.z; G.y = 0.07; G.sombraY = 0.06; G.yaw = SUL; G.estado = dd().hora >= 20 || dd().hora < 7 ? 'dorme' : 'deita'; R.grupo.add(G.raiz, G.sombra); nm._poseGrao(G, 0.016); M.gato = G; } } catch (e) { console.warn('[Metrópole] Grão:', e); } }
      s.falantesExtra = s.falantesExtra || {}; M.falantes = [];
      for (const o of R.mtNpcs || []) {
        const A = o.par ? criarPar(o.par) : api.criarNPCFixo(o.ap || api.apFixa(o.seed, o.fem ? 'F' : 'M'), !!o.fem, o.roupa != null ? o.roupa : 1, o.cores || ['#5f6f7a', '#2a3a4a', '#f2f2ee', '#3a3a40']);
        if (o.senta) { sentarEm(A, o.x, o.z, o.senta, o.yaw); if (o.congela && A.poseFn === poseNada) A.poseFn = null; }   /* (8.0.4) congela: o figurante sentado vira 1 malha parado (o poseNada impede) */ else emPe(A, o.x, o.z, o.yaw); s.falantesExtra[o.id] = { A, nome: o.nome, voz: o.voz | 0 }; M.falantes.push(o.id);
        if (o.fn) R.mtAcoes.push({ x: o.ax != null ? o.ax : o.x, z: o.az != null ? o.az : o.z + 0.9, r: 1.3, txt: o.txt, fn: acao(o.fn) });
      }
      if (M.les && M.les.tem(nome)) { try { M.les.entrou(nome, R); } catch (e) { console.warn('[Metrópole] médico:', e); } }   // (8.0.28)
      if (nome === 'mtCassino' && M.cas) { try { M.cas.entrou(nome, R); } catch (e) { console.warn('[Metrópole] cassino:', e); } }   // (8.0.42)
      if (M.lazer && M.lazer.tem(nome)) { try { M.lazer.entrou(nome, R); } catch (e) { console.warn('[Metrópole] complexo:', e); } }   // (8.0.18) o saguão e o vestiário (os dois bonecos da cena)
      if (nome === 'mtCT' && M.ctV) { try { M.ctV.entrou(R); } catch (e) { console.warn('[Metrópole] vida no CT:', e); } }
      if (nome === 'mtSalao' && R.mtSalao) { try { if (M.roupas) M.roupas.entrou(R); if (M.salao) M.salao.entrou(R); } catch (e) { console.warn('[Metrópole] salão:', e); } }
      if ((nome === 'mtTatu' || nome === 'mtJoia') && R.mtEst) { try { if (M.roupas) M.roupas.entrou(R); if (M.estilo) M.estilo.entrou(R); } catch (e) { console.warn('[Metrópole] estúdio:', e); } }   // (8.0.32) os clientes (roupasMetro) e o atendimento (estiloMetro)   // (8.0.10) os clientes (roupasMetro) e a cadeira (salaoMetro)
      if (nome === 'mtEsporte' && M.esp && R.mtEsp) { try { M.esp.entrou(R); } catch (e) { console.warn('[Metrópole] loja de esportes:', e); } }   // (8.0.49) a parede de bolas, o pedestal e o atendimento (os clientes entram pelo R.mtFluxo, logo abaixo)
      if (nome === 'mtAcademia' && M.acad && R.mtAcad) { try { M.acad.entrou(R); } catch (e) { console.warn('[Metrópole] academia:', e); } }   // (8.0.14) os frequentadores, as catracas, a Fernanda
      if (nome === 'mtRest' && M.rests && R.mtRestN) { try { M.rests.entrou(R); } catch (e) { console.warn('[Metrópole] restaurante:', e); } }   // (8.0.16) os clientes, os garçons, a fila
      if (M.bar && M.bar.tem(nome)) { try { M.bar.entrou(nome, R); } catch (e) { console.warn('[Metrópole] bar:', e); } }   // (8.1.8)
      M.fluxoOn = false; if (R.mtFluxo && M.roupas) { try { M.roupas.entrou(R); M.fluxoOn = true; } catch (e) { console.warn('[Metrópole] clientes:', e); } }   // (8.0.44) o vaivém dos clientes nos lugares que não tinham (concessionária, imobiliária, hospital, cassino): o motor do roupasMetro.js
      if (nome === 'mtLoja' && M.roupas && R.mtRoupas) { try { M.roupas.entrou(R); } catch (e) { console.warn('[Metrópole] loja de roupas:', e); } }   // (8.0.9) clientes, vendedor, provador
      if (M.comp && nome !== 'mtCasa' && nome !== 'mtCT' && nome !== 'mtVest') { try { M.comp.entrarLugar(R, nome); } catch (e) { console.warn('[Metrópole] companhia:', e); } }   // (8.0.7) quem foi junto anda junto   // (8.0.18) nem no vestiário
      if (M.fas && nome !== 'mtVest') { try { M.fas.entrou(nome, R); } catch (e) { console.warn('[Metrópole] fã:', e); } }   // (8.0.15) às vezes alguém reconhece o jogador (fasMetro.js)   // (8.0.18) nem no vestiário
      if (nome === 'mtCasa' && M.casaV) { try { M.casaV.entrou(R); } catch (e) { /* nada */ } }   // (8.0.50) a surpresa pode vir logo depois de chegar
      if (M.fil) { try { M.fil.entrou(nome, R); } catch (e) { console.warn('[Metrópole] filhos:', e); } } if (M.fam) { try { M.fam.entrou(nome, R); } catch (e) { /* nada */ } }   // (8.0.58) a família: o desejo na loja certa e o que acontece ao chegar em casa   // (8.0.50) a surpresa pode vir logo depois de chegar
      if (nome === 'mtCasa' && M.sel && M.sel.marcarCasa) { try { M.sel.marcarCasa(R); } catch (e) { console.warn('[Metrópole] seleção em casa:', e); } }   // (8.0.34) a bandeirinha da seleção no rack de quem já foi convocado
      if (nome === 'mtCasa' && M.casaPar && R.mtCasaPar && s.falantesExtra.mtPar) { try { const pc = parEmCasa(); M.casaPar.entrar(R, s.falantesExtra.mtPar.A, pc, { txt: t(TX.parFalar, pc.nome), falar: acao(falarPar), nav: M.comp && M.comp.navPara ? M.comp.navPara(R) : null }); } catch (e) { console.warn('[Metrópole] rotina de casa:', e); } }   // (8.0.12)
      if (nome === 'mtCasa' && M.gato && M.casaPar && M.casaPar.grao) { try { const GP = M.casaPar.grao, nav = M.casaPar._P && M.casaPar._P.nav ? M.casaPar._P.nav : M.comp && M.comp.navPara ? M.comp.navPara(R) : null; GP.entrar(R, M.gato, nav, { sons: s.namoro && s.namoro._sons }); const prev = R.alvosVivos; R.alvosVivos = (v) => { const G = M.gato; if (G && S().modo === 'livre' && !G.pulo && !GP.ocupado()) v.push({ x: G.x, z: G.z, r: 1.15, txt: T(TX.grao), fn: M.fnGrao || (M.fnGrao = acao(carinhoGrao)), y: (G.y || 0) + 0.75 }); if (prev) prev(v); }; } catch (e) { console.warn('[Metrópole] Grão:', e); } }   // (8.0.24) o Grão anda pela casa
      if (nome === 'mtCasa' && M.ev) { try { const nav = M.casaPar && M.casaPar._P && M.casaPar._P.nav ? M.casaPar._P.nav : M.comp && M.comp.navPara ? M.comp.navPara(R) : null; M.ev.casaEntrar(R, nav); } catch (e) { console.warn('[Metrópole] bicho em casa:', e); } }   // (8.0.57) o bicho adotado (eventosRua.js): caminha, pote, vida própria e o carinho do dia
    }
    function saiu(nome) {
      if (!/^mt[A-Z]/.test(nome)) return; const s = S(); if (M.pais) M.pais.sair();
      if (nome === 'mtMapa') { if (M.ilhaM) M.ilhaM.parar(); desmontarSet(); M.mapa = null; desmontarHud(); legenda(''); try { api.camCena(null); } catch (e) { s.camCena = null; } esconderJog(false); return; }
      if (nome === 'mtCasa' && M.visita && M.bar) { try { M.bar.fimVisita(false); } catch (e) { M.visita = null; } }   // (8.1.10) ele saiu de casa: a visita vai junto até a porta
      if (nome === 'mtCasa' && M.ev) { try { M.ev.casaSair(); } catch (e) { /* nada */ } }   // (8.0.57) o bicho adotado
      if (nome === 'mtPesca' && M.mar) M.mar.sairLoja();
      if (nome === 'mtCassino' && M.cas) { try { M.cas.saiu(); } catch (e) { /* nada */ } }   // (8.0.42)
      if (M.bar && M.bar.tem(nome)) { try { M.bar.saiu(nome); } catch (e) { /* nada */ } }   // (8.1.8)
      if ((nome === 'mtLoja' || nome === 'mtSalao' || nome === 'mtTatu' || nome === 'mtJoia' || M.fluxoOn) && M.roupas) { try { M.roupas.saiu(); } catch (e) { /* nada */ } M.fluxoOn = false; }
      if (nome === 'mtSalao' && M.salao) { try { M.salao.saiu(); } catch (e) { /* nada */ } }
      if ((nome === 'mtTatu' || nome === 'mtJoia') && M.estilo) { try { M.estilo.saiu(); } catch (e) { /* nada */ } }
      if (nome === 'mtEsporte' && M.esp) { try { M.esp.saiu(); } catch (e) { /* nada */ } }   // (8.0.49)
   // (8.0.32)
      if (nome === 'mtAcademia' && M.acad) { try { M.acad.saiu(); } catch (e) { /* nada */ } }   // (8.0.14)
      if (nome === 'mtRest' && M.rests) { try { M.rests.saiu(); } catch (e) { /* nada */ } }   // (8.0.16)
      if (nome === 'mtCT' && M.acad && M.acad.sairFora) { try { M.acad.sairFora(); } catch (e) { /* nada */ } }
      if (nome === 'mtCT' && M.ctV) { try { M.ctV.saiu(); } catch (e) { console.warn('[Metrópole] vida no CT (saída):', e); } }
      if (M.lazer && M.lazer.tem(nome)) { try { M.lazer.saiu(nome); } catch (e) { /* nada */ } }   // (8.0.18)
      if (M.les && M.les.tem(nome)) { try { M.les.saiu(nome); } catch (e) { /* nada */ } }   // (8.0.28)
      if (M.comp) { try { M.comp.sairLugar(); } catch (e) { /* nada */ } }
      if (M.fas) { try { M.fas.saiu(); } catch (e) { /* nada */ } }   // (8.0.15)
      if (nome === 'mtCasa' && M.casaPar) { try { M.casaPar.sair(); } catch (e) { /* nada */ } }   // (8.0.12)
      if (nome === 'mtCasa' && M.casaV) { try { M.casaV.saiu(); } catch (e) { /* nada */ } }   // (8.0.50)
      if (M.fil) { try { M.fil.saiu(nome); } catch (e) { /* nada */ } } if (M.fam) { try { M.fam.saiu(nome); } catch (e) { /* nada */ } }   // (8.0.58)
      M.lugar = null; for (const id of M.falantes || []) if (s.falantesExtra) delete s.falantesExtra[id]; M.falantes = []; M.temp = [];
    }
    // (9.11.0, pedido do Herick) a volta também mostra a viagem: a mesma cena de ônibus da ida. O mapa é montado no escuro (o cenário da estrada fica em cima dele) e, depois da cena, abre de novo
    async function voltaDeOnibus() {
      try { M.junto = null; await mapaNoEscuro(); M.forcaModo = 'onibus'; await cenaViagem(null, 'volta', MIN_SEM); } catch (e) { console.warn('[Metrópole] volta de ônibus:', e); } finally { M.forcaModo = null; try { await api.preto(true, 10); await fechar(); } catch (e) { /* nada */ } }
    }
    // na cidadezinha (o dia de visita): o ônibus de volta, no ponto da avenida
    function alvos(v) {
      const m = mt(); if (!m.ativa || !m.vila || M.ocupado) return;
      v.push({ x: api.PONTO.x + 2.2, z: api.PONTO.z, r: 2.2, txt: T(TX.vilaVolta), y: 2.6, fn: async () => { if (M.ocupado) return; M.ocupado = true; let vai = false; try { S().modo = 'cena'; api.UI().ctl.hidden = true; const r = await card({ tit: T(TX.vilaVolta), txt: t(TX.viagem, dur(MIN_SEM), T(TX.onibus)) + '\n' + T(TX.vilaVoltaQ), ops: [{ t: T(TX.ir), pri: true }, { t: T(TX.cancelar) }] }); vai = r === 0; if (vai) { await api.preto(true, 500); m.vila = null; await voltaDeOnibus(); passar(MIN_SEM / 60); gravar(); } else api.liberar(); } finally { M.ocupado = false; } if (vai) await abrirMapa(); } });   // (8.0.3) a volta também é de ônibus (2 h)
    }
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return; M.t += dt;
      // (8.0.45, pedido do Herick: "meu bonequinho fica eternamente parado no centro do mapa; ele deveria aparecer onde estivermos") no mapa aberto
      //   (sem cena de viagem montada), o boneco fica de pé na rua ao lado da quadra onde ele está (mt().onde), de frente para a câmera (na esquina o quadradinho de outro lugar tapava)
      if (M.mapa && !M.set && M.hud && s.dentro && s.dentro.nome === 'mtMapa' && s.jog && s.jog.m && !M.mapa.ilha) {   // (8.8.0: na ilha o boneco é dela)   // (8.0.53, bug do Herick: "as poses de pesca sumiram") só com o HUD do mapa na tela: a marina (pescamar.js) e as outras cenas montadas em cima do mapa desmontam o HUD, e antes este bloco zerava o poseFn do jogador a cada quadro (a vara e o peixe na mão sumiam)
        const J = s.jog, k = mt().onde || 'casa', p = M.mapa.pontos.find((q) => q.k === k) || M.mapa.pontos.find((q) => q.k === 'casa');
        if (p) { const e = p.solto ? 0.9 : 3.25; J.x = p.x + e; J.z = p.z + (p.solto ? e : 1.3); J.y = 0; J.yaw = J.yawAlvo = -Math.PI / 4; J.sentado = false; J.andando = false; J.correndo = false; J.rota = null; J.poseFn = null; J.m.raiz.visible = true; if (J.blob) J.blob.visible = true;
          if (!M.bonecoEsc) { M.bonecoEsc = J.m.raiz.scale.x || 1; } const dc = Math.hypot(CAM_MAPA.px - J.x, CAM_MAPA.py, CAM_MAPA.pz - J.z); J.m.raiz.scale.setScalar(M.bonecoEsc * Math.max(0.6, Math.min(2.2, 1.35 * dc / 43))); }   // o tamanho acompanha a distância da câmera (longe ele sumia entre os prédios; perto ficava gigante): na tela ele tem sempre a mesma altura; o tamanho de antes volta logo abaixo
      } else if (M.bonecoEsc && s.jog && s.jog.m) { s.jog.m.raiz.scale.setScalar(M.bonecoEsc); M.bonecoEsc = 0; }
      // (8.0.48, pedido do Herick) "se eu ficar parado lá no minimapa olhando, o tempo tem que ir decorrendo": com o mapa aberto e sem cartão
      //   nem cena, o relógio anda no mesmo passo de dentro dos lugares (1 hora do jogo = 50 s). A viagem continua custando o tempo do veículo.
      if (M.mapa && !M.set && !M.ocupado && s.modo === 'cena' && s.dentro && s.dentro.nome === 'mtMapa' && !document.getElementById('mtCard')) {
        try { api.tickHorario(dt); } catch (e) { /* sem o relógio */ }
        const k10 = Math.floor(dd().hora * 6) + dd().dia * 144; if (k10 !== M.relK) { M.relK = k10; M.infoCache = null; pintarHud(); }   // a barra acompanha de 10 em 10 minutos
      }
      for (const a of M.anim) {
        if (a.fn) { a.fn(dt); continue; }                              // (8.0.7) quem se mexe sozinho (bandeiras, flashes, papel picado)
        if (a.cam) { const c = s.camCena; if (c && typeof c === 'object') c.px += a.vx * dt; continue; }
        if (a.bob) a.o.position.y = Math.abs(Math.sin(M.t * 11)) * 0.02; else if (a.pula) a.o.position.y = a.y0 + Math.abs(Math.sin(M.t * 6 + a.o.position.x)) * 0.12; else { a.o.position.x += a.v * dt; if (a.o.position.x - a.x0 < -a.lim) a.o.position.x += a.lim * 2; if (a.npc) a.npc.x = a.o.position.x + a.dx; }
      }
      if (M.ev && M.lugar === 'mtCasa') { try { M.ev.casaTick(dt); } catch (e) { /* nada */ } }   // (8.0.57) o bicho adotado anda pela casa
      if (M.gato && M.lugar === 'mtCasa') { try { if (M.casaPar && M.casaPar.grao) M.casaPar.grao.tick(dt); s.namoro._poseGrao(M.gato, dt); } catch (e) { console.warn('[Metrópole] Grão:', e); M.gato = null; } }
      if (M.mar) { M.mar.tick(dt); if (M.lugar === 'mtPesca') M.mar.tickLoja(dt); }
      if (M.lazer && M.lazer.tickBq) { try { M.lazer.tickBq(dt); } catch (e) { if (!M.erroBq) { M.erroBq = true; console.warn('[Metrópole] basquete:', e); } } }   // (8.0.21) o basquete do complexo (cena sobre o mapa)
      if (M.ctV && M.lugar === 'mtCT') M.ctV.tick(dt);
      if (M.acad && M.acad.tickFora && M.lugar === 'mtCT') { try { M.acad.tickFora(dt); } catch (e) { if (!M.erroAcadCT) { M.erroAcadCT = true; console.warn('[Metrópole] treino no CT:', e); } } }   // (8.0.24) o minijogo da academia nos aparelhos do CT
      if (M.roupas && (M.lugar === 'mtLoja' || M.lugar === 'mtSalao' || M.lugar === 'mtTatu' || M.lugar === 'mtJoia' || M.fluxoOn) && !(M.bar && M.lugar === 'mtBar' && M.bar.parado())) { try { M.roupas.tick(dt); } catch (e) { if (!M.erroRoupas) { M.erroRoupas = true; console.warn('[Metrópole] loja de roupas:', e); } } }
      if (M.acad && M.lugar === 'mtAcademia') { try { M.acad.tick(dt); } catch (e) { if (!M.erroAcad) { M.erroAcad = true; console.warn('[Metrópole] academia:', e); } } }   // (8.0.14) a academia nova
      if (M.les && M.les.tick && M.lugar === 'mtFisio') { try { M.les.tick(dt); } catch (e) { if (!M.erroFis) { M.erroFis = true; console.warn('[Metrópole] fisioterapia:', e); } } }   // (8.0.28) o boneco fazendo o exercício
      if (M.lazer && M.lazer.tick && M.lugar === 'mtBoliche') { try { M.lazer.tick(dt); } catch (e) { if (!M.erroBol) { M.erroBol = true; console.warn('[Metrópole] boliche:', e); } } }   // (8.0.19) o boliche: as bolas, os pinos e quem joga
      if (M.rests && M.lugar === 'mtRest') { try { M.rests.tick(dt); } catch (e) { if (!M.erroRest) { M.erroRest = true; console.warn('[Metrópole] restaurante:', e); } } }   // (8.0.16) os três restaurantes
      if (M.esp && M.lugar === 'mtEsporte') { try { M.esp.tick(dt); } catch (e) { if (!M.erroEsp) { M.erroEsp = true; console.warn('[Metrópole] loja de esportes:', e); } } }   // (8.0.49) a bola do pedestal girando e o teste da comemoração
      if (M.estilo && (M.lugar === 'mtTatu' || M.lugar === 'mtJoia')) { try { M.estilo.tick(dt); } catch (e) { if (!M.erroEst) { M.erroEst = true; console.warn('[Metrópole] estúdio:', e); } } }   // (8.0.32)
      if (M.salao && M.lugar === 'mtSalao') { try { M.salao.tick(dt); } catch (e) { if (!M.erroSalao) { M.erroSalao = true; console.warn('[Metrópole] salão:', e); } } }   // (8.0.10) a cena do corte
      if (M.casaV && M.lugar === 'mtCasa') { try { M.casaV.tick(dt); } catch (e) { if (!M.erroCasaV) { M.erroCasaV = true; console.warn('[Metrópole] casa com vida:', e); } } }   // (8.0.50)
      if (M.fil && M.lugar === 'mtCasa') { try { M.fil.tick(dt); } catch (e) { if (!M.erroFil) { M.erroFil = true; console.warn('[Metrópole] filhos:', e); } } }   // (9.12.0) os filhos em casa
      if (M.fam) { try { M.fam.tick(dt); } catch (e) { if (!M.erroFam) { M.erroFam = true; console.warn('[Metrópole] família:', e); } } }   // (8.0.58) a família: a barriga, o berço, os desejos e as cenas que começam sozinhas
      if (M.casaPar && M.lugar === 'mtCasa' && !M.selCena) { try { M.casaPar.tick(dt); } catch (e) { if (!M.erroCasaPar) { M.erroCasaPar = true; console.warn('[Metrópole] rotina de casa:', e); } } }   // (8.0.12)
      if (M.cas && M.lugar === 'mtCassino') { try { M.cas.tick(dt); } catch (e) { if (!M.erroCas) { M.erroCas = true; console.warn('[Metrópole] cassino:', e); } } }   // (8.0.42) o cliente que circula e o porre
      if (M.bar && (M.lugar === 'mtBar' || M.lugar === 'mtNoite' || M.visita)) { try { M.bar.tick(dt); } catch (e) { if (!M.erroBar) { M.erroBar = true; console.warn('[Metrópole] bar:', e); } } }   // (8.1.8) a pista, os clientes que dançam e o porre
      if (M.fas && M.lugar) { try { M.fas.tick(dt); } catch (e) { if (!M.erroFas) { M.erroFas = true; console.warn('[Metrópole] fã:', e); } } }   // (8.0.15)
      if (M.comp && (M.lugar || (M.comp._V && M.comp._V.adiado))) { try { M.comp.tick(dt); } catch (e) { if (!M.erroComp) { M.erroComp = true; console.warn('[Metrópole] companhia:', e); } } }
      if (M.mapa) tickMapa(dt);
      if (M.imoveis && M.imoveis.avisar && M.lugar && s.modo === 'livre' && !M.ocupado && (M.tAvImob = (M.tAvImob || 0) - dt) <= 0) { M.tAvImob = 2; try { M.imoveis.avisar(); } catch (e) { /* nada */ } }   // (8.0.46) o imprevisto que chegou com ele dentro de um lugar (em casa, de manhã): o aviso no celular sai na hora
      if ((M.tLento -= dt) <= 0) { M.tLento = 0.5; governar().catch((e) => { M.ocupado = false; if (!M.erro) { M.erro = true; console.warn('[Metrópole] governo:', e); } }); }
    }
    // (8.8.0, pedido do Herick) O MAPA EM ILHA: a base (ilhaBase.js), a cidade (ilhaMetro.js), a HUD (hudMetro.js) e a ligação (mapaMetro.js). Sem um deles, a maquete e a barra antigas continuam valendo
    try {
      M.pIlha = Fases.carregar('ilhaBase').then(() => Promise.all([Fases.carregar('ilhaMetro'), Fases.carregar('hudMetro'), Fases.carregar('mapaMetro'), Fases.carregar('paisMetro').catch(() => null)])).then(([, , mm]) => {
        if (mm && mm.criar) M.ilhaM = mm.criar({ api, M, embarcar, soltarCopias, guardar, criarPar, figurante, T, t, fx, dd, mt, info, SB, TX, PT, HORARIO, H_FECHA, hh, dur, minViagem, meuVeic, estadoPonto, estadoVila, abertoK, parCasa, AF, naSelecao, lugarTxt, bandeira, raiz, ir: tocarPonto, tocarVila, avancarDia, irParaJogo, lesAcao, cartaoPatro, refazer: async () => { if (M.ocupado) return; try { await fechar(); await abrirMapa(); } catch (e) { console.warn('[Metrópole] maquete:', e); } } });
      }).catch((e) => console.warn('[Metrópole] a ilha não veio:', e));
    } catch (e) { console.warn('[Metrópole] sem a ilha:', e); }
    // (8.0.1) a pesca no mar (pescamar.js) usa a matemática e o pintor da pesca do lago (pesca.js): os dois chegam juntos
    try { Promise.all([Fases.carregar('pescamar'), Fases.carregar('pesca')]).then(([pm, pf]) => { if (pm && pm.criar && pf && pf._arte && pf._arte.comConjunto) M.mar = pm.criar({ api, M, mt, dd, t, card, avisoCard, pagar, receber, passar, gravar, esconderJog, emPe, fundoCena, raiz, OFF, TXfakes: TX.fakes, comp: () => M.comp }, pf); }, (e) => console.warn('[Metrópole] pescamar.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem a pesca no mar:', e); }
    // (8.0.7) quem mora junto pode ir junto (companhia.js): as falas de cada um, o balão e o andar junto nos lugares
    try { Fases.carregar('companhia').then((cm) => { if (cm && cm.criar) M.comp = cm.criar({ api, M, T, t, dd, criarPar, parCasa, acao }); }, (e) => console.warn('[Metrópole] companhia.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem a companhia:', e); }
    // (8.0.3) o hospital da cidade grande (hospitalMetro.js): o lugar 'mtHosp', a fome longe da cidadezinha e a internação
    // (8.0.4) o interior das seis lojas (lojasMetro.js): planta, móveis e gente próprios de cada uma
    // (8.1.2, pedido do Herick) os lugares mudam com o país do clube (paisMetro.js): cores, arrumação, nomes, quem atende, objetos típicos, o mapa
    try {
      Fases.carregar('paisMetro').then((pm) => {
        if (!pm || !pm.criar) return; M.pais = pm.criar({ api, M, T, info, K, varRest: () => (M.rests && M.rests.varAtual ? M.rests.varAtual() : 'bra') });
        const fala0 = api.fala; api.fala = (id, txt, ...r) => fala0(id, M.pais.falar(id, txt), ...r);   // o cumprimento na língua do lugar, na 1ª fala da visita
      }, (e) => console.warn('[Metrópole] paisMetro.js não veio:', e));
    } catch (e) { console.warn('[Metrópole] sem os lugares por país:', e); }
    try { M.pVeic = Fases.carregar('veiculos').then((vm) => { if (vm && vm.modelo) { M.vm = vm; if (M.ilhaM && M.ilhaM.vestir) M.ilhaM.vestir(); } }, (e) => console.warn('[Metrópole] veiculos.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem os modelos novos:', e); }   // (8.10.0) os 12 modelos e quem dirige
    try { Fases.carregar('concessionaria').then((cc) => { if (cc && cc.criar) M.conc = cc.criar({ api, M, T, dd, mt, VEICULOS, CORES: CORES_V, pintar: PINTAR, dur, pagar, gravar, raiz, MIN_SEM }); }, (e) => console.warn('[Metrópole] concessionaria.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem o salão da concessionária:', e); }   // (8.10.0) o carrossel em 3D
    try { Fases.carregar('lojasMetro').then((lm) => { if (lm && lm.criar) M.lojas = lm.criar({ K, sala, pronto, pxl, PISO, T, dd, mt, VEICULOS, modeloVeiculo, FN: FN_LOJA, PT, TXatend: TX.atend, semDe, acad: () => M.acad || null, rest: () => M.rests || null, varLoja: () => M.lojaVar || 'ger', varSalao: () => M.salaoVar || 'sal', FNprov: () => (M.roupas ? M.roupas.provador() : Promise.resolve()), FNesp: (aba) => (M.esp && M.esp._L.re ? M.esp.atender(aba) : Promise.resolve()) }); }, (e) => console.warn('[Metrópole] lojasMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem as lojas novas:', e); }
    // (8.0.9) as três lojas de roupa (roupasMetro.js): o catálogo, o provador, as cores, o presente para quem foi junto, os clientes e o vendedor
    try { Fases.carregar('roupasMetro').then((rm) => { if (rm && rm.criar) M.roupas = rm.criar({ api, M, T, t, dd, mt, card, avisoCard, pagar, gravar, acao, criarPar, parCasa, raiz, OESTE, LESTE, NORTE, SUL }); }, (e) => console.warn('[Metrópole] roupasMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem as lojas de roupa:', e); }
    // (8.0.11) os imóveis de renda (imoveisMetro.js): a semana de cada ponto, os imprevistos, o painel e o presente do par
    try { Fases.carregar('imoveisMetro').then((im) => { if (im && im.criar) M.imoveis = im.criar({ api, t, card, avisoCard, mt, dd, pagar, gravar, pintarHud, parAtual, NEG_PAR, LOTES, RENDA_SEM, NEGOCIOS, K_PAR, PARES, nomeNeg, negNome: (k) => T(TX[k]), raiz, passar, nomeImob: () => T(PT.imob) }); }, (e) => console.warn('[Metrópole] imoveisMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem os imóveis novos:', e); }
    // (8.0.11) as cenas de rua (cenasMetro.js): o convite da TV na porta do prédio e a inauguração do negócio do par
    // (8.0.15) o fã que reconhece o jogador nos lugares (fasMetro.js): 10 cenas (autógrafo, selfie, vídeo, abraço, a camisa do clube)
    try { Fases.carregar('fasMetro').then((fm) => { if (fm && fm.criar) M.fas = fm.criar({ api, M, t, dd, mt, info, SB, card, acao, gravar }); }, (e) => console.warn('[Metrópole] fasMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem os fãs:', e); }
    // (8.0.15) as conversas de quem mora junto (falasPar.js): 30 falas de cada um, pelo momento
    try { Fases.carregar('falasPar').then((fp) => { if (fp && fp.criar) M.falasPar = fp.criar({ mt, dd, t: (k) => t(k), info, resenha: () => { const sb = SB(); return sb && sb.resenha ? sb.resenha() : null; } }); }, (e) => console.warn('[Metrópole] falasPar.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem as conversas do par:', e); }
    // (8.0.12) a rotina de quem mora junto, dentro de casa (casaPar.js)
    try { Fases.carregar('mudanca').then((md) => { if (md && md.criar) M.mud = md.criar({ api, M, T, t, dd, mt, OFF, emPe, sentarEm, criarPar, figurante, poseColo, poseCelular, legenda, card, avisoCard, fundoCena, desmontarSet, desmontarHud, esconderJog,
      nomeNeg, nomePais: (p) => T(PAIS[p] || PAIS.BR), bandeiraURL: (p) => { try { const c = document.createElement('canvas'); c.width = 24; c.height = 16; bandeira(c.getContext('2d'), p || 'BR', 24, 16); return c.toDataURL(); } catch (e) { return ''; } },
      cidadeK: (v) => (String(v).indexOf('|') >= 0 ? v : SB() && SB().chaveCidade ? SB().chaveCidade(v) : 'clube|' + v) }); }, (e) => console.warn('[Metrópole] mudanca.js não veio (a mudança antiga):', e)); } catch (e) { console.warn('[Metrópole] sem a mudança:', e); }   // (8.0.29) a mudança de cidade e de país
    // (8.0.50, pedido do Herick) A CASA COM VIDA (casaVida.js): a estante de troféus, a geladeira, o banho e a banheira, a piscina, a TV, a cama, o
    //   guarda-roupa, a festa, a surpresa de quem mora junto e a conversa com resposta. Ver o cabeçalho do arquivo.
    function refazerParCasa(prova) {                                     // a roupa nova de quem mora junto (o guarda-roupa): troca o boneco no lugar do outro
      const s = S(), fx = s.falantesExtra && s.falantesExtra.mtPar, pc = parEmCasa(); if (!fx || !fx.A || !pc) return null;
      const A0 = fx.A, A = criarPar(pc, prova); A.x = A0.x; A.z = A0.z; A.y = 0; A.yaw = A.yawAlvo = A0.yaw; A.tipo = A0.tipo;
      try { api.descartarPessoa(A0); } catch (e) { /* já saiu */ } try { if (A0.m && A0.m.raiz && A0.m.raiz.parent) A0.m.raiz.parent.remove(A0.m.raiz); if (A0.blob && A0.blob.parent) A0.blob.parent.remove(A0.blob); } catch (e) { /* nada */ }
      fx.A = A; return A;
    }
    try { Fases.carregar('casaVida').then((cv) => { if (cv && cv.criar) M.casaV = cv.criar({ api, M, T, t, dd, mt, card, avisoCard, gravar, acao, parCasa: parEmCasa, legenda, sentarEm, emPe, passar, dormirAgora, SB, refazerPar: refazerParCasa, soltarTemp, raiz, info, hh, semDe, fechar, abrirMapa }); }, (e) => console.warn('[Metrópole] casaVida.js não veio:', e)); } catch (e) { /* sem a casa com vida */ }
    try { Fases.carregar('casaPar').then((cp) => { if (cp && cp.criar) M.casaPar = cp.criar({ api, dd, mt, sentarEm, emPe, visitaFoi: () => { if (M.bar) M.bar.fimVisita(true); }, fora: () => { const I = info(); return !!(I && I.fora); }, aqui: imAqui, t: (k) => t(k),
      falar: (id) => (M.visita ? M.visita.fala('') : (M.fam && M.fam.falaPar && M.fam.falaPar(id)) || (M.fil && M.fil.falaPar(id)) || (M.falasPar ? M.falasPar.conversar(id, { voltou: M.casaPar && M.casaPar.voltou ? M.casaPar.voltou() : null }) : '')), semTrab: (id) => !!(M.fam && M.fam.semTrab && M.fam.semTrab(id)), painel: () => !!(M.comp && M.comp.painelAberto && M.comp.painelAberto()), pendImob: () => (M.imoveis && M.imoveis.pendentes ? M.imoveis.pendentes() : []) }); }, (e) => console.warn('[Metrópole] casaPar.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem a rotina de casa:', e); }   // (8.0.46) as falas soltas de quem mora junto (o balão em casa)   // (8.0.58) a grávida e o bebê nas falas soltas; sem trabalho na gravidez (familia.js)
    try { Fases.carregar('cenasMetro').then((cm) => { if (cm && cm.criar) M.cenas = cm.criar({ api, T, t, card, criarPar, SB, nivelCasa: () => mt().casa | 0, cores: () => { const I = info(); return I && I.time && I.time.uni ? I.time.uni.slice(0, 2) : null; } }); }, (e) => console.warn('[Metrópole] cenasMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem as cenas de rua:', e); }
    // (8.0.10) os dois salões (salaoMetro.js): a cadeira, os 60 cortes, a cena do corte
    // (8.0.14) a Academia Pulso (academiaMetro.js): a sala maior, a recepção com a catraca, os seis treinos, os frequentadores, a Fernanda e quem veio junto
    try { Fases.carregar('academiaMetro').then((am) => { if (am && am.criar) M.acad = am.criar({ api, M, T, t, dd, mt, card, avisoCard, pagar, gravar, acao, parCasa, pronto, pxl, PISO, info });   /* (8.1.1) info: fora do país vem o(a) personal da casa */ }, (e) => console.warn('[Metrópole] academiaMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem a academia nova:', e); }
    // (8.0.16) os três restaurantes (restaurantesMetro.js): Chapa 10, Sakura Sushi e Stella d’Oro; o cardápio com desenho e preço, a cena de comer, os clientes, os garçons e o efeito dos pratos
    const refeicao = (saud, enche, h) => { const d = dd(); d.fome = Math.max(0, (d.fome || 0) - (enche || 1)); d.comidas = (d.comidas || 0) + 1; d.comeuDia = d.dia; try { if (saud) { d.comeuSaudavelDia = d.dia; Espectros.mover('saudavel', 2, 'comeu na cidade grande'); } else if (saud === 0) Espectros.mover('saudavel', -2, 'refeição pesada'); } catch (e) { /* ok */ } };   // (8.0.48, pedido do Herick) comer não pula mais o relógio (o parâmetro h ficou sem uso): dentro do lugar o tempo é o que ele passa lá
    try { Promise.all([Fases.carregar('restaurantesMetro'), Fases.carregar('comidasMetro').catch(() => null)]).then(([rm, cm]) => { M.comidas = cm; if (rm && rm.criar) M.rests = rm.criar({ comidas: cm, api, M, T, t, dd, mt, info, card, avisoCard, pagar, gravar, parCasa, pronto, pxl, PISO, refeicao }); }, (e) => console.warn('[Metrópole] restaurantesMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem os restaurantes novos:', e); }
    // (8.0.18) ATIVIDADES E ENTRETENIMENTO (lazerMetro.js): o ponto 'lazer' do mapa (o saguão mtLazer: futsal, sintético, várzea com o time
    //   formado pelo Zap Zap, cinema; boliche, tênis e basquete em breve) e, depois de um jogo oficial bom, a cena do colega no vestiário (mtVest)
    try { Fases.carregar('lazerMetro').then((lm) => { if (lm && lm.criar) { M.lazer = lm.criar({ api, M, T, t, dd, mt, info, SB, card, avisoCard, gravar, passar, receber, hh, sala, pronto, pxl, PISO, K, fechar, irPara, acao, emPe, sentarEm, semDe, raiz, avisoTV, poseNada, esconderJog, legenda, abrirMapa, pagar, semGrana, desmontarHud, fundoCena });   /* (8.0.21) desmontarHud e fundoCena: o basquete */ M.rotChave = ''; if (M.mapa) pintarHud(); } }, (e) => console.warn('[Metrópole] lazerMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] lazerMetro.js:', e); }
    try { Fases.carregar('lesaoMetro').then((lm) => { if (lm && lm.criar) { M.les = lm.criar({ api, M, T, t, dd, mt, card, avisoCard, gravar, hh, SB, sala, pronto, pxl, PISO, K, fechar, sentarEm, emPe, esconderJog, legenda, abrirMapa, desmontarHud, diaCerto, pintarHud, semDe, Fases }); M.rotChave = ''; if (M.mapa) pintarHud(true); } }, (e) => console.warn('[Metrópole] lesaoMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] lesaoMetro.js:', e); }   // (8.0.28) a lesão e a fisioterapia
    // (8.0.29) as férias (feriasMetro.js): o cartão de quando as férias começam, as viagens com as cutscenes (feriasCenas.js e feriasPontos.js)
    try { Fases.carregar('clubeMetro').then((cm) => { if (cm && cm.criar) M.clube = cm.criar({ api, M, T, t, dd, SB, raiz, cenaSaida, hh, cartaoPatro, patro: () => { const p = mt().patro, d = dd(); if (!p || (d.dia | 0) > (p.ate | 0) || !Marcas.porId[p.id]) return null; return { nome: Marcas.porId[p.id].nome, gol: p.gol | 0, ass: p.ass | 0, ate: Calendario.longo(d, p.ate), arte: Marcas.icone(p.id, 1) }; } }); }, (e) => console.warn('[Metrópole] clubeMetro.js não carregou:', e)); } catch (e) { /* sem o menu do clube */ }   // (8.0.48) o menu do clube (o 2º toque no escudo)
    try { Fases.carregar('eventosRua').then((em) => { if (em && em.criar) M.ev = em.criar({ api, M, T, t, dd, mt, card, avisoCard, gravar, pagar, passar, SB, hh, meuVeic, parJunto, fechar, modeloVeiculo, embarcar, soltarCopias, acao, criarPar, parCasa, legenda }); }, (e) => console.warn('[Metrópole] eventosRua.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem os eventos de rua:', e); }   // (8.0.57, pedido do Herick) os eventos de rua (a adoção, a esmola, a carona, o hospital...) e o bicho adotado em casa
    try { Fases.carregar('famaMetro').then((fm) => { if (fm && fm.criar) { M.fama = fm.criar({ api, M, T, t, dd, mt, card, avisoCard, gravar, pagar, SB, passar, hh, iconeHud }); if (M.hud) { M.fama.hud(M.hud); } } }, (e) => console.warn('[Metrópole] famaMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] famaMetro.js:', e); }   // (8.0.46) a fama: o marcador do mapa e as campanhas
    try { Fases.carregar('familia').then((fm) => { if (fm && fm.criar) { M.fam = fm.criar({ api, M, T, t, dd, mt, card, avisoCard, gravar, pagar, SB, legenda, abrirMapa, fechar, desmontarHud, diaCerto, pintarHud, parCasa, criarPar, apPar, hh, semDe, emPe, sentarEm, acao, raiz, passar, info, nomePonto: (k) => T(PT[k]) }); M.rotChave = ''; if (M.mapa) pintarHud(true); } }, (e) => console.warn('[Metrópole] familia.js não veio:', e)); } catch (e) { console.warn('[Metrópole] familia.js:', e); }   // (8.0.58) a família: o anel, o pedido, o casamento, a gravidez, a adoção, a licença e o bebê
    try { Fases.carregar('filhos').then((fl) => { if (fl && fl.criar) { M.fil = fl.criar({ api, M, T, t, dd, mt, card, avisoCard, gravar, pagar, SB, legenda, abrirMapa, fechar, desmontarHud, pintarHud, parCasa, apPar, emPe, sentarEm, acao, passar, info, irPara, mapaNoEscuro }); if (M.mapa) pintarHud(true); } }, (e) => console.warn('[Metrópole] filhos.js não veio:', e)); } catch (e) { console.warn('[Metrópole] filhos.js:', e); }   // (9.12.0, pedido do Herick) os filhos crescem: a casa, a escola, os passeios, o futebol e a base
    try { Fases.carregar('feriasMetro').then((fm) => { if (fm && fm.criar) { M.fer = fm.criar({ api, M, T, t, dd, mt, card, avisoCard, gravar, pagar, SB, legenda, abrirMapa, fechar, desmontarHud, diaCerto, pintarHud, parCasa, criarPar, apPar, hh, semDe }); if (M.mapa) pintarHud(true); } }, (e) => console.warn('[Metrópole] feriasMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] feriasMetro.js:', e); }
    try { Fases.carregar('selecaoMetro').then((sm) => { if (sm && sm.criar) { M.sel = sm.criar({ api, M, T, t, dd, mt, card, avisoCard, SB, parCasa, hh, semDe, abrirMapa, fechar, legenda, gravar }); if (M.mapa) pintarHud(true); } }, (e) => console.warn('[Metrópole] selecaoMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] selecaoMetro.js:', e); }   // (8.0.33) a seleção (os cartões e a cena da convocação)
    try { Fases.carregar('bolasMetro').then(() => Fases.carregar('esporteMetro')).then((em) => { if (em && em.criar) { M.esp = em.criar({ api, M, T, t, dd, mt, card, pagar, gravar, raiz, info, NORTE, SUL, LESTE, OESTE, parCasa, SB }); M.rotChave = ''; if (M.mapa) pintarHud(true); } }, (e) => console.warn('[Metrópole] esporteMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] esporteMetro.js:', e); }   // (8.0.49) a Sagitário's: as bolas de textura (bolasMetro.js) e a loja de esportes
    try { Fases.carregar('estiloMetro').then((em) => { if (em && em.criar) M.estilo = em.criar({ api, M, T, t, dd, mt, card, pagar, gravar, raiz, info, NORTE, SUL, LESTE, OESTE, parCasa, SB }); }, (e) => console.warn('[Metrópole] estiloMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] estiloMetro.js:', e); }   // (8.0.32) o estúdio de tatuagem e a loja de acessórios
    try { Fases.carregar('salaoMetro').then((sm) => { if (sm && sm.criar) M.salao = sm.criar({ api, M, T, t, dd, mt, card, pagar, gravar, raiz, NORTE, SUL, parCasa, apPar }); }, (e) => console.warn('[Metrópole] salaoMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem os salões:', e); }
    // (8.0.6) a vida dentro do CT (ctVida.js): os colegas, as falas, a sala de troféus e o refeitório com a cena de comer
    try { Fases.carregar('ctVida').then((cv) => { if (cv && cv.criar) M.ctV = cv.criar({ api, M, T, t, fx, dd, card, avisoCard, comerNome: (nome, sd, en) => comer(nome, sd, en), SB, info, Fases, acao, K, FALAS: FALAS_COLEGA, fallbackCardapio: (p) => cardapioCT(p), treinoGeral: () => treinoFisico(0, { k: 0.6, h: 1.25 }), banho: (e) => banhoCT(e) }); }, (e) => console.warn('[Metrópole] ctVida.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem a vida no CT:', e); }
    try { Fases.carregar('cassinoMetro').then((cm) => { if (cm && cm.criar) { M.cas = cm.criar({ api, M, T, t, dd, mt, info, SB, card, avisoCard, gravar, passar, pagar, receber, semGrana, sala, pronto, pxl, PISO, K, fechar, abrirMapa, raiz, sentarEm, emPe, braco, acao, meuVeic, parJunto, parCasa, voltaBebado, dormirAgora, criarPar }); M.rotChave = ''; if (M.mapa) pintarHud(true); } }, (e) => console.warn('[Metrópole] cassinoMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem o cassino:', e); }   // (8.0.42) o cassino (pedido do Herick)
    // (8.1.8, pedido do Herick) O BAR ao lado do cassino (barMetro.js): as 20 pessoas (3 por dia), os encontros e o acidente
    try { Fases.carregar('barMetro').then((bm) => { if (bm && bm.criar) M.bar = bm.criar({ api, M, T, t, dd, mt, info, SB, card, avisoCard, gravar, passar, pagar, receber, semGrana, sala, pronto, pxl, PISO, K, fechar, abrirMapa, sentarEm, emPe, acao, meuVeic, parJunto, voltaBebado, dormirAgora, legenda }); }, (e) => console.warn('[Metrópole] barMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem o bar:', e); }
    try { Fases.carregar('hospitalMetro').then((hm) => { if (hm && hm.criar) M.hosp = hm.criar({ api, M, mt, dd, t, card, avisoCard, pagar, semGrana, passar, gravar, sala, pronto, pxl, PISO, K, fechar, info }); }, (e) => console.warn('[Metrópole] hospitalMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem o hospital:', e); }
    // (8.1.8) o que o relacoes.js usa daqui
    try { Fases.carregar('pensaoMetro').then((pm) => { if (pm && pm.criar) M.pen = pm.criar({ api, M, T, t, dd, mt, info, SB, card, gravar, passar, sala, pronto, pxl, PISO, K, fechar, abrirMapa, sentarEm, emPe, legenda, ligar: () => { if (S().rel) S().rel.ligarMetro(CTX_REL); } }); }, (e) => console.warn('[Metrópole] pensaoMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem a pensão:', e); }   // (8.1.11)
    try { Promise.all([Fases.carregar('crimesFalas'), Fases.carregar('crimesMetro')]).then(([cf, cm]) => { if (cf && cm && cm.criar) M.cri = cm.criar({ api, M, t, dd, mt, info, SB, card, gravar, passar, sala, pronto, pxl, PISO, K, fechar, abrirMapa, sentarEm, emPe, legenda, meuVeic, modeloVeiculo, voltaBebado, diaCerto, dormirAgora, criarPar, F: cf }); }, (e) => console.warn('[Metrópole] crimesMetro.js não veio:', e)); } catch (e) { console.warn('[Metrópole] sem os crimes:', e); }   // (8.1.15)
    const CTX_REL = { M, T, t, card, legenda, cenaViagem, minViagem, meuVeic, passar, fechar, abrirMapa, criarPar, dormirAgora };
    function limpar() { try { if (M.ilhaM) M.ilhaM.limpar(); } catch (e) { /* nada */ } try { if (M.cas) M.cas.saiu(); } catch (e) { /* nada */ } try { if (M.bar) M.bar.saiu('mtBar'); } catch (e) { /* nada */ } try { if (M.mar) M.mar.limpar(); } catch (e) { /* nada */ } try { if (M.lazer) M.lazer.limpar(); } catch (e) { /* nada */ } try { if (M.acad) M.acad.saiu(); } catch (e) { /* nada */ } try { if (M.rests) M.rests.saiu(); } catch (e) { /* nada */ } try { if (M.roupas) M.roupas.saiu(); } catch (e) { /* nada */ } try { if (M.salao) M.salao.saiu(); } catch (e) { /* nada */ } try { if (M.comp) M.comp.sairLugar(); } catch (e) { /* nada */ } M.junto = null; try { if (M.lugar === 'mtCT' && M.ctV) M.ctV.saiu(); } catch (e) { /* nada */ } try { soltarCapacetes(); } catch (e) { /* nada */ } desmontarHud(); legenda(''); const c = document.getElementById('mtCard'); if (c) c.remove(); M.mapa = null; M.lugar = null; M.anim = []; M.temp = []; M.ocupado = false; }   // (8.0.18) M.lazer: o complexo de atividades
    function devMudou() { M.erro = false; M.tLento = 0; }
    const desenhar = (dt) => { if (M.ilhaM) M.ilhaM.quadro(dt); };   // (8.8.0) o cidade.js chama no fim do quadro
    // (8.8.0) a chance de nevar onde ele mora agora (mundo.js: a cidade do clube e o mês do hemisfério)
    const chanceNeve = () => { try { const I = M.infoCache || info(), Mu = SB() && SB().mundo ? SB().mundo() : null; return I && I.k && Mu ? Mu.chanceNeve(I.k, Calendario.data(dd()).mes) : 0; } catch (e) { return 0; } };
    const lugarSave = () => { try { const I = info(); return I ? lugarTxt(I) : ''; } catch (e) { return ''; } };   // (9.6.5) a cidade dele, para o nome do save (resumoSave do cidade.js)
    return { lugarSave, cenaForaDoMapa, desenhar, chanceNeve, tick, alvos, tem, construir, entrou, saiu, limpar, devMudou, abrirDeInicio, noAr: () => { const s = S(); return M.noAr !== false || !!(s && s.dentro && /^mt[A-Z]/.test(s.dentro.nome)); }, VEICULOS, CASAS, _M: M, _fns: { passar, viagemJogo, campoCT, api, eventosDoMapa, cenaDelegacao, seguir, /* (8.0.46) para os testes */ posicionarRotulos, abrirMapa, tocarPonto, tocarVila, estadoVila, voltarAoMapa, cenaViagem, card, dormirAgora, novoDia, ativar, mt, info, treinar, visitaPresidente, montarSet, desmontarSet, voltaBebado, modeloVeiculo, provaSet: (modo, vid, cor, par, dest) => { desmontarSet(); desmontarHud(); M.mapa.raiz.visible = false; M.forcaPar = par; montarSet(modo, vid ? veicDe(vid) : null, { dest, cor }); M.forcaPar = null; }, cenaTorcida, cenaPresente, irPara, fechar, menuConc, menuImob, eventosDoMapa } };
  }

  window.FutebolJS.registrarFase({ id: 'metropole', nome: 'Cidade grande', nucleoMinimo: '8.0.3', iniciar: async () => {}, criar });
})();
