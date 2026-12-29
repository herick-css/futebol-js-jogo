/* =====================================================================================================================
   FUTEBOL JS · ligasB.js · (8.1.14, pedido do Herick) AS SEGUNDAS DIVISÕES DE VERDADE, OS RESERVAS DA TERCEIRA E OS TIMES DE FORA
   ---------------------------------------------------------------------------------------------------------------------
   Só DADOS (e três ajudantes: o uniforme, o estádio e as listas). NÃO roda como fase; o jogo.js baixa este arquivo ANTES do serieb.js
   (Fases.carregar: PRECISA.serieb), que põe os times nas listas dele, calcula a força e desenha os escudos.
   O QUE TEM AQUI (tudo paródia, no padrão 2027: a Europa na temporada 2026-27, a América do Sul em 2027)
     · XX1: clubes que chegaram na 1ª divisão agora (Argentina, Colômbia, Chile, Bolívia) e ainda não existiam no jogo.
     · XX2: a 2ª divisão inteira de cada país: Espanha 22, Inglaterra 24, Itália 20, Alemanha 18, França 18, Argentina 36 (duas zonas de
       18), Colômbia 16, Chile 16 e Bolívia 16 (contando os que caíram da 1ª, que já existiam: serieb.js, MUDANCAS_27).
     · XX3: os 4 RESERVAS da 3ª divisão de cada país (como a "Série C" do Brasil): quem cai da 2ª troca de lugar com eles.
     · BRB: os três do Brasil que subiram da Série C para o Brasileirão B de 2027.
     · Os outros códigos (PT, NL, UY, PY...): os CONVIDADOS das competições continentais. Não têm liga no jogo: só completam a
       Libertadores, a Sul-Americana, a Liga dos Campeões, a Liga Europa e a Liga Conferência, para cada posição de cada liga dar a vaga certa.
     · (9.4.0) SA, JP, EG, MX, US, NZ...: os clubes da Ásia, da África, da América do Norte e da Oceania. Só jogam a Copa Intercontinental e o Mundial de
       Clubes (mundialClubes.js); CONF diz a confederação de cada país. NOMES_J: os nomes dos jogadores desses países.
   UMA LINHA POR TIME, separada por |
     chave | nome | sigla | cidade | neve (0 a 100) | formação | tática | uniforme 1 | uniforme 2 | escudo | desenho da camisa | força (0 a 100,
     dentro da divisão) | modelo do estádio:nome do estádio | o time principal (só os times B: não sobem com ele na 1ª) | UF | região
     · formação: 1 = 4-4-2, 2 = 4-3-3, 3 = 4-2-3-1, 4 = 3-5-2, 5 = 5-3-2, 6 = 3-4-3
     · tática: c contra-ataque, t toque de bola, r retranca, p pressão, a jogo aéreo, f falso 9
     · uniforme: 4 letras de COR (camisa, listra, calção, meia) · escudo: forma, fundo, símbolo, 3 cores e a cor do símbolo (a mesma receita
       br do serieb.js: gerarBrasao desenha a pixel art de 32 x 32)
   O TÉCNICO e o ESTILO saem de listas por país, sempre os mesmos para cada time.
   DESEMPENHO: as linhas são lidas uma vez ao carregar; nada roda por quadro.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const COR = { r: '#d01c2a', b: '#1d4fa0', n: '#0c2557', c: '#6cb4e4', w: '#f4f4f0', k: '#1c1c1f', y: '#f2c230', g: '#0f8a3c', o: '#f07a1a', m: '#7a1f2b', p: '#6a2c91', s: '#9aa0a8', f: '#ee8fb4', l: '#f0dfa8', e: '#6a4326' };
  const FORM = { 1: '4-4-2', 2: '4-3-3', 3: '4-2-3-1', 4: '3-5-2', 5: '5-3-2', 6: '3-4-3' };
  const TAT = { c: 'contra', t: 'tikitaka', r: 'retranca', p: 'pressao', a: 'aerea', f: 'falso9' };
  const FB = { e: 'escudo', r: 'redondo', o: 'oval', l: 'losango', q: 'quadrado' };
  const PB = { ls: 'liso', li: 'listras', ar: 'aros', me: 'metade', fa: 'faixa', di: 'diagonal', vf: 'vfaixa', cr: 'cruz', qu: 'quartos', lo: 'losangos' };

  // ============================================================================================ OS TIMES
  const TXT = `
#ES2
gironi|Muralla del Onyar|MDO|Girona|3|2|t|rwrr|kwkk|r,li,castelo,rwr,k|l|92|municipal:Estadi de la Muralla
bermellon|Bermellones de la Isla|BIS|Palma|0|1|a|rkkk|wkww|e,ls,torre,rky,y|s|88|olas:Estadi de les Illes
carbayon|Carbayones del Naranco|CNA|Oviedo|6|1|r|bwwb|ybyb|e,cr,cruz,bwy,y|s|74|verde:Estadio del Naranco
albinegro|Albinegros de la Plana|APL|Castellón de la Plana|0|2|p|wkkk|okok|e,li,castelo,wkk,o|l|72|apertado:Estadi de la Plana
indalo|Indálicos del Cabo|ICA|Almería|0|2|t|rwbr|bwbb|e,li,sol,rwr,y|l|78|caixa:Estadio del Cabo
piopio|Pío Pío del Atlántico|PIO|Las Palmas|0|2|t|ybbb|bybb|r,ls,passaro,yby,b|s|70|olimpico:Estadio de las Islas
cidiano|Cidianos del Arlanzón|CAR|Burgos|14|1|r|wkkk|kwkk|e,cr,cavalo,wkk,k|v|60|apertado:Estadio del Cid
armero|Armeros del Ego|AEG|Eibar|10|3|p|mbbb|wmww|e,li,engrenagem,mbw,y|l|66|ladeira:Campo de los Armeros
astur|Rojiblancos del Cantábrico|RCA|Gijón|3|3|c|rwbr|bwbb|e,li,ancora,rwb,y|l|68|municipal:Estadio del Molino Viejo
pirineo|Pirineos FC|PIR|Encamp|40|2|t|byyr|wbww|e,vf,montanha,byr,y|v|50|ladeira:Camp dels Pirineus
califa|Califas de la Ribera|CRI|Córdoba|0|2|c|gwwg|wgww|e,li,sol,gwg,y|l|58|verde:Estadio de los Califas
tacita|Piratas de la Tacita|PTA|Cádiz|0|1|r|ybby|bybb|e,ls,barco,ybb,b|s|56|municipal:Estadio de la Tacita
quesero|Mecánicos del Queso|MQU|Albacete|5|1|c|wwww|rwrr|e,ls,queijo,wkr,r|s|52|apertado:Estadio de la Llanura
nazari|Nazaríes de la Alhambra|NAL|Granada|6|3|c|rwbr|bwbb|e,ar,castelo,rwy,k|a|64|verde:Estadio de los Nazaríes
pucelano|Pucelanos del Pisuerga|PPI|Valladolid|10|2|t|pwww|ypyp|e,li,torre,pwy,y|l|62|olimpico:Estadio del Pisuerga
pepinero|Pepineros del Sur|PSR|Leganés|5|1|r|bwbb|gwgg|e,li,folha,bww,g|l|63|apertado:Estadio de la Huerta
sanse|Txuri-Urdin Promesas|TUP|San Sebastián|5|2|t|bwwb|oboo|r,li,coroa,bwy,y|l|44|ladeira:Campo de los Promesas|txuriurdin
caballa|Caballas del Estrecho|CES|Ceuta|0|4|c|wkkw|kwkk|e,ls,peixe,wkk,k|b|38|ladeira:Estadio del Estrecho
fortuna|Olívico Fortuna|OFO|Vigo|1|2|t|cwwc|ncnn|e,ls,cruz,cwr,r|s|42|municipal:Campo de la Ría|celeste
zapatero|Zapateros de Elda|ZEL|Elda|0|1|a|bmbb|wbww|e,li,sapato,bmy,y|l|36|ladeira:Estadio del Zapatero
arlequin|Arlequinados del Vallés|ARV|Sabadell|2|3|c|bwbb|ykyy|e,qu,torre,bwb,y|m|46|apertado:Camp de l’Arlequí
tinerfe|Chicharreros del Teide|CHT|Santa Cruz de Tenerife|0|1|r|wbbw|bwbb|e,di,vulcao,wby,k|s|54|verde:Estadio del Teide
#ES3
leonebro|Leones del Ebro|LEB|Zaragoza|5|1|c|wbbw|rwrr|e,ls,leao,wby,b|s|60|municipal:Estadio del Ebro
oscense|Azulgranas del Alto Aragón|AZA|Huesca|14|2|r|bmbb|wbww|e,li,cruz,bmy,y|l|48|ladeira:Campo de la Hoya
jabato|Jabatos de Anduva|JAN|Miranda de Ebro|12|4|p|rkkr|kkrk|e,li,torre,rky,y|l|40|ladeira:Campo de los Jabatos
bernesga|Culturales del Bernesga|CBE|León|16|3|t|wmww|mwmm|e,ls,leao,wmy,m|s|34|caixa:Estadio del Reino
#EN2
irons|Irons of the East End|IEE|Londres|10|3|a|mcwm|cmmc|e,ls,martelos,mcy,y|g|99|olimpico:The Iron Dome
wolfpack|Old Gold Wolfpack|OGW|Wolverhampton|14|4|c|okko|wkww|q,ls,lobo,oko,k|s|93|towns:Wolfpack Ground
clarets|Clarets of the Moor|CMO|Burnley|22|1|r|mcwm|kmkk|e,ls,abelha,mcy,y|g|86|brick:The Moor
southsaints|Southcoast Saints|SCS|Southampton|5|2|t|rwkr|ybyy|e,li,pinheiro,rwk,k|l|90|caixa:Saints Dockside
smoggies|Teesside Smoggies|TSM|Middlesbrough|18|3|c|rwrr|kckk|r,ls,leao,rwr,y|b|84|caixa:Teesside Dock Park
baggies|Baggies of the Hawthorn|BHA|West Bromwich|14|3|r|nwwn|ygyy|e,li,passaro,nwr,g|l|80|towns:The Hawthorn Bush
swans|Swans of the Bay|SBA|Swansea|6|2|t|wkww|kwkk|r,ls,cisne,wkk,k|s|76|caixa:Swan Bay Park
hoops|Rangers of the Bush|RBU|Londres|10|3|c|bwwb|rkrr|r,ar,estrela,bwy,y|a|72|apertado:The Bush Loft
addicks|Addicks of the Valley|AVA|Londres|10|4|r|rwwr|kwkk|r,ls,espada,rwk,w|s|66|towns:The Old Valley
smallheath|Small Heath Blues|SHB|Birmingham|14|3|p|bwwb|ywyy|r,ls,bola,bwy,w|s|74|towns:Small Heath Park
potters|Potters of the Trent|PTR|Stoke-on-Trent|16|1|a|rwwr|bwbb|e,li,barril,rwb,k|l|68|caixa:Kiln Stadium
robins|Robins of the Avon|RAV|Bristol|6|4|c|rwwr|kwkk|r,ls,passaro,rwk,w|s|67|towns:Avon Gate
canaries|Norfolk Canaries|NCA|Norwich|12|2|t|yggy|gygg|e,ls,passaro,ygy,g|s|73|towns:Canary Road
denlions|Lions of the Den|LDE|Londres|10|1|a|nwwn|wnww|r,ls,leao,nwn,w|s|70|apertado:The New Den Yard
blades|Steel City Blades|SCB|Sheffield|20|3|p|rwkk|ykyy|r,li,espada,rkw,w|l|75|brick:Blade Lane
redrose|Red Roses of the Mill|RRM|Blackburn|20|1|c|bwww|rkrr|r,me,rosa,bwr,r|m|58|towns:The Mill Park
imps|Imps of the Cathedral|ICT|Lincoln|14|1|a|rwkr|kwkk|e,li,diabo,rwk,k|l|48|ladeira:Cathedral Bank
hornets|Hornets of the Lane|HLA|Watford|10|3|c|ykky|kykk|e,di,vespa,ykr,k|b|65|apertado:Vicars Lane
pompey|Pompey Harbour FC|PHB|Portsmouth|4|3|c|bwwr|wbww|e,ls,estrela,bwy,y|s|56|brick:Harbour Park
reddragons|Red Dragons of Wales|RDW|Wrexham|14|4|p|rwwr|gwgg|e,ls,dragao,rwg,w|s|71|brick:The Old Racecourse
trotters|Trotters of the North|TNO|Bolton|20|2|t|wnnw|nwnn|r,ls,rosa,wnr,r|s|52|masts:Trotters Arena
taffbirds|Bluebirds of the Taff|BTA|Cardiff|6|2|c|bwwb|rkrr|e,ls,passaro,bwy,w|s|59|caixa:Taff City Park
rams|Rams of the Derwent|RDE|Derby|16|1|r|wkkw|kwkk|r,ls,carneiro,wkk,k|s|54|caixa:Pride of the Derwent
lambs|Lambs of Deepdale|LDP|Preston|20|5|r|wnnw|ykyy|e,ls,carneiro,wnn,n|s|50|towns:Deep Dale Ground
#EN3
foxes|Foxes of the Soar|FSO|Leicester|14|3|t|bwww|kbkk|r,ls,raposa,bwy,w|s|64|caixa:Foxes Power Park
owls|Steel City Owls|SCO|Sheffield|20|1|r|bwkk|ykyy|e,li,coruja,bwk,y|l|50|brick:Owl Hill
oxen|Oxen of the Spires|OSP|Oxford|10|3|a|ynny|nynn|r,ls,touro,yny,n|s|44|ladeira:Spires Ground
terriers|Terriers of the Mill|TMI|Huddersfield|22|1|c|bwwk|rkrr|e,li,cao,bwb,y|l|46|masts:Terrier Mill Stadium
#IT2
mastini|Mastini di Giulietta|MGI|Verona|8|4|p|nyyn|ynyy|e,ls,cao,nyy,y|s|86|olimpico:Stadio di Giulietta
torri|Nerazzurri della Torre|NTO|Pisa|2|4|r|nkkn|wnww|e,li,torre,nkw,w|l|82|verde:Arena della Torre
violini|Grigiorossi del Violino|GVI|Cremona|10|1|c|sssr|rsrr|e,li,violino,rsr,w|l|80|comunale:Stadio del Violino
rosanero|Rosanero del Golfo|RGO|Palermo|0|3|t|fkkk|kfkk|e,ls,aguia,fkk,k|s|90|comunale:Stadio del Golfo
marinai|Marinai della Lanterna|MLA|Gênova|2|1|c|bwwb|wbww|e,ar,barco,bwr,k|b|78|vertical:Stadio della Lanterna
vetrai|Azzurri del Vetro|AVE|Empoli|3|2|t|bwwb|wbww|r,ls,barril,bwb,w|s|66|verde:Stadio dei Vetrai
canarini|Canarini della Ghirlandina|CGH|Modena|12|1|c|ynyy|nynn|e,ls,passaro,yny,n|s|64|verde:Stadio della Ghirlandina
aquilesud|Aquile dei Due Mari|ADM|Catanzaro|1|2|t|yrrr|wrww|r,li,aguia,yry,r|l|68|apertado:Stadio dei Due Mari
cavallucci|Cavallucci di Romagna|CRO|Cesena|8|6|p|wkkw|kwkk|e,ls,cavalo,wkk,k|s|63|apertado:Stadio di Romagna
patavini|Biancoscudati del Santo|BSA|Padova|8|4|r|wrww|rwrr|e,ls,cruz,wrr,r|b|52|olimpico:Stadio del Santo
lanieri|Lanieri Berici|LBE|Vicenza|10|2|t|rwww|bwbb|e,li,carneiro,rwr,k|l|58|apertado:Stadio dei Lanieri
lupirpini|Lupi dell’Irpinia|LIR|Avellino|10|4|a|gwgg|wgww|r,ls,lobo,gwg,w|s|56|comunale:Stadio dell’Irpinia
virgiliani|Virgiliani del Mincio|VMI|Mantova|10|2|t|wrww|rwrr|e,di,livro,wrr,k|f|50|verde:Stadio di Virgilio
dolomiti|Dolomiti Biancorossi|DBR|Bolzano|34|5|r|wrrw|rwrr|e,ls,montanha,wrr,r|s|54|ladeira:Stadio delle Dolomiti
picchi|Picchi del Tronto|PTO|Ascoli Piceno|10|1|a|wkkk|okoo|e,li,torre,wkk,k|l|48|apertado:Stadio del Tronto
chimera|Amaranto della Chimera|ACH|Arezzo|6|3|c|mwmm|wmww|e,ls,cavalo,mwy,y|s|44|verde:Stadio della Chimera
diavoliblu|Diavoli Blu di Chiavari|DBC|Chiavari|1|1|c|cwwc|wcww|e,li,diabo,cwb,k|l|42|ladeira:Stadio del Tigullio
stregoni|Stregoni del Sannio|SSA|Benevento|4|1|p|yrry|rrkr|e,li,lua,yrk,k|l|60|caixa:Stadio degli Stregoni
marmiferi|Marmiferi Apuani|MAP|Carrara|3|4|r|bybb|ybyy|e,ls,roda,byy,y|s|38|ladeira:Stadio dei Marmi Bianchi
vespe|Vespe di Stabia|VST|Castellammare di Stabia|0|3|c|ybby|bybb|r,li,vespa,yby,k|l|46|ladeira:Stadio delle Vespe
#IT3
galletti|Galletti del Levante|GLE|Bari|1|2|c|wrww|rwrr|e,ls,galo,wrr,r|s|58|tresAneis:Stadio dell’Astronave
aquilotti|Aquilotti del Golfo|AGO|La Spezia|1|1|p|wkkw|kwkk|r,ls,aguia,wkk,k|s|54|apertado:Stadio del Golfo Ligure
delfini|Delfini dell’Adriatico|DAD|Pescara|3|2|t|bwwb|wbww|e,li,golfinho,bwb,y|l|46|olimpico:Stadio Adriatico Blu
tricolore|Granata del Tricolore|GTR|Reggio Emilia|10|1|c|mwnm|wmww|e,ls,bandeira,mwg,w|s|40|caixa:Stadio del Tricolore
#DE2
altedame|Alte Dame Berlin|ADB|Berlim|24|3|c|bwbb|kbkk|r,li,bandeira,bwb,k|l|92|olimpico:Olympiaring
derclub|Der Club der Franken|DCF|Nuremberg|26|2|p|mkkm|wmww|r,ls,castelo,mwk,w|s|74|verde:Franken-Oval
ostalb|Ostalb Rot-Blau|ORB|Heidenheim|28|1|a|rbbr|wrww|e,ls,cavalo,rbw,w|s|84|stadtStadion:Ostalb-Arena
elbblau|Blau-Weiß der Elbe|BWE|Magdeburg|22|6|t|bwwb|wbww|r,ar,castelo,bwb,k|m|66|stadtStadion:Elbe-Stadion
woelfe|Wölfe vom Kanal|WKA|Wolfsburg|20|3|t|gwgg|wgww|r,ls,lobo,gwg,w|s|90|caixa:Kanal-Arena
teufelberg|Rote Teufel vom Berg|RTB|Kaiserslautern|20|1|a|rwrr|wrww|r,ls,diabo,rwr,w|s|70|wall:Teufelsberg-Stadion
lausitz|Kraftwerk Lausitz|KLA|Cottbus|24|4|c|rwwr|wrww|e,ls,raio,rwy,y|s|54|altesStadion:Stadion der Lausitz
castroper|Blaue der Castroper|BCA|Bochum|16|3|p|bwwb|wbww|q,ls,martelos,bwb,w|s|68|apertado:Castroper Stadion
freibeuter|Freibeuter vom Kiez|FKI|Hamburgo|18|6|r|ewee|wewe|r,ls,caveira,ewr,w|b|82|apertado:Stadion am Kiez
brueckenlila|Lila-Weiße der Brücke|LWB|Osnabrück|16|1|c|pwpp|wpww|r,li,ponte,pwp,k|s|46|altesStadion:Stadion an der Brücke
kleeblatt|Kleeblatt am Ronhof|KLR|Fürth|26|4|t|gwwg|wgww|r,ar,trevo,wgg,g|a|50|altesStadion:Stadion Kleeblatt
wildpark|Blaue vom Wildpark|BWP|Karlsruhe|18|1|c|bwwb|wbww|r,ls,veado,bwb,w|s|60|stadtStadion:Wildpark-Oval
okerloewen|Löwen der Oker|LOK|Braunschweig|20|3|r|ybby|bybb|e,me,leao,ybr,r|m|52|verde:Stadion an der Oker
almwald|Arminen von der Alm|AAL|Bielefeld|20|1|p|bwkb|kbkk|r,ls,bandeira,bkw,w|b|62|apertado:Die Alm
leine|Die Roten der Leine|DRL|Hannover|20|3|t|rkkr|kgkk|r,ls,trevo,rkg,w|s|76|bowl:Leine-Arena
lilien|Lilien vom Böllenfall|LBO|Darmstadt|18|1|a|bwbb|wbww|r,ls,lis,bwb,w|s|64|apertado:Böllenfall-Stadion
sachsen|Schwarz-Gelbe Sachsen|SGS|Dresden|24|2|p|yky|kykk|r,ls,bola,mwy,y|s|58|stadtStadion:Harbig-Rund
foerde|Störche der Förde|SFO|Kiel|18|4|t|bwrb|wbww|r,li,cegonha,bwr,r|s|56|ladeira:Förde-Stadion
#DE3
flingern|Fortunen vom Rhein|FRH|Düsseldorf|14|3|t|rwwr|wrww|r,ls,ancora,rwr,w|s|60|arenaRhein:Rheinblick-Arena
adlerland|Adler aus Münsterland|AML|Münster|14|1|r|kgkk|wkww|r,ls,aguia,wkg,k|s|44|altesStadion:Stadion Hammerhof
kogge|Kogge der Ostsee|KOS|Rostock|20|4|p|bwwr|wbww|r,ls,barco,bwr,w|s|48|stadtStadion:Ostseestadion Nord
hafenrot|Rot-Weiße vom Hafen|RWH|Essen|16|2|c|rwrr|wrww|r,li,ancora,rwr,k|l|46|apertado:Hafenstadion
#FR2
verts|Les Verts du Chaudron|VCH|Saint-Étienne|14|2|p|gwgg|wgww|e,ls,folha,gwy,w|s|92|apertado:Le Chaudron
sacres|Rois du Sacre|RSA|Reims|12|3|t|rwww|kwkk|r,ls,coroa,rwy,y|g|82|stadeVille:Stade du Sacre
paillade|Pailladins du Lez|PLE|Montpellier|1|1|c|nooo|onnn|q,li,sol,non,w|s|78|municipal:Stade de la Paille
rouergue|Sang et Or du Rouergue|SOR|Rodez|14|4|r|ryrr|kykk|e,li,castelo,ryy,w|l|54|ladeira:Stade du Rouergue
chardon|Chardons de Lorraine|CLO|Nancy|18|3|a|wrrw|rwrr|e,ls,rosa,wrr,r|s|56|stadeVille:Stade du Chardon
bleulac|Rouges du Lac Bleu|RLB|Annecy|26|1|c|rwrr|kwkk|e,ls,ondas,rwb,w|s|50|ladeira:Stade du Lac
grenats|Grenats de la Moselle|GMO|Metz|18|2|p|mwwm|wmww|e,me,dragao,mwm,w|s|80|stadeVille:Stade de la Moselle
etoilerouge|Étoile de Saint-Ouen|ESO|Saint-Ouen|8|6|t|gwwg|wgww|r,ls,estrela,wgg,r|s|66|altesStadion:Stade de l’Étoile
lionceaux|Lionceaux du Doubs|LDO|Montbéliard|22|3|c|ybby|bybb|e,ls,leao,yby,b|s|52|stadeVille:Stade des Lionceaux
corsaires|Corsaires des Dunes|CDU|Dunkerque|10|2|p|bwbb|wbww|e,ar,barco,bwb,y|m|58|ladeira:Stade des Dunes
armor|Rouge et Noir d’Armor|RNA|Guingamp|4|3|c|rkkr|wrww|r,li,arminho,rkw,w|s|60|apertado:Stade d’Armor
bearnais|Béarnais des Gaves|BGA|Pau|6|1|r|ybby|bybb|e,ls,montanha,yby,b|s|46|ladeira:Stade du Béarn
alpins|Dauphins des Alpes|DAL|Grenoble|24|1|r|bwwb|wbww|r,ls,golfinho,bwy,w|s|48|caixa:Stade des Dauphins
tangos|Tangos de la Mayenne|TMA|Laval|6|5|r|okoo|kokk|e,ls,chama,oko,k|s|42|stadeVille:Stade du Tango
harengs|Harengs de la Côte|HCO|Boulogne-sur-Mer|8|1|a|rkrr|wrww|e,li,peixe,rkw,w|l|40|ladeira:Stade des Pêcheurs
volcans|Volcans d’Auvergne|VAU|Clermont-Ferrand|16|3|c|rbbr|wrww|e,ls,vulcao,rbw,w|s|44|ladeira:Stade des Volcans
moutarde|Moutardiers de Bourgogne|MBO|Dijon|14|2|t|rwrr|wrww|r,ls,coruja,rwy,y|s|45|caixa:Stade de la Moutarde
canaris|Canaris de la Loire|CLR|Nantes|4|1|p|yggy|gygg|e,li,barco,ygg,g|s|88|grandStade:Stade de la Loire
#FR3
turchini|Turchini de la Corse|TCO|Bastia|1|2|a|bwbb|wbww|r,ls,ilha,bwk,w|s|52|apertado:Stade de la Corse
licornes|Licornes de Picardie|LPI|Amiens|10|3|c|wkww|kwkk|e,ls,unicornio,wkk,k|s|48|caixa:Stade de la Licorne
vikings|Vikings de Normandie|VNO|Caen|6|1|p|brbb|wbww|e,li,capacete,brw,w|l|50|stadeVille:Stade des Vikings
hainaut|Cygnes du Hainaut|CHA|Valenciennes|12|2|t|rwrr|wrww|r,ls,cisne,rwr,w|s|38|caixa:Stade du Cygne
#AR1
tomba|Tomba Bodeguero|TOM|Mendoza|4|1|c|bwbb|wbww|e,ls,barril,bwy,w|b|70|cordillera:Estadio de los Viñedos
aurinegro|Aurinegros del Golfo|AGN|Puerto Madryn|3|3|p|ykkk|wkww|e,li,golfinho,yky,w|l|20|ladeira:Estadio del Golfo Nuevo
#AR2
almagreno|Tricolores de José Ingenieros|TJI|José Ingenieros|0|1|r|bkkb|wbww|e,li,estrela,bkw,w|l|58|canchaAR:Estadio Tres de la Tarde
gallito|Gallitos del Oeste|GOE|Morón|0|3|c|wrrw|rwrr|e,ls,galo,wrr,r|f|64|caixa:Nuevo Gallinero
alboflo|Albos de Floresta|ALF|Buenos Aires|0|1|r|wkkw|kwkk|e,ls,passaro,wkk,k|s|54|apertado:Estadio Islas de Floresta
villero|Villeros del Bajo|VBJ|Buenos Aires|0|4|a|gwwg|wgww|r,li,folha,gwg,k|l|40|ladeira:Cancha del Bajo
caballito|Verdolagas de Caballito|VCA|Buenos Aires|0|2|t|gwwg|wgww|e,ls,trem,gwg,w|s|72|canchaAR:Templo de Madera
gasolero|Gasoleros del Sur|GAS|Temperley|0|1|c|cwcc|kckk|e,ls,chama,cwb,w|s|56|canchaAR:Estadio Gasolero
fragata|La Fragata Matancera|LFM|Isidro Casanova|0|1|p|ykky|kykk|e,li,barco,yky,w|l|62|canchaAR:Estadio de la Fragata
sojero|Sojeros de Casares|SCA|Carlos Casares|0|3|c|grgg|wgww|e,vf,folha,grw,w|v|55|ladeira:Estadio de la Soja
academiacba|Academia de Nueva Italia|ANI|Córdoba|1|2|t|cwkc|kckk|e,li,livro,cwk,k|l|57|canchaAR:Estadio de Nueva Italia
cervecero|Cerveceros del Sur|CVS|Quilmes|0|3|t|wbbw|bwbb|r,ls,barril,wbb,b|s|66|canchaAR:Estadio Cervecero
cuervosalta|Cuervos Salteños|CSL|Salta|0|1|a|kwkk|wkww|r,ls,passaro,kwk,w|s|48|canchaAR:Estadio del Gigante Norteño
chaqueno|Albinegros del Chaco|ALC|Resistencia|0|5|r|wkkw|kwkk|r,li,chama,wkk,k|l|47|canchaAR:Estadio del Chaco
verdinegro|Verdinegros de San Juan|VSJ|San Juan|2|1|p|gkkg|wgww|e,li,sol,gkw,y|l|65|canchaAR:Estadio del Zonda
lobojujeno|Lobos Jujeños|LJU|San Salvador de Jujuy|1|3|c|cwcc|kckk|e,li,lobo,cwb,k|l|68|pista:Estadio de los Lobos
viaducto|Gigantes del Viaducto|GVD|Sarandí|0|1|r|crbc|rcrr|e,fa,ponte,crw,w|f|50|apertado:Estadio del Viaducto
patronpna|Santos de Paraná|SPA|Paraná|0|1|a|rkkr|wrww|e,li,cruz,rkw,w|l|60|ladeira:Estadio del Santo Patrono
mitrista|Aurinegros del Riel|ARI|Santiago del Estero|0|4|c|ykky|wkww|e,li,trem,yky,w|l|52|canchaAR:Estadio del Riel
funebrero|Funebreros de Villa Maipú|FVM|San Martín|0|1|p|krkk|wkww|e,li,caveira,krw,w|l|59|canchaAR:Estadio de los Funebreros
dragonbel|Dragones de Núñez|DNU|Buenos Aires|0|3|t|rkkr|wrww|e,li,dragao,rkw,w|l|61|apertado:Estadio del Dragón
tricolormunro|Tricolores de Munro|TMU|Munro|0|1|r|brwb|wbww|e,li,estrela,brw,w|l|46|apertado:Cancha de Munro
bohemio|Bohemios de Villa Crespo|BVC|Buenos Aires|0|2|t|ybyy|byby|e,li,livro,yby,k|l|67|apertado:Estadio de los Bohemios
milrayitas|Milrayitas de Lomas|MLO|Lomas de Zamora|0|1|c|wrrw|rwrr|e,li,sol,wrr,b|t|58|canchaAR:Estadio de las Mil Rayas
lechero|Lecheros de Ezeiza|LEZ|Tristán Suárez|0|5|r|bwbb|wbww|e,ls,vaca,bwb,w|s|63|ladeira:Estadio de los Lecheros
bolivarense|Celestes de la Ciudad|CCI|San Carlos de Bolívar|0|3|c|cwwc|wcww|r,ls,sol,cwy,y|s|49|ladeira:Estadio de la Ciudad
matreros|Matreros de Caseros|MCS|Caseros|0|2|t|wkkw|kwkk|r,li,livro,wkk,r|l|62|caixa:Estadio de Caseros
candombero|Candomberos de la Isla|CIS|Avellaneda|0|4|c|cncn|wcww|e,li,barco,cnw,w|l|45|ladeira:Cancha de la Isla
albosalta|Albos de Salta|ASA|Salta|0|1|c|wcbw|cwcc|e,li,trem,wcb,b|b|53|canchaAR:Estadio del Gigante del Norte
franciscano|Franjeados de Formosa|FFO|Formosa|0|1|a|bwbb|wbww|e,fa,coqueiro,bww,w|f|38|ladeira:Estadio de la Frontera Verde
botellero|Botelleros de Maipú|BMA|Maipú|4|3|c|wrrw|rwrr|e,vf,barril,wrr,k|v|51|canchaAR:Estadio de los Botelleros
ciruja|Cirujas de la Ciudadela|CDL|San Miguel de Tucumán|0|3|p|rwrr|bwbb|e,li,castelo,rww,k|l|73|canchaAR:La Ciudadela
rielmidland|Funebreros del Tren|FTR|Libertad|0|1|r|cwwc|wcww|e,ls,trem,cwk,k|s|50|ladeira:Cancha del Tren
sabalero|Sabaleros del Paraná|SBP|Santa Fe|0|3|p|rkkr|wrww|e,me,peixe,rkw,w|m|76|canchaAR:Cementerio de los Elefantes Grises
cremeria|Cremas de la Perla|CRP|Rafaela|0|2|t|lclc|clcc|e,ls,vaca,lcb,b|s|57|caixa:Estadio Monumental de la Crema
capataz|Capataces de la Patagonia|CPT|Cipolletti|6|1|a|wkkw|kwkk|e,li,cavalo,wkk,k|b|39|ladeira:La Visera de la Patagonia
#AR3
truenoverde|Truenos Verdes|TVE|Los Polvorines|0|1|c|gwgg|wgww|e,ls,raio,gwy,y|s|52|ladeira:Estadio del Trueno
acassuso|Azules de Boulogne|ABO|Boulogne|0|5|r|brbb|wbww|e,ls,livro,brw,w|s|46|ladeira:Cancha de Boulogne
gauchoscen|Gauchos del Centro|GCE|Santiago del Estero|0|1|a|bwkb|wbww|e,ls,cavalo,bwy,w|b|50|ladeira:Estadio de la Tablada
torito|Toritos de Mataderos|TMT|Buenos Aires|0|3|p|gkkg|wgww|e,li,touro,gkw,w|l|58|canchaAR:Estadio del Matadero
#CO1
cuyabro|Cuyabros del Café|CCF|Armenia|0|2|t|yggy|gygg|e,ls,cafe,ygg,g|s|55|valle:Estadio del Eje Cafetero
heroico|Heroicos de la Muralla|HMU|Cartagena|0|3|c|yggg|gygg|e,li,castelo,ygy,k|l|50|caribe:Estadio de la Muralla
#CO2
canterano|Canteranos de Envigado|CEN|Envigado|0|2|t|oggo|gogg|e,ls,sol,ogo,g|s|90|ladeira:Polideportivo de la Cantera
bananero|Ciclón Bananero|CIB|Santa Marta|0|1|c|brbb|wbww|e,li,coqueiro,brw,w|l|84|caribe:Estadio de la Sierra
palmirano|Leones de Palmira|LPL|Palmira|0|3|p|rwbr|bwbb|e,ls,leao,rwb,w|s|76|canchaCO:Estadio de los Cañaverales
tigrillo|Tigres de la Capital|TCA|Bogotá|0|1|r|ykky|kykk|e,ls,tigre,yky,k|s|62|ladeira:Estadio del Techo
valluno|Independientes del Valle|IVA|Yumbo|0|2|c|bybb|wbww|r,vf,passaro,byw,w|v|60|ladeira:Municipal del Valle
capitalino|Capitalinos del Norte|CNT|Bogotá|0|3|t|rbbr|wrww|e,me,aguia,rby,y|m|54|ladeira:Parque de la Capital
cundi|Realeza de la Sabana|RSB|Mosquera|0|3|c|wgww|gwgg|e,ls,coroa,wgy,g|b|52|ladeira:Municipal de la Sabana
arenoso|Currambita Juvenil|CJU|Barranquilla|0|2|t|rwbr|wrww|e,li,golfinho,rwb,b|l|50|caribe:Estadio Romelio Viejo|currambero
lancero|Lanceros de Boyacá|LBY|Tunja|1|5|r|rwrr|wrww|e,ls,lanca,rwy,w|s|46|canchaCO:Estadio de los Lanceros
bocacali|Bocas del Pacífico|BPA|Cali|0|1|a|bybb|ybyy|e,ar,barco,byb,k|b|44|pascual:Estadio del Pacífico
ososmar|Osos del Mar|OMA|Barrancabermeja|0|1|c|bobb|obob|r,ls,urso,bow,w|s|42|canchaCO:Estadio del Puerto Petrolero
sucursal|Atléticos de la Sucursal|ATS|Cali|0|2|t|gwgg|wgww|r,ls,nota,gwy,y|s|38|pascual:Estadio de la Sucursal
comunero|Comuneros de Piedecuesta|CPI|Piedecuesta|0|1|r|ygky|gygg|e,li,cacto,ygk,k|l|37|ladeira:Villa de los Comuneros
aburra|Leones del Aburrá|LAB|Itagüí|0|1|p|okoo|wkww|e,me,leao,okw,w|m|35|canchaCO:Metropolitano del Aburrá
#CO3
cacique|Caciques del Sur|CSU|Soacha|0|1|p|gyyg|wgww|e,ls,coroa,gyw,y|s|50|ladeira:Estadio del Cacique
opita|Opitas del Magdalena|OMG|Neiva|0|2|c|yggy|gygg|e,li,ondas,ygg,k|l|58|canchaCO:Estadio de los Opitas
corazones|Corazones de Tuluá|CTU|Tuluá|0|3|t|rwgr|wrww|e,ls,coracao,rwg,w|s|46|ladeira:Estadio del Corazón
acordeon|Acordeones del Cesar|ACE|Valledupar|0|1|a|gwgg|wgww|e,ls,nota,gwy,y|s|40|canchaCO:Estadio del Acordeón
#CL1
zorrodesierto|Zorros del Desierto|ZDE|Calama|0|1|p|owoo|wowo|e,ls,raposa,owk,k|s|60|canchaCL:Estadio de los Zorros
canarioq|Canarios de Quillota|CQU|Quillota|0|3|c|ynny|wyww|e,ls,passaro,ynn,n|s|35|caixa:Estadio de las Paltas
#CL2
caturro|Caturros del Puerto|CPU|Valparaíso|0|3|p|gwwg|wgww|e,ls,ancora,gwg,w|s|88|canchaCL:Estadio del Puerto Alegre
pumadesierto|Pumas del Norte|PNO|Antofagasta|0|2|c|cwwc|wcww|e,ls,tigre,cwb,b|s|84|olimpico:Estadio del Norte Grande
morro|Bravos del Morro|BMO|Arica|0|1|a|cwbc|wcww|e,me,montanha,cwr,r|m|76|canchaCL:Estadio del Morro
salmonero|Salmoneros del Sur|SAS|Puerto Montt|4|1|r|gwwg|wgww|e,vf,peixe,gww,k|v|70|canchaCL:Estadio de los Salmones
hispano|Hispanos de Santa Laura|HSL|Santiago|2|3|t|rybr|wrww|e,ls,castelo,ryb,y|s|78|apertado:Estadio de la Plaza Hispana
dragonceleste|Dragones Celestes|DCE|Iquique|0|2|c|cwcc|ncnn|e,ls,dragao,cwn,n|s|74|caixa:Tierra de Dragones
tortero|Torteros del Maule|TMR|Curicó|1|1|p|rwwr|wrww|e,li,moinho,rww,k|l|66|canchaCL:Estadio de la Granja Vieja
carabelero|Carabeleros de la Academia|CAC|San Bernardo|2|3|t|cwwc|wcww|e,li,barco,cwb,b|l|62|canchaCL:Estadio de la Carabela
leonatacama|Leones de Atacama|LAT|Copiapó|0|1|c|rwrr|wrww|e,ls,leao,rwb,w|s|72|canchaCL:Estadio de Atacama
pije|Pijes de la Araucanía|PIA|Temuco|3|3|r|gwwg|wgww|e,li,pinha,gww,k|b|64|verde:Estadio de los Pinos
aconcagua|Albirrojos del Aconcagua|AAC|San Felipe|2|1|a|wrrw|rwrr|e,vf,montanha,wrr,k|v|56|verde:Estadio del Aconcagua
recoletano|Recoletanos de la Capital|RCP|Santiago|2|4|r|ykyy|kykk|e,li,torre,ykk,k|l|50|ladeira:Estadio de Recoleta
huaso|Huasos de Colchagua|HCG|Santa Cruz|1|1|c|bwbb|wbww|e,ls,cavalo,bwr,w|s|52|caixa:Estadio de Colchagua
trasandino|Trasandinos de Los Andes|TAN|Los Andes|3|3|p|gwwg|wgww|e,me,montanha,gwr,r|m|46|ladeira:Estadio Trasandino
#CL3
piducano|Piducanos del Maule|PIM|Talca|1|1|p|rkkr|wrww|e,li,espada,rkw,w|l|54|canchaCL:Estadio del Piduco
microbusero|Microbuseros de la Capital|MIC|Santiago|2|3|t|wkkw|kwkk|e,vf,roda,wkk,k|v|50|ladeira:Estadio de la Micro
potrillo|Potros de Melipilla|PMP|Melipilla|1|1|c|wbbw|bwbb|e,di,cavalo,wbb,b|b|46|ladeira:Estadio de los Potros
ferrovial|Aurinegros del Tren|AUT|Concepción|0|5|r|ykky|kykk|e,li,trem,yky,k|l|44|canchaCL:Estadio del Tren
#BO1
juanino|Juaninos del Oriente|JOR|Santa Cruz de la Sierra|0|2|c|bybb|yby|e,ls,sol,byw,y|s|30|tahuichi:Estadio del Oriente
#BO2
aviador|Aviadores del Valle|AVV|Cochabamba|0|2|p|rwbr|wrww|e,ls,aviao,rbw,w|s|92|canchaBO:Estadio de los Aviadores
mineropot|Mineros de la Villa|MVI|Potosí|16|1|a|wrww|rwrr|e,ls,picareta,wrk,k|b|80|potosino:Estadio de los Mineros
inmobiliario|Inmobiliarios del Urubó|INM|Santa Cruz de la Sierra|0|3|t|kykk|wkww|e,ls,castelo,kyk,y|s|78|tahuichi:Estadio del Urubó
palmero|Palmeros del Trópico|PTP|Quillacollo|0|1|c|gygg|wgww|e,ls,coqueiro,gyw,y|s|62|ladeira:Estadio del Trópico
castanero|Castañeros de Cobija|CCO|Cobija|0|1|r|gwwg|wgww|e,ls,folha,gwy,y|b|56|ladeira:Estadio de la Castaña
mamore|Libertarios del Mamoré|LMA|Trinidad|0|3|c|ybby|bybb|e,ls,peixe,ybb,b|s|58|canchaBO:Estadio del Mamoré
albicruceno|Reales Cruceños|RCR|Santa Cruz de la Sierra|0|1|t|wkww|kwkk|e,ls,coroa,wky,k|s|60|ladeira:Estadio de los Reales
torowarnes|Toros de Warnes|TWA|Warnes|0|1|p|bwbb|wbww|e,ls,touro,bwb,w|s|52|ladeira:Estadio de los Toros
destructor|Destructores del Oriente|DOR|Santa Cruz de la Sierra|0|3|a|krkk|wkww|e,li,martelos,krw,w|l|50|tahuichi:Estadio de los Destructores
mariscal|Mariscales Paceños|MPA|La Paz|10|5|r|rgrr|wrww|e,ls,espada,rgy,y|s|46|altiplano:Estadio de los Mariscales
maestranza|Obreros de la Maestranza|OMZ|Viacha|14|1|a|grgg|wgww|e,li,engrenagem,grw,w|l|44|altiplano:Estadio de la Maestranza
cementosuc|Cementos de Sucre|CSC|Sucre|3|1|r|sksk|wkww|e,ls,bigorna,skw,k|s|48|canchaBO:Estadio del Cemento
doctores|Doctores de Sucre|DSU|Sucre|3|2|t|rwbr|wrww|e,ls,livro,rwb,w|s|64|canchaBO:Estadio de la Ciudad Blanca
ciclontarija|Ciclones del Guadalquivir|CGU|Tarija|1|3|c|wcww|cwcc|e,di,ondas,wcb,b|f|54|canchaBO:Estadio del Guadalquivir
bermejeno|Azucareros de Bermejo|ABE|Bermejo|0|1|c|wrrw|rwrr|e,ls,folha,wrr,g|s|40|ladeira:Estadio de la Frontera
#BO3
chacopet|Petroleros Paceños|PPA|La Paz|10|1|p|yggy|gygg|e,ls,torre,ygk,k|s|48|altiplano:Estadio Petrolero
tormenta|Tormenta de Sucre|TSU|Sucre|3|3|c|kykk|wkww|e,ls,raio,kyw,y|s|44|canchaBO:Estadio de la Tormenta
quebracho|Quebrachos del Chaco|QCH|Villamontes|0|1|a|mwmm|wmww|e,ls,pinheiro,mwg,w|s|40|ladeira:Estadio del Quebracho
kala|Vientos del Altiplano|VAL|Oruro|12|1|c|cncc|wcww|e,di,moinho,cnw,w|m|38|canchaBO:Estadio de los Vientos
#BRB
dogao|Dogão da Cidade Canção|DCC|Maringá|3|2|p|kwkk|wkww|e,ls,cao,kwr,w|b|52|pantanal:Estádio Cidade Canção||PR|S
cobracoral|Cobra Coral do Arruda|CCA|Recife|0|1|c|wrkw|krkk|e,ar,serpente,wrk,k|b|56|castelao:Arruda da Cobra||PE|NE
leaolimeira|Leão da Laranja|LLA|Limeira|0|1|r|kwkk|wkww|r,li,leao,kwk,y|l|40|trilhos:Limeirão da Laranja||SP|SE
#PT
aguialuz|Águias da Luz|ALU|Lisboa|0|3|p|rwwr|kwkk|r,ls,aguia,rwy,y|s|88|bowl:Estádio da Luz Acesa
dragoesinv|Dragões da Invicta|DIN|Porto|0|2|p|bwbb|obob|r,li,dragao,bwb,y|l|86|masts:Estádio dos Dragões
leoesalv|Leões da Capital Verde|LCV|Lisboa|0|6|t|gwkg|kgkk|e,ar,leao,gwy,y|a|85|bowl:Estádio dos Leões Verdes
#NL
lanceiros|Lanceiros de Amsterdã|LAM|Amsterdã|14|2|t|wrww|nrnn|r,vf,lanca,wrr,k|v|80|bowl:Arena dos Canais
lampadas|Lâmpadas de Eindhoven|LEI|Eindhoven|14|2|p|rwwr|kwkk|e,li,chama,rwr,k|l|82|towns:Estádio da Lâmpada
maas|Clube do Porto do Maas|CPM|Roterdã|12|2|p|rwkk|wrww|r,me,ancora,rwk,k|m|79|kop:Estádio da Banheira
#BE
venezianorte|Azul e Preto dos Canais|APC|Bruges|12|3|c|bkkb|wbww|r,li,urso,bkw,w|l|78|towns:Estádio dos Canais
malvas|Malvas de Bruxelas|MBX|Bruxelas|12|3|t|pwpp|wpww|e,ls,coroa,pwy,y|s|70|caixa:Parque das Malvas
#TR
leoesbosforo|Leões do Bósforo|LBF|Istambul|8|3|p|yrrr|kykk|e,ls,leao,yrr,r|m|84|kop:Inferno do Bósforo
canariosbos|Canários da Ásia|CAS|Istambul|8|3|t|ynwy|nynn|r,li,passaro,ynw,w|l|81|bowl:Estádio da Margem Asiática
#SC
trevosgla|Trevos de Glasgow|TGL|Glasgow|18|2|t|gwwg|kgkk|r,ar,trevo,gwg,k|a|76|kop:Paraíso Verde
#GR
lendaporto|Lenda do Porto Grego|LPG|Pireu|0|2|c|rwrr|wrww|e,li,ancora,rwr,k|l|75|bowl:Estádio do Porto Grego
bicefala|Águias de Duas Cabeças|ADC|Atenas|0|1|r|ykyk|kykk|e,ls,aguia,yky,k|s|72|bowl:Nova Bizâncio
#AT
tourosalz|Touros da Salzach|TSZ|Salzburgo|30|1|p|wrwr|nrnn|r,ls,touro,wrr,r|s|74|caixa:Arena dos Touros
#CZ
ferropraga|Ferro de Praga|FPR|Praga|24|4|p|mwmm|wmww|r,ls,roda,mwy,y|s|71|towns:Estádio da Colina de Praga
#UA
mineirosdon|Mineiros do Donbas|MDB|Donetsk|26|3|t|okoo|kokk|r,ls,martelos,okk,k|s|73|bowl:Arena dos Mineiros
#DK
leoescph|Leões de Copenhague|LCP|Copenhague|18|1|c|wbbw|bwbb|e,ls,leao,wbb,b|s|69|caixa:Parque dos Leões
#CH
ursosberna|Ursos de Berna|UBE|Berna|28|1|p|ykky|kykk|e,ls,urso,yky,k|s|68|caixa:Toca dos Ursos
#HR
azuiszagreb|Azuis de Zagreb|AZG|Zagreb|18|3|t|bwbb|wbww|r,lo,estrela,bwr,r|s|70|altesStadion:Parque de Zagreb
#NO
polar|Amarelos do Círculo Polar|ACP|Bodø|46|2|p|ykky|wyww|r,ls,montanha,yky,k|s|72|ladeira:Estádio do Sol da Meia-Noite
#RS
estrelasav|Estrela do Sava|ESV|Belgrado|20|3|c|rwrr|wrww|e,li,estrela,rwr,r|l|71|kop:Pequeno Marakanã
#PL
legiao|Legião de Varsóvia|LVA|Varsóvia|24|2|a|wgww|gwgg|r,ls,letraL,wgr,r|b|64|caixa:Estádio da Legião
#SE
celestemalmo|Celestes de Malmö|CMM|Malmö|18|1|t|cwwc|wcww|r,ls,castelo,cwb,b|s|63|caixa:Estádio da Ponte
#HU
aguiasverdes|Águias Verdes de Budapeste|AVB|Budapeste|22|3|c|gwgg|wgww|r,li,aguia,gwg,k|s|65|caixa:Arena do Danúbio
#CY
lefkosia|Pastores de Chipre|PCH|Nicósia|0|1|r|gggg|wgww|e,ls,trevo,gwo,w|s|60|municipal:Estádio de Chipre
#UY
carbonero|Carboneros de Montevideo|CMV|Montevideo|0|1|p|ykkk|rkrr|e,li,trem,yky,k|l|76|bowl:Campeón del Siglo Viejo
bolsos|Bolsos del Parque|BPQ|Montevideo|0|3|c|wbbw|rwrr|e,ls,estrela,wbr,r|b|74|apertado:Gran Parque de los Bolsos
violeta|Violetas del Prado|VPR|Montevideo|0|1|r|pwpp|wpww|e,ls,rosa,pww,w|s|55|ladeira:Estadio de las Violetas
#PY
decanopy|Decanos de Para Uno|DPU|Asunción|0|1|a|wkkw|kwkk|r,ls,estrela,wkk,k|b|72|canchaAR:Bosque de Para Uno
ciclonpy|Ciclones de Barrio Obrero|CBO|Asunción|0|3|p|bmbb|wbww|e,li,ondas,bmw,w|l|73|caixa:La Nueva Hornalla
gumarelo|Gumarelos de Tuyucuá|GTU|Asunción|0|2|t|kwkk|wkww|e,li,galo,kwk,y|l|68|caixa:Estadio Tuyucuá
#EC
idolo|Ídolos del Astillero|IAS|Guayaquil|0|3|p|yknn|wyww|e,ls,touro,ykr,k|s|71|bombonera:Monumental del Astillero
albosquito|Albos de Quito|ALQ|Quito|2|2|t|wkww|kwkk|e,ls,espada,wkk,k|s|77|towns:Casa de los Albos
rayadosvalle|Rayados del Valle|RVL|Sangolquí|2|2|t|kbkk|wkww|e,li,sol,kbw,w|l|75|caixa:Estadio del Valle Rayado
electrico|Eléctricos de Guayaquil|EGU|Guayaquil|0|1|c|bsbb|wbww|e,ls,raio,bsw,y|s|62|apertado:Estadio del Voltaje
#PE
cremasate|Cremas de Ate|CAT|Lima|0|4|p|lrkl|rlrr|r,ls,letraU,lrr,r|s|70|pista:Monumental de Ate
blanquiazul|Blanquiazules de la Victoria|BVI|Lima|0|3|c|wbbw|bwbb|e,li,ancora,wbb,b|l|68|apertado:Estadio de los Blanquiazules
celesterimac|Celestes del Rímac|CRI|Lima|0|2|t|cccc|wcww|e,ls,montanha,cwc,w|s|69|cerros:Estadio de Florida Alta
#VE
rojoavila|Rojos del Ávila|RAC|Caracas|0|1|r|rkkr|wrww|e,ls,leao,rky,w|s|60|olimpico:Estadio del Ávila
estudiantesve|Académicos de Mérida|AMR|Mérida|1|3|c|wrww|rwrr|e,ls,livro,wrr,k|s|54|olimpico:Estadio de la Cordillera Azul
#SA
crescente|Crescentes de Riade|CRR|Riade|0|3|t|bwbb|wbww|r,ls,lua,bwy,w|s|74|bowl:Arena do Crescente
castelomar|Castelos do Mar Vermelho|CMV|Jidá|0|3|p|gwwg|wgww|e,ls,castelo,gwy,w|s|73|masts:Joia do Mar Vermelho
najd|Cavaleiros de Najd|CNJ|Riade|0|2|t|ybbb|byyy|r,vf,espada,yby,b|v|71|caixa:Parque dos Cavaleiros
tigresmar|Tigres do Litoral|TLJ|Jidá|0|2|p|ykkk|kyyy|e,li,tigre,yky,k|l|68|pista:Arena do Litoral Saudita
#JP
diamantes|Diamantes de Saitama|DSA|Saitama|4|3|p|rkwk|wrrw|e,ls,estrela,rkw,w|s|58|bowl:Estádio dos Diamantes
gadoporto|Bois do Porto de Kobe|BPK|Kobe|3|2|t|mwmm|wmww|e,ls,vaca,mwy,w|s|57|caixa:Asas de Kobe
golfinhos|Golfinhos de Kawasaki|GKW|Kawasaki|3|2|t|ckkk|wccc|r,li,golfinho,ckw,w|s|55|pista:Baía dos Golfinhos
#KR
tigreulsan|Tigres do Estaleiro|TES|Ulsan|6|3|t|byyb|wbbw|e,ls,tigre,byw,y|s|54|olas:Grande Coroa de Ulsan
verdejeon|Guerreiros Verdes de Jeonju|GVJ|Jeonju|10|1|a|gykg|wggw|e,ls,espada,gyk,y|s|53|masts:Fortaleza Verde
#KP
terranatal|Terra Natal do Norte|TNN|Pyongyang|20|1|p|rwrr|wrww|r,ls,estrela,rwy,w|s|14|pista:Estádio da Terra Natal
#AE
oasis|Violetas do Oásis|VOA|Al Ain|0|2|t|pwpp|wpww|r,ls,coqueiro,pwy,w|s|55|olas:Estádio do Oásis
#QA
lobosdoha|Lobos de Doha|LDO|Doha|0|2|t|wkww|kwkk|e,li,lobo,wky,k|s|50|caixa:Arena dos Lobos
vinhodoha|Falcões do Deserto|FDE|Al Rayyan|0|3|c|mwmm|wmww|r,ls,aguia,mwy,w|s|48|bowl:Portal do Deserto
#IR
azuisteera|Coroas Azuis de Teerã|CAT|Teerã|8|1|r|bwbb|wbww|r,ls,coroa,bwy,y|s|53|pista:Estádio da Liberdade Azul
#AU
bondes|Bondes de Melbourne|BDM|Melbourne|0|2|t|cwwc|kcck|r,ls,trem,cwy,w|s|49|caixa:Parque dos Bondes
#CN
grousw|Grous do Rio Longo|GRL|Wuhan|4|1|c|rwrr|wrww|r,ls,cisne,rwy,w|s|42|pista:Estádio dos Grous
#EG
aguiasnilo|Águias Rubras do Nilo|ARN|Cairo|0|3|p|rwrr|wrww|e,ls,aguia,rwy,w|s|61|pista:Estádio Internacional do Nilo
piramides|Pirâmides do Cairo|PCA|Cairo|0|3|t|cwcc|wcww|l,ls,montanha,cwy,y|s|58|caixa:Arena das Pirâmides
cavaleirobranco|Arqueiros Brancos do Cairo|ABC|Cairo|0|2|t|wrww|rwrr|e,vf,lanca,wrw,r|b|52|pista:Estádio Internacional do Nilo
#MA
rubrocasa|Rubros de Casablanca|RCB|Casablanca|0|3|p|rwrr|wrww|r,ls,estrela,rwy,w|s|53|pista:Estádio da Casa Branca
aguiaverde|Águias Verdes de Casablanca|AVC|Casablanca|0|2|t|gwgg|wgww|e,ls,aguia,gwy,w|s|52|pista:Estádio da Casa Branca
quartel|Guarda Real de Rabat|GRR|Rabat|0|3|r|kgrk|wrgw|e,ls,capacete,kgr,w|s|49|bowl:Estádio do Príncipe
#TN
sanguedeouro|Sangue e Ouro de Túnis|SOT|Túnis|0|1|c|yrrr|wyyw|e,li,galo,yrk,k|l|52|pista:Estádio Olímpico da Lagoa
#ZA
amarelinhos|Amarelinhos de Pretória|AMP|Pretória|0|2|t|ybby|bybb|r,ls,sol,ybg,b|s|60|towns:Casa do Trovão
piratassoweto|Piratas de Soweto|PSO|Joanesburgo|0|3|p|kwkk|wkww|r,ls,caveira,kwr,w|s|52|bowl:Cabaça de Soweto
#CD
corvos|Corvos do Cobre|CCO|Lubumbashi|0|2|p|kwkk|wkww|r,li,passaro,kwy,w|l|44|caixa:Estádio dos Corvos
#MX
aguiascapital|Águias da Capital|AGC|Cidade do México|0|2|p|ybby|bybb|r,ls,aguia,ybr,b|s|65|bombonera:Colosso do México
diabosmx|Diabos do Vulcão|DVT|Toluca|2|3|t|rwrr|wrww|e,ls,diabo,rwk,w|s|64|apertado:Caldeirão do Vulcão
cimenteiros|Cimenteiros Azuis|CIZ|Cidade do México|0|3|t|bwwb|wbbw|r,ls,torre,bwr,w|s|63|caixa:Estádio dos Esportes
felinosnl|Felinos de Nuevo León|FNL|Monterrey|0|1|p|ybby|byyb|r,ls,tigre,yby,b|s|63|apertado:Vulcão Universitário
rayadosmt|Riscados de Monterrey|RMT|Monterrey|0|2|c|bwbb|nwnn|e,li,montanha,bwn,y|l|61|bowl:Gigante de Aço
tuzos|Toupeiras de Pachuca|TPA|Pachuca|0|2|t|bwww|wbbw|e,li,picareta,bwy,y|l|57|apertado:Furacão dos Mineiros
#US
garcas|Garças do Sul|GDS|Miami|0|2|t|fkff|kfkk|r,ls,cegonha,fkw,k|s|62|caixa:Parque das Garças
asasouro|Asas de Ouro da Califórnia|AOC|Los Angeles|0|2|c|kykk|wyww|e,ls,passaro,kyw,y|s|60|caixa:Arena das Asas
baleias|Orcas do Estreito|OES|Seattle|4|1|p|gbbg|wggw|r,ls,golfinho,gbw,w|s|58|bowl:Campo do Estreito
operarios|Operários de Ohio|OPO|Columbus|10|3|p|ykky|kyyk|r,ls,martelo,ykw,k|s|57|caixa:Campo dos Operários
rosas|Lenhadores do Noroeste|LNO|Portland|4|2|p|gygg|wggw|r,ls,rosa,gyr,y|s|52|kop:Parque das Rosas
morcegosny|Morcegos da Cidade|MCI|Nova York|12|3|c|kckk|cwwc|r,ls,castelo,kcw,c|s|50|caixa:Arena dos Morcegos
#CR
monstroroxo|Monstro Roxo|MRX|San José|0|1|c|pwpp|wpww|e,ls,dragao,pwy,w|s|42|bombonera:Caverna do Monstro
#NZ
cavaleirosak|Cavaleiros Negros|CNZ|Auckland|0|2|t|bkkb|wbbw|e,ls,espada,bkw,w|s|24|caixa:Monte Inteligente
marinheiros|Marinheiros de Auckland|MAK|Auckland|0|2|t|nwnn|wnww|r,ls,ancora,nwc,w|s|9|kop:Rua Kiwi
#NC
recifes|Recifes da Nova Caledônia|RNC|Nouméa|0|1|c|cgcc|wcww|r,ls,peixe,cgw,w|s|3|ladeira:Estádio da Lagoa Azul
#PG
avesparaiso|Aves do Paraíso|AVP|Port Moresby|0|2|c|rykr|yrry|r,ls,passaro,ryk,k|s|2|ladeira:Estádio das Aves
`;

  // ============================================================================================ OS SÍMBOLOS NOVOS DOS ESCUDOS (11 x 11, como os do serieb.js)
  const SIMBOLOS = {
    martelos: ['####...####', '####...####', '####...####', '..##...##..', '...##.##...', '....###....', '....###....', '...##.##...', '..##...##..', '.##.....##.', '##.......##'],
    cisne: ['..###......', '.##+#......', '.####......', '.##........', '.##........', '.##....##..', '.##.######.', '.#########.', '..#######..', '...#####...'],
    carneiro: ['.###...###.', '##.##.##.##', '#..#####..#', '##.#+#+#.##', '.###.#.###.', '...#####...', '...#####...', '....###....', '....#+#....', '....###....'],
    vespa: ['..#.....#..', '...#...#...', '....###....', '.##.###.##.', '####+++####', '.##.###.##.', '....+++....', '....###....', '....+++....', '.....#.....'],
    abelha: ['...#...#...', '....#.#....', '....###....', '.###+++###.', '####.#.####', '.##.+++.##.', '....###....', '....+++....', '....###....', '.....#.....'],
    espada: ['#.........#', '##.......##', '.##.....##.', '..##...##..', '...##.##...', '....###....', '...##.##...', '#.##...##.#', '.##.....##.', '###.....###', '#..#...#..#'],
    coruja: ['##.......##', '###########', '##+##.##+##', '#+++#.#+++#', '##+##.##+##', '#####+#####', '###########', '.#########.', '.##.###.##.', '..#..#..#..'],
    raposa: ['#.........#', '##.......##', '###.....###', '###########', '##+#####+##', '.#########.', '..#######..', '...#####...', '....###....', '.....+.....'],
    violino: ['.....#.....', '.....#.....', '....+#+....', '.....#.....', '...#####...', '...#####...', '....###....', '...#####...', '..#+###+#..', '..##+#+##..', '...#####...'],
    dragao: ['.......##..', '.#...####..', '.##.##+####', '.########..', '.###.###...', '###...###..', '##.....###.', '#...#..###.', '....####...', '..#####....', '.###.......'],
    aviao: ['.....#.....', '....###....', '....###....', '....###....', '..#######..', '###########', '....###....', '....###....', '....###....', '...#####...', '.....#.....'],
    caveira: ['..#######..', '.#########.', '###########', '##++###++##', '##++###++##', '#####+#####', '.####+####.', '..#######..', '..#+#+#+#..', '..#######..'],
    trem: ['.##.....##.', '.##....###.', '#####..###.', '###########', '#+++#######', '#+++#######', '###########', '###########', '.##..##.##.', '.##..##.##.'],
    rosa: ['...#####...', '..##+++##..', '.##+###+##.', '.#+##+##+#.', '.##+###+##.', '..##+++##..', '...#####...', '.....#.....', '..##.#.##..', '...#####...', '.....#.....'],
    engrenagem: ['....###....', '.#.#####.#.', '.#########.', '..###+###..', '####+++####', '####+++####', '..###+###..', '.#########.', '.#.#####.#.', '....###....'],
    golfinho: ['.....##....', '....####...', '..#######..', '.####+####.', '##########.', '#...######.', '.....#####.', '......####.', '.....##.##.', '....##...##'],
    trevo: ['...##.##...', '..###.###..', '..#######..', '.##..#..##.', '####.#.####', '#####.#####', '.####.####.', '..##.#.##..', '.....##....', '......##...'],
    moinho: ['#....#....#', '##...#...##', '.##..#..##.', '..##.#.##..', '...#####...', '....###....', '...#####...', '..#######..', '..###+###..', '..##+++##..', '..##+++##..'],
    barril: ['..#######..', '.#########.', '.+++++++++.', '###########', '###########', '###########', '.+++++++++.', '.#########.', '..#######..'],
    unicornio: ['.........#.', '........#..', '....##.#...', '...####....', '..######...', '.###+####..', '#########..', '########...', '...#####...', '..#######..', '.#########.'],
    cafe: ['...#####...', '..###+###..', '.####+####.', '.###+#####.', '####+######', '###+#######', '.##+######.', '.###+#####.', '..###+###..', '...#####...'],
    chama: ['.....#.....', '....##.....', '...###.....', '...####.#..', '..#####.##.', '.########..', '.###+#####.', '.##+++####.', '.##+++###..', '..##+###...', '...####....'],
    bigorna: ['###########', '.##########', '..#########', '....#####..', '.....###...', '.....###...', '....#####..', '..#########', '..#########'],
    queijo: ['.......##..', '.....#####.', '...#######.', '.##########', '###########', '##+####++##', '#####+#++##', '###########', '##+#######+', '###########'],
    sapato: ['###........', '####.......', '#####......', '#######....', '##########.', '###########', '###########', '##.########', '##.........'],
    urso: ['##.......##', '###.###.###', '.#########.', '.##+###+##.', '.#########.', '.###+++###.', '.##+++++##.', '..##+++##..', '...#####...'],
    tigre: ['#.........#', '###.###.###', '#+###+###+#', '###########', '##+#####+##', '+####+####+', '.###+++###.', '..##+++##..', '...#####...'],
    ponte: ['..#.....#..', '..#.....#..', '.###...###.', '#.#.#.#.#.#', '###########', '###########', '..#.....#..', '..#.....#..', '.##.....##.', '###########'],
    capacete: ['#.........#', '##.......##', '##..###..##', '.#########.', '..#######..', '..#######..', '..###+###..', '.#########.', '.##..#..##.', '.....#.....'],
    cacto: ['....###....', '....###..##', '##..###..##', '##..###..##', '##..#######', '#######.##.', '.######....', '....###....', '....###....', '....###....'],
    bola: ['...#####...', '..##+++##..', '.###+++###.', '.++#####++.', '#+++###+++#', '##+#####+##', '.####+####.', '.###+++###.', '..##+++##..', '...#####...'],
    livro: ['.####.####.', '#####.#####', '#+++#.#+++#', '#####.#####', '#+++#.#+++#', '#####.#####', '#+++#.#+++#', '#####.#####', '.####.####.', '.....#.....'],
    coqueiro: ['..##...##..', '.####.####.', '##..###..##', '#..#####..#', '..##.#.##..', '.##..#..##.', '.....#.....', '....##.....', '....##.....', '...###.....', '.#######...'],
    lua: ['...#####...', '..####.....', '.####....#.', '.###....###', '####.....#.', '####.......', '####.......', '.###.......', '.####......', '..#####....', '....####...'],
    bandeira: ['.##........', '.########..', '.#########.', '.#########.', '.##++++###.', '.#########.', '.########..', '.##........', '.##........', '.##........', '####.......'],
    veado: ['#.#.....#.#', '#.#.....#.#', '.###...###.', '..##...##..', '...#####...', '..#+###+#..', '...#####...', '....###....', '....###....', '....+++....'],
    lanca: ['.....#.....', '....###....', '...#####...', '...#####...', '....###....', '.....#.....', '..#######..', '.....#.....', '.....#.....', '.....#.....', '.....#.....'],
    nota: ['...#######.', '...#######.', '...#.....#.', '...#.....#.', '...#.....#.', '...#.....#.', '.###...###.', '####..####.', '####..####.', '.##....##..'],
    coracao: ['.###...###.', '#####.#####', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
    vaca: ['##.......##', '###.###.###', '..#######..', '..#+###+#..', '..#######..', '..#######..', '..+++++++..', '..+#+++#+..', '...+++++...'],
    letraL: ['###........', '###........', '###........', '###........', '###........', '###........', '###........', '###........', '##########.', '##########.'],
    letraU: ['###.....###', '###.....###', '###.....###', '###.....###', '###.....###', '###.....###', '####...####', '.#########.', '..#######..'],
  };

  // ============================================================================================ O TÉCNICO E O ESTILO DE CADA TIME
  //   Os estilos são frases que o jogo já tem nos cinco idiomas (serieb.js).
  const ESTILOS = {
    contra: ['Equilibrado, mas oscila: alterna grandes jogos e tropeços.', 'Raça e transição rápida: cresce nos jogos grandes.', 'Linhas compactas e contra-ataque pelos lados.', 'Vertical e rápido: rouba a bola e acelera pelas pontas.', 'Faz muitos gols, mas leva muitos também.', 'Ataque forte e rápido; a defesa às vezes fica exposta.', 'Unido e aguerrido: compete com o coração.'],
    tikitaka: ['Técnico e paciente: roda a bola pelo meio.', 'Gosta de ficar com a bola e joga pelos lados.', 'Ataque leve e driblador; a defesa sofre.', 'Muito bem treinado: linha alta e saída de bola caprichada.', 'Ofensivo, cheio de garotos da base e muito toque de bola.'],
    retranca: ['Sofre pouco e vive do erro do rival.', 'Fecha atrás e luta por cada bola.', 'Fechadinho atrás: sofre poucos gols e faz poucos também.', 'Defende em bloco e aposta na bola parada.', 'Duro e chato de enfrentar: bloco baixo, faltas táticas e bola longa.'],
    pressao: ['Pressão alta e jogo vertical, sem medo de ninguém.', 'Torcida gigante empurra; aposta no cruzamento.', 'Pressão o tempo todo e muita intensidade em casa.', 'Pressão alta incansável e jogo vertical.'],
    aerea: ['Muita marcação, jogo físico e cruzamentos.', 'Forte pelo alto e muito competitivo em casa.', 'Ataque criativo, mas leva gol com facilidade.'],
    falso9: ['Toque de bola, pressão alta e muita gente no ataque.'],
  };
  const TRAT = { ES: ['Don', 'Míster', 'Doña'], EN: ['Mr.', 'Coach', 'Ms.'], FR: ['Monsieur', 'Coach', 'Madame'], DE: ['Herr', 'Trainer', 'Frau'], IT: ['Mister', 'Signor', 'Signora'], AR: ['Profe', 'Don', 'Doña'], CO: ['Profe', 'Don', 'Doña'], CL: ['Profe', 'Don', 'Doña'], BO: ['Profe', 'Don', 'Doña'], BR: ['Professor', 'Seu', 'Dona'] };
  const NOMES = {
    ES: [['Aurelio', 'Benito', 'Celso', 'Damián', 'Eusebio', 'Fidel', 'Gaspar', 'Hilario', 'Isidro', 'Jacinto', 'Lisardo', 'Matías', 'Norberto', 'Olegario', 'Prudencio', 'Quintín', 'Román', 'Saturnino', 'Tadeo', 'Urbano', 'Valentín', 'Zacarías'], ['Amparo', 'Remedios', 'Pilar']],
    EN: [['Alderton', 'Barlow', 'Cropper', 'Dunstan', 'Entwistle', 'Fairley', 'Garside', 'Hathaway', 'Ingleby', 'Jessop', 'Kershaw', 'Lockwood', 'Mapplebeck', 'Nettleton', 'Ogden', 'Pickles', 'Quigley', 'Rushworth', 'Scarfe', 'Tattersall', 'Unwin', 'Venning', 'Whitlock', 'Yardley'], ['Holroyd', 'Fenwick', 'Marsden']],
    FR: [['Aubin', 'Bertin', 'Clovis', 'Didier', 'Edgar', 'Fabien', 'Gaston', 'Honoré', 'Isidore', 'Jules', 'Lazare', 'Marcel', 'Nestor', 'Octave', 'Placide', 'Quentin', 'Raoul', 'Sylvain', 'Théo', 'Ulysse', 'Valère', 'Yvon'], ['Odette', 'Colette', 'Solange']],
    DE: [['Achim', 'Bruno', 'Clemens', 'Detlef', 'Egon', 'Friedhelm', 'Gerold', 'Hartmut', 'Ingo', 'Jochen', 'Kurt', 'Lothar', 'Manfred', 'Norbert', 'Otmar', 'Reinhold', 'Siegbert', 'Torsten', 'Udo', 'Volker', 'Wendelin', 'Xaver'], ['Heidrun', 'Gisela', 'Ulrike']],
    IT: [['Arturo', 'Beppe', 'Cesare', 'Dante', 'Elvio', 'Fausto', 'Gino', 'Italo', 'Lamberto', 'Mirko', 'Nello', 'Oreste', 'Primo', 'Quinto', 'Renzo', 'Sandro', 'Tullio', 'Ubaldo', 'Vasco', 'Walter', 'Zeno', 'Alfio'], ['Fiorella', 'Ornella', 'Teresa']],
    AR: [['Abelardo', 'Bautista', 'Ceferino', 'Domingo', 'Evaristo', 'Florencio', 'Gumersindo', 'Horacio', 'Indalecio', 'Joaquín', 'Leopoldo', 'Marcelino', 'Nicanor', 'Osvaldo', 'Porfirio', 'Ramiro', 'Segundo', 'Teodoro', 'Ulises', 'Venancio', 'Wenceslao', 'Zenón', 'Anselmo', 'Baldomero', 'Cipriano', 'Desiderio', 'Eleuterio', 'Froilán', 'Gervasio', 'Hipólito', 'Jeremías', 'Lautaro', 'Modesto', 'Nazareno', 'Orestes', 'Plácido', 'Raimundo', 'Silvestre', 'Timoteo', 'Virgilio'], ['Elvira', 'Herminia', 'Nélida']],
    BR: [['Ademir', 'Baltazar', 'Clodoaldo'], ['Neuza']],
  };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h >>> 0; };
  function tecnicoDe(p, i, k) {                          // cada lista tem um nome só (sem repetir dentro do país); de vez em quando, uma técnica
    const N = NOMES[p] || NOMES.AR, T0 = TRAT[p] || TRAT.AR, h = hash('tec|' + k);
    if (i % 13 === 5) return T0[2] + ' ' + N[1][Math.floor(i / 13) % N[1].length];
    return T0[h % 2] + ' ' + N[0][i % N[0].length];
  }

  // ============================================================================================ A LEITURA
  const LISTAS = {}, FORA = [], TIMES = {}, KITS = {}, CASAS = {};
  const cores = (s, gk) => { const c = [...s].map((l) => COR[l]); return [c[0], c[1], c[1] === c[0] ? COR.w : c[1], c[2] || c[0], c[3] || c[0], c[1], gk]; };
  const lum = (h) => 0.299 * parseInt(h.slice(1, 3), 16) + 0.587 * parseInt(h.slice(3, 5), 16) + 0.114 * parseInt(h.slice(5, 7), 16);
  const goleiro = (s) => { const c = COR[s[0]]; return c === COR.g ? COR.y : c === COR.y || c === COR.l ? COR.k : COR.g; };
  let grupo = '', nPais = {};
  for (const ln of TXT.split('\n')) {
    if (!ln.trim()) continue; if (ln[0] === '#') { grupo = ln.slice(1).trim(); continue; }
    const f = ln.split('|'), k = f[0], br = f[9].split(','), p = grupo.slice(0, 2), nac = /^[A-Z]{2}[123B]$/.test(grupo), i = (nPais[p] = (nPais[p] == null ? -1 : nPais[p]) + 1);
    const casa = f[12].split(':'), base = NOMES[p] ? p : ({ CO: 'AR', CL: 'AR', BO: 'AR' })[p] || (['UY', 'PY', 'EC', 'PE', 'VE', 'MX', 'CR'].includes(p) ? 'AR' : p === 'SC' ? 'EN' : ['PT'].includes(p) ? 'ES' : 'EN');
    const t = { k, nome: f[1], sigla: f[2], cid: [f[3], f[14] || '', (+f[4] || 0) / 100], formacao: FORM[f[5]], tatica: TAT[f[6]], tecnico: tecnicoDe(p === 'CO' || p === 'CL' || p === 'BO' ? 'AR' : TRAT[p] ? p : base, i + (p === 'CO' ? 7 : p === 'CL' ? 15 : p === 'BO' ? 23 : 0), k),
      estilo: ESTILOS[TAT[f[6]]][hash('est|' + k) % ESTILOS[TAT[f[6]]].length], uni: cores(f[7], goleiro(f[7])), uni2: cores(f[8], goleiro(f[8]) === goleiro(f[7]) ? COR.o : goleiro(f[8])),
      br: { f: FB[br[0]], p: PB[br[1]], c: [COR[br[3][0]], COR[br[3][1]], COR[br[3][2]]], s: br[2], l: f[2], sc: COR[br[4]] }, f: +f[11], hist: [] };
    if (f[13]) t.filial = f[13]; if (f[14]) t.uf = f[14]; if (f[15]) t.reg = f[15];
    TIMES[k] = t; CASAS[k] = casa; KITS[k] = f[10];
    if (nac) { const d = grupo[2]; LISTAS[p] = LISTAS[p] || {}; (LISTAS[p][d === '1' ? 'A' : d === '3' ? 'C' : 'B'] = LISTAS[p][d === '1' ? 'A' : d === '3' ? 'C' : 'B'] || []).push(t); } else { t.pais = p; FORA.push(t); }
  }

  // ============================================================================================ O UNIFORME (uniformes.js chama quando o time não tem desenho próprio)
  //   s liso com a lateral · l listras · t listrinhas · a aros · f faixa diagonal · m metade a metade · b faixa no peito · v faixa no meio · g mangas de outra cor
  const TEX = ['riscas', 'diagonais', 'xadrez', 'pontos', 'linhas'];
  function kit(k, n) {
    const t = TIMES[k]; if (!t) return null;
    const u = n ? t.uni2 : t.uni, c = u[0], l = u[2], h = hash('kit|' + k + n), tex = { t: TEX[h % TEX.length], k: 0.04 }, golas = ['v', 'redonda', 'polo'], M = { gola: golas[(h >> 4) % 3], golaCor: l, punho: l };
    const claro = lum(c) > 140, num = Math.abs(lum(l) - lum(c)) > 70 ? l : claro ? COR.k : COR.w;
    if (n) return Object.assign(M, { numero: num, tex });
    const e = KITS[k];
    if (e === 'l') return Object.assign(M, { camadas: [{ t: 'listras', c: ['c', 'l'], n: 9 }], numero: lum(c) > 140 && lum(l) > 140 ? COR.k : lum(c) < 90 && lum(l) < 90 ? COR.w : COR.y === c || COR.y === l ? COR.w : COR.y });
    if (e === 't') return Object.assign(M, { camadas: [{ t: 'listras', c: ['c', 'l'], n: 19 }], numero: COR.k });
    if (e === 'a') return Object.assign(M, { camadas: [{ t: 'aros', c: ['c', 'l'], n: 9 }], numero: COR.k });
    if (e === 'f') return Object.assign(M, { camadas: [{ t: 'faixa', c: l, w: 0.17, dir: 1 }], numero: num, tex });
    if (e === 'm') return Object.assign(M, { camadas: [{ t: 'metade', c: l, lado: 1 }], numero: lum(c) > 140 && lum(l) > 140 ? COR.k : lum(c) < 140 && lum(l) < 140 ? COR.w : COR.y });
    if (e === 'b') return Object.assign(M, { camadas: [{ t: 'banda', y: 0.27, f: [[l, 0.13]] }], numero: num, tex });
    if (e === 'v') return Object.assign(M, { camadas: [{ t: 'vfaixa', c: l, x: 0.5, w: 0.22 }], numero: claro ? COR.k : COR.w });
    if (e === 'g') return Object.assign(M, { manga: l, punho: c, numero: num, tex });
    return Object.assign(M, { lateral: l, lateralFrente: 0.03, numero: num, tex });
  }

  // as cidades com outro nome em cada idioma (as outras são iguais em todos)
  X('Lisboa', 'Lisbon', 'Lisboa', 'Lisbona', 'Lisbonne'); X('Amsterdã', 'Amsterdam', 'Ámsterdam', 'Amsterdam', 'Amsterdam'); X('Roterdã', 'Rotterdam', 'Róterdam', 'Rotterdam', 'Rotterdam'); X('Bruges', 'Bruges', 'Brujas', 'Bruges', 'Bruges');
  X('Bruxelas', 'Brussels', 'Bruselas', 'Bruxelles', 'Bruxelles'); X('Istambul', 'Istanbul', 'Estambul', 'Istanbul', 'Istanbul'); X('Pireu', 'Piraeus', 'El Pireo', 'Il Pireo', 'Le Pirée'); X('Atenas', 'Athens', 'Atenas', 'Atene', 'Athènes');
  X('Salzburgo', 'Salzburg', 'Salzburgo', 'Salisburgo', 'Salzbourg'); X('Praga', 'Prague', 'Praga', 'Praga', 'Prague'); X('Copenhague', 'Copenhagen', 'Copenhague', 'Copenaghen', 'Copenhague'); X('Berna', 'Bern', 'Berna', 'Berna', 'Berne');
  X('Zagreb', 'Zagreb', 'Zagreb', 'Zagabria', 'Zagreb'); X('Belgrado', 'Belgrade', 'Belgrado', 'Belgrado', 'Belgrade'); X('Varsóvia', 'Warsaw', 'Varsovia', 'Varsavia', 'Varsovie'); X('Budapeste', 'Budapest', 'Budapest', 'Budapest', 'Budapest'); X('Nicósia', 'Nicosia', 'Nicosia', 'Nicosia', 'Nicosie');
  X('Nuremberg', 'Nuremberg', 'Núremberg', 'Norimberga', 'Nuremberg'); X('Padova', 'Padua', 'Padua', 'Padova', 'Padoue'); X('Mantova', 'Mantua', 'Mantua', 'Mantova', 'Mantoue');
  X('Riade', 'Riyadh', 'Riad', 'Riad', 'Riyad'); X('Jidá', 'Jeddah', 'Yeda', 'Gedda', 'Djeddah'); X('Pyongyang', 'Pyongyang', 'Pionyang', 'Pyongyang', 'Pyongyang'); X('Teerã', 'Tehran', 'Teherán', 'Teheran', 'Téhéran'); X('Cairo', 'Cairo', 'El Cairo', 'Il Cairo', 'Le Caire'); X('Túnis', 'Tunis', 'Túnez', 'Tunisi', 'Tunis'); X('Pretória', 'Pretoria', 'Pretoria', 'Pretoria', 'Pretoria'); X('Joanesburgo', 'Johannesburg', 'Johannesburgo', 'Johannesburg', 'Johannesburg'); X('Cidade do México', 'Mexico City', 'Ciudad de México', 'Città del Messico', 'Mexico'); X('Nova York', 'New York', 'Nueva York', 'New York', 'New York');   // (9.4.0)
  // os países dos convidados: [nome, a bandeira (h/v e as faixas, de cima para baixo ou da esquerda para a direita), de onde vêm os nomes dos jogadores]
  const PAISES = {
    PT: [X('Portugal', 'Portugal', 'Portugal', 'Portogallo', 'Portugal'), ['v', '#1f8a4d', '#1f8a4d', '#c8202e', '#c8202e', '#c8202e'], 'BR'], NL: [X('Países Baixos', 'Netherlands', 'Países Bajos', 'Paesi Bassi', 'Pays-Bas'), ['h', '#c8202e', '#f4f4f0', '#2a4fa8'], 'DE'],
    BE: [X('Bélgica', 'Belgium', 'Bélgica', 'Belgio', 'Belgique'), ['v', '#1c1c1f', '#f2c230', '#c8202e'], 'FR'], TR: [X('Turquia', 'Türkiye', 'Turquía', 'Turchia', 'Turquie'), ['h', '#c8202e'], 'DE', ['lua', '#f4f4f0', 0.42, 0.5, 0.3, '#c8202e']],
    SC: [X('Escócia', 'Scotland', 'Escocia', 'Scozia', 'Écosse'), ['h', '#2a4fa8', '#f4f4f0', '#2a4fa8'], 'EN'], GR: [X('Grécia', 'Greece', 'Grecia', 'Grecia', 'Grèce'), ['h', '#2a4fa8', '#f4f4f0', '#2a4fa8', '#f4f4f0', '#2a4fa8'], 'IT'],
    AT: [X('Áustria', 'Austria', 'Austria', 'Austria', 'Autriche'), ['h', '#c8202e', '#f4f4f0', '#c8202e'], 'DE'], CZ: [X('Tchéquia', 'Czechia', 'Chequia', 'Cechia', 'Tchéquie'), ['h', '#f4f4f0', '#2a4fa8', '#c8202e'], 'DE'],
    UA: [X('Ucrânia', 'Ukraine', 'Ucrania', 'Ucraina', 'Ukraine'), ['h', '#2a6fc8', '#f2c230'], 'DE'], DK: [X('Dinamarca', 'Denmark', 'Dinamarca', 'Danimarca', 'Danemark'), ['h', '#c8202e', '#c8202e', '#f4f4f0', '#c8202e', '#c8202e'], 'DE'],
    CH: [X('Suíça', 'Switzerland', 'Suiza', 'Svizzera', 'Suisse'), ['v', '#c8202e', '#f4f4f0', '#c8202e'], 'DE'], HR: [X('Croácia', 'Croatia', 'Croacia', 'Croazia', 'Croatie'), ['h', '#c8202e', '#f4f4f0', '#2a4fa8'], 'IT'],
    NO: [X('Noruega', 'Norway', 'Noruega', 'Norvegia', 'Norvège'), ['h', '#c8202e', '#f4f4f0', '#2a4fa8', '#f4f4f0', '#c8202e'], 'EN'], RS: [X('Sérvia', 'Serbia', 'Serbia', 'Serbia', 'Serbie'), ['h', '#c8202e', '#2a4fa8', '#f4f4f0'], 'IT'],
    PL: [X('Polônia', 'Poland', 'Polonia', 'Polonia', 'Pologne'), ['h', '#f4f4f0', '#c8202e'], 'DE'], SE: [X('Suécia', 'Sweden', 'Suecia', 'Svezia', 'Suède'), ['h', '#2a6fc8', '#f2c230', '#2a6fc8'], 'EN'],
    HU: [X('Hungria', 'Hungary', 'Hungría', 'Ungheria', 'Hongrie'), ['h', '#c8202e', '#f4f4f0', '#1f8a4d'], 'DE'], CY: [X('Chipre', 'Cyprus', 'Chipre', 'Cipro', 'Chypre'), ['h', '#f4f4f0', '#e8a030', '#f4f4f0'], 'IT'],
    UY: [X('Uruguai', 'Uruguay', 'Uruguay', 'Uruguay', 'Uruguay'), ['h', '#f4f4f0', '#5fa8e0', '#f4f4f0', '#5fa8e0', '#f4f4f0'], 'AR'], PY: [X('Paraguai', 'Paraguay', 'Paraguay', 'Paraguay', 'Paraguay'), ['h', '#c8202e', '#f4f4f0', '#2a4fa8'], 'AR'],
    EC: [X('Equador', 'Ecuador', 'Ecuador', 'Ecuador', 'Équateur'), ['h', '#f2c230', '#f2c230', '#2a4fa8', '#c8202e'], 'CO'], PE: [X('Peru', 'Peru', 'Perú', 'Perù', 'Pérou'), ['v', '#c8202e', '#f4f4f0', '#c8202e'], 'CO'],
    VE: [X('Venezuela', 'Venezuela', 'Venezuela', 'Venezuela', 'Venezuela'), ['h', '#f2c230', '#2a4fa8', '#c8202e'], 'CO'],
    // (9.4.0) os países dos clubes de fora da Europa e da América do Sul, para os Mundiais de clubes (mundialClubes.js). O 4º campo é o desenho em cima das faixas: [o que, a cor, x, y, tamanho]
    SA: [X('Arábia Saudita', 'Saudi Arabia', 'Arabia Saudita', 'Arabia Saudita', 'Arabie saoudite'), ['h', '#1f7a3a'], 'ARAB', ['barra', '#f4f4f0', 0.5, 0.68, 0.56]], JP: [X('Japão', 'Japan', 'Japón', 'Giappone', 'Japon'), ['h', '#f4f4f0'], 'JP', ['disco', '#d01c2a', 0.5, 0.5, 0.3]],
    KR: [X('Coreia do Sul', 'South Korea', 'Corea del Sur', 'Corea del Sud', 'Corée du Sud'), ['h', '#f4f4f0'], 'KR', ['duplo', '#d01c2a', 0.5, 0.5, 0.26, '#1d3f9a']], KP: [X('Coreia do Norte', 'North Korea', 'Corea del Norte', 'Corea del Nord', 'Corée du Nord'), ['h', '#1d3f9a', '#f4f4f0', '#c8202e', '#c8202e', '#c8202e', '#f4f4f0', '#1d3f9a'], 'KR', ['disco', '#f4f4f0', 0.35, 0.5, 0.17]],
    AE: [X('Emirados Árabes', 'United Arab Emirates', 'Emiratos Árabes', 'Emirati Arabi', 'Émirats arabes unis'), ['h', '#1f7a3a', '#f4f4f0', '#1c1c1f'], 'ARAB', ['mastro', '#c8202e', 0, 0, 0.26]], QA: [X('Catar', 'Qatar', 'Catar', 'Qatar', 'Qatar'), ['h', '#8a1538'], 'ARAB', ['mastro', '#f4f4f0', 0, 0, 0.3]],
    IR: [X('Irã', 'Iran', 'Irán', 'Iran', 'Iran'), ['h', '#1f8a3a', '#f4f4f0', '#d01c2a'], 'IR', ['disco', '#d01c2a', 0.5, 0.5, 0.12]], AU: [X('Austrália', 'Australia', 'Australia', 'Australia', 'Australie'), ['h', '#1d2f7a'], 'ANG', ['ilha', '#f4f4f0', 0.25, 0.28, 0.5, '#d01c2a']],
    CN: [X('China', 'China', 'China', 'Cina', 'Chine'), ['h', '#d01c2a'], 'CN', ['disco', '#f2d02a', 0.24, 0.32, 0.14]], EG: [X('Egito', 'Egypt', 'Egipto', 'Egitto', 'Égypte'), ['h', '#c8202e', '#f4f4f0', '#1c1c1f'], 'ARAB', ['disco', '#c9a227', 0.5, 0.5, 0.12]],
    MA: [X('Marrocos', 'Morocco', 'Marruecos', 'Marocco', 'Maroc'), ['h', '#c8202e'], 'ARAB', ['disco', '#1f7a3a', 0.5, 0.5, 0.16]], TN: [X('Tunísia', 'Tunisia', 'Túnez', 'Tunisia', 'Tunisie'), ['h', '#c8202e'], 'ARAB', ['duplo', '#f4f4f0', 0.5, 0.5, 0.26, '#f4f4f0']],
    ZA: [X('África do Sul', 'South Africa', 'Sudáfrica', 'Sudafrica', 'Afrique du Sud'), ['h', '#d01c2a', '#f4f4f0', '#1f7a3a', '#f4f4f0', '#1d2f7a'], 'AFRA', ['mastro', '#1c1c1f', 0, 0, 0.2]], CD: [X('RD Congo', 'DR Congo', 'RD Congo', 'RD Congo', 'RD Congo'), ['h', '#3a9ad8'], 'AFRF', ['barra', '#d01c2a', 0.5, 0.5, 1]],
    MX: [X('México', 'Mexico', 'México', 'Messico', 'Mexique'), ['v', '#1f7a3a', '#f4f4f0', '#c8202e'], 'LAT', ['disco', '#8a5a2b', 0.5, 0.5, 0.14]], US: [X('Estados Unidos', 'United States', 'Estados Unidos', 'Stati Uniti', 'États-Unis'), ['h', '#c8202e', '#f4f4f0', '#c8202e', '#f4f4f0', '#c8202e', '#f4f4f0', '#c8202e'], 'ANG', ['canto', '#1d2f6a', 0, 0, 0.44]],
    CR: [X('Costa Rica', 'Costa Rica', 'Costa Rica', 'Costa Rica', 'Costa Rica'), ['h', '#1d3f9a', '#f4f4f0', '#c8202e', '#c8202e', '#f4f4f0', '#1d3f9a'], 'LAT'], NZ: [X('Nova Zelândia', 'New Zealand', 'Nueva Zelanda', 'Nuova Zelanda', 'Nouvelle-Zélande'), ['h', '#1d2f7a'], 'ANG', ['ilha', '#f4f4f0', 0.25, 0.28, 0.5, '#d01c2a']],
    NC: [X('Nova Caledônia', 'New Caledonia', 'Nueva Caledonia', 'Nuova Caledonia', 'Nouvelle-Calédonie'), ['h', '#1d3f9a', '#c8202e', '#1f8a3a'], 'FR', ['disco', '#f2d02a', 0.38, 0.5, 0.22]], PG: [X('Papua-Nova Guiné', 'Papua New Guinea', 'Papúa Nueva Guinea', 'Papua Nuova Guinea', 'Papouasie-Nouvelle-Guinée'), ['v', '#1c1c1f', '#c8202e'], 'ANG', ['disco', '#f2d02a', 0.72, 0.34, 0.12]],
  };
  const SUL = ['UY', 'PY', 'EC', 'PE', 'VE'];
  // (9.4.0) a confederação dos países que não são da Europa nem da América do Sul: as (Ásia), af (África), na (América do Norte e Central), oc (Oceania)
  const CONF = { SA: 'as', JP: 'as', KR: 'as', KP: 'as', AE: 'as', QA: 'as', IR: 'as', AU: 'as', CN: 'as', EG: 'af', MA: 'af', TN: 'af', ZA: 'af', CD: 'af', MX: 'na', US: 'na', CR: 'na', NZ: 'oc', NC: 'oc', PG: 'oc' };
  // ------------------------------------------------------------------ (9.4.0) OS NOMES DOS JOGADORES dos países sem liga no jogo (o serieb.js e o selecoes.js usam)
  const sp = (s) => s.split(',');
  const NOMES_J = {
    LAT: { p: sp('Federico,Luis,Rodrigo,Facundo,Darwin,Nahitan,José,Giorgian,Ronald,Manuel,Jhon,Moisés,Piero,Kendry,Gonzalo,Brian,Hirving,Edson,Raúl,Santiago,Yeferson,Salomón,Jefferson,Christian,Alexis,Miguel,Julio,Gustavo'),
      s: sp('Valverde,Araujo,Bentancur,Ugarte,Olivera,Giménez,Caicedo,Hincapié,Plata,Valencia,Estupiñán,Almada,Sanabria,Alderete,Enciso,Gómez,Lozano,Álvarez,Jiménez,Montes,Vásquez,Rondón,Soteldo,Herrera,Peña,Carrillo,Advíncula,Cueva,Lapadula,Ruidíaz,Machís'), a: [], pa: 0 },
    ARAB: { p: sp('Achraf,Hakim,Youssef,Sofyan,Azzedine,Brahim,Nayef,Mohamed,Omar,Mostafa,Riyad,Ismaël,Saud,Salem,Firas,Akram,Almoez,Hassan,Abdullah,Yassine,Bilal,Karim'),
      s: sp('Hakimi,Ziyech,En-Nesyri,Amrabat,Ounahi,Díaz,Aguerd,Salah,Marmoush,Trézéguet,Mahrez,Bennacer,Aït-Nouri,Abdulhamid,Al-Dawsari,Al-Buraikan,Afif,Ali,Al-Haydos,Bounou,Elneny,Hegazy,Saïss,Belaïli'), a: [], pa: 0 },
    AFRF: { p: sp('Sadio,Kalidou,Ismaïla,Nicolas,Franck,Sébastien,Seko,Idrissa,Édouard,Pape,Habib,Chancel,Cédric,Yoane,Simon,Arthur,Gaël,Wilfried,Serhou,Lamine'),
      s: sp('Mané,Koulibaly,Sarr,Pépé,Kessié,Haller,Fofana,Gueye,Mendy,Diallo,Diarra,Mbemba,Bakambu,Wissa,Banza,Masuaku,Kakuta,Adingra,Zaha,Guirassy,Camara,Ndiaye,Touré,Kouassi'), a: [], pa: 0 },
    AFRA: { p: sp('Mohammed,Thomas,Jordan,Antoine,Iñaki,Kamaldeen,Tariq,Daniel,Percy,Teboho,Themba,Lyle,Ronwen,Evidence,Relebohile,Thapelo,Kwame,Kofi,Yaw,Sipho'),
      s: sp('Kudus,Partey,Ayew,Semenyo,Williams,Sulemana,Lamptey,Amartey,Tau,Mokoena,Zwane,Foster,Williams,Makgopa,Mofokeng,Morena,Asante,Mensah,Boateng,Owusu,Ndlovu,Dlamini'), a: [], pa: 0 },
    JP: { p: sp('Kaoru,Takefusa,Wataru,Daichi,Ritsu,Takumi,Ko,Ayase,Kyogo,Hidemasa,Takehiro,Yuki,Junya,Shuto,Daizen,Zion,Hiroki,Keito,Kota,Ao'),
      s: sp('Mitoma,Kubo,Endo,Kamada,Doan,Minamino,Itakura,Ueda,Furuhashi,Morita,Tomiyasu,Soma,Ito,Machida,Maeda,Suzuki,Nakamura,Takai,Tanaka,Sano'), a: [], pa: 0 },
    KR: { p: sp('Heung-min,Kang-in,Min-jae,Hee-chan,Jae-sung,Gue-sung,In-beom,Seung-ho,Young-woo,Jin-su,Hyeon-woo,Ui-jo,Woo-yeong,Jun-ho,Sang-ho,Seol,Tae-hwan'),
      s: sp('Son,Lee,Kim,Hwang,Cho,Paik,Jung,Seol,Jo,Oh,Bae,Moon,Park,Choi,Yang,Han'), a: [], pa: 0 },
    IR: { p: sp('Mehdi,Sardar,Alireza,Saeid,Saman,Ali,Ehsan,Milad,Morteza,Hossein,Ramin,Majid,Omid,Mohammad,Shoja,Karim'),
      s: sp('Taremi,Azmoun,Jahanbakhsh,Ezatolahi,Ghoddos,Gholizadeh,Hajsafi,Mohammadi,Pouraliganji,Kanaani,Rezaeian,Hosseini,Beiranvand,Noorollahi,Khalilzadeh,Ansarifard'), a: [], pa: 0 },
    ANG: { p: sp('Christian,Weston,Tyler,Gio,Antonee,Folarin,Ricardo,Alphonso,Jonathan,Cyle,Tajon,Stephen,Ismael,Jackson,Harry,Mathew,Aaron,Riley,Chris,Liberato,Matt,Sarpreet,Elijah'),
      s: sp('Pulisic,McKennie,Adams,Reyna,Robinson,Balogun,Pepi,Davies,David,Larin,Buchanan,Eustáquio,Koné,Irvine,Souttar,Leckie,Mooy,McGree,Wood,Cacace,Garbett,Singh,Just,Smith,Brown'), a: [], pa: 0 },
    CN: { p: sp('Wei,Lei,Jun,Hao,Xizhe,Linpeng,Yuning,Shaocong,Chenjie,Yongjing,Haiyang,Guangtai,Tianyi,Zhurun,Peng,Yang'),
      s: sp('Wu,Zhang,Li,Wang,Liu,Chen,Jiang,Zhu,Xu,Gao,Lin,Wei,Yan,Tang,He,Yin'), a: [], pa: 0 },
  };
  window.LigasB = { CONF, NOMES_J, LISTAS, FORA, TIMES, CASAS, SIMBOLOS, PAISES, SUL, kit };
  window.FutebolJS = window.FutebolJS || {};
  window.FutebolJS.registrarFase && window.FutebolJS.registrarFase({ id: 'ligasB', nome: 'Segundas divisões', nucleoMinimo: '7.1', iniciar: async () => {}, LigasB: window.LigasB });
})();
