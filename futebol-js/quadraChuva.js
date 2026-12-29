/* =====================================================================
   FUTEBOL JS · quadraChuva.js · (9.6.2, pedido do Herick) CHOVEU: O FUTSAL É CANCELADO E REMARCADO (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - O PEDIDO: "Quando estiver chovendo, quero que o futsal seja cancelado no modo história ou carreira, ele é remarcado para um outro dia/horário que não conflite com a agenda do personagem
     (não pode conflitar com encontros, cenas, outros jogos, trabalho...)"
   - VALE para os dois jogos da quadra da cidadezinha, que é aberta: a pelada do Biel (terça e quinta, cidade.js) e o Torneio de Futsal (torneios.js, que pede a data nova daqui). A quadra da
     escola e as da cidade grande não entram: lá não existe esse jogo marcado.
   - QUANDO: se está chovendo de uma hora e meia antes até meia hora depois do horário. Quem já está jogando termina o jogo.
   - A DATA NOVA (escolher): do dia seguinte em diante, a primeira em que a janela do jogo não encosta em nada: o turno de trabalho (e o sono depois do turno da noite), os encontros e as cenas
     marcadas (outroEncontro), os jogos da Série B, da várzea e dos torneios (janelasDePartida), o racha do João e o futsal da semana. Primeiro ela também foge do treino da turma, da pelada da
     várzea e das festas do calendário; se em sete dias não couber, esses três deixam de contar. Se chover de novo no dia novo, remarca outra vez.
   - DEPOIS DE MARCADA, a data entra nas janelas de jogo da cidade: quem convidar para um encontro escolhe outro horário. Se sair uma tabela nova com jogo em cima dela, o futsal muda outra vez (conferirDatas).
   - QUEM VAI JUNTO: a Lúcia e o Cadu, se estavam combinados, mudam para o dia novo (no fim de semana eles não jogam: ficam para a próxima terça ou quinta). Quem já saiu para a quadra volta andando.
     O Biel, os times e a torcida vão embora a pé.
   - NA QUADRA: com a chuva o piso fica cheio de poças (um desenho só), e no dia do cancelamento elas continuam lá; o portão mostra "Quadra alagada" e diz a data nova.
   - SALVA dados.futsal.extras = [{ dia, hora, de, vezes, avisou }] e dados.futsal.cancelDia. DESEMPENHO: duas contas por segundo; a procura só roda na hora de remarcar. Teste: _fns.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const t = (k, ...a) => { let s = T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
  const TX = {
    chuva: [X('{0}, choveu e a quadra alagou. Hoje não tem futsal.', '{0}, it rained and the court is flooded. No futsal today.', '{0}, llovió y la cancha se inundó. Hoy no hay futsal.', '{0}, ha piovuto e il campo è allagato. Oggi niente calcetto.', '{0}, il a plu et le terrain est inondé. Pas de futsal aujourd’hui.'),
      X('Olha essa chuva, {0}! A quadra virou piscina. O futsal de hoje tá cancelado.', 'Look at this rain, {0}! The court is a swimming pool. Today’s futsal is off.', '¡Mira esta lluvia, {0}! La cancha es una piscina. El futsal de hoy se cancela.', 'Guarda che pioggia, {0}! Il campo è una piscina. Il calcetto di oggi è annullato.', 'Regarde cette pluie, {0} ! Le terrain est une piscine. Le futsal d’aujourd’hui est annulé.'),
      X('Com essa chuva não dá, {0}. O piso tá um sabão e alguém ia se machucar.', 'Not in this rain, {0}. The floor is like soap and someone would get hurt.', 'Con esta lluvia no se puede, {0}. El piso está como jabón y alguien se iba a lastimar.', 'Con questa pioggia non si può, {0}. Il pavimento è una saponetta e qualcuno si farebbe male.', 'Pas avec cette pluie, {0}. Le sol est une savonnette et quelqu’un se blesserait.')],
    nova: X('Remarquei pra {0}, dia {1}, às {2}. Te espero no portão!', 'I moved it to {0}, day {1}, at {2}. See you at the gate!', 'Lo pasé para el {0}, día {1}, a las {2}. ¡Te espero en la puerta!', 'L’ho spostato a {0}, giorno {1}, alle {2}. Ti aspetto al cancello!', 'Je l’ai reporté à {0}, jour {1}, à {2}. Je t’attends au portail !'),
    junto: X('Já combinei com quem ia com você: {0}.', 'I already told who was coming with you: {0}.', 'Ya avisé a quien iba contigo: {0}.', 'Ho già avvisato chi veniva con te: {0}.', 'J’ai déjà prévenu qui venait avec toi : {0}.'),
    hoje: X('Hoje tem o futsal que a chuva adiou! Às {0}, na quadra.', 'The rained-out futsal is today! At {0}, on the court.', '¡Hoy se juega el futsal que aplazó la lluvia! A las {0}, en la cancha.', 'Oggi si gioca il calcetto rinviato per pioggia! Alle {0}, al campo.', 'Le futsal reporté à cause de la pluie, c’est aujourd’hui ! À {0}, sur le terrain.'),
    volta: X('Hoje o céu ajudou, {0}! Bora tirar o atraso?', 'The sky is on our side today, {0}! Shall we make up for it?', '¡Hoy el cielo ayudó, {0}! ¿Recuperamos el partido?', 'Oggi il cielo ci aiuta, {0}! Recuperiamo la partita?', 'Le ciel est avec nous aujourd’hui, {0} ! On rattrape le match ?'),
    muda: X('Surgiu outro jogo em cima do futsal que a gente tinha remarcado.', 'Another game came up on top of the futsal we had rescheduled.', 'Salió otro partido encima del futsal que habíamos reprogramado.', 'È uscita un’altra partita sopra il calcetto che avevamo spostato.', 'Un autre match tombe en même temps que le futsal qu’on avait reporté.'),
    ok: X('Fechado, eu venho!', 'Deal, I’ll be here!', '¡Hecho, vengo!', 'Affare fatto, ci sono!', 'Marché conclu, je viens !'),
    alaga: X('Quadra alagada', 'Flooded court', 'Cancha inundada', 'Campo allagato', 'Terrain inondé'),
    placa: X('Futsal adiado por causa da chuva. Novo dia: {0}, dia {1}, às {2}.', 'Futsal postponed because of the rain. New date: {0}, day {1}, at {2}.', 'Futsal aplazado por la lluvia. Nuevo día: {0}, día {1}, a las {2}.', 'Calcetto rinviato per la pioggia. Nuova data: {0}, giorno {1}, alle {2}.', 'Futsal reporté à cause de la pluie. Nouvelle date : {0}, jour {1}, à {2}.'),
    placaT: X('Rodada adiada por causa da chuva. Novo dia: {0}, dia {1}, às {2}.', 'Round postponed because of the rain. New date: {0}, day {1}, at {2}.', 'Fecha aplazada por la lluvia. Nuevo día: {0}, día {1}, a las {2}.', 'Giornata rinviata per la pioggia. Nuova data: {0}, giorno {1}, alle {2}.', 'Journée reportée à cause de la pluie. Nouvelle date : {0}, jour {1}, à {2}.'),
    torneio: X('A chuva alagou a quadra: a rodada de hoje foi adiada.', 'The rain flooded the court: today’s round has been postponed.', 'La lluvia inundó la cancha: la fecha de hoy fue aplazada.', 'La pioggia ha allagato il campo: la giornata di oggi è rinviata.', 'La pluie a inondé le terrain : la journée d’aujourd’hui est reportée.'),
    torneio2: X('O nosso jogo contra {0} ficou pra {1}, dia {2}, às {3}.', 'Our game against {0} is now on {1}, day {2}, at {3}.', 'Nuestro partido contra {0} quedó para el {1}, día {2}, a las {3}.', 'La nostra partita contro {0} è spostata a {1}, giorno {2}, alle {3}.', 'Notre match contre {0} est reporté à {1}, jour {2}, à {3}.'),
  };
  const DIAS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'], ACORDA = { mercado: 7, pizzaria: 9 };

  function criar(api) {
    const S = api.S, dd = () => S().dados, F = () => api.fsal(), M = { t: 0, tD: 5, lendo: false }, ds = (dia) => ((dia - 1) % 7 + 7) % 7, bate = (a0, a1, b0, b1) => a0 < b1 && a1 > b0;
    const gravar = () => { try { api.gravar(dd().ponto || 'chegada'); } catch (e) { /* sem espaço */ } }, extras = () => F().extras || (F().extras = []);
    const chovendo = () => { const C = S().clima; return !!C && !api.longeAgora() && (C.estado === 'chuva' || C.chuva > 0.35); };

    // ================================================================ A AGENDA: 2 = tem compromisso · 1 = só um treino, uma pelada ou uma festa · 0 = livre
    function ocupacao(dia, h0, h1, o) {
      const s = S(), e = api.empregoEscolhido(), hf = api.horaDoFutebol(), q = ds(dia);
      if (e) {                                                            // o trabalho: o turno do dia, o da véspera que passa da meia-noite e a manhã de quem trabalhou à noite
        const [t0, t1] = api.turnoDe(e), D = api.diasDoEmprego(e);
        if (D.includes(q) && bate(h0, h1, t0 - 0.75, t1 + 0.5)) return 2;
        if (D.includes(ds(dia - 1)) && ACORDA[e] && h0 < ACORDA[e] + 0.25) return 2;
      }
      if (api.partidaConflita(dia, h0, h1) || api.outroEncontro(dia, h0, h1, null)) return 2;
      const A = api.fut().agenda; if ((api.fut().convidado && (q === 0 || q === 2) && bate(h0, h1, hf - 0.5, hf + 1.5)) || (A && A.dia === dia && !A.feito && bate(h0, h1, A.hora - 0.5, A.hora + 1.5))) return 2;   // o racha do João
      if (extras().some((E) => E.dia === dia)) return 2;
      if (!o.torneio && (q === 1 || q === 3)) return 2;                    // a pelada não cai no dia da pelada; o torneio pode (a turma do Biel dá a vez)
      for (const id of ['sin', 'fut']) { const H = s.torneios && s.torneios.horaDoCampo ? s.torneios.horaDoCampo(id, dia) : null; if (H != null && (id === 'fut' || o.torneio) && bate(h0, h1, H - 2.5, H + 2.5)) return 2; }   // a quadra já tem dono
      let leve = !o.torneio && q > 4 ? 1 : 0;
      try { const J = api.janelaTurma(dia); if (J && bate(h0, h1, J[0], J[1])) leve = 1; } catch (er) { /* sem a turma */ }
      try { const P = s.varzea && s.varzea.peladaNoDia ? s.varzea.peladaNoDia(dia) : null; if (P && bate(h0, h1, P[0], P[1])) leve = 1; } catch (er) { /* sem a pelada */ }
      try { const DT = window.FutebolJS._datas, f = DT && DT.atual(dd(), 'BR', dia); if (f && f.noDia) leve = 1; } catch (er) { /* sem o calendário */ }
      return leve;
    }
    // o: { torneio, desde (o primeiro dia; padrão amanhã), ate (o dia em que já não serve), evita: { dia: 1 } }. Devolve { dia, hora } ou null
    function escolher(o) {
      o = o || {}; const hoje = dd().dia || 1, de = Math.max(hoje + 1, o.desde || 0), hf = api.horaDoFutebol(), HS = [hf, 18, 17, 19, 16, 15, 14, 10, 11, 20].filter((h, i, L) => h >= 9 && h <= 20 && L.indexOf(h) === i), antes = o.torneio ? 1 : 0.75, depois = o.torneio ? 1.75 : 1.5;
      for (const [leve, dias] of [[0, 7], [1, 7], [0, 45], [1, 45]]) for (let k = 0; k < dias; k++) {
        const dia = de + k; if (o.ate && dia >= o.ate) break; if (o.evita && o.evita[dia]) continue;
        for (const h of HS) if (ocupacao(dia, h - antes, h + depois, o) <= leve) return { dia, hora: h };
      }
      return null;
    }

    // ================================================================ A PELADA DO BIEL
    // a hora do futsal num dia: o dia novo vale; o dia da chuva, não. undefined = o de sempre (cidade.js)
    function horaNoDia(dia) {
      const E = extras().find((q) => q.dia === dia); if (E) return E.hora; if (F().cancelDia === dia) return null;
      const H = S().torneios && S().torneios.horaDoCampo ? S().torneios.horaDoCampo('fut', dia) : null; if (H != null && Math.abs(H - api.horaDoFutebol()) < 2.6) return null;   // a rodada adiada do torneio ocupa a quadra
      return undefined;
    }
    let semMinhas = false;                                                  // (a conferência das datas olha os outros jogos sem contar os daqui)
    const janelas = (dia) => (semMinhas ? [] : dd().futsal && dd().futsal.extras || []).filter((E) => E.dia === dia).map((E) => [E.hora - 1, E.hora + 1.75]);
    // saiu uma tabela nova (o torneio, a várzea, a Série B) com jogo em cima de um dia já remarcado: o futsal muda de novo
    function conferirDatas() {
      const hoje = dd().dia || 1; for (const E of extras()) { if (E.dia <= hoje) continue; semMinhas = true; let b = false; try { b = api.partidaConflita(E.dia, E.hora - 0.75, E.hora + 1.5); } finally { semMinhas = false; } if (!b) continue;
        const N = escolher({}); if (!N) continue; E.dia = N.dia; E.hora = N.hora; E.avisou = 0; gravar(); M.lendo = true; api.mensagemCelular('Biel', T(TX.muda), t(TX.nova, T(DIAS[ds(N.dia)]), N.dia, api.fmtHora(N.hora))).then(() => { M.lendo = false; }); return; }
    }
    // cancela o de hoje e marca o novo. cara = ele está na frente do Biel (sem mensagem)
    async function cancelar(cara) {
      const f = F(), d = dd(), hoje = d.dia || 1, nome = api.nomeJog(), i = extras().findIndex((E) => E.dia === hoje), vezes = i >= 0 ? extras().splice(i, 1)[0].vezes + 1 : 1; f.cancelDia = hoje;
      let corte = false; try { corte = api.Amizade.estado('biel') === 'corte'; } catch (e) { corte = false; }
      if (S().missao && S().missao === api.missaoFutsal()) { S().missao = ''; api.recolherMissao(); if (!(S().torneios && S().torneios.missao())) api.definirMarca(null); }
      if (!f.convidado || corte) { gravar(); return null; }                 // ainda não é da turma (ou brigou com ele): ninguém avisa
      const N = escolher({}); if (!N) { gravar(); return null; } extras().push({ dia: N.dia, hora: N.hora, de: hoje, vezes, avisou: 0 });
      const L = []; try { if (api.mudarJogoLucia(N)) L.push('Lúcia'); } catch (e) { console.warn('[Chuva] Lúcia:', e); } try { if (S().caduMod && S().caduMod.mudarJogo && S().caduMod.mudarJogo('futsal', N)) L.push('Cadu'); } catch (e) { console.warn('[Chuva] Cadu:', e); }
      gravar(); f.chuvas = (f.chuvas | 0) + 1; const a = t(TX.chuva[(f.chuvas - 1) % TX.chuva.length], nome), b = t(TX.nova, T(DIAS[ds(N.dia)]), N.dia, api.fmtHora(N.hora)), c = L.length ? t(TX.junto, L.map((q) => T(q)).join(', ')) : '';
      if (cara) { await api.fala('biel', a); await api.fala('biel', b); if (c) await api.fala('biel', c); await api.fala('jog', t(TX.ok)); }
      else await api.mensagemCelular('Biel', a, [b, c].filter(Boolean).join(' '));
      return N;
    }

    function tick(dt) {
      const s = S(); if (!s || !s.dados || (M.t -= dt) > 0) return; M.t = 0.5; if (api.longeAgora() || s.naPartida || M.lendo || !s.dados.futsal) return;
      const d = s.dados, f = F(), hoje = d.dia || 1; if (!s.dentro) pocas(!!(s.clima && (s.clima.molhado || (f.cancelDia === hoje && s.clima.estado !== 'neve')))); if (f.extras && f.extras.length && f.extras.some((E) => E.dia < hoje)) f.extras = f.extras.filter((E) => E.dia >= hoje);
      if (s.modo !== 'livre' || s.ligando || (s.torneios && s.torneios._M && s.torneios._M.cena)) return;
      if (f.extras && f.extras.length && (M.tD -= 0.5) <= 0) { M.tD = 10; conferirDatas(); if (M.lendo) return; }
      const h = api.horaFutsalHoje(); if (h == null || f.jogouDia === hoje) return;
      if (chovendo() && d.hora >= h - 1.5 && d.hora < h + 0.5) { M.lendo = true; cancelar(false).catch((e) => console.warn('[Chuva] futsal:', e)).then(() => { M.lendo = false; }); return; }
      const E = extras().find((q) => q.dia === hoje); if (E && !E.avisou && d.hora >= 7 && d.hora < h - 0.5) { E.avisou = 1; M.lendo = true; Promise.resolve(api.mensagemCelular('Biel', t(TX.hoje, api.fmtHora(E.hora)))).then(() => { M.lendo = false; api.mostrarAgendaFutsal(); gravar(); }); }
    }
    // as poças na quadra enquanto ela está molhada e no dia em que o jogo foi cancelado: quadradinhos de água, uma malha só
    let poca = null, pocaDe = null;
    function pocas(on) {
      const g = api.grupoCidade(); if (!g) return; if (poca && pocaDe !== g) poca = null; if (!on) { if (poca) poca.visible = false; return; }
      if (!poca) {
        const r = api.FUTSAL, V = [], C = []; let q = 962; const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, cel = 0.3, visto = {};
        for (let i = 0; i < 15; i++) { const cx = r.x0 + 1.6 + rnd() * (r.x1 - r.x0 - 3.2), cz = r.z0 + 1.6 + rnd() * (r.z1 - r.z0 - 3.2), R = 0.5 + rnd() * 1.3; for (let a = -R; a <= R; a += cel) for (let b = -R; b <= R; b += cel) {
          const d = Math.hypot(a * 0.75, b) / R; if (d > 0.62 + rnd() * 0.36) continue; const ix = Math.round((cx + a) / cel), iz = Math.round((cz + b) / cel); if (visto[ix + ',' + iz]) continue; visto[ix + ',' + iz] = 1;
          const x0 = ix * cel, z0 = iz * cel, x1 = x0 + cel, z1 = z0 + cel, c = d < 0.4 ? [0.5, 0.62, 0.74] : [0.38, 0.49, 0.61]; V.push(x0, 0, z0, x0, 0, z1, x1, 0, z1, x0, 0, z0, x1, 0, z1, x1, 0, z0); for (let k = 0; k < 6; k++) C.push(...c); } }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
        poca = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); poca.position.y = api.altura((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2) + 0.03; poca.name = 'pocasQuadra'; g.add(poca); pocaDe = g;
      }
      poca.visible = true;
    }
    // o portão no dia da chuva
    function alvos(v) {
      const s = S(); if (s.dentro || !s.dados.futsal || api.longeAgora()) return; const hoje = s.dados.dia || 1, L = [], r = api.FUTSAL, E = extras().find((q) => q.de === hoje);
      const R = s.torneios && s.torneios.adiadaHoje ? s.torneios.adiadaHoje('fut') : null; if (R) L.push(t(TX.placaT, T(DIAS[ds(R.dia)]), R.dia, api.fmtHora(R.hora))); if (F().cancelDia === hoje && E) L.push(t(TX.placa, T(DIAS[ds(E.dia)]), E.dia, api.fmtHora(E.hora)));
      if (!L.length) return; v.push({ x: -39, z: r.z0 - 1.0, r: 2.2, txt: T(TX.alaga), y: 2.6, fn: async () => { const tx = L.join('\n'); api.aviso(tx); api.esperar(5000).then(() => { const e = document.getElementById('cdAviso'); if (S() && e && e.textContent === tx) api.aviso(''); }); } });
    }
    // o que o torneios.js diz no celular quando adia a rodada
    const textoTorneio = (adv, N) => [T(TX.torneio), t(TX.torneio2, adv, T(DIAS[ds(N.dia)]), N.dia, api.fmtHora(N.hora))];
    const saudacao = () => (extras().some((E) => E.dia === (dd().dia || 1)) ? t(TX.volta, api.nomeJog()) : '');
    return { tick, alvos, chovendo, escolher, horaNoDia, janelas, cancelar, textoTorneio, saudacao, _M: M, _fns: { ocupacao, extras } };
  }

  window.FutebolJS.registrarFase({ id: 'quadraChuva', nome: 'O futsal e a chuva', nucleoMinimo: '9.6.2', iniciar: async () => {}, criar, _tx: TX });
})();
