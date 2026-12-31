/* =====================================================================================================================
   FUTEBOL JS · mundialClubes.js · (9.4.0, pedido do Herick) OS MUNDIAIS DE CLUBES: AS REGRAS
   ---------------------------------------------------------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'mundialClubes' }) só para o jogo saber baixar o arquivo; NÃO roda como fase e não desenha
     nada. Quem usa: mundo.js (a história e a carreira), livre.js pelo mundialLivre.js (a partida livre) e mestreMundial.js (o Mestre de Clube).
   - O PEDIDO: "Quero que faça os dois, que ele seja acessado em qualquer modo e que a lógica para chegar nele seja como a da vida real mesmo."
   - A COPA INTERCONTINENTAL ('ic'), todo ano, com os 6 campeões continentais (a regra de verdade, desde 2024):
       masculina: 1) o campeão da Ásia ou o da África (um ano cada) recebe o da Oceania; 2) quem passa visita o outro: a Copa África-Ásia-Pacífico;
         3) em dezembro, no Catar, o campeão da Libertadores e o da América do Norte: o Dérbi das Américas (dia 9); 4) os dois vencedores: a
         Copa dos Desafiantes (dia 12); 5) a FINAL (dia 16), contra o campeão da Liga dos Campeões, que entra direto nela.
       feminina: Ásia x Oceania, quem passa x África, e em janeiro, numa sede só, as semifinais (com as campeãs da Europa, da Libertadores e da
         América do Norte), o 3º lugar e a final. No ano do Mundial Feminino ela não acontece.
   - O MUNDIAL DE CLUBES ('mc'), de 4 em 4 anos:
       masculino (2025, 2029, 2033..., em junho): 32 clubes: Europa 12, América do Sul 6, Ásia, África e América do Norte 4 cada, Oceania 1 e 1 do
         país-sede. Entram os campeões continentais dos 4 anos anteriores; o resto das vagas é do RANKING desses 4 anos (3 pontos por vitória, 1
         por empate e 3 por fase alcançada na competição de cima de cada continente), com no máximo 2 clubes por país (campeão não conta no limite).
         8 grupos de 4 em turno único, os 2 primeiros às oitavas e jogo único até a final. Não tem disputa do 3º lugar.
       feminino (2028, 2032..., em janeiro): 19 clubes: Europa 6, América do Sul, América do Norte, Ásia e África 3 cada, Oceania 1. Os 6 últimos
         jogam a repescagem; 16 em 4 grupos de 4, quartas, semifinais e final.
   - OS CAMPEÕES: o da Libertadores e o da Liga dos Campeões vêm do save (o que aconteceu de verdade nele); os dos outros continentes são sorteados pela
     força, sempre os mesmos para cada ano e cada save. REAIS: os de 2025 e de 2026, que já aconteceram (em paródia).
   - O FORMATO da competição (C) é o das continentais do mundo.js: { tipo, cont, mund, ano, plano (uma letra por data), times, grupos, fases: [[{ c, f, gc,
     gf, pen, g }]], campeao }. As letras: a b d x f (a Intercontinental) · w v s f (a feminina) · e (a repescagem) · g o q s f (o Mundial).
   - DESEMPENHO: nada por quadro. Montar uma edição leva poucos milésimos de segundo.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const semDe = (t) => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rndDe = (s) => { let a = (s >>> 0) || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const embaralha = (L, r) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };

  // ============================================================================================ OS NOMES
  const NOME = { ic: X('Copa Intercontinental', 'Intercontinental Cup', 'Copa Intercontinental', 'Coppa Intercontinentale', 'Coupe intercontinentale'), mc: X('Mundial de Clubes', 'Club World Cup', 'Mundial de Clubes', 'Mondiale per Club', 'Coupe du monde des clubs') };
  const NOME_F = { ic: X('Copa Intercontinental Feminina', 'Women’s Intercontinental Cup', 'Copa Intercontinental Femenina', 'Coppa Intercontinentale Femminile', 'Coupe intercontinentale féminine'), mc: X('Mundial de Clubes Feminino', 'Women’s Club World Cup', 'Mundial de Clubes Femenino', 'Mondiale per Club Femminile', 'Coupe du monde féminine des clubs') };
  const CONT_NOME = { eu: X('Europa', 'Europe', 'Europa', 'Europa', 'Europe'), sa: X('América do Sul', 'South America', 'América del Sur', 'Sud America', 'Amérique du Sud'), na: X('América do Norte', 'North America', 'América del Norte', 'Nord America', 'Amérique du Nord'),
    as: X('Ásia', 'Asia', 'Asia', 'Asia', 'Asie'), af: X('África', 'Africa', 'África', 'Africa', 'Afrique'), oc: X('Oceania', 'Oceania', 'Oceanía', 'Oceania', 'Océanie') };
  const FASE = { a: X('Playoff África-Ásia-Pacífico', 'African-Asian-Pacific play-off', 'Repechaje África-Asia-Pacífico', 'Spareggio Africa-Asia-Pacifico', 'Barrage Afrique-Asie-Pacifique'), b: X('Copa África-Ásia-Pacífico', 'African-Asian-Pacific Cup', 'Copa África-Asia-Pacífico', 'Coppa Africa-Asia-Pacifico', 'Coupe Afrique-Asie-Pacifique'),
    d: X('Dérbi das Américas', 'Derby of the Americas', 'Derbi de las Américas', 'Derby delle Americhe', 'Derby des Amériques'), x: X('Copa dos Desafiantes', 'Challenger Cup', 'Copa de los Retadores', 'Coppa degli Sfidanti', 'Coupe des Challengers'), w: X('Primeira rodada', 'First round', 'Primera ronda', 'Primo turno', 'Premier tour'), v: X('Segunda rodada', 'Second round', 'Segunda ronda', 'Secondo turno', 'Deuxième tour'),
    e: X('Repescagem', 'Play-in round', 'Repechaje', 'Spareggio', 'Barrage'), t3: X('Disputa do 3º lugar', 'Third-place play-off', 'Tercer puesto', 'Finale per il 3º posto', 'Match pour la 3e place') };
  // como cada clube chegou ao Mundial
  const COMO = { camp: X('Campeão continental de {0}', 'Continental champions in {0}', 'Campeón continental de {0}', 'Campione continentale del {0}', 'Champion continental en {0}'), rank: X('Pelo ranking de 4 anos', 'Through the four-year ranking', 'Por el ranking de 4 años', 'Dal ranking di 4 anni', 'Par le classement sur 4 ans'), sede: X('Clube do país-sede', 'Host country club', 'Club del país anfitrión', 'Club del paese ospitante', 'Club du pays hôte') };

  // ============================================================================================ OS CALENDÁRIOS, AS VAGAS E O QUE JÁ ACONTECEU
  const ehAno = (ano, fem) => (((ano - (fem ? 2028 : 2029)) % 4) + 4) % 4 === 0;
  const proxAno = (ano, fem) => { while (!ehAno(ano, fem)) ano++; return ano; };
  const temInter = (ano, fem) => !(fem && ehAno(ano, true));             // no feminino, a edição tem o nome do ano em que ela é decidida (janeiro)
  const anosDe = (ano, fem) => (fem && ano === 2028 ? [2025, 2026, 2027] : [ano - 4, ano - 3, ano - 2, ano - 1]);   // os títulos que valem para um Mundial (o ano em que a final foi jogada)
  const VAGAS = { M: { eu: 12, sa: 6, as: 4, af: 4, na: 4, oc: 1 }, F: { eu: 6, sa: 3, na: 3, as: 3, af: 3, oc: 1 } }, ORDEM = ['eu', 'sa', 'na', 'as', 'af', 'oc'];
  const REAIS = {                                                        // o ano em que a final foi jogada: quem ganhou cada continente (em paródia)
    M: { eu: { 2025: 'capitale', 2026: 'capitale' }, sa: { 2025: 'urubu', 2026: 'periquito' }, as: { 2025: 'castelomar', 2026: 'castelomar' }, af: { 2025: 'piramides', 2026: 'amarelinhos' }, na: { 2025: 'cimenteiros', 2026: 'diabosmx' }, oc: { 2025: 'marinheiros', 2026: 'cavaleirosak' } },
    F: { eu: { 2025: 'gunners', 2026: 'blaugrana' }, sa: { 2025: 'timao', 2026: 'raposa' }, as: { 2025: 'grousw', 2026: 'terranatal' }, af: { 2025: 'quartel' }, na: { 2025: 'morcegosny', 2026: 'aguiascapital' }, oc: { 2025: 'marinheiros', 2026: 'marinheiros' } },
  };
  const SEDES = { M: ['BR', 'ES', 'EN', 'DE', 'FR', 'IT', 'AR', 'US', 'MX', 'SA', 'JP'], F: ['US', 'EN', 'ES', 'FR', 'BR', 'DE', 'JP', 'MX'] };   // quem tem estádios para receber
  const PLANO = { icM: ['a', 'b', 'd', 'x', 'f'], icF: ['w', 'v', 's', 'f'], mcM: ['g', 'g', 'g', 'o', 'q', 's', 'f'], mcF: ['e', 'g', 'g', 'g', 'q', 's', 'f'] };
  // os dias de cada data, contados do dia 1º de janeiro do ano da edição (meses de 30 dias)
  const DIAS = { icM: [236, 258, 338, 341, 345], icF: [-66, -14, 22, 26], mcM: [157, 161, 165, 169, 172, 176, 179], mcF: [4, 8, 12, 16, 20, 24, 28] };
  const HORAS = { icM: [21, 21, 16, 16, 16], icF: [16, 16, 16, 16], mcM: [16, 21, 19, 16, 21, 16, 16], mcF: [16, 19, 16, 19, 16, 19, 16] };
  const LETRAS = 'ABCDEFGH';

  // ============================================================================================ O MOTOR
  //   E = { TIME_DE, fem() , sem() (a semente do save), paisDe(k), confDe(pais), forca(k), placar(a, b), pen(a, b), rnd(),
  //         titulo(conf, ano): o campeão da Europa ou da América do Sul naquele ano (ou null), pontos(conf, ano): { clube: pontos } (ou null),
  //         clubes(conf): quem disputa o ranking daquele continente, liga(pais, ano): a ordem final do campeonato de lá (ou null) }
  function criar(E) {
    const G = () => (E.fem() ? 'F' : 'M'), rnd = () => (E.rnd ? E.rnd() : Math.random()), existe = (k) => !!(k && E.TIME_DE[k]);
    const confK = (k) => E.confDe(E.paisDe(k)), sorte = (tx) => rndDe(semDe(G() + '|' + (E.sem ? E.sem() : 0) + '|' + tx));
    let porConf = null; const clubesDe = (conf) => { if (!porConf) { porConf = {}; for (const k of Object.keys(E.TIME_DE)) { const t = E.TIME_DE[k]; if (t && t.convidado) (porConf[confK(k)] = porConf[confK(k)] || []).push(k); } } return porConf[conf] || []; };
    // o campeão de um continente no ano (o ano em que a final foi jogada)
    function campeao(conf, ano) {
      const real = (REAIS[G()][conf] || {})[ano];
      if (conf === 'eu' || conf === 'sa') { const k = E.titulo(conf, ano); if (existe(k)) return k; if (existe(real)) return real; if (!E.livre) return null; }   // (livre: a partida livre, sem save, sorteia todos)
      if (existe(real)) return real; const L = conf === 'eu' || conf === 'sa' ? E.clubes(conf).filter(existe) : clubesDe(conf); if (!L.length) return null;
      const r = sorte('camp|' + conf + '|' + ano), mx = Math.max(...L.map(E.forca)), P = L.map((k) => [k, Math.exp(2.2 * (E.forca(k) - mx))]); let q = r() * P.reduce((s, x) => s + x[1], 0);
      for (const [k, v] of P) { q -= v; if (q <= 0) return k; } return P[0][0];
    }
    // os pontos de um ano no ranking de um continente: os do save ou, para quem o save não viu, uma conta pela força (sempre a mesma)
    function pontosAno(conf, ano) {
      const P = E.pontos ? E.pontos(conf, ano) : null; if (P && Object.keys(P).length > 3) return P;
      const L = (conf === 'eu' || conf === 'sa' ? E.clubes(conf) : clubesDe(conf)).filter(existe).map((k) => [k, E.forca(k)]).sort((a, b) => b[1] - a[1]).slice(0, conf === 'eu' ? 30 : 24), o = {}; if (!L.length) return o;
      const r = sorte('rk|' + conf + '|' + ano), teto = L[0][1], piso = L[L.length - 1][1], c = campeao(conf, ano);
      for (const [k, f] of L) o[k] = Math.max(0, Math.round(3 + 17 * Math.pow((f - piso) / Math.max(0.4, teto - piso), 1.3) + (r() - 0.45) * 9)); if (c) o[c] = Math.max(o[c] || 0, 30 + Math.round(r() * 6)); return o;
    }
    // o ranking dos 4 anos: [[clube, pontos, [os pontos de cada ano]]], do melhor para o pior
    function ranking(conf, ano, tudo) {
      const Y = anosDe(ano, E.fem()).filter((y) => tudo || !E.passou || E.passou(conf, y)), S = {}; Y.forEach((y, i) => { const P = pontosAno(conf, y); for (const k in P) { if (!existe(k)) continue; (S[k] = S[k] || [k, 0, Y.map(() => 0)])[1] += P[k]; S[k][2][i] = P[k]; } });
      return Object.values(S).sort((a, b) => b[1] - a[1] || E.forca(b[0]) - E.forca(a[0]) || (a[0] < b[0] ? -1 : 1));
    }
    function sede(ano, comp) {
      const L = SEDES[G()]; if (comp === 'ic') { if (!E.fem()) return 'QA'; if (ano <= 2027) return ano === 2027 ? 'US' : 'EN'; const r = sorte('sedeIC|' + ano); return L[Math.floor(r() * L.length)]; }
      if (E.fem() && ano === 2028) return 'US'; const de = (y) => L[Math.floor(sorte('sede|' + y)() * L.length)], s = de(ano); return s === de(ano - 4) ? L[(L.indexOf(s) + 1) % L.length] : s;
    }
    // quem está classificado para o Mundial do ano: { sede, L: { conf: [{ k, como: 'camp' | 'rank' | 'sede', anos }] }, todos: [chaves] }. Com o ciclo no meio, só o que já se sabe: `parcial` devolve os
    //   campeões de verdade e quem estaria entrando pelo ranking hoje; tudo: a lista fechada, na hora de montar o torneio
    function classificados(ano, tudo, sedeF) {
      const fem = E.fem(), V = VAGAS[G()], Y = anosDe(ano, fem), L = {}, todos = [], sd = sedeF || sede(ano, 'mc');
      for (const conf of ORDEM) {
        const l = (L[conf] = []), porPais = {}, poe = (k, como, anos) => { l.push({ k, como, anos: anos || [] }); todos.push(k); const p = E.paisDe(k); porPais[p] = (porPais[p] | 0) + 1; };
        for (const y of Y) { if (!tudo && E.passou && !E.passou(conf, y)) continue; const k = campeao(conf, y); if (!k) continue; const ja = l.find((x) => x.k === k); if (ja) ja.anos.push(y); else if (l.length < V[conf]) poe(k, 'camp', [y]); else if (conf === 'oc') { l[0] = { k: E.forca(k) >= E.forca(l[0].k) ? k : l[0].k, como: 'camp', anos: E.forca(k) >= E.forca(l[0].k) ? [y] : l[0].anos }; todos[todos.length - 1] = l[0].k; } }
        for (const [k] of ranking(conf, ano, tudo)) { if (l.length >= V[conf]) break; if (todos.includes(k) || (porPais[E.paisDe(k)] | 0) >= 2) continue; poe(k, 'rank'); }
        for (const [k] of ranking(conf, ano, tudo)) { if (l.length >= V[conf]) break; if (!todos.includes(k)) poe(k, 'rank'); }   // (faltou gente de países diferentes: abre o limite)
      }
      if (!fem) {                                                        // a vaga do país-sede: o melhor de lá que ainda não está dentro
        const ord = (E.liga && E.liga(sd, ano - 1)) || clubesDe(E.confDe(sd)).concat(E.confDe(sd) === 'eu' || E.confDe(sd) === 'sa' ? E.clubes(E.confDe(sd)) : []).filter((k) => existe(k) && E.paisDe(k) === sd).sort((a, b) => E.forca(b) - E.forca(a)), k = ord.find((x) => existe(x) && !todos.includes(x)) || (ranking(E.confDe(sd), ano, tudo).find((x) => !todos.includes(x[0])) || [])[0]; L.sede = k ? [{ k, como: 'sede', anos: [] }] : []; if (k) todos.push(k);
      }
      return { ano, sede: sd, L, todos };
    }
    const comoChegou = (Q, k) => { for (const c in Q.L) { const x = Q.L[c].find((y) => y.k === k); if (x) return x; } return null; };
    const jogo = (c, f, o) => Object.assign({ c, f, gc: -1, gf: -1, pen: null }, o || {});

    // ---- A INTERCONTINENTAL. Os campeões do ano (masculina: o mesmo ano; feminina: o ano anterior ao da decisão)
    function novaInter(ano, extra) {                                     // extra: o clube que representa o continente dele (a partida livre)
      const fem = E.fem(), y = fem ? ano - 1 : ano, K = {}; for (const c of ORDEM) K[c] = c === 'sa' && E.passou && !E.passou('sa', y) ? null : campeao(c, y); if (extra && existe(extra)) K[confK(extra)] = extra;
      const C = { tipo: 'ic', cont: true, mund: 1, ano, fem: fem ? 1 : 0, plano: PLANO[fem ? 'icF' : 'icM'].slice(), times: Object.values(K).filter(Boolean), K, sede: sede(ano, 'ic'), sem: semDe('ic|' + ano + '|' + (E.sem ? E.sem() : 0)), grupos: null, fases: [], campeao: null };
      if (fem) C.fases.push([jogo(K.as, K.oc)]); else { const casa = ano % 2 ? 'af' : 'as'; C.seg = casa === 'as' ? 'af' : 'as'; C.fases.push([jogo(K[casa], K.oc)]); } return C;
    }
    // ---- O MUNDIAL
    function novoMundial(ano, extra, sedeF) {                                    // extra: um clube que tem que estar (a partida livre)
      const fem = E.fem(), Q = classificados(ano, true, sedeF), sem = semDe('mc|' + ano + '|' + (E.sem ? E.sem() : 0)), C = { tipo: 'mc', cont: true, mund: 1, ano, fem: fem ? 1 : 0, plano: PLANO[fem ? 'mcF' : 'mcM'].slice(), times: [], como: {}, sede: Q.sede, sem, grupos: null, fases: [], campeao: null };
      if (extra && existe(extra) && !Q.todos.includes(extra)) { const cf = confK(extra), l = Q.L[cf]; let i = l.length - 1; while (i > 0 && l[i].como === 'camp') i--; Q.todos[Q.todos.indexOf(l[i].k)] = extra; l[i] = { k: extra, como: 'rank', anos: [] }; }
      for (const c in Q.L) for (const x of Q.L[c]) C.como[x.k] = [c, x.como, x.anos]; C.times = Q.todos.slice().sort((a, b) => E.forca(b) - E.forca(a));
      const r = rndDe(sem);
      if (fem) {                                                          // as 6 da repescagem: a última vaga de cada continente (a da Oceania sempre)
        const P = ORDEM.map((c) => Q.L[c][Q.L[c].length - 1].k).sort((a, b) => E.forca(b) - E.forca(a)), alto = P.slice(0, 3), baixo = embaralha(P.slice(3), r); C.play = P; C.fases.push(alto.map((k, i) => jogo(k, baixo[i])));
      } else {
        const L = Q.L, pot = [L.eu.slice(0, 4).concat(L.sa.slice(0, 4)), L.eu.slice(4), L.sa.slice(4).concat(L.as.slice(0, 2), L.af.slice(0, 2), L.na.slice(0, 2)), L.as.slice(2).concat(L.af.slice(2), L.na.slice(2), L.oc, L.sede)].map((q) => q.map((x) => x.k)); sortear(C, pot, r);
      }
      return C;
    }
    // o sorteio: um de cada pote por grupo; do mesmo continente só dois da Europa; do mesmo país, ninguém (se um dia não couber, afrouxa a regra do país)
    function sortear(C, pot, r) {
      const n = pot[0].length; let melhor = null, menos = Infinity;
      for (let t = 0; t < 900 && menos > 0; t++) {
        const Gs = Array.from({ length: n }, () => []); let erros = 0;
        for (const P of pot) {
          const livres = embaralha([...Array(n).keys()], r), custo = (g, k) => { const c = confK(k), m = Gs[g].filter((x) => confK(x) === c).length; return (m >= (c === 'eu' ? 2 : 1) ? 1 : 0) + (Gs[g].some((x) => E.paisDe(x) === E.paisDe(k)) ? 1 : 0); };
          const F = embaralha(P, r).map((k) => [k, livres.filter((g) => !custo(g, k)).length]).sort((a, b) => a[1] - b[1]);
          for (const [k] of F) { let i = livres.findIndex((g) => !custo(g, k)); if (i < 0) { i = 0; erros += custo(livres[0], k); } Gs[livres[i]].push(k); livres.splice(i, 1); }
        }
        if (erros < menos) { menos = erros; melhor = Gs; }
      }
      C.grupos = melhor; for (const rod of [[[0, 3], [1, 2]], [[2, 0], [3, 1]], [[0, 1], [2, 3]]]) { const F = []; C.grupos.forEach((G0, gi) => { for (const [a, b] of rod) F.push(jogo(G0[a], G0[b], { g: gi })); }); C.fases.push(F); }
    }
    const venceu = (g) => (g.gc > g.gf ? g.c : g.gc < g.gf ? g.f : g.pen && g.pen[1] > g.pen[0] ? g.f : g.c), perdeu = (g) => (venceu(g) === g.c ? g.f : g.c), cod = (C, fi) => C.plano[fi] || 'f';
    function tabela(C, gi) {
      const L = C.grupos[gi].map((k) => ({ k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 })), de = (k) => L.find((x) => x.k === k);
      C.fases.forEach((F, fi) => { if (cod(C, fi) === 'g') for (const g of F) { if (g.g !== gi || g.gc < 0) continue; const A = de(g.c), B = de(g.f); A.j++; B.j++; A.gp += g.gc; A.gc += g.gf; B.gp += g.gf; B.gc += g.gc; if (g.gc > g.gf) { A.p += 3; A.v++; B.d++; } else if (g.gc < g.gf) { B.p += 3; B.v++; A.d++; } else { A.p++; B.p++; A.e++; B.e++; } } });
      return L.sort((x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || y.v - x.v || C.times.indexOf(x.k) - C.times.indexOf(y.k));
    }
    // a fase fi acabou: monta a próxima
    function proxima(C) {
      const nf = C.fases.length, F = C.fases[nf - 1], ult = cod(C, nf - 1), K = C.K; if (!F || C.campeao || F.some((g) => g.gc < 0)) return; const w = F.map(venceu);
      if (ult === 'f') { const g = F.find((x) => x.final) || F[0]; C.campeao = venceu(g); C.vice = perdeu(g); const t = F.find((x) => x.t3); if (t) C.terceiro = venceu(t); return; }
      if (ult === 'a') { C.fases.push([jogo(K[C.seg], w[0])]); return; }
      if ((ult === 'b' || ult === 'v') && !K.sa) { K.sa = campeao('sa', C.fem ? C.ano - 1 : C.ano) || clubesDe('sa').slice().sort((a, b) => E.forca(b) - E.forca(a))[0]; C.times.push(K.sa); }   // a Libertadores acaba no fim de novembro: só agora o campeão é conhecido
      if (ult === 'b') { C.fases.push([jogo(K.sa, K.na)]); C.wb = w[0]; return; }
      if (ult === 'd') { C.fases.push([jogo(w[0], C.wb)]); return; }
      if (ult === 'x') { C.fases.push([jogo(K.eu, w[0], { final: true })]); return; }
      if (ult === 'w') { C.fases.push([jogo(K.af, w[0])]); return; }
      if (ult === 'v') { C.fases.push(C.ano % 2 ? [jogo(K.eu, K.sa), jogo(K.na, w[0])] : [jogo(K.na, K.sa), jogo(K.eu, w[0])]); return; }
      if (ult === 'e') {                                                  // as 16: 4 potes pela força (as duas mais fortes da Europa em grupos diferentes)
        const L = C.times.filter((k) => !C.play.includes(k)).concat(w).sort((a, b) => E.forca(b) - E.forca(a)); C.eliminadas = F.map(perdeu); sortear(C, [0, 1, 2, 3].map((i) => L.slice(i * 4, i * 4 + 4)), rndDe(C.sem + 77)); return;
      }
      if (ult === 'g') {
        if (cod(C, nf) === 'g') return; const T = C.grupos.map((_, gi) => tabela(C, gi).map((x) => x.k)); C.class = T; const ch = []; for (let i = 0; i < T.length; i += 2) ch.push([T[i][0], T[i + 1][1]]); for (let i = 0; i < T.length; i += 2) ch.push([T[i + 1][0], T[i][1]]);
        C.fases.push(ch.map(([a, b]) => jogo(a, b))); return;            // 1º do A x 2º do B...; os dois de um grupo só se reencontram na final
      }
      if (w.length === 2) { C.fases.push([jogo(w[0], w[1], { final: true })].concat(C.tipo === 'ic' ? [jogo(perdeu(F[0]), perdeu(F[1]), { t3: 1 })] : [])); return; }   // (a semifinal: na Intercontinental feminina, também o 3º lugar)
      const P = []; for (let i = 0; i < w.length; i += 2) P.push(jogo(w[i], w[i + 1])); C.fases.push(P);
    }
    // fecha a fase fi: o nosso jogo com o resultado R = { gc, gf, pen } e os outros simulados. sem: o desconto do time sem o jogador
    function fechar(C, fi, nosso, R) {
      const F = C.fases[fi]; if (!F) return null; const grupo = cod(C, fi) === 'g', emCasa = 'abwv'.includes(cod(C, fi));
      for (const g of F) {
        if (g.gc >= 0) continue; const eu = nosso && R && (g.c === nosso || g.f === nosso);
        if (eu) { g.gc = R.gc; g.gf = R.gf; } else if (emCasa || rnd() < 0.5) { const p = E.placar(g.c, g.f); g.gc = p[0]; g.gf = p[1]; } else { const p = E.placar(g.f, g.c); g.gc = p[1]; g.gf = p[0]; }   // campo neutro: o mando do placar simulado é tirado na sorte
        if (!grupo && !eu && g.gc === g.gf && typeof window !== 'undefined' && window.Prorroga) window.Prorroga.jogo(g, rnd);   // (9.10.0) a prorrogação antes dos pênaltis
        if (!grupo && g.gc === g.gf) g.pen = (eu && R.pen) || E.pen(g.c, g.f);
      }
      if (fi === C.fases.length - 1) proxima(C); return C.campeao || null;
    }
    function atePrimeira(C, ate) { let n = 0; while (!C.campeao && n++ < 12) { const fi = C.fases.findIndex((F) => F.some((g) => g.gc < 0)); if (fi < 0 || (ate != null && fi >= ate)) break; fechar(C, fi); } return C; }   // simula o que falta (ou só as fases antes de `ate`)
    const jogoDe = (C, k) => { for (let fi = 0; fi < C.fases.length; fi++) { const g = C.fases[fi].find((x) => x.gc < 0 && (x.c === k || x.f === k)); if (g) return { fi, g }; } return null; };
    const vivo = (C, k) => { if (C.campeao || !C.times.includes(k)) return false; if (jogoDe(C, k)) return true; if (C.tipo === 'mc') return !C.grupos && !(C.play || []).includes(k); if (C.tipo === 'ic') { const jogou = C.fases.some((F) => F.some((g) => g.c === k || g.f === k)); return !jogou; } return false; };   // ainda pode jogar?
    // ---- os pontos de uma continental para o ranking: 3 por vitória, 1 por empate, 3 por fase do mata-mata alcançada
    function pontosDaCont(C, codF) {
      const o = {}, mais = (k, v) => { o[k] = (o[k] | 0) + v; }; C.fases.forEach((F, fi) => { const c = codF(C, fi); if (c[0] === 'p') return; for (const g of F) { if (g.gc < 0) continue; if (g.gc > g.gf) mais(g.c, 3); else if (g.gc < g.gf) mais(g.f, 3); else { mais(g.c, 1); mais(g.f, 1); } if (c[0] !== 'g' && c[1] !== '2') { mais(g.c, 3); mais(g.f, 3); } } }); if (C.campeao) mais(C.campeao, 3);
      return Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 24));
    }
    // ---- os estádios da sede: os dos clubes de lá, do mais forte para o mais fraco (a final no primeiro). modelo(k): o estádio de um clube. Devolve [{ k (o dono), m (o modelo) }]
    function estadios(p, modelo, liga) { const L = [], M = new Set(); for (const k of (liga && liga.length ? liga.slice() : clubesDe(E.confDe(p)).filter((x) => E.paisDe(x) === p)).sort((a, b) => E.forca(b) - E.forca(a))) { const m = modelo(k); if (m && !M.has(m)) { M.add(m); L.push({ k, m }); } if (L.length > 7) break; } return L; }
    function estadioDe(C, fi, g, L) { if (!L || !L.length) return null; if (g && g.final) return L[C.tipo === 'ic' && !C.fem ? Math.min(1, L.length - 1) : 0]; if (C.tipo === 'ic' && !C.fem) return L[0]; return L[semDe(C.sem + '|' + fi + '|' + (g ? g.c + g.f : '')) % L.length]; }   // (no Catar: os dois primeiros jogos num estádio e a final no maior)
    return { campeao, pontosAno, ranking, sede, classificados, comoChegou, novaInter, novoMundial, tabela, fechar, proxima, atePrimeira, jogoDe, vivo, venceu, perdeu, cod, pontosDaCont, estadios, estadioDe, confK, clubesDe, limpar: () => { porConf = null; } };
  }

  const API = { NOME, NOME_F, CONT_NOME, FASE, COMO, ehAno, proxAno, temInter, anosDe, VAGAS, ORDEM, REAIS, SEDES, PLANO, DIAS, HORAS, LETRAS, criar, semDe, rndDe, nomeDe: (c, fem) => (fem ? NOME_F : NOME)[c] };
  window.MundialClubes = API;
  window.FutebolJS = window.FutebolJS || {};
  window.FutebolJS.registrarFase && window.FutebolJS.registrarFase(Object.assign({ id: 'mundialClubes', nome: 'Os Mundiais de clubes', nucleoMinimo: '7.1', iniciar: async () => {} }, API));
})();
