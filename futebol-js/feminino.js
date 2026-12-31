/* =====================================================================
   FUTEBOL JS · feminino.js · (8.23.0, pedido do Herick) O FUTEBOL FEMININO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'feminino' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
   - O PEDIDO: "Ainda não existem times femininos, campeonato feminino, e nem modo história considerando que o jogador principal é uma
     mulher. Eu gostaria que você visse os times que existem no jogo e avaliasse qual forte é o time feminino deles. Faça uma seleção
     antes de partidas normais também, se é feminino ou masculino. Verifique o nome dos prêmios, copas, campeonatos... Em todos os modos."
   - COMO FUNCIONA: existe UMA chave, SBD.definirGenero('F' | 'M') (serieb.js). Ligada no 'F', ela troca no mesmo lugar tudo o que os
     modos já leem: a força, o elenco e o técnico de cada time (TIME_DE), quem está em cada divisão (TIMES_A, TIMES_B...), o tamanho e a
     regra dos campeonatos (mundo.js: PAISES, REGRAS_ACESSO, CONT), as seleções (selecoes.js), o que foi mexido no Editar (Edicoes) e os
     textos (TROCA_FEM, no jogo.js, com as frases do femininoTextos.js). Desligada, volta tudo para o masculino, byte por byte.
     Assim nenhum modo tem duas versões do código: o que funciona no masculino funciona no feminino.
   - QUEM LIGA: o modo história e a carreira quando a personagem é mulher e o save está no futebol feminino (dados.fem, ver cidade.js); a
     partida livre pelo botão FEMININO | MASCULINO (livre.js); o Mestre de Clube quando o clube é feminino (mestre.js); a tela Editar.
   - A FORÇA (FORCA): a nota média (0 a 10, a mesma régua do jogo) do time feminino do clube de verdade por trás de cada paródia, pelo que
     ele fez até dezembro de 2026: a tabela da liga feminina (Brasileirão Feminino A1, A2 e A3 de 2026; Liga F, WSL e WSL 2, Bundesliga,
     Première Ligue e Serie A femininas de 2026-27; ligas da Argentina, da Colômbia, do Chile e da Bolívia de 2026), o que vinha fazendo
     antes e o continental (Barça e Lyon no topo; a Raposa Celeste campeã da Libertadores de 2026). É relativa ao futebol feminino: 9,6
     aqui é a melhor do mundo entre as mulheres. Clube sem time feminino nas divisões nacionais fica fora das ligas, com uma força
     modesta (estimada pela semente do clube), e aparece em "Outros clubes" na partida livre.
   - AS DIVISÕES (LIGAS): as do futebol feminino de verdade, com os clubes do jogo. O Brasileirão Feminino A1 de 2027 tem 20 clubes (18 de
     2026, menos 2 que caíram, mais 4 que subiram). As vagas de clubes que o jogo não tem (o Mixto, o Minas Brasília, o Badalona, o Fleury...)
     vão para os clubes do jogo mais fortes logo abaixo. Colômbia e Bolívia não têm uma 2ª divisão feminina de verdade: o jogo mantém uma,
     para as propostas e o acesso funcionarem.
   - AS REGRAS (REGRAS, PAISES): no Brasil, turno único e os 8 primeiros no mata-mata de ida e volta que decide o título; 4 caem. Na França, os
     4 primeiros decidem em jogo único; na Argentina, os 8; na Colômbia, os 8 em ida e volta; no Chile, os 4. Nos outros, o 1º é o campeão.
     A Libertadores Feminina tem 16 times numa sede só (grupos em turno único e jogo único até a final). Não existe Sul-Americana nem
     Conferência feminina. A Liga dos Campeões Feminina tem a fase de liga com 18 times (6 jogos; 4 direto às quartas, do 5º ao 12º nos
     playoffs) e a Liga Europa Feminina é só mata-mata.
   - AS SELEÇÕES (SEL): a força sai do ranking feminino da FIFA de dezembro de 2026; as estrelas são as Copas femininas (Estados Unidos 4,
     Alemanha 2, Noruega, Japão e Espanha 1). A Copa do Mundo Feminina é em 2027 (no Brasil, 32 seleções), 2031 (48)...; a Copa América
     Feminina, em 2029, 2033...
   - Nada é salvo aqui. DESEMPENHO: é só tabela; nada por quadro. A troca de mundo leva poucos milésimos de segundo.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const sp = (s) => s.split(',');

  // ------------------------------------------------------------------ A FORÇA (0 a 10) e AS DIVISÕES
  //   Cada país: A (a 1ª divisão), B (a 2ª), C (os 4 da 3ª que sobem e descem) e R (fora das ligas, com time conhecido).
  const LIGAS_TX = {
    BR: { A: 'morumbi 8.3,timao 8.3,periquito 8.25,raposa 8.15,locomotiva 7.9,urubu 7.8,esquadrao 7.65,imortal 7.55,saci 7.45,touro 7.4,laranjeiras 7.4,peixe 7.15,galo 6.95,colina 6.85,juventa 6.75,coelhao 6.65,rubronegro 6.7,fortalecer 6.7,glorioso 6.6,leaodabarra 6.55',
      B: 'vovo 6.5,furacao 6.35,avante 6.25,coxa 6.2,vilarubra 6.15,papao 6.05,leaoazul 5.95,carvoeiro 5.85,verdaooeste 5.75,esmeraldino 5.7,onca 5.6,timbu 5.55,dragao 5.5,dourado 5.45,regatas 5.4,pinguela 5.35',
      C: 'tubarao 5.2,cobracoral 5.2,bernao 5.2,fogareu 5.1', R: '' },
    ES: { A: 'blaugrana 9.6,merengue 8.9,colchonero 8.35,leones 7.85,txuriurdin 7.7,tinerfe 7.65,perico 7.55,nervion 7.5,nazari 7.4,branquiazul 7.25,armero 7.2,granota 7.2,babazorro 7.0,murcielago 7.0,verdiblanco 6.9,submarino 6.9',
      B: 'rojillo 6.7,celeste 6.5,franjirrojo 6.45,leonebro 6.2,boquerones 6.2,piopio 6.2,astur 6.15,quesero 6.1,carbayon 6.0,sanse 6.0,racinguista 6.0,azulon 5.85,bermellon 5.8,califa 5.75',
      C: 'tacita 5.65,cidiano 5.6,oscense 5.55,franjiverde 5.5', R: 'pucelano 5.4,gironi 5.4,fortuna 5.2' },
    EN: { A: 'citizens 9.25,kingsroad 9.25,gunners 9.2,reddevils 8.55,lilywhites 8.2,merseyreds 8.15,seagulls 7.9,villans 7.8,toffees 7.75,smallheath 7.6,irons 7.6,eagles 7.55,addicks 7.2,foxes 7.2',
      B: 'magpies 7.15,blackcats 6.95,robins 6.9,tractors 6.85,sherwood 6.8,southsaints 6.8,wolfpack 6.55,clarets 6.5,hornets 6.4,blades 6.35,pompey 6.2,redrose 6.1',
      C: 'potters 5.95,baggies 5.9,rams 5.9,canaries 5.85', R: 'reddragons 5.85,taffbirds 5.85,oxen 5.75,terriers 5.7,cherries 5.7,cottagers 5.65,peacocks 5.65,swans 5.6,smoggies 5.6,hoops 5.55,denlions 5.55,owls 5.5' },
    DE: { A: 'isar 9.25,woelfe 8.75,adlermain 8.35,werkself 8.0,kraichgau 7.85,weser 7.85,breisgau 7.8,geissbock 7.7,messebullen 7.6,eiserne 7.6,brustring 7.3,rothosen 7.2,derclub 7.0,karneval 6.8',
      B: 'hafenrot 6.95,altedame 6.8,castroper 6.8,ruhrgelb 6.55,fohlen 6.3,knappen 6.2,leine 6.1,almwald 6.1,fugger 6.0,freibeuter 6.0,elbblau 5.9,foerde 5.8,lilien 5.65,saarwunder 5.65',
      C: 'sachsen 5.5,adlerland 5.5,brueckenlila 5.45,teufelberg 5.4', R: '' },
    FR: { A: 'gones 9.45,capitale 8.7,lumiere 8.6,canaris 7.5,alsacien 7.3,vieuxport 7.3,paillade 7.2,cielmarine 7.0,verts 7.0,moutarde 7.0,violets 6.9,sangetor 6.85',
      B: 'sacres 6.75,dogues 6.6,grenats 6.4,armor 6.3,rouergue 6.3,aiglons 6.2,vingtquatre 6.2,breton 6.1,alpins 6.0,abbaye 5.9,finistere 5.9,chardon 5.85',
      C: 'merlus 5.7,turchini 5.6,vikings 5.6,licornes 5.5', R: 'scoistes 5.45,champenois 5.4,rocher 5.3,bleulac 5.3' },
    IT: { A: 'lupa 8.6,signora 8.5,biscione 8.45,giglio 8.0,diavolo 8.0,lariani 7.75,aquile 7.5,neroverdi 7.2,crociati 7.15,vesuvio 7.1,grifone 6.9,cavallucci 6.75',
      B: 'felsina 6.65,marinai 6.5,lanieri 6.2,mastini 6.2,ciociari 6.15,vetrai 6.1,chimera 6.0,dea 6.0,laguna 5.9,granata 5.9,galletti 5.8,rosanero 5.8,zebrette 5.8,patavini 5.65',
      C: 'torri 5.6,brianza 5.6,isolani 5.55,aquilotti 5.45', R: 'delfini 5.3,salento 5.3' },
    AR: { A: 'xeneize 7.8,academia 7.8,bandaroja 7.65,cuervo 7.65,pirata 7.55,albiazul 7.45,lobotripero 7.15,taladro 7.1,canalla 7.0,pincha 6.9,caballito 6.85,rojo 6.8,calamar 6.8,leproso 6.75,globo 6.7,fortin 6.7',
      B: 'villero 6.5,granate 6.5,bicho 6.4,alboflo 6.1,gasolero 6.0,gloria 6.0,almagreno 5.9,gallito 5.9,tatengue 5.9,sabalero 5.9,lepra 5.85,decano 5.8,bohemio 5.8,tomba 5.8',
      C: 'cervecero 5.65,ferroviario 5.6,funebrero 5.6,milrayitas 5.5', R: '' },
    CO: { A: 'azucarero 8.0,verdolaga 8.0,escarlata 7.85,cardenal 7.8,embajador 7.75,interbog 7.35,poderoso 7.2,palmirano 7.1,ososmar 6.95,currambero 6.8,sabana 6.7,leopardo 6.65,llanero 6.6,musical 6.6,comunero 6.4,volcanico 6.4',
      B: 'opita 6.3,blancoblanco 6.1,motilon 6.0,cuyabro 6.0,heroico 6.0,canterano 6.0,matecana 5.9,aguiladorada 5.8,bananero 5.7,vallenato 5.7,bocacali 5.65,capitalino 5.6',
      C: 'valluno 5.5,aburra 5.5,felino 5.4,ajedrezado 5.4', R: '' },
    CL: { A: 'albomacul 8.0,bulla 7.9,cruzado 7.5,baisano 7.0,acerero 6.9,bucanero 6.8,hispano 6.65,ruletero 6.6,dragonceleste 6.4,carabelero 6.35,rancagua 6.3,pumadesierto 6.25,papayero 6.2,caturro 6.2',
      B: 'lila 6.0,italico 5.95,campanil 5.9,chillanejo 5.9,pije 5.9,salmonero 5.85,minero 5.8,zorrodesierto 5.7,tortero 5.6,recoletano 5.5,morro 5.5,aconcagua 5.4',
      C: 'tomatero 5.35,cementero 5.3,leonatacama 5.2,canarioq 5.2', R: '' },
    BO: { A: 'celestepaz 7.45,siemprelisto 7.35,atigrado 7.05,florecido 6.65,amanecer 6.55,refinero 6.5,petrolero 6.3,cerrorico 6.3,balompie 6.2,chapaco 6.15,carnavalero 6.1,canero 6.1',
      B: 'banense 5.9,vinteno 5.8,chapare 5.8,juanino 5.75,torowarnes 5.7,mamore 5.7,coronel 5.6,aviador 5.6,destructor 5.55,palmero 5.5,doctores 5.5,mariscal 5.45',
      C: 'inmobiliario 5.35,albicruceno 5.3,ciclontarija 5.3,cementosuc 5.2', R: '' },
  };
  // os convidados das competições continentais (o time feminino do clube)
  const FORA_TX = 'aguialuz 8.1,leoesalv 7.6,lanceiros 7.6,lampadas 7.5,celestemalmo 7.4,maas 7.3,malvas 7.3,ferropraga 7.2,ursosberna 7.1,venezianorte 7.1,canariosbos 7.1,trevosgla 7.0,leoesbosforo 6.9,leoescph 6.9,dragoesinv 6.8,aguiasverdes 6.7,tourosalz 6.4,polar 6.3,lefkosia 6.2,legiao 6.1,bicefala 6.1,azuiszagreb 6.0,estrelasav 5.9,lendaporto 5.9,mineirosdon 5.8,'
    + 'morcegosny 8.5,rosas 8.2,baleias 8.0,garcas 7.9,asasouro 7.8,operarios 6.9,aguiascapital 7.9,felinosnl 7.6,tuzos 7.5,rayadosmt 7.3,diabosmx 6.7,cimenteiros 6.6,monstroroxo 5.9,golfinhos 7.5,diamantes 7.5,gadoporto 7.4,grousw 7.4,terranatal 7.4,bondes 7.3,tigreulsan 6.6,verdejeon 6.5,najd 6.4,crescente 6.2,castelomar 6.1,tigresmar 5.9,azuisteera 5.6,oasis 5.4,lobosdoha 5.1,vinhodoha 5.0,quartel 7.0,amarelinhos 6.9,corvos 6.8,aguiasnilo 6.2,rubrocasa 6.0,aguiaverde 5.8,piramides 5.7,cavaleirobranco 5.6,sanguedeouro 5.5,piratassoweto 5.4,marinheiros 5.8,cavaleirosak 5.5,recifes 4.8,avesparaiso 4.9,'
    + 'rayadosvalle 7.3,albosquito 7.2,decanopy 7.1,blanquiazul 7.1,bolsos 7.1,gumarelo 7.0,ciclonpy 6.9,carbonero 6.8,cremasate 6.9,rojoavila 6.7,idolo 6.6,celesterimac 6.3,estudiantesve 6.3,electrico 6.0,violeta 5.9';
  const FORCA = {}, LIGAS = {}, EXTRAS = {};
  const ler = (tx) => (tx ? tx.split(',').map((x) => { const [k, v] = x.split(' '); FORCA[k] = +v; return k; }) : []);
  for (const p in LIGAS_TX) { const L = LIGAS_TX[p]; LIGAS[p] = { A: ler(L.A), B: ler(L.B), C: ler(L.C) }; EXTRAS[p] = ler(L.R); }
  ler(FORA_TX);
  // como terminou a temporada anterior à primeira do save (as vagas da Libertadores e da Liga dos Campeões do 1º ano saem daqui): a campeã e a vice na frente
  const FINAL_ANT = { BR: ['morumbi', 'timao', 'periquito', 'locomotiva', 'urubu', 'esquadrao', 'raposa', 'imortal', 'saci', 'touro', 'laranjeiras', 'peixe', 'galo', 'juventa', 'coelhao', 'leaodabarra', 'glorioso', 'colina', 'fortalecer', 'rubronegro'] };
  const COPA_ANT = { BR: 'raposa' };

  // ------------------------------------------------------------------ OS PAÍSES E AS REGRAS (o que muda em relação ao mundo.js)
  //   turno: 1 = turno único · tit: { n (quantos vão ao mata-mata do título), l (1: jogo único, 2: ida e volta) } · sem copaLiga onde ela não existe
  const PAISES = {
    BR: { nA: 20, nB: 16, turno: 1, turnoB: 1, tit: { n: 8, l: 2 }, vagas: [{ c: 'lib', q: 'g', liga: 2, copa: 1 }] },
    AR: { nA: 16, nB: 14, turno: 2, tit: { n: 8, l: 1 }, vagas: [{ c: 'lib', q: 'g', liga: 1 }] },
    CO: { nA: 16, nB: 12, turno: 1, tit: { n: 8, l: 2 }, vagas: [{ c: 'lib', q: 'g', liga: 2 }] },
    CL: { nA: 14, nB: 12, turno: 2, tit: { n: 4, l: 2 }, vagas: [{ c: 'lib', q: 'g', liga: 2 }] },
    BO: { nA: 12, nB: 12, turno: 2, vagas: [{ c: 'lib', q: 'g', liga: 1 }] },
    ES: { nA: 16, nB: 14, turno: 2, vagas: [{ c: 'cha', q: 'g', liga: 2 }, { c: 'cha', q: 'p', liga: 1 }] },
    EN: { nA: 14, nB: 12, turno: 2, nCL: 16, vagas: [{ c: 'cha', q: 'g', liga: 2 }, { c: 'cha', q: 'p', liga: 1 }] },
    IT: { nA: 12, nB: 14, turno: 2, vagas: [{ c: 'cha', q: 'g', liga: 2 }, { c: 'cha', q: 'p', liga: 1 }] },
    DE: { nA: 14, nB: 14, turno: 2, vagas: [{ c: 'cha', q: 'g', liga: 2 }, { c: 'cha', q: 'p', liga: 1 }] },
    FR: { nA: 12, nB: 12, turno: 2, tit: { n: 4, l: 1 }, vagas: [{ c: 'cha', q: 'g', liga: 2 }, { c: 'cha', q: 'p', liga: 1 }] },
  };
  const SEM = ['zonasB', 'copaLiga', 'nCL', 'turno', 'turnoB', 'tit'];         // o que sai do país masculino antes de vestir o feminino (a Inglaterra fica com a copa da liga)
  // caiA: caem direto · poA: o penúltimo joga a vaga com alguém da 2ª · sobe: sobem direto · po: quantos da 2ª disputam o playoff · quem: '4x' (4 confrontos, os 4 vencedores
  //   sobem), 'sf' (semifinal e final por 1 vaga), 'ab' (o vencedor joga contra o penúltimo da 1ª) · caiB: caem para a 3ª · datas: as datas do fim da temporada
  const REGRAS = {
    BR: { caiA: 4, sobe: 0, poDe: 1, poAte: 8, quem: '4x', caiB: 2, datas: 6 }, AR: { caiA: 2, sobe: 2, poAte: 2, caiB: 2, datas: 3 }, CO: { caiA: 1, sobe: 1, poAte: 1, caiB: 0, datas: 6, nota: 'Ninguém cai desta divisão.' },
    CL: { caiA: 2, sobe: 2, poAte: 2, caiB: 1, datas: 4 }, BO: { caiA: 1, sobe: 1, poAte: 1, caiB: 1, datas: 0 }, ES: { caiA: 2, sobe: 1, poAte: 5, quem: 'sf', caiB: 3, datas: 4 },
    EN: { caiA: 1, poA: 2, sobe: 1, poAte: 3, quem: 'ab', caiB: 2, datas: 2 }, IT: { caiA: 1, sobe: 1, poAte: 1, caiB: 2, datas: 0 }, DE: { caiA: 2, sobe: 2, poAte: 2, caiB: 3, datas: 0 }, FR: { caiA: 2, sobe: 2, poAte: 2, caiB: 2, datas: 2 },
  };
  // as continentais: n como no mundo.js; plano: as datas. 'g' (grupos ou a fase de liga), 'r1' e 'r2' (o playoff da fase de liga), 'q' e 's' sozinhos: jogo único
  const CONT = {
    ic: { nome: X('Copa Intercontinental Feminina', 'Women’s Intercontinental Cup', 'Copa Intercontinental Femenina', 'Coppa Intercontinentale Femminile', 'Coupe intercontinentale féminine') }, mc: { nome: X('Mundial de Clubes Feminino', 'Women’s Club World Cup', 'Mundial de Clubes Femenino', 'Mondiale per Club Femminile', 'Coupe du monde féminine des clubs') },   // (9.4.0) os Mundiais de clubes
    lib: { n: { d: 16, p: 0 }, plano: ['g', 'g', 'g', 'q', 's', 'f'], sedeUnica: true },
    cha: { n: { d: 12, p: 12 }, plano: ['p1', 'p2', 'g', 'g', 'g', 'g', 'g', 'g', 'r1', 'r2', 'q1', 'q2', 's1', 's2', 'f'], liga: true },
    eur: { n: { d: 10, p: 0, vem: 6 }, plano: ['o1', 'o2', 'q1', 'q2', 's1', 's2', 'f'], ko: true },
  };
  const CONTS_DE = { sa: ['lib'], eu: ['cha', 'eur'] };
  const DIAS_CONT = { sa: { g: [272, 279, 286], q: [293], s: [300], f: [307] } };                  // a Libertadores Feminina: tudo em outubro e novembro, numa sede só
  // quantos convidados de cada país da América do Sul (com os do jogo: 9 dos 16)
  const VAGAS_FORA = { EC: 2, PE: 1, PY: 2, UY: 1, VE: 1 };

  // ------------------------------------------------------------------ AS SELEÇÕES: os pontos do ranking feminino da FIFA (dezembro de 2026) e as Copas ganhas
  const RANK = { esp: 2121, eng: 2030, ger: 2025, usa: 2006, jpn: 1994, fra: 1983, bra: 1971, can: 1934, ned: 1927, swe: 1921, nor: 1897, ita: 1893, aus: 1831, bel: 1786, kor: 1785, sco: 1781, col: 1780, aut: 1759, por: 1735, sui: 1724, mex: 1709, arg: 1699, wal: 1661, nzl: 1652, cze: 1621, par: 1518,
    ven: 1515, chi: 1488, rsa: 1486, tur: 1471, nir: 1466, gha: 1449, uru: 1419, ecu: 1414, cro: 1399, mar: 1394, irn: 1370, bih: 1356, civ: 1349, alg: 1349, per: 1333, sen: 1310, egy: 1160, cod: 1157, bol: 1153, cpv: 1135, ksa: 979, qat: 960 };
  const TITULOS = { usa: 4, ger: 2, nor: 1, jpn: 1, esp: 1 };
  // as 32 da Copa de 2027: as classificadas de verdade que o jogo tem (20) e, nas vagas das que ele não tem, as mais bem colocadas no ranking
  const COPA_27 = sp('bra,alg,arg,aus,can,col,eng,fra,ger,ita,jpn,kor,mex,mar,ned,nzl,nor,esp,swe,usa,bel,sco,aut,por,sui,wal,cze,par,ven,chi,rsa,gha');
  const ovSel = (bk) => Math.max(0, Math.min(1, ((RANK[bk] || (window.SelecoesMais ? window.SelecoesMais.RANK_F[bk] : 0) || 1000) - 1100) / 1000));

  // ------------------------------------------------------------------ OS NOMES DAS JOGADORAS (o sobrenome vem da lista do país, no serieb.js e no selecoes.js)
  const NOMES = {
    BR: { p: sp('Amanda,Ana Clara,Ana Vitória,Andressa,Ariane,Bárbara,Beatriz,Bia,Brena,Bruna,Camila,Carol,Cíntia,Dandara,Daniela,Débora,Duda,Eduarda,Fabiana,Fernanda,Gabi,Geovana,Giovanna,Helena,Isabela,Ingrid,Jaqueline,Jéssica,Júlia,Karina,Katiúscia,Larissa,Letícia,Lorena,Luana,Luiza,Maiara,Mariana,Marina,Mayara,Milena,Natália,Nicole,Paloma,Patrícia,Priscila,Raíssa,Raquel,Rayane,Sabrina,Sâmia,Tainá,Tamires,Thaís,Valéria,Vanessa,Vitória,Yasmin'),
      a: sp('Bebel,Tchêca,Pimentinha,Dudinha,Mineirinha,Baianinha,Canhotinha,Furacão,Pequena,Paulistinha,Nena,Chica,Tuca,Deda,Lelê,Bolinha,Cocada,Pipoca,Formiguinha,Trator,Galega,Sapeca,Capixaba,Russinha,Bibi,Tita,Guguinha,Nega,Loirinha,Flecha') },
    ES: { p: sp('Lucía,María,Paula,Irene,Sara,Laia,Ona,Mariona,Carla,Alba,Marta,Nerea,Leire,Itziar,Amaiur,Ainhoa,Claudia,Sheila,Andrea,Cristina,Noelia,Rocío,Vicky,Salma,Olga,Eva,Patri,Clàudia,Ane,Maite,Nahia,Oihane,Esther,Teresa,Inma,Judith,Aitana,Lola,Carmen,Elena') },
    EN: { p: sp('Emily,Olivia,Grace,Lucy,Ella,Georgia,Jess,Chloe,Lauren,Leah,Millie,Beth,Niamh,Ellie,Katie,Alex,Hannah,Rachel,Sophie,Molly,Esme,Maya,Lotte,Keira,Fran,Laura,Amy,Megan,Aggie,Missy,Freya,Poppy,Ruby,Daisy,Nikita,Jade,Simone,Ebony,Yui') },
    FR: { p: sp('Camille,Manon,Léa,Chloé,Inès,Clara,Sarah,Marie,Élisa,Sakina,Delphine,Grace,Wendie,Selma,Maëlle,Oriane,Pauline,Constance,Sandy,Amel,Valérie,Eugénie,Melvine,Alice,Julie,Anaïs,Jade,Louise,Solène,Océane,Aïssatou,Fatou,Mathilde,Justine') },
    DE: { p: sp('Lena,Laura,Anna,Julia,Sophia,Lea,Klara,Giulia,Jule,Linda,Svenja,Merle,Ann-Katrin,Sara,Kathrin,Marina,Felicitas,Sydney,Nicole,Janina,Vivien,Elisa,Selina,Franziska,Pia,Carlotta,Rebecka,Luisa,Mia,Emma,Nele,Paulina,Tabea,Alara,Melissa') },
    IT: { p: sp('Giulia,Chiara,Martina,Francesca,Sofia,Elena,Sara,Valentina,Cristiana,Barbara,Manuela,Arianna,Lisa,Laura,Benedetta,Annamaria,Agnese,Michela,Aurora,Elisa,Alice,Greta,Giada,Ilaria,Federica,Beatrice,Angela,Eleonora,Marta,Ludovica,Gloria,Camilla,Rachele,Veronica') },
    AR: { p: sp('Florencia,Agustina,Camila,Micaela,Sofía,Yamila,Mariana,Estefanía,Vanina,Lorena,Aldana,Eliana,Paulina,Romina,Julieta,Daiana,Macarena,Rocío,Milagros,Brenda,Solana,Dalila,Carolina,Ruth,Miriam,Gabriela,Luciana,Francisca,Abril,Morena,Candela'), a: sp('China,Turca,Mona,Tana,Pata,Flaca,Rusa,Negra,Gringa,Colo,Polaca,Pipi') },
    CL: { p: sp('Camila,Francisca,Javiera,Yanara,Daniela,Karen,Yessenia,Rosario,Carla,María José,Fernanda,Geraldine,Nayadet,Sonya,Antonia,Constanza,Valentina,Catalina,Isidora,Mary,Franchesca,Michelle,Ámbar,Anaís'), a: sp('Huasa,Cabezona,Polla,China,Flaca,Negra') },
    BO: { p: sp('María,Daniela,Carla,Ana Paula,Janeth,Érika,Marlene,Samantha,Ericka,Alison,Abigail,Claudia,Natalia,Paola,Karina,Verónica,Lucía,Alejandra,Nayeli,Sonia,Mariela,Graciela,Yulissa'), a: sp('Pochi,Chapaca,Flaca,Negra') },
    CO: { p: sp('Catalina,Manuela,Leicy,Mayra,Daniela,Linda,Lorena,Natalia,Carolina,Jorelyn,Diana,Ana María,Wendy,Valentina,Marcela,Ilana,Yirleidis,Liana,Gisela,Mónica,Ingrid,Kelly,Luisa,Juana,Sintia,Stefanía,Gabriela,Angie,María Camila,Karla'), a: sp('Chicha,Cafetera,Rola,Costeña,Flaca,Negra') },
    LAT: { p: sp('Fernanda,Valentina,Yamila,Pamela,Belén,Carolina,Sofía,Esperanza,Cindy,Karen,Emily,Nicole,Lice,Rebeca,Fanny,Jessica,Kenti,Diana,Greta,Alexandra,Charlyn,Stephany,Luisa,Deyna,Gabriela,Oriana,Bárbara,Ysaura') },
    PT: { p: sp('Ana,Beatriz,Inês,Joana,Carolina,Catarina,Diana,Francisca,Kika,Jéssica,Telma,Tatiana,Carole,Sílvia,Dolores,Andreia,Fátima,Patrícia,Lúcia,Rita') },
    NL: { p: sp('Lieke,Jill,Daniëlle,Sherida,Dominique,Esmee,Victoria,Lineth,Katja,Jackie,Romée,Wieke,Tessa,Justine,Laura,Janice,Marie,Sari,Davina,Hannah') },
    NORD: { p: sp('Caroline,Ada,Guro,Frida,Maren,Vilde,Emilie,Sophie,Stina,Fridolina,Hanna,Filippa,Magdalena,Johanna,Rebecka,Ingrid,Amalie') },
    BALC: { p: sp('Ivana,Ana,Marija,Petra,Izabela,Leonarda,Kristina,Milena,Amira,Lejla,Selma,Lidija,Doris,Mateja,Antonia,Nikolina,Dženita,Emina') },
    TR: { p: sp('Ebru,Kader,Birgül,Yağmur,Melike,Busem,Miray,Selda,Ece,Elif,Arzu,Fatma,Gülbin,Didem,İpek,Zeynep,Emine,Sevgi') },
    CZ: { p: sp('Kateřina,Tereza,Klára,Andrea,Barbora,Lucie,Simona,Kamila,Eliška,Franny,Aneta,Michaela,Gabriela,Jana,Petra,Veronika') },
    ARAB: { p: sp('Ghizlane,Fatima,Rosella,Sakina,Hanane,Ibtissam,Nouhaila,Yasmin,Zineb,Salma,Sara,Lina,Naomie,Marine,Inès,Nesrine,Khadija,Sofia,Amira,Nour') },
    AFRF: { p: sp('Fatoumata,Aminata,Nguenar,Mama,Korka,Rosemonde,Ines,Ange,Aïssata,Rebecca,Grâce,Marlène,Naomie,Falonne,Hapsatou,Safietou,Awa,Mariam,Ida,Josée') },
    AFRA: { p: sp('Thembi,Hildah,Refiloe,Linda,Jermaine,Noxolo,Kholosa,Bambanani,Andile,Evelyn,Princella,Grace,Stella,Alice,Portia,Doris,Comfort,Josephine,Boitumelo,Karabo') },
    CV: { p: sp('Ivânia,Alcione,Silvana,Evy,Varsia,Melissa,Zinha,Jéssica,Irlanda,Leila,Diane,Anícia,Carla,Neide,Sónia,Tânia'), a: sp('Zinha,Kuka,Néné,Dja,Tatá') },
    JP: { p: sp('Yui,Mina,Riko,Aoba,Hinata,Momoka,Saki,Risa,Moeka,Jun,Honoka,Maika,Kiko,Toko,Ayaka,Remina,Miyabi,Shiori,Manaka,Hana') },
    KR: { p: sp('So-yun,Yun-ji,Hye-ri,Seon-joo,Sel-gi,Geum-min,Hwa-yeon,Eun-sun,Chae-rim,Yu-ri,Ga-eun,Min-ji,Ji-su,Da-in,Yeon-ju,Casey') },
    CN: { p: sp('Shuang,Shanshan,Rui,Linyan,Jiahui,Yanqiu,Menglu,Xin,Haiyan,Qiaozhu,Lina,Mengwen,Chen,Yasha,Jun,Xinyu') },   // (9.4.0)
    IR: { p: sp('Zahra,Sara,Melika,Fatemeh,Behnaz,Elham,Afsaneh,Hajar,Sana,Negin,Maryam,Samaneh,Parisa,Mona,Yasaman,Shabnam') },
    ANG: { p: sp('Trinity,Mallory,Naomi,Rose,Lindsey,Sam,Sophia,Catarina,Tierna,Jessie,Ashley,Kadeisha,Janine,Jordyn,Mary,Caitlin,Ellie,Steph,Alanna,Hayley,Hannah,Ali,Ria') },
    UK: { p: sp('Erin,Caroline,Sam,Kirsty,Emma,Lisa,Rachel,Sophie,Jess,Ceri,Gemma,Hayley,Angharad,Carrie,Rhiannon,Marissa,Simone,Lauren,Demi,Chloe,Nadene,Rebecca') },
  };
  // as técnicas e os técnicos do futebol feminino: os dois existem (perto de metade para cada lado). O tratamento é o do país (o serieb.js reconhece a técnica por ele)
  const TEC = {
    BR: { f: ['Dona', sp('Rosana,Emília,Tatiele,Camilla,Jéssica,Lindaura,Simone,Regina,Aline,Sandra,Patrícia,Marília,Cida,Selma,Graça,Ivone,Márcia,Denise,Cláudia,Neusa')], m: [['Seu', 'Professor', 'Mister'], sp('Arthur,Lucas,Thiago,Maurício,Jonas,Hoffmann,Felipe,Otávio,Celso,Rodrigo,Nando,Ivo')] },
    ES: { f: ['Doña', sp('Natalia,Irene,Montse,Sonia,Ana,Iraia,María,Lola,Pilar,Mercè,Begoña,Rosa')], m: [['Míster'], sp('Pere,Pau,Manolo,Fran,Javi,Óscar,Antonio,David,Cristian,Andrés')] },
    EN: { f: ['Ms.', sp('Emma,Renée,Carla,Amy,Natalie,Kelly,Jocelyn,Hope,Laura,Helen,Vicky,Sue,Karen,Tracy')], m: [['Mister'], sp('Gareth,Marc,Brian,Robert,Paul,Dario,Matt,Nick,Charlie,Leif')] },
    FR: { f: ['Madame', sp('Sonia,Corinne,Camille,Sandrine,Élodie,Mathilde')], m: [['Monsieur'], sp('Jonatan,Fabrice,Paulo,Yannick,Frédéric,Nicolas,Rémy,Vincent')] },
    DE: { f: ['Frau', sp('Theresa,Friederike,Ailien,Britta,Sabrina,Anja,Imke')], m: [['Herr'], sp('José,Niko,Stephan,Daniel,Roberto,Edmond,Saban,Heiko')] },
    IT: { f: ['Signora', sp('Rita,Milena,Patrizia,Elena,Carolina,Betty')], m: [['Mister'], sp('Alessandro,Massimiliano,Stefano,Gianpiero,Sebastián,Gianluca,Davide,Salvatore')] },
    AR: { f: ['Doña', sp('Florencia,Laura,Marcela,Yanina,Vanesa')], m: [['Profe', 'Don'], sp('Jorge,Alberto,Nicolás,Claudio,Germán,Christian,Facundo,Ariel')] },
    CO: { f: ['Doña', sp('Ángela,Nelly,Liliana,Alba')], m: [['Profe', 'Don'], sp('Jhon,Diego,Andrés,Carlos,Omar,Albeiro,Germán,Camilo')] },
    CL: { f: ['Doña', sp('Paula,Vanessa,Tatiele,Macarena')], m: [['Profe', 'Don'], sp('Luis,Rodrigo,Jaime,Christian,Claudio,Marcelo')] },
    BO: { f: ['Doña', sp('Karina,Rosana,Nair')], m: [['Profe', 'Don'], sp('Napoleón,Víctor,Ramiro,Edgar,Marco')] },
    '*': { f: ['Ms.', sp('Ana,Filipa,Marta,Inka,Elisabet,Lone,Vera,Petra,Nina')], m: [['Mister'], sp('Ivan,Andries,Arjan,Peter,Jonas,Marko,Erik,Rui,Karel,Tomas')] },
  };

  // ------------------------------------------------------------------ A VÁRZEA E OS TORNEIOS DA CIDADEZINHA: os mesmos times, com elencos de mulheres. Os apelidos que servem para
  //   todo mundo (Trivela, Muralha, Pipoca) ficam; os que são de homem ganham a versão delas. O João, o Biel, o Caio e o Rafa montam os times delas (e ficam no banco)
  const APELIDOS = {}; for (const x of ('Baiano Baiana|Beto Beta|Biel Gabriela|Boêmio Boêmia|Breno Brena|Bruno Bruna|Caio Caia|Careca Carequinha|Carreiro Carreira|Canelão Canelinha|Chutão Chutona|Dentinho Dentinha|Doceiro Doceira|Dodô Dorinha|Dourado Dourada|Dudu Duda|Fabinho Fabi|Falcãozinho Falcoa|Fofão Fofa|Formigão Formigona|Furado Furadinha|Gaúcho Gaúcha|Gingado Ginga|Grampo Grampinho|'
    + 'Gui Guida|Jajá Jaja|Joca Jô|João Joana|Juninho Juninha|Kauã Kauane|Kiko Kika|Leandro Leandra|Lucão Luca|Léo Leona|Magrão Magrela|Malhado Malhada|Marcos Marcela|Marcão Marcona|Mineiro Mineirinha|Miúdo Miúda|Murchinho Murchinha|Neto Neta|Nico Nica|Ourinho Ourela|Paulinho Paulinha|Pedrinho Pedrita|Pivete Pivetinha|Pivozão Pivozona|Rafa Rafaela|Rafinha Rafaelinha|Ranger Rangerina|Riscado Riscada|Sereno Serena|Serrano Serrana|Sonâmbulo Sonâmbula|'
    + 'Tavinho Tavinha|Teco Teca|Tiago Tiana|Tico Tica|Tijolo Tijolinha|Tonhão Tonha|Vitinho Vitinha|Vizinho Vizinha|Vovô Vovó|Zeca Zequinha|Zezão Zezé|Brutus Bruta|Bocão Bocona|Operário Operária|Toquinho Toquinha|Garnisé Garnisa|Pintinho Pintinha|Bacurau Coruja|Neném Nenê|Bigode Bigodinho|Vigia Vigilante|Trator Tratora|Parafuso Arruela|Paredão Parede|Cris Cristal').split('|')) { const [a, b] = x.split(' '); APELIDOS[a] = b; }
  Object.assign(APELIDOS, { 'Juca Bala': 'Juju Bala', 'Mané Chuva': 'Maria Chuva', 'Nenê Trovão': 'Nena Trovão', 'Zé Relâmpago': 'Zefa Relâmpago', 'Zé Ferro': 'Zefa Ferro', 'Zé Caneleira': 'Zefa Caneleira', 'Zé Lua': 'Zefa Lua', 'Zé Lama': 'Zefa Lama', 'Zé Galo': 'Zefa Galo', 'Zé Açúcar': 'Zefa Açúcar', 'Zé Rede': 'Zefa Rede', 'Zé Vazio': 'Zefa Vazia', 'Zé Quinta': 'Zefa Quinta', 'Rabo Duro': 'Rabo de Peixe' });
  const apelido = (n) => APELIDOS[n] || n;

  // o mundo de cada save: 'F' ou 'M'. pers: a personagem (PERSONAGEM); d: historia.cidade do save (dados.fem: 1 no feminino, 0 no masculino, indefinido: save de antes)
  const mundoDoSave = (pers, d) => (pers && pers.genero === 'F' && d && d.fem !== 0 && (d.fem === 1 || !d.pro) ? 'F' : 'M');

  const API = { id: 'feminino', nome: 'O futebol feminino', nucleoMinimo: '8.23.0', iniciar: async () => {},
    FORCA, LIGAS, EXTRAS, FINAL_ANT, COPA_ANT, PAISES, SEM, REGRAS, CONT, CONTS_DE, DIAS_CONT, VAGAS_FORA, RANK, TITULOS, COPA_27, ovSel, NOMES, TEC, apelido, mundoDoSave };
  void X;
  window.FemininoFJS = API;
  window.FutebolJS = window.FutebolJS || {};
  window.FutebolJS.registrarFase && window.FutebolJS.registrarFase(API);
})();
