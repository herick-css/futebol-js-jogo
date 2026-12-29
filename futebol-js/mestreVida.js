/* =====================================================================================================================
   FUTEBOL JS · mestreVida.js · (8.5.0, pedido do Herick) MESTRE DE CLUBE: A VIDA DO ELENCO (as regras, sem desenho)
   ---------------------------------------------------------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'mestreVida' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: mestre.js
     (liga os ganchos no mestreNucleo.js), mestreImprensa.js (os fatos do jogo), mestreHistorias.js e as telas.
   - O PEDIDO: "se a gente deixar um jogador bom no banco, eles cobrarem a gente (...) um jogador acabou de voltar da lesão, aí nós temos um tempo
     determinado para colocar ele".
   - O PAPEL (papel): 2 titular, 1 disputa a vaga, 0 compõe o elenco. Vale o que foi prometido (j.pl) ou, sem promessa, o lugar dele entre os da
     posição. Cada papel tem uma paciência em JOGOS SEGUIDOS SEM ENTRAR (j.sb), que muda com o jeito de cada um. Acabou a paciência, ele cobra: na
     sala (cobra1), na imprensa (cobra2) e com o empresário do lado (cobra3).
   - A VOLTA DE LESÃO: quem volta tem ritmo de jogo (j.rt, 0 a 100) e um limite de minutos (j.lim: 30, 45 ou 60) que sobe com as semanas, com o
     fisioterapeuta e com os minutos em campo. Passar muito do limite pode machucar de novo; esperar demais depois de inteiro também dá conversa.
   - OS FATOS DO JOGO (S.fx): quem ficou no banco e era melhor, quem estreou, virada, gol no fim, expulsão, goleiro mal, atacante em jejum, plano que
     não encaixou... É daqui que a imprensa pergunta: nada é inventado.
   - O CLÁSSICO (S.riv): um rival por divisão; o humor da torcida mexe 60% mais nesse jogo.
   - AS PROMESSAS (S.prom): o que você disse na frente das câmeras volta como pergunta, cumprido ou não.
   - AS METAS DE MARCA (S.miss): vencer, marcar, não sofrer gol ou usar um jogador, com prazo em jogos e prêmio.
   - O AUXILIAR (conselhos): antes do jogo ele aponta até 3 coisas (cansado, limite médico, reserva melhor, plano), e um toque resolve. S.ar é a
     relação com ele.
   - SALVA dentro do clube: j.pl, j.sb, j.cb, j.cbs, j.rt, j.lim, j.sg, j.est, S.fx, S.riv, S.prom, S.miss, S.imp, S.ar. Contas leves, uma vez por semana.
   - (8.15.0) A cena da alta médica passa no máximo a cada 5 semanas; no resto, o recado do médico.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let M = null; const S = () => M.S;
  const TX = {
    papel: X('Papel no elenco', 'Squad role', 'Rol en el plantel', 'Ruolo in rosa', 'Rôle dans l’effectif'), p0: X('Compor', 'Depth', 'Recambio', 'Riserva', 'Complément'), p1: X('Disputar', 'Rotation', 'Rotación', 'Rotazione', 'Rotation'), p2: X('Titular ', 'Starter', 'Titular', 'Titolare', 'Titulaire'),
    mRitmo: X('{0} recuperou o ritmo: sem limite de minutos.', '{0} is match fit again: no minutes limit.', '{0} recuperó el ritmo: sin límite de minutos.', '{0} ha ritrovato il ritmo: nessun limite di minuti.', '{0} a retrouvé le rythme : plus de limite de minutes.'),
    mLimite: X('{0} volta com limite: {1} minutos.', '{0} is back on a limit: {1} minutes.', '{0} vuelve con límite: {1} minutos.', '{0} rientra con un limite: {1} minuti.', '{0} revient avec une limite : {1} minutes.'),
    mCaiu: X('{0} passou do limite e sentiu de novo: {1}, {2} semana(s).', '{0} went over the limit and is hurt again: {1}, {2} week(s).', '{0} pasó el límite y recayó: {1}, {2} semana(s).', '{0} ha superato il limite e si è rifatto male: {1}, {2} settimana/e.', '{0} a dépassé la limite et rechute : {1}, {2} semaine(s).'),
    mMeta: X('{0}: meta cumprida.', '{0}: target reached.', '{0}: meta cumplida.', '{0}: obiettivo raggiunto.', '{0} : objectif atteint.'), mMetaN: X('{0}: a meta não saiu.', '{0}: target missed.', '{0}: la meta no salió.', '{0}: obiettivo mancato.', '{0} : objectif manqué.'), xMeta: X('Bônus de {0}', 'Bonus from {0}', 'Bono de {0}', 'Bonus di {0}', 'Bonus de {0}'),
    mTinta: X('{0} marcou, e a aposta vale: agora o seu cabelo é da mesma cor.', '{0} scored, and a bet is a bet: your hair is now the same colour.', '{0} marcó, y la apuesta vale: ahora tu pelo es del mismo color.', '{0} ha segnato, e la scommessa vale: ora hai i capelli dello stesso colore.', '{0} a marqué, et un pari est un pari : vos cheveux ont maintenant la même couleur.'),
    mNome: X('O contrato do nome do estádio com {0} acabou.', 'The stadium name deal with {0} has ended.', 'Terminó el contrato del nombre del estadio con {0}.', 'È finito l’accordo con {0} per il nome dello stadio.', 'Le contrat de nom du stade avec {0} est terminé.'),
    classico: X('Clássico', 'Derby', 'Clásico', 'Derby', 'Derby'),
  };

  // ============================================================================================ O PAPEL E A PACIÊNCIA
  function papel(j) {
    if (j.pl != null) return j.pl; const n = Math.max(1, M.papeis().filter((p) => p === j.p).length), rk = S().jog.filter((x) => x.p === j.p && x !== j && M.media(x) > M.media(j)).length; const p = rk < n ? 2 : rk < n * 2 ? 1 : 0; return j.i < 20 ? Math.min(1, p) : p;
  }
  const paciencia = (j) => clamp([9, 6, 3][papel(j)] + (j.pc && j.pc.p === 0 && papel(j) === 0 ? 14 : 0) + ({ ambicioso: -1, esquentado: -1, timido: 3, prof: 1, lider: 1, preguicoso: 2 }[j.pe] || 0), 2, j.pc && j.pc.p === 0 ? 26 : 12);   // (9.3.0) quem foi contratado como reserva tem outra paciência
  const irritado = (j) => ((j.sb || 0) >= paciencia(j) - 1 || (j.ins || 0) >= 48) && !j.l;          // está para explodir (o ícone do banco fica vermelho)
  const voltando = (j) => j.rt != null && j.rt < 90;
  const limite = (rt) => (rt < 55 ? 30 : rt < 72 ? 45 : rt < 90 ? 60 : 0);
  function mudarPapel(j, p) { const a = papel(j); j.pl = p; if (p < a) { j.r = clamp(j.r - 7 * (a - p), 0, 100); j.m = clamp(j.m - 5 * (a - p), 0, 100); } else if (p > a) { j.r = clamp(j.r + 3, 0, 100); j.m = clamp(j.m + 4, 0, 100); } }
  // quem está no lugar dele: o titular da mesma posição que rende menos
  function noLugar(j) { const P = M.papeis(); return S().tit.map((id, i) => [M.acha(id), P[i]]).filter(([x, p]) => M.podeJogar(x) && x !== j && p === j.p).map(([x]) => x).sort((a, b) => M.media(a) - M.media(b))[0] || null; }
  const temAux = () => !!S().aux || S().eq.some((e) => e.c === 'auxiliar');
  const nomeAux = () => { const s = S(), e = s.eq.find((q) => q.c === 'auxiliar'); return s.aux ? s.aux.n : e ? e.n : ''; };
  const tracoAux = () => (S().aux ? S().aux.tr : ['estrategista', 'cuidador', 'garimpeiro', 'relacoes'][((S().eq.find((q) => q.c === 'auxiliar') || { sem: 0 }).sem >>> 0) % 4]);

  // ============================================================================================ O RIVAL
  function rival() { const s = S(); if (!s.comp) return ''; if (s.riv && s.comp.ts.includes(s.riv)) return s.riv; const m = M.mediaTime(); s.riv = s.comp.ts.filter((k) => k !== 'eu').sort((a, b) => Math.abs(M.forca(a).media - m) - Math.abs(M.forca(b).media - m))[Math.floor(M.rnd() * 3)] || ''; return s.riv; }

  // ============================================================================================ DEPOIS DE CADA JOGO
  function aoJogo(r, out, J) {
    const s = S(); s.mk = []; s.jgT = (s.jgT || 0) + 1; for (const id of s.tit) { const j = M.acha(id); if (j) j.ti = (j.ti || 0) + 1; }   // (8.12.0) jgT: os jogos do clube · j.ti: os jogos em que ele começou, na temporada
    const usou = new Set(r.usou && r.usou.length ? r.usou : s.tit), mi = (id) => (usou.has(id) ? (r.min && r.min[id] != null ? r.min[id] : 90) : 0), nota = (id) => (r.notas && r.notas[id]) || 0, pod = new Set(s._ap || s.jog.filter(M.podeJogar).map((j) => j.id)), P = M.papeis(), T3 = s.tit.map((id, i) => ({ j: M.acha(id), p: P[i] })).filter((x) => x.j);
    const F = { sem: s.sem, gp: r.gp, gc: r.gc, casa: J.casa, adv: J.adv, tipo: J.tipo, fase: J.f, g: out.ganhou ? 1 : out.perdeu ? -1 : 0, dif: M.r1(M.forca(J.adv).media - M.mediaTime()), riv: J.adv === s.riv ? 1 : 0, seq: s.seq || 0, pos: J.tipo === 'N' ? 0 : out.pos || s.posL || 0, comp: J.nome, mund: J.tema ? 1 : 0, tit: J.tipo === 'N' && s.int && s.int.copas[J.k] && s.int.copas[J.k].campeao === 'eu' ? 1 : 0, mata: J.mata ? 1 : 0, perna: J.perna, fin: J.final ? 1 : 0, pub: out.pub ? out.pub / Math.max(1, M.capacidade()) : 1, trocas: Math.max(0, usou.size - 11) };
    // quem ficou no banco e era melhor do que quem jogou
    let bd = 0.2; for (const j of s.jog) { if (usou.has(j.id) || !pod.has(j.id) || voltando(j) || j.cd < 55) continue; const t = T3.filter((x) => x.p === j.p && x.j !== j).sort((a, b) => M.media(a.j) - M.media(b.j))[0]; if (!t) continue; const d = M.media(j) - M.media(t.j) + (papel(j) === 2 ? 0.2 : 0); if (d > bd) { bd = d; F.banco = j.id; F.lugar = t.j.id; } }
    // o tempo de banco, o jejum dos atacantes, a estreia
    const fez = {}; for (const x of r.gols || []) if (x.t === 0 && x.id) fez[x.id] = (fez[x.id] || 0) + 1;
    for (const j of s.jog) {
      const m = mi(j.id); if (m >= 10) j.sb = 0; else if (pod.has(j.id) && !voltando(j) && j.cd > 50) j.sb = (j.sb || 0) + 1;
      if (m >= 45 && j.p === 'FWD') j.sg = fez[j.id] ? 0 : (j.sg || 0) + 1; if (m > 0 && !j.est) { j.est = 1; if (j.cg && s.sem - j.cg < 16) F.estreia = [j.id, nota(j.id)]; }
      if (fez[j.id] && j.tn && j.tn.ap && M.pintado(j)) { j.tn.ap = 0; s.pres.tn = { c: j.tn.c, ate: s.sem + 4 }; j.r = clamp(j.r + 5, 0, 100); M.humor(1.5); M.msg('clube', TX.mTinta, j.n); }   // (9.3.0) apostou o cabelo do presidente e marcou
      if (fez[j.id] >= 3) F.hat = [j.id, fez[j.id]]; if (fez[j.id] && j.i <= 19) F.garoto = j.id; if (j.sg >= 5 && m >= 45) F.jejum = [j.id, j.sg];
      // o limite de minutos de quem voltou de lesão
      if (voltando(j) && m > 0) { j.rt = Math.min(96, j.rt + m / 90 * 15); if (j.lim && m > j.lim + 12) { const p = (m - j.lim) / 90 * 0.42 * (1 - M.nivelEq('medico') * 0.07) + (90 - j.rt) / 700; F.forcou = [j.id, m, j.lim, 0]; if (!j.l && M.sorte(p)) { const l = M.machucar(j); j.rt = null; j.lim = 0; F.forcou[3] = 1; out.les.push([j.id, l.t, l.w]); M.msg('medico', TX.mCaiu, j.n, { l: l.t }, l.w); } } else if (j.lim) { F.dosou = [j.id, m]; j.r = clamp(j.r + 2, 0, 100); } }
    }
    const L = Object.keys(r.notas || {}).map(Number).filter((id) => M.acha(id) && mi(id) >= 30).sort((a, b) => nota(b) - nota(a)); if (L.length) { F.melhor = [L[0], nota(L[0])]; const p = L[L.length - 1]; if (nota(p) < 5.4) F.pior = [p, nota(p)]; } const gk = T3.find((x) => x.p === 'GK'); if (gk && nota(gk.j.id) && nota(gk.j.id) < 5.2 && r.gc >= 3) F.goleiro = [gk.j.id, nota(gk.j.id)]; if ((r.vm || []).length) F.vm = r.vm[0];
    // como os gols saíram: virada e gol no fim
    { let a = 0, b = 0, na = 0, nb = 0; const G2 = (r.gols || []).slice().sort((x, y) => x.m - y.m); for (const x of G2) { if (x.t === 0) a++; else b++; na = Math.max(na, a - b); nb = Math.max(nb, b - a); } if (F.g > 0 && nb > 0) F.virou = 1; if (F.g < 0 && na > 0) F.virou = -1; const u = G2[G2.length - 1]; if (u && u.m >= 82) { if (u.t === 0 && r.gp - r.gc <= 1 && r.gp >= r.gc) F.fim = 1; if (u.t === 1 && r.gc - r.gp <= 1 && r.gc >= r.gp) F.fim = -1; } }
    { const m = M.media, me = s.jog.filter((j) => pod.has(j.id) && !voltando(j)).sort((x, y) => m(y) - m(x)).slice(0, 11).filter((j) => !usou.has(j.id) && j.cd > 70); if (me.length >= 3) F.poupou = me.length; const at = s.adv && s.adv.t ? s.adv.t : M.tatDe(J.adv), e = M.encaixe(M.minhaTat(), at); F.enc = M.r1(e.ata + e.def); }
    // o que foi prometido na frente das câmeras
    F.prom = null; for (const p of s.prom.slice()) { if (p.t === 'riv' && !F.riv) continue; const ok = p.t === 'vencer' || p.t === 'riv' ? F.g > 0 : p.t === 'usar' ? mi(p.j) >= 45 : p.t === 'gol' ? !!fez[p.j] : false, j = p.j && M.acha(p.j); if (p.j && !j) { s.prom.splice(s.prom.indexOf(p), 1); continue; } if (p.t !== 'vencer' && !ok && p.j && !pod.has(p.j)) continue; if (!ok && --p.n > 0) continue; s.prom.splice(s.prom.indexOf(p), 1); F.prom = { fr: p.fr, ok: ok ? 1 : 0, t: p.t, j: p.j || 0 }; s.imp = clamp(s.imp + (ok ? 4 : -5), 0, 100); if (p.t === 'vencer') M.humor(ok ? 3 : -4); if (j) { j.r = clamp(j.r + (ok ? 5 : -10), 0, 100); j.m = clamp(j.m + (ok ? 4 : -7), 0, 100); if (!ok && p.t === 'usar' && !mi(p.j) && !naFila('prometeu')) marcar('prometeu', j); } }   // (8.12.0) prometeu o jogo e ele nem entrou: ele cobra
    // as metas das marcas
    F.miss = []; for (const m of s.miss.slice()) { if (m.t === 'vencer' && F.g > 0 || m.t === 'zero' && r.gc === 0) m.f++; if (m.t === 'gols') m.f += r.gp; if (m.t === 'usar' && mi(m.j) >= 45) m.f++; m.jg--; if (m.f >= m.n) { s.miss.splice(s.miss.indexOf(m), 1); M.mexer(m.pr, 'pat', TX.xMeta, { m: m.id }); M.humPat(12, m.id); M.msg('patro', TX.mMeta, { m: m.id }); F.miss.push([m.id, 1, m.pr]); } else if (m.jg <= 0 || m.j && !M.acha(m.j)) { s.miss.splice(s.miss.indexOf(m), 1); M.humPat(-9, m.id); M.msg('patro', TX.mMetaN, { m: m.id }); F.miss.push([m.id, 0, 0]); } }
    s.fx = F; s.imp = clamp(s.imp + F.g * 0.8, 0, 100);
  }

  // ============================================================================================ A CADA SEMANA
  const marcar = (id, j, j2, x) => S().pend.push({ id, em: S().sem + 1, j: j && j.id, j2: j2 && j2.id, x });
  const naFila = (id) => S().pend.some((p) => p.id === id);
  function aSemana() {
    const s = S(); rival(); s.imp += (50 - s.imp) * 0.02; s.ar += (55 - s.ar) * 0.02; if (s.imp < 28) M.humor(-0.4); else if (s.imp > 72) { M.humor(0.3); M.torcida(0.002); }
    for (const j of s.jog) {
      if (j.rt != null) { if (j.l) continue; j.rt += 7 + M.nivelEq('fisio') * 1.4 + M.nivelEq('preparador') * 0.8 + (s.treino.k === 'folga' ? -2 : 0); if (j.rt >= 90) { j.rt = null; j.lim = 0; j.lv = 0; j.ok = s.sem; M.msg('medico', TX.mRitmo, j.n); } else if (!j.lv) j.lim = limite(j.rt); }
      if (!j.l && (j.sb || 0) >= paciencia(j)) { j.m = clamp(j.m - 1.6, 3, 100); j.r = clamp(j.r - 0.8, 0, 100); }
    }
    if ((s.ulCob || -9) < s.sem - 8 && !s.pend.some((p) => /^cobra/.test(p.id))) {   // no máximo uma cobrança a cada 9 semanas (8.23.0: eram 6): a mais atrasada
      const L = s.jog.filter((j) => !j.l && !j.av && !(M.chamadoTitular && M.chamadoTitular(j)) && (j.sb || 0) >= paciencia(j) && (j.cbs || -9) < s.sem - 4 && (M.media(j) > M.mediaTime() - 0.55 || j.pl > 0)).sort((a, b) => (b.sb - paciencia(b)) + M.media(b) - (a.sb - paciencia(a)) - M.media(a)), j = L[0];
      if (j) { const n = clamp((j.cb || 0) + 1, 1, 3), t = noLugar(j); s.ulCob = s.sem; j.cbs = s.sem; j.cb = n; if (j.ok && s.sem - j.ok < 8 && n === 1) marcar('inteiro', j, t); else marcar('cobra' + n, j, t, j.sb); }
    }
    for (const j of s.jog) if (j.cb && !(j.sb > 0)) j.cb = Math.max(0, j.cb - 0.2);
  }
  function aVolta(j, tot) {                                              // liberado pelo médico: o plano de volta
    j.lv = 0; j.lim = limite(j.rt); if (!j.lim) return; if (tot >= 3 && M.media(j) > M.mediaTime() - 0.3 && !naFila('alta') && (S().evs.alta == null || S().sem - S().evs.alta > 5)) marcar('alta', j); else M.msg('medico', TX.mLimite, j.n, j.lim);
  }
  function aTemporada() { const s = S(); s.riv = s.comp.ts.includes(s.riv) ? s.riv : ''; rival(); if (s.nomeEst && s.nomeEst.ate < s.temp) { M.msg('patro', TX.mNome, { m: s.nomeEst.id }); s.nomeEst = null; } for (const j of s.jog) { j.sb = 0; j.cb = 0; j.sg = 0; j.ti = 0; if (j.rt != null) { j.rt = null; j.lim = 0; } } s.miss = []; s.prom = []; s.fx = null; }

  // (8.23.0) o auxiliar enxerga o lado fraco deles? E o plano dele posto em prática (a formação remonta os 11)
  const veFraco = () => { const s = S(); return M.nivelEq('olheiro') >= 2 || M.nivelEq('auxiliar') >= 2 || !!(s.aux && s.aux.tr === 'estrategista'); };
  function usarPlano(t) { const s = S(), f = t.form; Object.assign(s.tat, t, { form: s.tat.form }); if (f !== s.tat.form) M.remontar(f); }
  // ============================================================================================ O CONSELHO DO AUXILIAR (antes do jogo)
  function trocarNoTime(a, c) { const s = S(), i = s.tit.indexOf(a), k = s.bco.indexOf(c); if (i < 0) return; s.tit[i] = c; if (k >= 0) s.bco[k] = a; else if (s.bco.length < 7) s.bco.push(a); else s.bco[6] = a; }
  function conselhos(at, J) {
    if (!temAux()) return []; const s = S(), P = M.papeis(), L = [], usa = new Set(), fora = (lu) => s.jog.filter((j) => !s.tit.includes(j.id) && M.podeJogar(j) && !j.lim && j.p === lu && !usa.has(j.id)).sort((a, b) => M.rende(b, lu) - M.rende(a, lu));
    const troca = (ic, j, c, w) => { usa.add(j.id); usa.add(c.id); L.push({ ic, sai: j, entra: c, w, fazer: () => trocarNoTime(j.id, c.id) }); };
    s.tit.forEach((id, i) => { const j = M.acha(id), lu = P[i]; if (!j || !M.podeJogar(j)) return; const c = fora(lu)[0]; if (!c) return; const d = M.rende(c, lu) - M.rende(j, lu); if (j.lim && j.lim < 60 && d > -0.7) troca('cruz', j, c, 5); else if (j.cd < 62 && d > -0.35) troca('cansado', j, c, 4); else if (d > 0.3) troca('recorde', j, c, 3 + d); else if (irritado(c) && !voltando(c) && d > -0.35) troca('banco', j, c, 2); });
    const sg = M.sugestao(J || M.proximo(), veFraco()); if (sg && !sg.igual && sg.v - sg.v0 >= 2) L.push({ ic: 'tatica', plano: [sg.t.com, sg.t.sem], form: sg.t.form, ganha: sg.v - sg.v0, w: 3.5, fazer: () => usarPlano(sg.t) });   // (8.23.0) o plano medido pela chance de verdade, com os meus 11
    return L.sort((a, b) => b.w - a.w).slice(0, 3);
  }

  function ligar(m) { M = m; Object.assign(m, { aoJogo, aSemana, aVolta, aTemporada }); const s = S(); if (s && s.comp) rival(); }
  window.FutebolJS.registrarFase({ id: 'mestreVida', nome: 'Mestre de Clube (a vida do elenco)', nucleoMinimo: '8.5.0', iniciar: async () => {}, ligar, TX, papel, paciencia, irritado, voltando, limite, mudarPapel, noLugar, rival, conselhos, veFraco, usarPlano, temAux, nomeAux, tracoAux, marcar, aTemporada });
})();
