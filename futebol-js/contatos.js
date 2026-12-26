/* =====================================================================
   FUTEBOL JS · contatos.js · (8.11.0, pedido do Herick) OS CONTATOS E AS CONVERSAS DO ZAP ZAP (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - O PEDIDO: "deveriamos conseguir o contato dos NPCs após 20 corações, passando o contato para gente, podemos conversar por mensagem com eles ou chamar para
     sair pelo celular. Conversar por mensagem conta como interação também deles, mas nós temos que mandar a primeira mensagem."
   - O CONTATO: com 20 corações ou mais, na abertura da próxima conversa, a pessoa passa o número (oferecer, chamado pelo falaAmizade do cidade.js). Vale também
     para o save antigo: quem já tinha 20 passa na próxima vez que os dois conversarem. São os 22 moradores com corações.
   - A CONVERSA (aba Zap Zap do celular, celularCidade.js): a lista dos contatos e, tocando num deles, os balões. O jogador sempre manda a primeira mensagem,
     escolhendo o assunto: oi, o que está fazendo, futebol, uma novidade, um conselho, a data do dia (Natal, Páscoa...), boa noite ou chamar para o terreiro.
     Depois da novidade ou do conselho dá para reagir. Ninguém manda mensagem antes dele.
   - A RESPOSTA demora de 4 a 9 segundos ("digitando..."); no trabalho, de 15 a 30; de madrugada a pessoa está dormindo e responde às 7h.
   - OS CORAÇÕES: cada conversa por mensagem conta como uma conversa de verdade (+2, até 2 por dia com cada um, somando com as conversas de rua).
   - AS FALAS: mensagens1.js a mensagens4.js, 50 mensagens novas por pessoa, mais as falas do passeio e das datas. voz(id, grupo) sorteia sem repetir até acabar.
     Cada linha é "pt|en|es|it|fr" e {0} é o nome do jogador. Grupos das 50: oi, trab, livre, bola, conta, conselho, reage, noite, sair.
   - criar(api) devolve { voz, tem, passa, oferecer, ids, enviar, naoLidas, tela, chave, voltar, tick, limpar, _M }.
   - Salva dados.zapC = { id: { d: dia, m: [{ e: 1 se foi o jogador, t, q, n: 1 se não lida }], u: { grupo: [já usadas] }, h: { dia, n } } } (as 24 últimas) e dados.zapP (as
     respostas a caminho). O texto fica guardado na língua em que foi escrito.
   - DESEMPENHO: nada por quadro além de olhar a hora das respostas a caminho; a tela só é refeita quando a chave muda.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    contatos: X('Contatos', 'Contacts', 'Contactos', 'Contatti', 'Contacts'), avisos: X('Avisos', 'Notices', 'Avisos', 'Avvisi', 'Avis'), novo: X('Contato salvo no Zap Zap', 'Contact saved in Zap Zap', 'Contacto guardado en Zap Zap', 'Contatto salvato su Zap Zap', 'Contact enregistré dans Zap Zap'),
    vazio: X('Com 20 corações, as pessoas passam o contato. Aí dá para conversar por aqui.', 'At 20 hearts, people give you their number. Then you can chat here.', 'Con 20 corazones, la gente te pasa su número. Entonces puedes hablar por aquí.', 'A 20 cuori le persone ti danno il numero. Poi puoi chattare qui.', 'À 20 cœurs, les gens te donnent leur numéro. Tu peux alors discuter ici.'),
    escrever: X('Escrever', 'Write', 'Escribir', 'Scrivi', 'Écrire'), voltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'), digita: X('digitando...', 'typing...', 'escribiendo...', 'sta scrivendo...', 'écrit...'), visto: X('visto', 'seen', 'visto', 'visto', 'vu'), dorme: X('dormindo', 'sleeping', 'durmiendo', 'sta dormendo', 'dort'), online: X('online', 'online', 'en línea', 'online', 'en ligne'), trab: X('no trabalho', 'at work', 'en el trabajo', 'al lavoro', 'au travail'),
    comece: X('Mande a primeira mensagem.', 'Send the first message.', 'Manda el primer mensaje.', 'Manda il primo messaggio.', 'Envoie le premier message.'), chega: X('Por hoje chega de celular, {0}! Amanhã a gente continua.', 'Enough phone for today, {0}! We’ll pick it up tomorrow.', '¡Por hoy basta de celular, {0}! Mañana seguimos.', 'Per oggi basta cellulare, {0}! Continuiamo domani.', 'Assez de téléphone pour aujourd’hui, {0} ! On reprend demain.'),
    seca: X('Hum.', 'Hm.', 'Mmm.', 'Mh.', 'Mouais.'),
  };
  // o que o jogador escreve (o assunto e dois jeitos de dizer)
  const EU = {
    oi: [X('Oi! Tudo bem por aí?', 'Hi! How are things?', '¡Hola! ¿Todo bien por ahí?', 'Ciao! Tutto bene lì?', 'Salut ! Tout va bien ?'), X('Bom dia! Passando para saber de você.', 'Good morning! Just checking in on you.', '¡Buen día! Paso a saber de ti.', 'Buongiorno! Volevo sapere come stai.', 'Bonjour ! Je venais prendre de tes nouvelles.')],
    fazendo: [X('O que você está fazendo agora?', 'What are you up to right now?', '¿Qué estás haciendo ahora?', 'Che stai facendo adesso?', 'Tu fais quoi, là ?'), X('Atrapalho? O que está rolando aí?', 'Am I bothering you? What’s going on there?', '¿Molesto? ¿Qué pasa por ahí?', 'Disturbo? Che succede lì?', 'Je te dérange ? Il se passe quoi chez toi ?')],
    bola: [X('Vamos falar de futebol?', 'Shall we talk football?', '¿Hablamos de fútbol?', 'Parliamo di calcio?', 'On parle foot ?'), X('O que você acha do meu futebol?', 'What do you think of my football?', '¿Qué te parece mi fútbol?', 'Che ne pensi del mio calcio?', 'Tu penses quoi de mon jeu ?')],
    conta: [X('Me conta uma novidade.', 'Tell me something new.', 'Cuéntame una novedad.', 'Raccontami una novità.', 'Raconte-moi une nouveauté.'), X('E aí, o que aconteceu de bom?', 'So, anything good happen?', '¿Y qué pasó de bueno?', 'Allora, è successo qualcosa di bello?', 'Alors, quoi de beau ?')],
    conselho: [X('Preciso de um conselho seu.', 'I need some advice from you.', 'Necesito un consejo tuyo.', 'Mi serve un tuo consiglio.', 'J’ai besoin d’un conseil de ta part.'), X('Dia difícil hoje. O que você faria?', 'Tough day today. What would you do?', 'Día difícil hoy. ¿Tú qué harías?', 'Giornata dura oggi. Tu che faresti?', 'Journée difficile. Tu ferais quoi, toi ?')],
    noite: [X('Boa noite! Durma bem.', 'Good night! Sleep well.', '¡Buenas noches! Que descanses.', 'Buonanotte! Dormi bene.', 'Bonne nuit ! Dors bien.')], sair: [X('Bora para o terreiro de festa comigo?', 'Want to go to the fairground with me?', '¿Vamos al terreno de fiesta?', 'Vieni allo spiazzo della festa con me?', 'On va au terrain de fête ensemble ?')],
    reage: [X('Haha, essa foi boa!', 'Haha, good one!', '¡Jaja, esa estuvo buena!', 'Ahah, bella questa!', 'Haha, elle est bonne !'), X('Que legal! Fiquei feliz por você.', 'How nice! I’m happy for you.', '¡Qué bueno! Me alegro por ti.', 'Che bello! Sono felice per te.', 'Super ! Ça me fait plaisir pour toi.'), X('Valeu! Era o que eu precisava ouvir.', 'Thanks! That’s what I needed to hear.', '¡Gracias! Era lo que necesitaba oír.', 'Grazie! Era quello che mi serviva sentire.', 'Merci ! C’est ce que j’avais besoin d’entendre.')],
    natal: [X('Feliz Natal!', 'Merry Christmas!', '¡Feliz Navidad!', 'Buon Natale!', 'Joyeux Noël !')], anonovo: [X('Feliz Ano Novo!', 'Happy New Year!', '¡Feliz Año Nuevo!', 'Buon anno!', 'Bonne année !')], pascoa: [X('Feliz Páscoa!', 'Happy Easter!', '¡Feliz Pascua!', 'Buona Pasqua!', 'Joyeuses Pâques !')], junina: [X('Viva São João!', 'Happy June festival!', '¡Viva San Juan!', 'Viva San Giovanni!', 'Vive la Saint-Jean !')], halloween: [X('Doces ou travessuras!', 'Trick or treat!', '¡Dulce o truco!', 'Dolcetto o scherzetto!', 'Un bonbon ou un sort !')], carnaval: [X('Bom Carnaval!', 'Happy Carnival!', '¡Feliz Carnaval!', 'Buon Carnevale!', 'Bon Carnaval !')],
  };
  const MIN = 20, POR_DIA = 6, GUARDA = 24, COR = ['#c8352b', '#2f6f9a', '#2f7a4d', '#7a4fb0', '#b5521a', '#8a5a00', '#a83a7a', '#3a5a6a'];
  const CSS = '#cdFone .ct{display:flex;align-items:center;gap:9px;width:100%;min-height:50px;padding:5px 9px;border:0;border-bottom:2px solid #cfdae2;background:none;text-align:left}#cdFone .ct>i{flex:none;width:32px;height:32px;display:grid;place-items:center;color:#fff;font:400 16px/1 var(--font-display,Silkscreen,monospace);font-style:normal}#cdFone .ct>div{flex:1;min-width:0}#cdFone .ct b{display:block;font-size:13px;line-height:1.15}#cdFone .ct small{display:block;font-size:12px;line-height:1.25;color:#46586a;white-space:nowrap;overflow:hidden;text-overflow:clip}#cdFone .ct em{flex:none}'
    + '#cdFone h4{margin:0;padding:7px 9px 5px;font:700 12px/1 var(--font-body,sans-serif);color:#46586a;background:#dfe8ee}#cdFone .zt{flex:none;height:44px;display:flex;align-items:center;gap:6px;background:#1f7a4d;color:#fff}#cdFone .zt button{flex:none;width:44px;height:44px;padding:0;border:0;background:none;display:grid;place-items:center}#cdFone .zt b{flex:1;min-width:0;font-size:14px;line-height:1.1}#cdFone .zt b small{display:block;margin-top:2px;font:600 11px/1 var(--font-body,sans-serif);color:#d6f2de}'
    + '#cdFone .bl{max-width:86%;width:fit-content;margin:6px 8px 0;padding:6px 8px;line-height:1.32;overflow-wrap:anywhere;background:#fff;border:2px solid #cfdae2}#cdFone .bl.eu{margin-left:auto;background:#dcf3d4;border-color:#9ccf8e}#cdFone .bl small{display:block;margin-top:2px;font-size:11px;color:#46586a}#cdFone .bl:last-child{margin-bottom:8px}#cdFone .zb{flex:none;min-height:46px;border:0;border-top:2px solid #155c38;background:#1f7a4d;color:#fff;font:700 14px/1 var(--font-body,sans-serif)}#cdFone .zb:disabled{background:#8a9aa6;border-color:#74838e}'
    + '#cdFone .op{display:block;width:100%;min-height:46px;padding:8px 10px;border:0;border-bottom:2px solid #cfdae2;background:none;text-align:left;line-height:1.3}#cdFone .op:active{background:#dcf3d4}#cdFone.zapOn header,#cdFone.zapOn .st{display:none}';

  function criar(api) {
    if (!document.getElementById('cdZapCss')) { const st = document.createElement('style'); st.id = 'cdZapCss'; st.textContent = CSS; document.head.appendChild(st); }
    const S = api.S, dd = () => S().dados, M = { id: null, esc: false, sacos: {}, v: 0 }, R = Math.random, pk = (L) => L[Math.floor(R() * L.length)];
    const agora = () => (dd().dia || 1) * 24 + dd().hora, nome = (id) => T(api.nomeAmigo(id)), C = () => dd().zapC || (dd().zapC = {}), tem = (id) => !!(dd().zapC && dd().zapC[id]), DADOS = () => (window.FutebolJS._mensagens ? window.FutebolJS._mensagens.dados : {});
    const lingua = () => Math.max(0, ['pt', 'en', 'es', 'it', 'fr'].indexOf(typeof Idioma !== 'undefined' ? Idioma.atual : 'pt')), linha = (l) => { const q = String(l).split('|'), gk = souGoleiro() && TROCA_GK && TROCA_GK[q[0].trim()]; if (gk) return Tg(q[0].trim()).split('{0}').join(api.nomeJog()); /* (8.14.0) as falas de quem joga no gol */ return (q[lingua()] || q[0]).split('{0}').join(api.nomeJog()); };
    // uma fala da pessoa, sem repetir até a lista acabar. As das mensagens lembram no save; as do passeio e das datas, só enquanto o jogo está aberto
    function voz(id, g) { const L = (DADOS()[id] || {})[g]; if (!L || !L.length) return ''; const c = C()[id], U = c ? c.u || (c.u = {}) : M.sacos[id] || (M.sacos[id] = {}); let u = U[g] || (U[g] = []); if (u.length >= L.length) u = U[g] = [u[u.length - 1]].filter(() => L.length > 1); const r = L.map((q, i) => i).filter((i) => !u.includes(i)), i = pk(r.length ? r : [0]); u.push(i); return linha(L[i]); }

    // ================================================================ O CONTATO
    function oferecer(id) {                                              // devolve a frase de quem passa o número (e já guarda), ou null
      if (!DADOS()[id] || tem(id) || api.Amizade.cortado(id) || api.Amizade.valor(id) < MIN) return null; C()[id] = { d: dd().dia || 1, m: [], u: {} }; M.v++; const l = voz(id, 'contato'); if (!l) return null;
      setTimeout(() => { const s = S(); if (s && s.celular) { s.celular.ficha({ ico: 'celular', id, de: nome(id), txt: T(TX.novo) }); s.celular.tremer(); } }, 1200); return l;
    }
    const ids = () => Object.keys(C()).filter((id) => DADOS()[id]).sort((a, b) => ult(b) - ult(a)), ult = (id) => { const m = C()[id].m, u = m[m.length - 1]; return u ? u.a || 0 : 0; };
    const naoLidas = () => Object.values(dd().zapC || {}).reduce((n, c) => n + c.m.filter((q) => q.n).length, 0);

    // ================================================================ MANDAR E RECEBER
    const festa = () => { const D = window.FutebolJS._datas; return D ? D.atual(dd(), 'BR') : null; }, dorme = (h) => h < 6.8 || h >= 23, trab = (id) => { try { return !!(S().passeio && S().passeio.trabalha(id, dd().hora)); } catch (e) { return false; } };
    const pend = (id) => (dd().zapP || []).find((q) => q.id === id);
    function por(id, eu, t, nova) { const c = C()[id]; c.m.push({ e: eu ? 1 : 0, t, q: api.quando(), a: Math.round(agora() * 100) / 100, n: nova ? 1 : 0 }); if (c.m.length > GUARDA) c.m.splice(0, c.m.length - GUARDA); M.v++; }
    function assuntos(id) {
      const h = dd().hora, F = festa(), c = C()[id], u = c.m[c.m.length - 1], L = []; if (c.r && u && !u.e) { L.push(['reage', c.r === 'conselho' ? EU.reage[2] : EU.reage[0]]); if (c.r === 'conta') L.push(['reage', EU.reage[1]]); }
      if (F && F.falta <= 1 && F.falta >= 0 && EU[F.id]) L.push(['festa:' + F.id, EU[F.id][0]]); const d = dd().dia || 1; for (const k of ['oi', 'fazendo', 'conta', 'bola', 'conselho']) { L.push([k, k === 'oi' ? EU.oi[h < 12 ? 1 : 0] : EU[k][(d + k.length) % EU[k].length]]); if (k === 'oi' && S().passeio && !api.longe() && !dd().modoCarreira) L.push(['sair', EU.sair[0]]); }
      if (h >= 19 || h < 4) L.push(['noite', EU.noite[0]]); return L;
    }
    function enviar(id, k, txt) {
      const c = C()[id], d = dd(), hoje = d.dia || 1; if (!c || pend(id)) return false; por(id, true, T(txt)); c.r = null; const H = c.h && c.h.dia === hoje ? c.h : (c.h = { dia: hoje, n: 0 }), h = d.hora, dv = dorme(h) && k !== 'noite', tb = trab(id);
      const fim = H.n >= POR_DIA; if (k !== 'reage') H.n++; const q = dv ? (h >= 23 ? hoje + 1 : hoje) * 24 + 7 + R() * 0.8 : agora() + (tb ? 0.3 + R() * 0.3 : 0.08 + R() * 0.1); (d.zapP || (d.zapP = [])).push({ id, k, q, z: fim ? 1 : 0 }); M.esc = false; M.v++; api.gravar(d.ponto || 'chegada'); return true;
    }
    function resposta(P) {
      const id = P.id, k = P.k, est = api.Amizade.estado(id); if (est === 'corte' || est === 'neg') return T(TX.seca); if (P.z) return T(TX.chega).split('{0}').join(api.nomeJog());
      if (k === 'sair') { const s = S(); if (!s.passeio || api.longe()) return voz(id, 'oi'); const r = s.passeio.responder(id); if (!r.ok) return r.l; const l = voz(id, 'sair'); s.passeio.marcar(id, r.ate); return l; }
      if (k.startsWith('festa:')) return voz(id, k.slice(6)) || voz(id, 'oi'); if (k === 'fazendo') return voz(id, dorme(dd().hora) ? 'livre' : trab(id) ? 'trab' : 'livre'); return voz(id, k) || voz(id, 'oi');
    }
    function chegou(P) {
      const id = P.id, c = C()[id], s = S(); if (!c) return; const l = resposta(P), aberta = !!(s.celular && s.celular.aberto() && s.celular._M.aba === 'zap' && M.id === id); por(id, false, l, !aberta); if (P.k === 'conta' || P.k === 'conselho') c.r = P.k;
      if (P.k !== 'reage' && !P.z) contar(id); if (s.celular) { if (!aberta) { s.celular.ficha({ ico: 'celular', id, de: nome(id), txt: l }); s.celular.tremer(); } s.celular._M.t = 0; } api.gravar(dd().ponto || 'chegada');
    }
    function contar(id) {                                                // a mesma conta das conversas de rua: 2 por dia (a Lúcia tem o contador dela)
      const d = dd(), hoje = d.dia || 1; if (id !== 'lucia') { api.papoAmizade(id, 2); return; } const P = d.luciaPapoDia && d.luciaPapoDia.dia === hoje ? d.luciaPapoDia : (d.luciaPapoDia = { dia: hoje, n: 0, usados: [] }); if (P.n >= 2 || api.Amizade.cortado(id)) return; P.n++; api.Amizade.somar(id, 2);
    }
    function tick() { const d = S() && S().dados, L = d && d.zapP; if (!L || !L.length || S().modo === 'partida') return; const n = agora(); for (let i = 0; i < L.length; i++) if (n >= L[i].q) { const P = L.splice(i, 1)[0]; try { chegou(P); } catch (e) { console.warn('[Contatos] resposta:', e); } return; } }

    // ================================================================ A TELA (o celularCidade.js chama tela() quando a chave muda)
    const estado = (id) => { const P = pend(id), h = dd().hora; return P && P.q - agora() < 0.075 ? TX.digita : dorme(h) ? TX.dorme : trab(id) ? TX.trab : TX.online; };
    const chave = () => [M.id, M.esc ? 1 : 0, M.v, M.id ? estado(M.id) + (pend(M.id) ? 'p' : '') : naoLidas()].join('|');
    function tela(o) {                                                   // o = { no, ic, el (o #cdFone), rol, som, refazer, avisos: [nós] }
      const { no, ic, el, rol, som } = o, id = M.id && tem(M.id) ? M.id : null; let zt = el.querySelector('.zt'), zb = el.querySelector('.zb'); el.classList.toggle('zapOn', !!id);
      if (!id) { if (zt) zt.remove(); if (zb) zb.remove(); M.id = null; const F = [no('h4', '', T(TX.contatos))], L = ids(); if (!L.length) F.push(no('p', 'vz', T(TX.vazio)));
        for (const q of L) { const c = C()[q], u = c.m[c.m.length - 1], b = no('button', 'ct'), a = no('i', '', nome(q).replace(/^(Seu|Dona|Mr\.?|Mrs\.?|Ms\.?|Don|Doña|Signor|Signora|Monsieur|Madame|M\.|Mme) /i, '').charAt(0)), t = no('div'), n = c.m.filter((r) => r.n).length; b.type = 'button'; a.style.background = COR[(q.charCodeAt(0) + q.length * 3) % COR.length]; t.append(no('b', '', nome(q)), no('small', '', u ? u.t : T(TX.comece))); b.append(a, t); if (n) b.appendChild(no('em', 'cdSelo', String(n))); b.onclick = () => { som(); M.id = q; M.esc = false; o.refazer(true); }; F.push(b); }
        if (o.avisos.length) F.push(no('h4', '', T(TX.avisos)), ...o.avisos); rol.replaceChildren(...F); return; }
      const c = C()[id]; for (const q of c.m) q.n = 0; if (!zt) { zt = no('div', 'zt'); rol.parentNode.insertBefore(zt, rol); } if (!zb) { zb = no('button', 'zb'); zb.type = 'button'; rol.parentNode.insertBefore(zb, rol.nextSibling); }
      const bk = no('button'); bk.type = 'button'; bk.setAttribute('aria-label', T(TX.voltar)); const sv = ic('seta', 18, '#ffffff'); sv.style.transform = 'rotate(-90deg)'; bk.appendChild(sv); bk.onclick = () => { som(); if (M.esc) M.esc = false; else M.id = null; o.refazer(true); }; const nm = no('b', '', nome(id)); nm.appendChild(no('small', '', T(estado(id)))); const fx = no('button'); fx.type = 'button'; fx.setAttribute('aria-label', T('Fechar')); fx.appendChild(ic('fechar', 16, '#ffffff')); fx.onclick = () => { som(); o.fechar(); }; zt.replaceChildren(bk, nm, fx);
      const P = pend(id); zb.textContent = M.esc ? T(TX.voltar) : T(TX.escrever); zb.disabled = !!P; zb.onclick = () => { som(); M.esc = !M.esc; o.refazer(true); };
      if (M.esc && !P) { rol.replaceChildren(...assuntos(id).map(([k, t]) => { const b = no('button', 'op', T(t)); b.type = 'button'; b.onclick = () => { som(); enviar(id, k, t); o.refazer(true); }; return b; })); rol.scrollTop = 0; return; }
      const F = c.m.map((q) => { const b = no('div', 'bl' + (q.e ? ' eu' : ''), q.t); b.appendChild(no('small', '', q.q)); return b; }); if (!F.length) F.push(no('p', 'vz', T(TX.comece))); if (P) F.push(no('p', 'vz', T(estado(id)))); rol.replaceChildren(...F); rol.scrollTop = rol.scrollHeight;
    }
    const abrirEm = (id) => { M.id = tem(id) ? id : null; M.esc = false; };
    function limparTela(el) { el.classList.remove('zapOn'); for (const c of ['.zt', '.zb']) { const e = el.querySelector(c); if (e) e.remove(); } }
    const passa = (id) => !!DADOS()[id] && !tem(id);                       // (8.16.0) ainda vai passar o número (o cidade.js avisa quando chega em 20 corações)
    return { voz, tem, passa, oferecer, ids, enviar, assuntos, naoLidas, tela, chave, abrirEm, limparTela, tick, limpar: () => { M.id = null; }, _M: M, POR_DIA };
  }

  const mod = { id: 'contatos', nome: 'Os contatos do Zap Zap', nucleoMinimo: '8.9.0', iniciar: async () => {}, criar };
  window.FutebolJS = window.FutebolJS || {}; window.FutebolJS._contatos = mod; if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(mod);
})();
