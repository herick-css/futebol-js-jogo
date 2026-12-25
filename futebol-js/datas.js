/* =====================================================================
   FUTEBOL JS · datas.js · (8.11.0, pedido do Herick) O CALENDÁRIO DAS DATAS ESPECIAIS (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - O PEDIDO: "eventos em dias específicos na cidadezinha (...) natal, ano novo, páscoa, festa junina... Com as datas do jogo e não do aparelho." E, na cidade
     grande, os enfeites "para algum feriado específico do país".
   - Este arquivo só diz QUE FESTA É HOJE. Quem usa: bairroFestas.js e terreiro.js (o terreiro), festasVila.js (a cidadezinha), festasMetro.js (a cidade grande),
     contatos.js (o Zap Zap) e o cidade.js (a fala dos moradores).
   - O CALENDÁRIO DO JOGO tem meses de 30 dias (Calendario, no jogo.js). Por isso a virada do ano é na noite de 30 de dezembro e o Halloween, em 30 de outubro.
   - A PÁSCOA muda todo ano, como na vida real: a data de verdade daquele ano (a conta de Gauss) levada para o domingo do jogo mais perto. O carnaval sai dela.
   - atual(d, pais, dia)   a festa daquele dia do save: { id, noDia, falta, nome, ini, fim } ou null. noDia = é o próprio dia; falta = quantos dias para ele.
     doAno(d, pais, dia)   todas as do ano, em ordem. proxima(d, pais) a que vem depois de hoje.
     ehDia(d, id)          true se hoje é o dia daquela festa (natal, anonovo, pascoa...).
   Não salva nada e não roda por quadro (a conta do dia fica guardada).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NOME = {
    carnaval: X('Carnaval', 'Carnival', 'Carnaval', 'Carnevale', 'Carnaval'), pascoa: X('Páscoa', 'Easter', 'Pascua', 'Pasqua', 'Pâques'), namorados: X('Dia dos Namorados', 'Sweethearts’ Day', 'Día de los Enamorados', 'Festa degli innamorati', 'Fête des amoureux'),
    junina: X('Festa junina', 'June festival', 'Fiesta junina', 'Festa di giugno', 'Fête de juin'), criancas: X('Dia das Crianças', 'Children’s Day', 'Día del Niño', 'Festa dei bambini', 'Fête des enfants'), natal: X('Natal', 'Christmas', 'Navidad', 'Natale', 'Noël'),
    anonovo: X('Ano Novo', 'New Year', 'Año Nuevo', 'Capodanno', 'Nouvel An'), halloween: X('Halloween', 'Halloween', 'Halloween', 'Halloween', 'Halloween'), sanjuan: X('Noite de São João', 'Midsummer Night', 'Noche de San Juan', 'Notte di San Giovanni', 'Nuit de la Saint-Jean'),
    reis: X('Dia de Reis', 'Epiphany', 'Día de Reyes', 'Epifania', 'Épiphanie'), befana: X('Dia da Befana', 'Befana Day', 'Día de la Befana', 'La Befana', 'Fête de la Befana'), velas: X('Dia das Velinhas', 'Day of the Little Candles', 'Día de las Velitas', 'Giorno delle candeline', 'Jour des petites bougies'),
    fogueira: X('Noite das Fogueiras', 'Bonfire Night', 'Noche de las Hogueras', 'Notte dei falò', 'Nuit des feux de joie'), ferragosto: X('Ferragosto', 'Ferragosto', 'Ferragosto', 'Ferragosto', 'Ferragosto'), outubro: X('Festa de Outubro', 'October Fest', 'Fiesta de Octubre', 'Festa d’ottobre', 'Fête d’octobre'),
    patria: X('Festa nacional', 'National Day', 'Fiesta nacional', 'Festa nazionale', 'Fête nationale'), amigo: X('Dia do Amigo', 'Friend’s Day', 'Día del Amigo', 'Giorno dell’amico', 'Jour de l’amitié'),
  };
  const D = (mes, dia) => (mes - 1) * 30 + dia - 1;                        // o dia do ano (0 a 359) de uma data do calendário do jogo
  // as de data fixa: [id, mês e dia em que os enfeites sobem, mês e dia em que descem, [os dias da festa], os países (vazio = todos)]. A primeira que servir vence
  const FIXAS = [
    ['reis', [1, 4], [1, 7], [[1, 6]], ['ES']], ['befana', [1, 4], [1, 7], [[1, 6]], ['IT']],
    ['anonovo', [1, 1], [1, 3], [[1, 1]], null], ['anonovo', [12, 27], [12, 30], [[12, 30]], null],
    ['velas', [12, 5], [12, 8], [[12, 7]], ['CO']], ['natal', [12, 1], [12, 26], [[12, 25]], null],
    ['patria', [5, 22], [5, 27], [[5, 25]], ['AR']], ['patria', [7, 6], [7, 11], [[7, 9]], ['AR']], ['amigo', [7, 18], [7, 21], [[7, 20]], ['AR']], ['patria', [7, 16], [7, 22], [[7, 20]], ['CO']], ['patria', [9, 12], [9, 21], [[9, 18], [9, 19]], ['CL']], ['patria', [8, 2], [8, 8], [[8, 6]], ['BO']],
    ['patria', [10, 8], [10, 14], [[10, 12]], ['ES']], ['patria', [7, 10], [7, 16], [[7, 14]], ['FR']], ['outubro', [9, 16], [10, 2], [[9, 20], [10, 1]], ['DE']], ['patria', [10, 3], [10, 5], [[10, 3]], ['DE']], ['patria', [5, 29], [6, 4], [[6, 2]], ['IT']], ['ferragosto', [8, 11], [8, 17], [[8, 15]], ['IT']],
    ['sanjuan', [6, 20], [6, 26], [[6, 23], [6, 24]], ['ES', 'BO']], ['halloween', [10, 22], [10, 30], [[10, 30]], ['BR', 'EN', 'CL', 'CO', 'FR', 'DE']], ['fogueira', [11, 1], [11, 6], [[11, 5]], ['EN']],
    ['namorados', [6, 9], [6, 12], [[6, 12]], ['BR']], ['junina', [6, 1], [7, 30], [[6, 13], [6, 24], [6, 29]], ['BR']], ['patria', [9, 4], [9, 8], [[9, 7]], ['BR']], ['criancas', [10, 8], [10, 13], [[10, 12]], ['BR']],
  ].map(([id, a, b, L, P]) => ({ id, ini: D(a[0], a[1]), fim: D(b[0], b[1]), dias: L.map((q) => D(q[0], q[1])), P }));
  const COM_CARNAVAL = ['BR', 'BO', 'CO', 'IT', 'DE', 'ES'];
  // a Páscoa de verdade de um ano: { mes, dia } (a conta de Gauss, em Meeus)
  function gauss(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3), i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451), q = i + m - 7 * n + 114; return { mes: Math.floor(q / 31), dia: q % 31 + 1 }; }
  const diaSem = (dia) => ((dia - 1) % 7 + 7) % 7;                         // 0 = segunda (o dia 1 do save), 6 = domingo, como no cidade.js
  function pascoa(ano, jan1) { const g = gauss(ano), y = D(g.mes, Math.min(30, g.dia)); let m = y, bd = 99; for (let k = -3; k <= 3; k++) if (diaSem(jan1 + y + k) === 6 && Math.abs(k) < bd) { bd = Math.abs(k); m = y + k; } return m; }

  const guarda = {};
  function doAno(d, pais, dia) {
    pais = pais || 'BR'; const C = Calendario.data(d, dia), k = C.ano + '|' + C.jan1 + '|' + pais; if (guarda.k === k) return guarda.L;
    const L = FIXAS.filter((q) => !q.P || q.P.includes(pais)).map((q) => ({ id: q.id, ini: q.ini, fim: q.fim, dias: q.dias })), p = pascoa(C.ano, C.jan1);
    L.unshift({ id: 'pascoa', ini: p - 9, fim: p + 1, dias: [p] }); if (COM_CARNAVAL.includes(pais)) L.unshift({ id: 'carnaval', ini: p - 52, fim: p - 46, dias: [p - 50, p - 49, p - 48, p - 47] });
    guarda.k = k; guarda.L = L; return L;
  }
  function atual(d, pais, dia) {
    if (!d || typeof Calendario === 'undefined') return null; const C = Calendario.data(d, dia), y = C.doAno;
    for (const q of doAno(d, pais, dia)) if (y >= q.ini && y <= q.fim) { const noDia = q.dias.includes(y), r = q.dias.filter((n) => n >= y); return { id: q.id, nome: NOME[q.id], noDia, falta: r.length ? r[0] - y : -1, ini: q.ini, fim: q.fim, dias: q.dias, y, ano: C.ano, jan1: C.jan1 }; }
    return null;
  }
  const ehDia = (d, id, pais, dia) => { const q = atual(d, pais, dia); return !!(q && q.id === id && q.noDia); };
  function proxima(d, pais) { const C = Calendario.data(d), L = doAno(d, pais); let m = null; for (const q of L) for (const n of q.dias) { const f = n >= C.doAno ? n - C.doAno : n + 360 - C.doAno; if (!m || f < m.falta) m = { id: q.id, nome: NOME[q.id], falta: f, dia: (d.dia || 1) + f }; } return m; }

  const mod = { id: 'datas', nome: 'O calendário das datas especiais', nucleoMinimo: '8.9.0', iniciar: async () => {}, atual, doAno, ehDia, proxima, pascoa, diaSem, NOME, D };
  window.FutebolJS = window.FutebolJS || {}; window.FutebolJS._datas = mod; if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(mod);
})();
