/* =====================================================================================================================
   FUTEBOL JS · mestreAnuncio.js · (8.12.0, pedido do Herick) MESTRE DE CLUBE: OS ANÚNCIOS, SEMPRE OPCIONAIS
   ---------------------------------------------------------------------------------------------------------------------
   - O PEDIDO: "adicione um sistema de ver anúncios: para acelerar obras em 2x, melhorar a chance de negociação, melhorar o resultado do olheiro, melhorar o
     resultado do treino e outras coisas que achar viável. MAS TODOS DEVEM SER OPCIONAIS".
   - NENHUM anúncio abre sozinho, nada fica bloqueado sem ele e nenhuma tela espera por ele: existe só um botão ao lado do que ele melhora. O clube bem
     administrado não precisa de nenhum (a economia foi medida sem eles).
   - TIPOS (AN): tx = o que ganha, w = semanas até poder de novo (0 = uma vez por item), pode(ctx) e da(ctx). No máximo 4 por semana, somando todos.
   - (8.23.0, pedido do Herick) TODO ANÚNCIO DESTE MODO DURA 1 MINUTO (SEG): o que ele dá pesa bastante, então o preço em tempo é o mesmo para todos.
   - Quem mostra o anúncio é o Anuncios.filme do jogo.js (o gancho do site ou do Canva, o Google, ou a demonstração). Sem anúncio disponível, avisa e nada muda.
   - Quem usa: mestrePaineis.js e mestreTreino.js pelo botao(tipo, ctx, aoGanhar), que devolve o HTML do botão ou '' quando não pode; mestreIntervalo.js.
   - SALVA: S.an = { tipo: semana, n: quantos nesta semana, s: semana }, S.adNeg (a próxima proposta), o.x2 na obra, l.ad na lesão, of.ad na oferta.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  let K = null, M = null, vendo = false; const SEG = 60, S = () => M.S, u = () => M.U[S().div] * 1000, MAX = 4;
  const TX = {
    tag: X('Anúncio de 1 min, se quiser', '1-min ad, if you like', 'Anuncio de 1 min, si quieres', 'Annuncio di 1 min, se vuoi', 'Pub de 1 min, si vous voulez'), txt: X('Veja até o fim para ganhar: {0}.', 'Watch to the end to get: {0}.', 'Míralo hasta el final para ganar: {0}.', 'Guardalo fino in fondo per ottenere: {0}.', 'Regardez jusqu’au bout pour obtenir : {0}.'), fim: X('Pronto! Já está valendo.', 'Done! It’s active.', '¡Listo! Ya vale.', 'Fatto! È già attivo.', 'C’est fait ! C’est actif.'), nao: X('Nenhum anúncio disponível agora. Nada mudou.', 'No ad available right now. Nothing changed.', 'No hay anuncios ahora. Nada cambió.', 'Nessun annuncio disponibile. Nulla è cambiato.', 'Aucune pub disponible. Rien n’a changé.'), caixa: X('Sessão patrocinada', 'Sponsored session', 'Sesión patrocinada', 'Sessione sponsorizzata', 'Séance sponsorisée'),
  };
  const AN = {
    obra: { w: 0, tx: X('Obra na metade do tempo', 'Works in half the time', 'Obra en la mitad del tiempo', 'Lavori in metà tempo', 'Travaux deux fois plus vite'), pode: (c) => { const o = S().obras.find((q) => q.k === c.k); return !!o && !o.x2 && o.fim - S().sem > 1; }, da: (c) => { const o = S().obras.find((q) => q.k === c.k); o.fim = S().sem + Math.ceil((o.fim - S().sem) / 2); o.x2 = 1; } },
    neg: { w: 1, tx: X('Mais chance na próxima proposta', 'Better odds on your next offer', 'Más chance en la próxima oferta', 'Più possibilità alla prossima offerta', 'Plus de chances à la prochaine offre'), pode: () => !S().adNeg, da: () => { S().adNeg = 1; } },
    olheiro: { w: 2, tx: X('Olheiro traz gente melhor', 'Scout finds better players', 'El ojeador trae mejores', 'L’osservatore trova di meglio', 'Le recruteur trouve mieux'), pode: (c) => !(S().adOlh || []).includes(c.ol), da: (c) => { S().adOlh = (S().adOlh || []).concat(c.ol); } },
    treino: { w: 1, tx: X('Treino rende 40% mais', 'Training yields 40% more', 'El entrenamiento rinde 40% más', 'L’allenamento rende il 40% in più', 'Entraînement +40 %'), pode: () => true, da: () => {} },
    medico: { w: 0, tx: X('Volta mais cedo', 'Back sooner', 'Vuelve antes', 'Rientra prima', 'Retour plus rapide'), pode: (c) => c.j && c.j.l && !c.j.l.ad && c.j.l.w > 1, da: (c) => { c.j.l.w = Math.max(1, Math.round(c.j.l.w * 0.7)); c.j.l.ad = 1; } },
    patro: { w: 0, tx: X('Oferta 10% maior', '10% bigger offer', 'Oferta 10% mayor', 'Offerta più alta del 10%', 'Offre 10 % plus élevée'), pode: (c) => c.of && !c.of.ad, da: (c) => { const o = c.of; o.ad = 1; o.v = M.arred(o.v * 1.1); o.lv = M.arred(o.lv * 1.1); o.bv = M.arred(o.bv * 1.1); } },
    banco: { w: 6, tx: X('Juros menores no empréstimo', 'Lower loan interest', 'Menos intereses en el préstamo', 'Interessi più bassi sul prestito', 'Intérêts réduits sur le prêt'), pode: () => true, da: (c) => { for (const o of c.ban || []) { o.t = M.arred(o.v + (o.t - o.v) * 0.72); o.par = Math.ceil(o.t / o.n); } } },
    torcida: { w: 3, tx: X('Campanha: novos torcedores', 'Campaign: new fans', 'Campaña: nuevos hinchas', 'Campagna: nuovi tifosi', 'Campagne : nouveaux supporters'), pode: () => true, da: () => { S().fas = Math.round(S().fas * 1.012 + 5); K.EV.E.hum(1); } },
    candidatos: { w: 2, tx: X('Outros candidatos agora', 'New candidates now', 'Otros candidatos ahora', 'Nuovi candidati adesso', 'D’autres candidats'), pode: () => true, da: () => { M.renovarCandidatos(); } },
    caixa: { w: 1, tx: X('Um dinheirinho para o caixa', 'A little cash', 'Un dinerito para la caja', 'Qualche soldo in cassa', 'Un peu d’argent'), pode: () => S().din < u() * 40, da: () => { M.mexer(M.arred(u() * 0.6), 'pat', TX.caixa); } },
    intervalo: { w: 0, tx: X('Vídeo motivacional: time mais ligado', 'Pep video: sharper team', 'Video motivador: equipo más atento', 'Video motivazionale: squadra più sveglia', 'Vidéo de motivation : équipe plus vive'), pode: (c) => c && !c.usou, da: (c) => { c.usou = 1; } },
  };
  const reg = () => { const s = S(), a = s.an || (s.an = {}); if (a.s !== s.sem) { a.s = s.sem; a.n = 0; } return a; };
  const pode = (t, c) => { const q = AN[t]; if (!q || !S() || vendo) return false; const a = reg(); if (a.n >= MAX || q.w && a[t] != null && S().sem - a[t] < q.w) return false; try { return !!q.pode(c || {}); } catch (e) { return false; } };
  async function ver(t, c) {                                             // mostra o anúncio; true se ganhou
    if (!pode(t, c)) return false; vendo = true; let ok = false; const nome = T(AN[t].tx);
    try { ok = await Anuncios.filme(SEG, { nome: 'mestre-' + t, tit: T('Anúncio'), txt: Tf(TX.txt, nome), fim: T(TX.fim) }); } catch (e) { console.warn('[Mestre] anúncio:', e); } finally { vendo = false; }
    if (!ok) { K.aviso(T(TX.nao), 'ruim'); return false; } const a = reg(); a.n++; a[t] = S().sem; AN[t].da(c || {}); K.salvar(); K.aviso(nome); return true;
  }
  function css() { if (document.getElementById('anCss')) return; const c = document.createElement('style'); c.id = 'anCss'; c.textContent = '#mestre .anu, #raizJogo .anu { appearance: none; -webkit-appearance: none; flex: 0 1 auto; min-height: 44px; max-width: 100%; margin: 0; padding: 4px 9px; display: inline-flex; align-items: center; gap: 7px; border: 2px dashed #8fd0ff; background: rgba(74,168,232,.14); color: #dff2ff; font: 700 12px/1.1 var(--font-body); text-align: left; cursor: pointer; } #mestre .anu small, #raizJogo .anu small { display: block; font: 600 10px/1.1 var(--font-body); color: #8fd0ff; } #mestre .anu .meIco, #raizJogo .anu .meIco { flex: none; } #mestre .meCard .anu { flex: 0 0 auto; min-width: 128px; max-width: 200px; }'; document.head.appendChild(c); }
  // o HTML do botão, ou '' se não pode agora
  const botao = (t, c, fn) => { if (!pode(t, c)) return ''; css(); return K.btn(async () => { if (await ver(t, c) && fn) fn(); }, K.ico('anuncio', 18) + '<span>' + K.esc(T(AN[t].tx)) + '<small>' + K.esc(T(TX.tag)) + '</small></span>', 'cru anu'); };
  window.FutebolJS.registrarFase({ id: 'mestreAnuncio', nome: 'Mestre de Clube (os anúncios opcionais)', nucleoMinimo: '8.12.0', iniciar: async () => {}, ligar: (k) => { K = k; M = k.M; }, pode, botao, ver, lista: () => Object.keys(AN).map((k) => [k, AN[k].tx]) });
})();
