/* =====================================================================
   FUTEBOL JS · escolhaTime.js · (9.6.3, pedido do Herick) A ESCOLHA DOS TIMES NA PARTIDA LIVRE (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - O PEDIDO: a tela antiga eram 17 botões soltos e ele pediu exemplos mais compactos e bonitos, com a divisão por região do Winning Eleven. Dos 7 modelos, escolheu dois:
       · O MAPA-MÚNDI "no AMISTOSO (ou partidas que não dependem de região)", com a divisão certa dos continentes, e "um jeito que deixe claro qual o time de casa e o fora": o menu do time da
         casa fica na esquerda, com uma resposta ao toque, e o do time de fora na direita.
       · O FRENTE A FRENTE para "as que dependem de região (libertadores, champions, copa do brasil...)".
   - QUEM CHAMA (livre.js): dois() no amistoso (clubes e seleções), no sintético, no futsal e na várzea (sem mapa: são todos da cidade); um() na Copa do Mundo, no Mundial de Clubes e na
     Intercontinental (mundo inteiro, só o seu time); frente() no campeonato, na Copa do Brasil, na Libertadores e na Copa dos Campeões. Sem este arquivo (não baixou), o livre.js usa a tela antiga.
   - O MAPA: 132 x 62 quadradinhos em sete regiões (n América do Norte, c América Central, s América do Sul, e Europa, f África, a Ásia, o Oceania), cada uma com a sua cor. O México é da América do
     Norte, a Rússia é dividida nos Urais, a Turquia de lá do Bósforo é da Ásia (os clubes turcos ficam na Europa, onde jogam) e a Oceania tem a Austrália e a Nova Guiné. O toque vale na terra mais
     perto do dedo. Região sem time naquela lista fica apagada.
   - CASA E FORA: os dois lugares ficam sempre no alto, a casa na esquerda. Tocou num clube: ele acende, o escudo voa para o lugar dele e o menu passa para o outro lado. O seu time é sempre o da casa,
     como já era. Voltar, na segunda escolha, devolve a primeira (tocar no lugar da casa também).
   - FRENTE A FRENTE: na esquerda, o seu time; na direita, quem você pode enfrentar (os participantes de verdade daquela copa com o seu time dentro), só para comparar. Os confrontos saem no sorteio.
   - CUIDADO: pedir a força de um time (forcaT) monta o elenco dele, e o nome dos jogadores sai na ordem em que os times são montados. Por isso só a lista aberta é ordenada, e o escolherFrente monta a primeira
     divisão antes de tudo. Fora dessa ordem, os jogadores de uma copa salva voltam com outros nomes, e as suspensões e a artilharia vão junto.
   - Não salva nada. DESEMPENHO: nada por quadro; o mapa é um desenho de 8 mil quadradinhos, refeito só quando a região muda.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    casa: X('Casa', 'Home', 'Local', 'Casa', 'Domicile'), fora: X('Fora', 'Away', 'Visitante', 'Ospite', 'Extérieur'), seu: X('Seu time', 'Your team', 'Tu equipo', 'La tua squadra', 'Ton équipe'), adv: X('Adversário', 'Opponent', 'Rival', 'Avversario', 'Adversaire'),
    escCasa: X('Escolha o time da casa', 'Pick the home team', 'Elige al local', 'Scegli chi gioca in casa', 'Choisis l’équipe à domicile'), escFora: X('Escolha o time de fora', 'Pick the away team', 'Elige al visitante', 'Scegli gli ospiti', 'Choisis l’équipe à l’extérieur'), escSeu: X('Escolha o seu time', 'Choose your team', 'Elige tu equipo', 'Scegli la tua squadra', 'Choisis ton équipe'),
    pode: X('Quem você pode enfrentar', 'Who you may face', 'A quién puedes enfrentar', 'Chi puoi affrontare', 'Tes adversaires possibles'), comecar: X('Começar', 'Start', 'Empezar', 'Inizia', 'Commencer'),
    d1: X('1ª divisão', '1st division', '1.ª división', '1ª divisione', '1re division'), d2: X('2ª divisão', '2nd division', '2.ª división', '2ª divisione', '2e division'), res: X('Reservas', 'Reserves', 'Reservas', 'Riserve', 'Réserves'), out: X('Outros', 'Others', 'Otros', 'Altri', 'Autres'),
    nC: X('{0} clubes', '{0} clubs', '{0} clubes', '{0} club', '{0} clubs'), nC1: X('1 clube', '1 club', '1 club', '1 club', '1 club'), nS: X('{0} seleções', '{0} national teams', '{0} selecciones', '{0} nazionali', '{0} sélections'), nS1: X('1 seleção', '1 national team', '1 selección', '1 nazionale', '1 sélection'),
    nT: X('{0} times.', '{0} teams.', '{0} equipos.', '{0} squadre.', '{0} équipes.'), entra: X('O seu sempre entra.', 'Yours always gets in.', 'El tuyo siempre entra.', 'La tua entra sempre.', 'La tienne y est toujours.'),
    copa: X('Os 20 da série A e os 12 melhores da B.', 'The 20 from Série A and the 12 best from B.', 'Los 20 de la serie A y los 12 mejores de la B.', 'Le 20 della Serie A e le 12 migliori della B.', 'Les 20 de la série A et les 12 meilleures de la B.'),
    champ: X('As cinco grandes ligas, com potes pela força.', 'The big five leagues, with pots by strength.', 'Las cinco grandes ligas, con bombos por fuerza.', 'I cinque grandi campionati, con urne per forza.', 'Les cinq grands championnats, chapeaux selon la force.'),
    champF: X('Três de cada grande liga e três convidados, com potes pela força.', 'Three from each big league and three guests, with pots by strength.', 'Tres de cada gran liga y tres invitados, con bombos por fuerza.', 'Tre per ogni grande campionato e tre invitate, con urne per forza.', 'Trois par grand championnat et trois invitées, chapeaux selon la force.'),
    liberta: X('Os mais fortes de cada país vão aos grupos; os outros, às fases prévias.', 'The strongest of each country go to the groups; the rest, to the qualifiers.', 'Los más fuertes de cada país van a los grupos; los demás, a las previas.', 'Le più forti di ogni paese vanno ai gironi; le altre, ai preliminari.', 'Les plus fortes de chaque pays vont aux groupes, les autres aux tours préalables.'),
    libertaF: X('Quatro grupos de 4 em turno único, numa sede só.', 'Four single-round groups of 4, all in one host city.', 'Cuatro grupos de 4 a una vuelta, en una sola sede.', 'Quattro gironi da 4 in gara unica, in una sola sede.', 'Quatre groupes de 4 en match simple, sur un seul site.'),
    outP: X('Outros países', 'Other countries', 'Otros países', 'Altri paesi', 'Autres pays'),
  };
  // estas ficam fora do I18N: 'GOL' (o grito da torcida) e 'Média' (a voz) já existem lá com outro sentido, e as outras siglas são do Editar e do Mestre
  const SO = { geral: ['GER', 'OVR', 'GEN', 'TOT', 'GÉN'], gk: ['GOL', 'GK', 'POR', 'POR', 'GB'], def: ['DEF', 'DEF', 'DEF', 'DIF', 'DÉF'], mid: ['MEI', 'MID', 'MED', 'CEN', 'MIL'], fwd: ['ATA', 'ATT', 'DEL', 'ATT', 'ATT'], ant: ['Anterior', 'Previous', 'Anterior', 'Precedente', 'Précédent'], prox: ['Próximo', 'Next', 'Siguiente', 'Successivo', 'Suivant'], media: ['Média', 'Rating', 'Media', 'Media', 'Moyenne'] };
  const S1 = (k) => SO[k][Math.max(0, ['pt', 'en', 'es', 'it', 'fr'].indexOf(Idioma.atual))];
  // as sete regiões: [letra, nome, a cor, onde fica o nome no mapa (em quadradinhos)]
  const REG = [['n', X('América do Norte', 'North America', 'América del Norte', 'Nord America', 'Amérique du Nord'), [104, 156, 62], 27, 13], ['c', X('América Central', 'Central America', 'América Central', 'America Centrale', 'Amérique centrale'), [226, 184, 60], 15, 30],
    ['s', X('América do Sul', 'South America', 'Sudamérica', 'Sudamerica', 'Amérique du Sud'), [58, 168, 98], 41, 41], ['e', X('Europa', 'Europe', 'Europa', 'Europa', 'Europe'), [150, 110, 196], 72, 9], ['f', X('África', 'Africa', 'África', 'Africa', 'Afrique'), [214, 180, 112], 69, 30],
    ['a', X('Ásia', 'Asia', 'Asia', 'Asia', 'Asie'), [224, 126, 44], 103, 14], ['o', X('Oceania', 'Oceania', 'Oceanía', 'Oceania', 'Océanie'), [46, 156, 156], 112, 47]].map(([k, nome, cor, x, y]) => ({ k, nome, cor, x, y }));
  const MAPA = '18.n.3n3.8n3.19n13.e.e14.3a12.4a27.,17.3n.3n2.7n9.14n28.2e10.9a10.a16.,17.8n.3n.5n7.13n28.e5.a3.18a4.4a13.,3.7n9.6n2.2n.8n5.12n16.4e13.35a3.2a2.a.,2.31n.5n5.9n16.9e3.5e46a,.31n4.4n3.7n5.3e10.18e46a,2.28n.n2.5n5.4n7.3e9.4e.14e44a2.,.28n5.2n9.3n17.5e.15e43a3.,3.3n.n2.18n6.4n.n25.5e2.14e35a2.2a7.,4.n.n6.17n4.6n21.2e5.2e.15e29a7.2a8.,3.n10.18n2.7n19.3e3.3e2.15e28a7.3a8.,15.18n.8n17.2e.2e.21e30a5.a10.,15.27n19.21eae33a4.a10.,16.23n2.2n19.20e33a.a15.,17.22n23.20e33a.a15.,17.23n22.6e.5e3.4e.32a2.a15.,17.20n23.5e2.2e.4e4.2ae.30a4.a15.,17.19n24.3e3.e2.3e.9a.28a4.a16.,17.18n25.3e5.e2.e.9a.26a.a3.2a16.,18.17n26.f.5f7.33a2.2a.3a16.,19.15n26.7f9.32a4.a19.,20.13n26.17f33a23.,20.10n2.n26.16f6a.27a23.,21.6n5.2n24.18f6a.25a24.,21.n.4n7.c22.19f.6a.23a.a23.,24.3n5.2c23.20f8a4.17a26.,24.3n3.n3.2c21.20f.7a4.7a.6a29.,25.6n3.c.2c19.20f.6a6.5a3.5a29.,26.3n3c25.21f.4a7.4a4.5a5.a23.,29.4c24.22f3a9.2a6.5a28.,30.2c4.s20.23f11.2a7.4a4.a23.,31.3c.5s18.21f2.f9.2a9.a4.a24.,32.2c7s17.24f11.a6.a8.2a21.,34.9s17.4f.16f19.a5.a25.,34.10s23.14f18.3a3.2a25.,34.11s22.13f20.2a2.3a.a23.,33.13s20.13f21.2a2.4a4.o19.,33.16s18.11f22.3a.5a2.a5o15.,33.17s17.11f24.a10.8o11.,33.18s17.10f25.2a9.5o2.o10.,34.16s18.10f31.a5.4o13.,34.15s19.11f33.2o2.o15.,35.14s19.11f2.f28.4o2.o8.o6.,36.13s18.11f2.2f27.9o7.o3.o2.,37.12s19.9f2.3f26.10o14.,37.11s20.9f2.3f24.13o13.,37.11s20.9f2.2f24.15o12.,37.9s22.8f4.f24.15o12.,37.8s24.7f29.15o12.,36.9s24.6f30.16o11.,36.8s26.4f32.14o12.,36.8s26.3f33.4o3.7o12.,36.6s64.2o6.6o12.,36.6s73.4o9.2o2.,36.4s88.o3.,36.3s78.2o8.2o3.,36.3s78.o7.3o4.,35.3s87.2o5.,35.3s94.,35.3s94.,36.2s94.,38.s93.'.split(',').map((l) => l.replace(/(\d*)([.a-z])/g, (m, n, c) => c.repeat(+n || 1))), MX = MAPA[0].length, MY = MAPA.length;
  // de que região é cada país (o que não está aqui é da Europa) e cada seleção de confederação misturada
  const DO_PAIS = { US: 'n', MX: 'n', CR: 'c', BR: 's', AR: 's', CO: 's', CL: 's', BO: 's', UY: 's', PY: 's', EC: 's', PE: 's', VE: 's', EG: 'f', MA: 'f', TN: 'f', ZA: 'f', CD: 'f', SA: 'a', JP: 'a', KR: 'a', KP: 'a', AE: 'a', QA: 'a', IR: 'a', CN: 'a', AU: 'o', NZ: 'o', NC: 'o', PG: 'o' };
  const DA_CONF = { CONMEBOL: 's', UEFA: 'e', CAF: 'f', AFC: 'a', OFC: 'o', CONCACAF: 'c' }, DA_SEL = { usa: 'n', mex: 'n', can: 'n', aus: 'o' };
  const LIGAS = [['BR', 'A'], ['AR', 'AR'], ['CO', 'CO'], ['CL', 'CL'], ['BO', 'BO'], ['EN', 'EN'], ['ES', 'ES'], ['IT', 'IT'], ['DE', 'DE'], ['FR', 'FR']];

  // os desenhos (9 x 9, brancos)
  const px = (d, n) => '<svg viewBox="0 0 9 9" width="' + n + '" height="' + n + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="' + d + '"/></svg>';
  const IC = { esq: 'M5 0h2v1h-2zM4 1h2v1h-2zM3 2h2v1h-2zM2 3h2v1h-2zM1 4h2v1h-2zM2 5h2v1h-2zM3 6h2v1h-2zM4 7h2v1h-2zM5 8h2v1h-2z', dir: 'M2 0h2v1h-2zM3 1h2v1h-2zM4 2h2v1h-2zM5 3h2v1h-2zM6 4h2v1h-2zM5 5h2v1h-2zM4 6h2v1h-2zM3 7h2v1h-2zM2 8h2v1h-2z',
    casa: 'M4 0h1v1h1v1h1v1h1v1h1v1h-1v4h-2v-3h-3v3h-2v-4h-1v-1h1v-1h1v-1h1v-1h1z', fora: 'M1 1h7v5h-7zM1 6h1v2h-1zM7 6h1v2h-1zM0 2h1v2h-1zM8 2h1v2h-1zM2 2h2v2h1v-2h2v2h-5zM2 5v1h1v-1zM6 5v1h1v-1z' };

  let cssFeito = false;
  function css() {
    if (cssFeito) return; cssFeito = true; const st = document.createElement('style'); st.id = 'etCss';
    st.textContent = `
#livre.lvCheio:not([hidden]) { display: flex; align-items: center; justify-content: center; padding: 0; overflow: hidden; }
#livre .etTela { --p: 2px; display: flex; flex-direction: column; gap: 6px; width: 100%; height: 100%; max-width: 1180px; max-height: 620px; padding: 0; overflow: hidden; }
#livre .etTela button { touch-action: none; -webkit-tap-highlight-color: transparent; }
#livre .etTela .pxBtn { --p: 2px; width: auto; min-width: 0; height: 44px; min-height: 0; padding: 0; letter-spacing: 0; font: 700 12px/1.05 var(--font-display); }
#livre .etTela .pxBtn.q { width: 44px; flex: none; }
#livre .etTopo { display: flex; align-items: stretch; gap: 6px; flex: none; }
#livre .etVs { flex: none; align-self: center; font: 700 14px/1 var(--font-display); color: var(--mx-laranja); }
#livre .etSub { flex: 1 1 0; min-width: 0; margin: 0; align-self: center; font: 600 12px/14px var(--font-body); color: #f0dcb4; }
#livre .etVaga { flex: 1 1 0; min-width: 0; height: 44px; box-sizing: border-box; display: flex; align-items: center; gap: 8px; padding: 0 9px; border: 2px solid #5e3414; background: #22110a; color: var(--mx-creme); font-family: var(--font-body); text-align: left; }
#livre .etVaga.fora { flex-direction: row-reverse; text-align: right; }
#livre .etVaga.vez { border-color: #f0a020; background: #43230f; animation: etVez 1.1s steps(2) infinite; }
#livre .etVaga.cheia { background: #2b5a20; border-color: #4f9a38; }
#livre .etVaga img { flex: none; width: 32px; height: 32px; image-rendering: pixelated; }
#livre .etVaga > span { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
#livre .etVaga small { display: flex; align-items: center; gap: 5px; font: 700 12px/1 var(--font-body); color: #e8c58e; }
#livre .etVaga.fora small { justify-content: flex-end; }
#livre .etVaga b { font: 700 13px/14px var(--font-body); }
#livre .etVaga.bate { animation: etBate .32s ease-out; }
#livre .etCorpo { flex: 1 1 0; min-height: 0; display: flex; gap: 8px; }
#livre .etLista { position: relative; z-index: 1; background: #2e170a; flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
#livre .lado1 .etLista { order: 2; }
#livre .etMapa { flex: none; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 6px; }
#livre .etMundo { position: relative; flex: none; cursor: pointer; }
#livre .etMundo canvas { display: block; width: 100%; height: 100%; image-rendering: pixelated; }
#livre .etRot { position: absolute; transform: translate(-50%, -50%); min-width: 44px; min-height: 44px; padding: 0; border: 0; background: none; display: grid; place-items: center; cursor: pointer; }
#livre .etRot span { padding: 3px 5px; background: rgba(20, 9, 4, .82); color: var(--mx-creme); font: 700 11px/12px var(--font-display); letter-spacing: -.3px; text-transform: uppercase; text-align: center; }
#livre .etRot.on span { background: #2f7d22; color: #fff; } #livre .etRot:disabled { cursor: default; } #livre .etRot:disabled span { opacity: .45; }
#livre .etPaises { order: -1; display: flex; gap: 3px; width: 100%; height: 54px; flex: none; }
#livre .etK { min-width: 0; box-sizing: border-box; margin: 0; padding: 0; border: 0; background: #43230f; color: var(--mx-creme); cursor: pointer; }
#livre .etK.on { background: #2f7d22; } #livre .etK.off { opacity: .4; pointer-events: none; }
#livre .etK:focus-visible, #livre .etVaga:focus-visible, #livre .etRot:focus-visible span { outline: 2px solid #ffd23a; outline-offset: -2px; }
#livre .etPaises .etK { flex: 1 1 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; font: 700 12px/12px var(--font-body); letter-spacing: -.2px; }
#livre .etTela .bd { flex: none; width: 24px; height: 16px; image-rendering: pixelated; }
#livre .etDivs { display: flex; gap: 2px; flex: none; }
#livre .etDivs .etK { flex: 1 1 0; height: 44px; padding: 0 3px; background: none; color: #e0bd88; font: 700 11px/12px var(--font-display); letter-spacing: -.3px; box-shadow: inset 0 -3px 0 #43230f; }
#livre .etDivs .etK.on { color: #ffd23a; box-shadow: inset 0 -3px 0 #ffd23a; }
#livre .etLiga { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 18px; font: 700 13px/15px var(--font-body); } #livre .etLiga small { flex: none; font: 600 12px/1 var(--font-body); color: #e8c58e; }
#livre .etTimes { flex: 1 1 0; min-height: 0; overflow-y: auto; touch-action: pan-y; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; scrollbar-width: thin; scrollbar-color: #f0a020 rgba(0, 0, 0, .25); display: grid; grid-template-columns: repeat(auto-fill, minmax(136px, 1fr)); grid-auto-rows: 52px; align-content: start; gap: 4px; }
#livre .lado1 .etTimes { padding-bottom: 48px; }
#livre .etTela .etTimes button { touch-action: pan-y; }
#livre .etTime { display: flex; align-items: center; gap: 6px; padding: 0 5px; text-align: left; font-family: var(--font-body); }
#livre .etTime > img { flex: none; width: 36px; height: 36px; image-rendering: pixelated; }
#livre .etTime > span { min-width: 0; display: flex; flex-direction: column; gap: 3px; } #livre .etTime b { font: 700 12px/13px var(--font-body); }
#livre .etTime small { display: flex; align-items: center; gap: 5px; font: 700 12px/1 var(--font-body); color: #e8c58e; } #livre .etTime small .bd { width: 18px; height: 12px; } #livre .etTime small svg { color: #ffd23a; }
#livre .etTime.on small, #livre .etTime.ok small { color: #fff; }
#livre .etTime.ok { background: #3f9d2a; animation: etBate .3s ease-out; }
#livre .etGrande { width: 230px; height: 100%; box-sizing: border-box; padding: 8px; background: #22110a; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; text-align: center; color: var(--mx-creme); }
#livre .etGrande img { width: 96px; height: 96px; image-rendering: pixelated; } #livre .etGrande b { font: 700 16px/18px var(--font-body); } #livre .etGrande small { display: flex; align-items: center; gap: 6px; font: 700 12px/1 var(--font-body); color: #e8c58e; }
.etVoa { position: absolute; z-index: 60; pointer-events: none; image-rendering: pixelated; }
/* o frente a frente */
#livre .etFrente { flex-direction: row; gap: 8px; }
#livre .etLado { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
#livre .etLado h2 { flex: none; margin: 0; font: 700 12px/14px var(--font-display); letter-spacing: 0; text-transform: uppercase; color: var(--mx-laranja); text-align: center; }
#livre .etLinha { flex: none; display: flex; gap: 4px; } #livre .etNome { flex: 1 1 0; min-width: 0; min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 6px; background: #43230f; font: 700 14px/15px var(--font-body); text-align: center; }
#livre .etPalco { flex: 1 1 0; min-height: 0; display: flex; gap: 4px; } #livre .etTela .etPalco .pxBtn { height: 100%; }
#livre .etPalco > div { flex: 1 1 0; min-width: 0; background: #22110a; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; text-align: center; }
#livre .etPalco img { width: 80px; height: 80px; image-rendering: pixelated; } #livre .etPalco b { font: 700 16px/17px var(--font-body); } #livre .etPalco .est { font-size: 14px; line-height: 1; }
#livre .etPalco img.troca { animation: etBate .26s ease-out; }
#livre .etTira { flex: none; display: flex; gap: 3px; height: 46px; overflow-x: auto; touch-action: pan-x; overscroll-behavior: contain; scrollbar-width: none; } #livre .etTira::-webkit-scrollbar { display: none; }
#livre .etTela .etTira .etK { flex: none; width: 46px; height: 46px; display: grid; place-items: center; touch-action: pan-x; } #livre .etTira img { width: 36px; height: 36px; image-rendering: pixelated; }
#livre .etLado.dir .etTira { margin-right: 46px; }   /* o canto de baixo, na direita, é do botão de tela cheia: no mapa ele cai no mar */
#livre .etMeio { flex: none; width: 138px; display: flex; flex-direction: column; align-items: stretch; justify-content: space-between; gap: 6px; text-align: center; }
#livre .etTela .etMeio .pxBtn { width: 100%; flex: none; gap: 8px; } #livre .etTela .etMeio .pxBtn.on { height: 56px; font-size: 15px; }
#livre .etMeio h1 { margin: 0; font: 700 14px/16px var(--font-display); letter-spacing: 0; color: var(--mx-laranja); overflow-wrap: anywhere; }
#livre .etMeio p { margin: 0; font: 600 12px/14px var(--font-body); color: #f0dcb4; }
#livre .etForca { display: grid; grid-template-columns: 24px 1fr 34px 1fr 24px; align-items: center; row-gap: 5px; column-gap: 3px; font: 700 13px/13px var(--font-body); } #livre .etForca i { height: 7px; background: rgba(255, 255, 255, .14); display: flex; } #livre .etForca i:nth-child(5n + 2) { justify-content: flex-end; } #livre .etForca i u { height: 100%; background: #d9b98a; } #livre .etForca i u.m { background: #ffd23a; } #livre .etForca em { font: 700 11px/13px var(--font-display); letter-spacing: -.4px; color: #e8c58e; } #livre .etForca .m { color: #ffd23a; }
@keyframes etVez { 50% { border-color: #8a5a20; } }
@keyframes etBate { 0% { transform: scale(1); } 45% { transform: scale(1.09); } 100% { transform: scale(1); } }
@media (min-height: 480px) { #livre .etPalco img { width: 160px; height: 160px; } }
@media (prefers-reduced-motion: reduce) { #livre .etTela *, #livre .etTela { animation: none !important; } }`;
    document.head.appendChild(st);
  }
  const parado = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  function criar(K) {
    const { T, Tf, escH, clique, esperar, urlT, nomeT, estrelasT, forcaT } = K, forca = (k) => forcaT(k).media, paisT = (k) => (K.TD(k) && K.TD(k).pais) || 'BR';
    const nomePais = (p) => { const M = window.MundoFJS, L = window.LigasB; return T((M && M.NOME_PAIS && M.NOME_PAIS[p]) || (L && L.PAISES && L.PAISES[p] && L.PAISES[p][0]) || p); };
    const band = (p) => { try { return '<img class="bd" src="' + window.MundoFJS.bandeiraURL(p) + '" alt="">'; } catch (e) { return ''; } }, est = (k) => '<span class="est" aria-hidden="true">' + '★★★★★☆☆☆☆☆'.slice(5 - estrelasT(k), 10 - estrelasT(k)) + '</span>', med = (k) => Math.round(forca(k) * 10);

    // ================================================================ AS LISTAS: { letra da região: [{ p, nome, fora, divs: [{ n, liga, times }] }] }
    //   'clubes' tudo · 'elite' só a primeira divisão e os convidados · 'sel' as seleções (o: { times }: só essas)
    function listas(tipo, o) {
      const R = {}; for (const r of REG) R[r.k] = [];
      if (tipo === 'sel') { for (const t of K.selecoes()) { if (o && o.times && !o.times.includes(t.k)) continue; const r = DA_SEL[t.k.replace('sel_', '')] || DA_CONF[t.conf] || 'e'; if (!R[r].length) R[r].push({ p: '', nome: '', divs: [{ n: '', liga: REG.find((q) => q.k === r).nome, times: [] }] }); R[r][0].divs[0].times.push(t.k); } return R; }
      const resto = tipo === 'clubes' ? K.resto() : [], usa = new Set();
      for (const [p, d] of LIGAS) {
        const G = { p, nome: nomePais(p), divs: [{ n: TX.d1, liga: K.nomeDiv(d), times: K.timesDiv(d) }] };
        if (tipo === 'clubes') { const d2 = p === 'BR' ? 'B' : d + '2', d3 = p === 'BR' ? 'C' : d + '3', out = resto.filter((k) => paisT(k) === p); out.forEach((k) => usa.add(k)); G.divs.push({ n: TX.d2, liga: K.nomeDiv(d2), times: K.timesDiv(d2) }, { n: TX.res, liga: X('Times reservas', 'Reserve teams', 'Equipos de reserva', 'Squadre riserve', 'Équipes réserves'), times: K.timesDiv(d3) }, { n: TX.out, liga: 'Outros clubes', times: out }); }
        G.divs = G.divs.filter((x) => x.times.length); if (G.divs.length) R[DO_PAIS[p] || 'e'].push(G);
      }
      const F = {}; for (const k of K.timesDiv('FORA').concat(resto.filter((x) => !usa.has(x)))) { const r = DO_PAIS[paisT(k)] || 'e'; (F[r] = F[r] || []).push(k); }
      for (const r in F) { const tem = R[r].length, n = tem ? T(TX.outP) : T(REG.find((q) => q.k === r).nome); R[r].push({ p: '', nome: n, fora: true, divs: [{ n: '', liga: tem ? TX.outP : REG.find((q) => q.k === r).nome, times: F[r] }] }); }
      return R;
    }
    function acha(R, k) { for (const r in R) for (let p = 0; p < R[r].length; p++) for (let d = 0; d < R[r][p].divs.length; d++) if (R[r][p].divs[d].times.includes(k)) return { r, p, d }; return null; }

    // ================================================================ O MAPA
    function pinta(cv, sel, R) {
      const g = cv.getContext('2d'), L = 3; g.clearRect(0, 0, cv.width, cv.height);
      for (const q of REG) {
        const on = q.k === sel, tem = R[q.k].length, m = on ? 1 : tem ? 0.62 : 0.26, cor = (f) => 'rgb(' + q.cor.map((v) => Math.min(255, Math.round(v * m * f + (on ? 14 : 0)))).join(',') + ')', a = cor(1), b = cor(0.72), c = on ? '#fff0c8' : cor(1.16);
        for (let y = 0; y < MY; y++) for (let x = 0; x < MX; x++) { if (MAPA[y][x] !== q.k) continue; const viz = (i, j) => MAPA[y + j] && MAPA[y + j][x + i] === q.k; g.fillStyle = b; g.fillRect(x * L, y * L, L, L); g.fillStyle = !viz(0, -1) || (on && (!viz(-1, 0) || !viz(1, 0) || !viz(0, 1))) ? c : a; g.fillRect(x * L, y * L, L - 1, L - 1); }
      }
    }
    // a terra mais perto do dedo (até 4 quadradinhos), só das regiões com time
    function regiaoEm(cx, cy, R) { let m = null, dm = 17; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = i * i + j * j, l = MAPA[cy + j], c = l && l[cx + i]; if (c && c !== '.' && d < dm && R[c].length) { m = c; dm = d; } } return m; }

    // ================================================================ A TELA DO MAPA. o: { lista, a, b, passo (0 a casa, 1 o de fora), unico, semMapa (várzea: os times), titulo }
    function abrir(o) {
      return new Promise((ok) => {
        css(); const sel = o.lista === 'sel', R = o.semMapa ? { s: [{ p: '', nome: '', divs: [{ n: '', liga: o.titulo || '', times: o.semMapa }] }] } : listas(o.lista, o), S = { passo: o.passo | 0, a: o.a || null, b: o.b || null, r: 's', p: 0, d: 0, trava: false };
        const el = K.tela('<div class="lvCaixa etTela"><div class="etTopo"><button type="button" class="pxBtn q" data-v="1" aria-label="' + escH(T('Voltar')) + '">' + px(IC.esq, 18) + '</button><button type="button" class="etVaga casa" data-vaga="0"></button>' + (o.unico ? '<p class="etSub">' + escH(T(o.sub || '')) + '</p>' : '<b class="etVs">X</b><button type="button" class="etVaga fora" data-vaga="1"></button>') + '</div>' +
          '<div class="etCorpo"><div class="etLista"><div class="etDivs"></div><div class="etLiga"></div><div class="etTimes"></div></div><div class="etMapa">' + (o.semMapa ? '<div class="etGrande"></div>' : '<div class="etMundo"><canvas width="' + MX * 3 + '" height="' + MY * 3 + '"></canvas>' + REG.map((q) => '<button type="button" class="etRot" data-r="' + q.k + '" style="left:' + (q.x / MX * 100).toFixed(1) + '%;top:' + (q.y / MY * 100).toFixed(1) + '%"' + (R[q.k].length ? '' : ' disabled') + '><span>' + escH(T(q.nome)).replace(' ', '<br>') + '</span></button>').join('') + '</div><div class="etPaises"></div>') + '</div></div></div>');
        const raiz = el.querySelector('.etTela'), $q = (s) => raiz.querySelector(s), lista = $q('.etLista'), mapa = $q('.etMapa'), corpo = $q('.etCorpo'), mundo = $q('.etMundo');
        const ini = acha(R, S.passo ? S.b || S.a : S.a); if (ini) Object.assign(S, ini); else if (!R[S.r].length) S.r = REG.find((q) => R[q.k] && R[q.k].length).k;

        function vagas() {
          for (const i of o.unico ? [0] : [0, 1]) {
            const e = $q('[data-vaga="' + i + '"]'), k = i ? S.b : S.a, vez = S.passo === i && !S.trava, rot = o.unico ? T(TX.seu) : T(i ? TX.fora : TX.casa) + ' · ' + T(i ? TX.adv : TX.seu), nome = k ? nomeT(k) : T(o.unico ? (o.titulo || TX.escSeu) : i ? TX.escFora : TX.escCasa);
            e.className = 'etVaga ' + (i ? 'fora' : 'casa') + (vez ? ' vez' : '') + (k && !vez ? ' cheia' : ''); e.setAttribute('aria-label', rot + ': ' + (k ? T(nome) : nome));
            e.innerHTML = (k ? '<img src="' + urlT(k) + '" alt="">' : '') + '<span><small>' + (o.unico ? '' : px(IC[i ? 'fora' : 'casa'], 11)) + escH(rot) + '</small><b>' + escH(k ? T(nome) : nome) + '</b></span>';
          }
        }
        function cartao(k) { const t = k === S.a && S.passo === 1, on = (S.passo ? S.b : S.a) === k; return '<button type="button" class="etK etTime' + (t ? ' off' : on ? ' on' : '') + '" data-k="' + escH(k) + '"' + (t ? ' disabled' : '') + '><img src="' + urlT(k) + '" alt=""><span><b>' + escH(T(nomeT(k))) + '</b><small>' + (t ? px(IC.casa, 11) + escH(T(TX.casa)) : est(k) + med(k) + (G().fora ? band(paisT(k)) : '')) + '</small></span></button>'; }
        const G = () => R[S.r][S.p], D = () => G().divs[S.d];
        function times() {
          if (!o.semMapa && !D().ord) { D().ord = true; D().times.forEach(forca); D().times.sort((a, b) => forca(b) - forca(a)); }   // ordena só a lista aberta: a força monta o elenco, e o nome dos jogadores depende da ordem em que os times são montados
          const dv = G().divs, n = D().times.length, e = $q('.etDivs'); e.hidden = dv.length < 2; e.style.display = dv.length < 2 ? 'none' : ''; e.innerHTML = dv.length < 2 ? '' : dv.map((x, i) => '<button type="button" class="etK' + (i === S.d ? ' on' : '') + '" data-d="' + i + '" aria-pressed="' + (i === S.d) + '">' + escH(T(x.n)) + '</button>').join('');
          $q('.etLiga').innerHTML = '<span>' + escH(T(D().liga)) + '</span><small>' + escH(sel ? (n === 1 ? T(TX.nS1) : Tf(TX.nS, n)) : n === 1 ? T(TX.nC1) : Tf(TX.nC, n)) + '</small>';
          const c = $q('.etTimes'); c.innerHTML = D().times.map(cartao).join(''); c.scrollTop = 0; const on = c.querySelector('.on'); if (on) c.scrollTop = Math.max(0, on.offsetTop - c.offsetTop - 56);
        }
        function regiao() {
          if (o.semMapa) { const k = S.passo ? S.a : null; $q('.etGrande').innerHTML = k ? '<small>' + px(IC.casa, 12) + escH(T(TX.casa)) + '</small><img src="' + urlT(k) + '" alt=""><b>' + escH(T(nomeT(k))) + '</b>' + est(k) + '<small>' + S1('media') + ' ' + med(k) + '</small>' : px(IC.casa, 96) + '<b>' + escH(T(TX.escCasa)) + '</b>'; return; }
          pinta($q('canvas'), S.r, R); for (const b of raiz.querySelectorAll('.etRot')) { b.classList.toggle('on', b.dataset.r === S.r); b.setAttribute('aria-pressed', b.dataset.r === S.r); }
          const ps = R[S.r], e = $q('.etPaises'); e.style.display = ps.length < 2 ? 'none' : ''; e.innerHTML = ps.length < 2 ? '' : ps.map((x, i) => '<button type="button" class="etK' + (i === S.p ? ' on' : '') + '" data-p="' + i + '" aria-pressed="' + (i === S.p) + '">' + (x.p ? band(x.p) : '') + '<span>' + escH(x.nome) + '</span></button>').join('');
        }
        function medida() { if (!mundo || !corpo.clientHeight) return; const z = Math.max(0.7, Math.min(2.5, (corpo.clientHeight - 62) / (MY * 3), (corpo.clientWidth - 300) / (MX * 3))), q = z >= 1 ? Math.floor(z * 4) / 4 : z; mundo.style.width = Math.round(MX * 3 * q) + 'px'; mundo.style.height = Math.round(MY * 3 * q) + 'px'; mapa.style.width = mundo.style.width; }
        const tudo = () => { corpo.classList.toggle('lado1', S.passo === 1); vagas(); regiao(); times(); };

        // o menu passa para o outro lado: as duas colunas deslizam de onde estavam
        function passar(n) {
          const L0 = [lista, mapa].map((e) => e.getBoundingClientRect().left); S.passo = n; const k = n ? S.b : S.a, q = k && acha(R, k); if (q) Object.assign(S, q); tudo(); if (parado() || !lista.animate) return;
          [lista, mapa].forEach((e, i) => { const dx = L0[i] - e.getBoundingClientRect().left; if (Math.abs(dx) > 2) e.animate([{ transform: 'translateX(' + dx + 'px)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' }); });
        }
        async function escolheu(k, b) {
          if (S.trava) return; S.trava = true; const n = S.passo; for (const x of raiz.querySelectorAll('.etTime.on')) x.classList.remove('on'); b.classList.add('ok');
          const v = $q('[data-vaga="' + n + '"]'), im = b.querySelector('img'), base = document.getElementById('raizJogo') || document.body;
          if (!parado() && im.animate) { const A = im.getBoundingClientRect(), Z = v.getBoundingClientRect(), B = base.getBoundingClientRect(), voa = im.cloneNode(), x1 = n ? Z.right - 42 : Z.left + 10; voa.className = 'etVoa'; voa.style.cssText = 'left:' + (A.left - B.left) + 'px;top:' + (A.top - B.top) + 'px;width:' + A.width + 'px;height:' + A.height + 'px'; base.appendChild(voa);
            try { voa.animate([{ transform: 'none' }, { transform: 'translate(' + ((x1 - A.left) / 2) + 'px,' + ((Z.top + 6 - A.top) / 2 - 24) + 'px) scale(1.35)' }, { transform: 'translate(' + (x1 - A.left) + 'px,' + (Z.top + 6 - A.top) + 'px) scale(.9)' }], { duration: 300, easing: 'ease-in-out', fill: 'forwards' }); await esperar(300); } finally { voa.remove(); } }
          if (!raiz.isConnected) return fim(null); if (n) S.b = k; else { S.a = k; if (S.b === k) S.b = null; } vagas(); v.classList.add('bate'); await esperar(parado() ? 120 : 280); if (!raiz.isConnected) return fim(null);
          if (o.unico || n) return fim({ a: S.a, b: S.b }); S.trava = false; passar(1);
        }
        let acabou = false; function fim(v) { if (acabou) return; acabou = true; window.removeEventListener('resize', medida); if (olho) olho.disconnect(); raiz.removeEventListener('click', toque); ok(v); }
        const foca = (s) => { const e = $q(s); if (e) try { e.focus({ preventScroll: true }); } catch (x) { /* nada */ } };   // o controle não perde o lugar quando os botões são refeitos
        function toque(e) {
          if (S.trava) return; const b = e.target.closest('button');
          if (mundo && mundo.contains(e.target)) { let r = e.target.closest('.etRot') && e.target.tagName === 'SPAN' ? b.dataset.r : null; if (!r && e.detail) { const q = mundo.getBoundingClientRect(); r = regiaoEm(Math.floor((e.clientX - q.left) / q.width * MX), Math.floor((e.clientY - q.top) / q.height * MY), R); } if (!r && b && b.dataset.r) r = b.dataset.r; if (r && R[r].length && r !== S.r) { clique(); Object.assign(S, { r, p: 0, d: 0 }); regiao(); times(); } return; }
          if (!b || b.disabled) return; const q = b.dataset;
          if (q.v) { clique(); if (S.passo && !o.unico) { S.b = null; passar(0); } else fim(null); } else if (q.vaga != null) { const n = +q.vaga; if (n === S.passo || (n && !S.a)) return; clique(); passar(n); } else if (q.p != null) { clique(); S.p = +q.p; S.d = 0; regiao(); times(); foca('.etPaises .on'); } else if (q.d != null) { clique(); S.d = +q.d; times(); foca('.etDivs .on'); } else if (q.k) { clique(); escolheu(q.k, b); }
        }
        raiz.addEventListener('click', toque); window.addEventListener('resize', medida); tudo(); medida(); const olho = typeof ResizeObserver === 'function' ? new ResizeObserver(medida) : null; if (olho) olho.observe(corpo);   // a barra do Safari e a margem da tela mudam a área sem avisar pelo resize
      });
    }
    const dois = (o) => abrir(o), um = async (o) => { const r = await abrir(Object.assign({}, o, { unico: true })); return r ? r.a : null; };

    // ================================================================ O FRENTE A FRENTE. o: { titulo, n (quantos times), meu (o seu sempre entra), regra (o nome da frase no TX, ou nada), ligas: [{ p, nome, times }], rivais: (k) => [{ p, nome, times }] }. Devolve o seu time ou null
    function frente(o) {
      return new Promise((ok) => {
        css(); const E = [{ L: o.ligas.filter((g) => g.times.length), l: 0, t: 0 }, { L: [], l: 0, t: 0 }], meu = () => E[0].L[E[0].l].times[E[0].t], dele = () => (E[1].L.length ? E[1].L[E[1].l].times[E[1].t] : null);
        const lado = (i) => '<div class="etLado' + (i ? ' dir' : '') + '" data-l="' + i + '"><h2>' + escH(T(i ? TX.pode : TX.seu)) + '</h2><div class="etLinha"><button type="button" class="pxBtn q" data-g="-1" aria-label="' + escH(S1('ant')) + '">' + px(IC.esq, 16) + '</button><div class="etNome"></div><button type="button" class="pxBtn q" data-g="1" aria-label="' + escH(S1('prox')) + '">' + px(IC.dir, 16) + '</button></div>' +
          '<div class="etPalco"><button type="button" class="pxBtn q" data-t="-1" aria-label="' + escH(S1('ant')) + '">' + px(IC.esq, 16) + '</button><div></div><button type="button" class="pxBtn q" data-t="1" aria-label="' + escH(S1('prox')) + '">' + px(IC.dir, 16) + '</button></div><div class="etTira"></div></div>';
        const el = K.tela('<div class="lvCaixa etTela etFrente">' + lado(0) + '<div class="etMeio"><button type="button" class="pxBtn" data-v="1">' + px(IC.esq, 14) + escH(T('Voltar')) + '</button><h1>' + escH(T(o.titulo)) + '</h1><div class="etForca"></div><p>' + escH(Tf(TX.nT, o.n || 0) + (o.meu ? ' ' + T(TX.entra) : '') + (o.regra ? ' ' + T(TX[o.regra]) : '')) + '</p><button type="button" class="pxBtn on" data-ok="1">' + escH(T(TX.comecar)) + '</button></div>' + lado(1) + '</div>'), raiz = el.querySelector('.etTela');
        // quem está do outro lado depende do seu time (ele entra na copa no lugar de alguém); o rival que estava na tela continua, se ainda estiver na copa
        function rivais() { const era = dele(), k = meu(); E[1].L = o.rivais(k).map((g) => Object.assign({}, g, { times: g.times.filter((x) => x !== k) })).filter((g) => g.times.length); E[1].l = E[1].t = 0; let i = -1, l = E[1].L.findIndex((g) => (i = g.times.indexOf(era)) >= 0); if (era && l >= 0) { E[1].l = l; E[1].t = i; } }
        function desenha(i, tira) {
          const e = raiz.querySelector('[data-l="' + i + '"]'), q = E[i], g = q.L[q.l]; if (!g) { e.style.visibility = 'hidden'; return; } e.style.visibility = ''; const k = g.times[q.t];
          e.querySelector('.etNome').innerHTML = (g.p ? band(g.p) : '') + '<span>' + escH(T(g.nome)) + '</span>'; for (const b of e.querySelectorAll('[data-g]')) b.style.display = q.L.length < 2 ? 'none' : '';
          e.querySelector('.etPalco > div').innerHTML = '<img class="troca" src="' + urlT(k) + '" alt=""><b>' + escH(T(nomeT(k))) + '</b>' + est(k); const c = e.querySelector('.etTira');
          if (tira) c.innerHTML = g.times.map((x, j) => '<button type="button" class="etK" data-j="' + j + '" aria-label="' + escH(T(nomeT(x))) + '"><img src="' + urlT(x) + '" alt=""></button>').join('');
          Array.from(c.children).forEach((b, j) => { b.classList.toggle('on', j === q.t); b.setAttribute('aria-pressed', j === q.t); }); c.scrollLeft = Math.max(0, q.t * 49 - c.clientWidth / 2 + 23);
        }
        function compara() {
          const A = forcaT(meu()), k = dele(), B = k ? forcaT(k) : null; raiz.querySelector('.etForca').innerHTML = [['media', 'geral'], ['gk', 'gk'], ['def', 'def'], ['mid', 'mid'], ['fwd', 'fwd']].map(([c, n]) => { const a = Math.round(A[c] * 10), b = B ? Math.round(B[c] * 10) : 0, barra = (v, m) => '<i><u' + (m ? ' class="m"' : '') + ' style="width:' + Math.max(4, Math.min(100, v)) + '%"></u></i>'; return '<span' + (a >= b ? ' class="m"' : '') + '>' + a + '</span>' + barra(a, a >= b) + '<em>' + S1(n) + '</em>' + barra(b, b >= a) + '<span' + (b >= a ? ' class="m"' : '') + '>' + (B ? b : '') + '</span>'; }).join('');
        }
        function muda(i, tira) { if (!i) rivais(); desenha(i, tira); if (!i) desenha(1, true); compara(); }
        function toque(e) {
          const b = e.target.closest('button'); if (!b) return; const q = b.dataset, l = b.closest('.etLado'), i = l ? +l.dataset.l : 0, s = E[i];
          if (q.v || q.ok) { clique(); raiz.removeEventListener('click', toque); return ok(q.ok ? meu() : null); } clique();
          if (q.g) { s.l = (s.l + +q.g + s.L.length) % s.L.length; s.t = 0; muda(i, true); } else if (q.t) { const n = s.L[s.l].times.length; s.t = (s.t + +q.t + n) % n; muda(i); } else if (q.j != null) { s.t = +q.j; muda(i); }
        }
        raiz.addEventListener('click', toque); muda(0, true);
      });
    }
    return { dois, um, frente, _t: { listas, acha, regiaoEm } };
  }

  window.FutebolJS.registrarFase({ id: 'escolhaTime', nome: 'A escolha dos times', nucleoMinimo: '9.6.3', iniciar: async () => {}, criar, _tx: TX, _mapa: MAPA });
})();
