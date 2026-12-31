/* =====================================================================
   FUTEBOL JS · celularCidade.js · (8.9.0, pedido do Herick) A HUD DA CIDADEZINHA NO CELULAR (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - O Herick escolheu a proposta "Tudo no celular": a tela fica limpa e o que a HUD antiga empilhava (as missões, o dinheiro, a data, o mapa, a
     pausa e as mensagens) mora num celular que se levanta à direita. O jogo continua andando com ele aberto, e o direcional também.
   - O que fica sempre na tela (o esqueleto é do montarUI, no cidade.js):
       à esquerda   o botão do CELULAR, com o número de coisas pendentes (missões + mensagens novas); a fome, o banho e o café; e, por 6 s, a FICHA:
                    a mensagem que chegou ou a missão nova (um toque abre o celular nela). A ficha toma o lugar da fome enquanto está na tela.
       à direita    a barra do TURNO (só no trabalho), o relógio (um toque também abre o celular) e a pausa. O dinheiro aparece 4 s quando muda.
       embaixo      a GUIA: a seta, o ícone do lugar e a distância até a marca.
   - criar(api) devolve { abrir, fechar, aberto, tick, atualizar, missao, tirarMissao, receber, ficha, recebeFicha, tremer, missoes, limpar, _M }. api = apiCelular() do cidade.js.
       missoes()      a lista de hoje em linhas: { k, ico, tit, sub, txt, h, x, z }. Vem da agenda() do mapaIlha.js (lugar, hora e texto), dos torneios
                      (jogosHoje, com os dois times), do trabalho, do S.missao e, no modo carreira, da sugestão do guia (guiaCarreira.js). A frase do S.missao não repete o que já virou linha.
       missao(quieta) o mostrarMissao() do cidade.js: a ficha da missão nova (quieta = só o botão treme: no turno da pizzaria a missão muda toda hora).
       receber(m)     toda mensagem fica guardada em dados.zap (as 20 últimas): { de, l: [linhas], q: 'quando', n: 1 = ainda não lida }.
   - TOCAR NUMA MISSÃO marca o lugar dela (a guia mostra o caminho) e guarda o celular; tocar de novo tira a marca.
   - O TURNO: a cafeteria, o mercado e a pizzaria entregam { dados(), acelerar() } ao painelRecolhivel do cidade.js. dados() = { ico, ini, fim, itens: [{ ico, tx, v, ruim }],
     cores: [{ cor, tx }], mao: { k, no() }, oculto }.
   - O celular se guarda sozinho quando uma cena, a pausa, o mapa ou uma ligação toma a tela. Esc e o X também guardam.
   - Salva só dados.zap. DESEMPENHO: a lista é refeita 2 vezes por segundo e o HTML só muda quando o texto muda; as setas andam 8 vezes por segundo, só com ele aberto.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    cel: X('Celular', 'Phone', 'Celular', 'Cellulare', 'Téléphone'), guardar: X('Guardar o celular', 'Put the phone away', 'Guardar el celular', 'Metti via il cellulare', 'Ranger le téléphone'), hoje: X('Hoje', 'Today', 'Hoy', 'Oggi', 'Aujourd’hui'), mapa: X('Mapa', 'Map', 'Mapa', 'Mappa', 'Carte'), zap: X('Zap Zap', 'Zap Zap', 'Zap Zap', 'Zap Zap', 'Zap Zap'), pausar: X('Pausar', 'Pause', 'Pausar', 'Pausa', 'Pause'),
    semMsg: X('Nenhuma mensagem ainda.', 'No messages yet.', 'Ningún mensaje todavía.', 'Ancora nessun messaggio.', 'Aucun message pour l’instant.'), quando: X('quando quiser', 'whenever you want', 'cuando quieras', 'quando vuoi', 'quand tu veux'), missao: X('Missão', 'Mission', 'Misión', 'Missione', 'Mission'), ate: X('até {0}', 'until {0}', 'hasta las {0}', 'fino alle {0}', 'jusqu’à {0}'), das: X('{0} às {1}', '{0} to {1}', '{0} a {1}', '{0} - {1}', '{0} à {1}'),
    turno: X('Turno', 'Shift', 'Turno', 'Turno', 'Service'), mao: X('Na mão', 'In hand', 'En la mano', 'In mano', 'En main'), acel: X('Acelerar final do turno', 'Skip to end of shift', 'Acelerar el final del turno', 'Accelera fine turno', 'Accélérer la fin du service'), repor: X('Repor', 'Restock', 'Reponer', 'Rifornire', 'Réassortir'),
    suado: X('Precisa', 'Needed', 'Falta', 'Serve', 'À prendre'), ativo: X('Ativo', 'Active', 'Activo', 'Attivo', 'Actif'), nova: X('Nova mensagem', 'New message', 'Nuevo mensaje', 'Nuovo messaggio', 'Nouveau message'), marcado: X('Marcado', 'Marked', 'Marcado', 'Segnato', 'Marqué'), racha: 'Racha com a galera', torneio: 'Jogo do torneio', trab: 'Trabalho', nada: 'Nenhuma missão por enquanto.',
  };
  // em volta, a carcaça escura; na tela, papel claro com a tinta azul: é um celular, não mais uma caixa de madeira
  const CSS = '#cdFone{position:fixed;z-index:12;right:8px;top:6px;bottom:6px;width:264px;box-sizing:border-box;padding:7px;background:#0a1016;border:3px solid #3a4c5e;box-shadow:0 4px 0 rgba(0,0,0,.45);display:flex;font:600 13px/1.25 var(--font-body,system-ui,sans-serif);color:#1c2a36;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;animation:cdSobe .18s ease-out}#cdFone[hidden]{display:none}@keyframes cdSobe{from{transform:translateY(60px);opacity:0}to{transform:none;opacity:1}}'
    + 'body.cdFoneOn #cdHud,body.cdFoneOn #cdEsq .cdCel{visibility:hidden}body.cdFoneOn #cdEsq .cdCel{width:0;margin-right:-6px;border:0;overflow:hidden}body.cdFoneOn #cdCtl .cdBtn,body.cdFoneOn #cdCtl .cdDica{visibility:hidden}body.cdFoneOn #cdNotif{display:none}body.cdMapaOn #cdFone{display:none!important}body.cdFoneOn #cdAviso{left:calc(50% - 136px);bottom:138px;max-width:calc(100% - 292px)}'
    + '#cdFone *{box-sizing:border-box}#cdFone [hidden]{display:none!important}#cdFone svg{display:block;flex:none}#cdFone button{font:inherit;color:inherit;margin:0;cursor:pointer;touch-action:pan-y}#cdFone button:focus-visible{outline:3px solid #f0a020;outline-offset:-3px}#cdFone .tl{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;background:#eef3f6}#cdFone b{font-weight:400;font-family:var(--font-display,Silkscreen,monospace)}'
    + '#cdFone header{flex:none;height:44px;display:flex;align-items:center;gap:7px;padding-left:9px;background:#14202c;color:#fff}#cdFone header b{font-size:16px}#cdFone header .d{color:#c2d2e6;white-space:nowrap}#cdFone header .fx{margin-left:auto;width:44px;height:44px;padding:0;border:0;background:none;display:grid;place-items:center}'
    + '#cdFone .rol{flex:1;min-height:0;overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}#cdFone .li{display:flex;align-items:center;gap:9px;width:100%;min-height:46px;padding:5px 9px;border:0;border-bottom:2px solid #cfdae2;background:none;text-align:left}#cdFone .li>div{flex:1;min-width:0}#cdFone .li b{display:block;font-size:13px;line-height:1.15;overflow-wrap:anywhere}#cdFone .li small span{display:inline-block}#cdFone .li small{display:block;font-size:13px;line-height:1.2;color:#46586a}#cdFone .li .on{flex:none;display:flex;align-items:center;gap:6px;font-weight:700}#cdFone .li.sel{background:#fff0c8;box-shadow:inset 4px 0 0 #f0a020}#cdFone button.li:active{background:#dde7ee}#cdFone .vz{margin:0;padding:18px 14px;text-align:center;color:#46586a}'
    + '#cdFone .tu{padding:8px 9px 9px;background:#fff0c8;border-bottom:2px solid #d8a860}#cdFone .tu .c{display:flex;align-items:center;gap:7px}#cdFone .tu b{font-size:13px}#cdFone .tu .c>span{flex:1;height:8px;background:#d8bf90}#cdFone .tu .c>span i{display:block;height:100%;background:#c87a10}#cdFone .tu .it{display:flex;flex-wrap:wrap;gap:3px 12px;margin:6px 0 0}#cdFone .tu .it span{display:flex;align-items:center;gap:4px;min-height:20px}#cdFone .tu .it .ruim{color:#a82018;font-weight:700}#cdFone .tu .it u{display:block;width:13px;height:13px;border:2px solid #2a1206;text-decoration:none}#cdFone .tu .it canvas{display:block}#cdFone .tu button{display:block;width:100%;min-height:44px;margin-top:7px;padding:4px 8px;background:#2a1206;border:2px solid #f0a020;color:#fff0c8;font:400 12px/1.2 var(--font-display,monospace);text-align:center}'
    + '#cdFone .st{flex:none;min-height:30px;display:flex;align-items:center;justify-content:space-around;gap:4px;padding:0 5px;border-top:2px solid #cfdae2;font:700 12px/1 var(--font-body,sans-serif)}#cdFone .st span{display:flex;align-items:center;gap:4px;white-space:nowrap}#cdFone .st .neg{color:#b0201a}'
    + '#cdFone nav{flex:none;display:flex;background:#14202c;color:#fff}#cdFone nav button{position:relative;flex:1 1 auto;min-width:48px;height:46px;padding:0 3px;border:0;background:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:600 12px/1 var(--font-body,sans-serif)}#cdFone nav button.on{background:#2f6f9a}#cdFone nav em{position:absolute;left:calc(50% + 6px);top:1px}'
    + '#cdFone .ms{padding:8px 9px;border-bottom:2px solid #cfdae2}#cdFone .ms p{display:flex;justify-content:space-between;gap:8px;margin:0 0 4px;color:#46586a;font-size:12px}#cdFone .ms p b{color:#1f7a4d;font-size:13px;line-height:1.15}#cdFone .ms p span{flex:none}#cdFone .ms div{margin-top:4px;padding:6px 8px;background:#dcf3d4;border:2px solid #9ccf8e;line-height:1.35;overflow-wrap:anywhere}#cdFone .ms.nova{background:#fff}'
    + '@media(prefers-reduced-motion:reduce){#cdFone{animation:none}}';
  const EMPREGO = { cafeteria: 'cafeteria', supermercado: 'mercado', pizzaria: 'pizzaria' };   // o lugar da agenda do mapa e o emprego de lá

  function criar(api) {
    if (!document.getElementById('cdFoneCss')) { const st = document.createElement('style'); st.id = 'cdFoneCss'; st.textContent = CSS; document.head.appendChild(st); }
    const S = api.S, UI = api.UI, px = api.px, M = { ab: false, aba: 'hoje', L: [], k: '', t: 0, tS: 0, vistas: null, fila: [], fi: null, tF: 0, kT: '', guia: '' };
    const Tt = (k, ...a) => { let s = T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
    const no = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const ic = (k, n, c) => { const e = document.createElement('span'); e.innerHTML = px(k, n, c); return e.firstChild; };
    const V = () => (window.FutebolJS._ilhaVila ? window.FutebolJS._ilhaVila.LUGARES : []), lugar = (id) => V().find((l) => l.id === id) || null;
    const nomeLugar = (id) => { let n = ''; try { n = api.nomeDoLugar(id); } catch (e) { n = ''; } const l = lugar(id); return n || (l ? T(l.nome) : ''); };
    const limpa = (t) => { const s = String(t).replace(/^\s*(Missão|Mission|Misión|Missione)\s*:\s*/i, ''); return s.charAt(0).toUpperCase() + s.slice(1); };

    // ================================================================ AS MISSÕES DE HOJE, em linhas
    function missoes() {
      const s = S(), d = s.dados, h = d.hora, L = [], por = (q) => { if (!L.some((r) => r.k === q.k)) L.push(q); };
      try { const q = s.passeio && s.passeio.linha(); if (q) por(q); const f = s.festasVila && s.festasVila.linha(); if (f) por(f); const m = s.rasga && !api.longe() && s.rasga.linha(); if (m) por(m); } catch (e) { /* sem o passeio */ }   // (8.11.0) com quem ele está passeando e a festa do dia
      const onde = (id) => { const l = id && lugar(id); if (!l || !s.mapaIlha) return {}; try { const p = s.mapaIlha.ponto(l); return { x: p.x, z: p.z, ico: l.ico, id }; } catch (e) { return { ico: l.ico, id }; } };
      const naCar = !!(s.carreira && d.modoCarreira && !api.longe()); if (naCar) try { const GC = s.carreira.guia, q = GC && GC.linha(); if (q) por(q); if (GC) for (const r of GC.proximos()) por(r); } catch (e) { /* sem o guia */ }   // (8.14.1) a sugestão do momento e o próximo jogo de cada torneio
      const frases = String(s.missao || '').split('\n').filter(Boolean); let coberta = false;
      if (!api.longe()) {
        let A = []; try { A = s.mapaIlha ? s.mapaIlha.agenda() : []; } catch (e) { A = []; }
        let J = null; try { J = s.torneios && s.torneios.jogosHoje ? s.torneios.jogosHoje() : null; } catch (e) { J = null; }
        if (J) for (const g of J) por(Object.assign({ k: 'tn' + g.id, h: g.h, tit: g.nome, sub: [api.fmtHora(g.h), g.fase, g.c + ' x ' + g.f].join(', ') }, onde(g.id === 'sin' ? 'society2' : 'quadra')));
        const mk = api.marcaDaMissao(), t0 = frases[0] || '';
        for (const q of A) {
          if (q.selo === 'evento' || (J && q.tx === T(TX.torneio))) continue;                                            // a feira e as festas ficam no mapa: não são compromisso dele
          if (q.selo === 'jogo' && q.h != null && h > q.h + 1.5) continue;
          if (q.selo === 'missao' && t0 && q.tx === t0) continue;                                                        // a frase do S.missao entra embaixo, com o lugar dela
          const ho = q.h == null ? '' : api.fmtHora(((q.h % 24) + 24) % 24), nl = nomeLugar(q.id), O = onde(q.id);
          if (q.selo === 'missao' && EMPREGO[q.id] && q.tx === T(TX.trab)) { const H = api.turnoDe(EMPREGO[q.id]); por(Object.assign({ k: 'trab', h: H[0], tit: q.tx, sub: (h >= H[0] ? Tt(TX.ate, api.fmtHora(H[1] % 24)) : Tt(TX.das, api.fmtHora(H[0]), api.fmtHora(H[1] % 24))) + ', ' + nl }, O)); continue; }
          if (q.selo === 'missao' && q.id === 'casa') { por(Object.assign({ k: 'banho', h: 60, tit: q.tx, sub: T(TX.quando) }, O, { ico: 'banho' })); continue; }
          if ((q.quem && t0.includes(q.quem)) || (q.tx === T(TX.racha) && t0.includes('Bryan'))) coberta = true;          // o encontro e o racha já viraram linha: a frase não repete
          por(Object.assign({ k: q.selo + q.id + q.tx, h: q.h == null ? 50 : q.h, tit: q.tx, sub: [ho, nl].filter(Boolean).join(', ') }, O, O.ico ? {} : { ico: q.selo === 'encontro' ? 'encontro' : 'missao' }));
        }
        frases.forEach((f, i) => { if (!i && coberta) return; const q = { k: 'f' + f, h: i ? 51 : 49, txt: limpa(f), ico: 'missao' }; if (!i && mk) { q.x = mk.x; q.z = mk.z; let bd = 12; for (const l of V()) { const p = s.mapaIlha ? s.mapaIlha.ponto(l) : l, r = Math.min(Math.hypot(l.x - mk.x, l.z - mk.z), Math.hypot(p.x - mk.x, p.z - mk.z)); if (r < bd) { bd = r; q.ico = l.ico; q.id = l.id; } } } por(q); });
      } else frases.forEach((f) => por({ k: 'f' + f, h: 49, txt: limpa(f), ico: 'missao' }));
      for (const q of L) if (q.sub) q.sub = q.sub.charAt(0).toUpperCase() + q.sub.slice(1); return L.sort((a, b) => a.h - b.h);
    }
    const CT = () => S().contatos || null, novas = () => (S().dados.zap || []).filter((m) => m.n).length + (CT() ? CT().naoLidas() : 0);   // (8.11.0) os avisos e as conversas com os contatos
    const naMarca = (q) => { const m = S().marca; return !!(m && q.x != null && Math.hypot(m.x - q.x, m.z - q.z) < 3); };

    // ================================================================ O QUE FICA NA TELA: o número no celular, a guia e a barra do turno
    function atualizar() {
      const s = S(), u = UI(); if (!s || !u || !u.cel2) return; try { M.L = missoes(); } catch (e) { if (!M.erro) { M.erro = true; console.warn('[Celular] missões:', e); } }
      if (!M.viu) M.vistas = new Set(M.L.map((q) => q.k));                // o que já existia ao carregar não é novidade
      const n = M.L.length + novas(), tn = n ? String(Math.min(99, n)) : ''; if (u.selo.textContent !== tn) { u.selo.textContent = tn; u.selo.hidden = !tn; u.cel2.setAttribute('aria-label', T(TX.cel) + (tn ? ', ' + tn : '')); }
      if (s.marca) { const q = M.L.find(naMarca), l = !q && s.marca.id ? lugar(s.marca.id) : null, k = q ? q.ico : l ? l.ico : 'bandeira'; if (k !== M.guia) { M.guia = k; u.setaIco.innerHTML = px(k, 18, '#ffffff'); } }
      barraTurno(); if (M.ab) pintar();
    }
    const frac = (D) => Math.max(0, Math.min(1, (S().dados.hora - D.ini) / (D.fim - D.ini)));
    function barraTurno() {
      const b = UI().tur, P = api.turno(), D = P ? P.dados() : null; UI().esq.classList.toggle('comTurno', !!D && !D.oculto); if (!D || D.oculto) { if (!b.hidden) { b.hidden = true; M.kT = ''; } return; }
      const it = D.itens.filter((q) => q.barra !== false).slice(0, 2), k = [D.ico, Math.round(frac(D) * 30), D.fim, it.map((q) => q.ico + q.v + (q.ruim ? '!' : '')), D.mao ? D.mao.k : '', (D.cores || []).map((c) => c.cor)].join('|');
      if (k === M.kT) return; M.kT = k; b.hidden = false; UI().grana.hidden = true; b.replaceChildren(ic(D.ico, 20, '#ffd25a'));
      const tr = no('span', 'tr'), en = no('i'); en.style.width = Math.round(frac(D) * 100) + '%'; tr.appendChild(en); b.append(tr, no('b', '', api.fmtHora(D.fim % 24)));
      for (const q of it) { const e = no('span', 'n' + (q.ruim ? ' ruim' : '')); e.append(ic(q.ico, 16, q.ruim ? '#ff9a8a' : q.ico === 'moeda' ? '#ffd25a' : '#fff0c8'), no('b', '', q.v)); b.appendChild(e); }
      for (const c of (D.cores || []).slice(0, 4)) { const e = no('u'); e.style.background = c.cor; b.appendChild(e); }
      const nm = D.mao && D.mao.no(24); if (nm) { const e = no('span', 'mao'); e.appendChild(nm); b.appendChild(e); }
      b.setAttribute('aria-label', T(TX.turno) + ', ' + api.fmtHora(D.fim % 24));
    }

    // ================================================================ A FICHA: a mensagem que chegou ou a missão nova, do lado do celular
    const recebeFicha = () => { const u = UI(), s = S(); return !!(u && u.esq && u.esq.getClientRects().length && s && s.modo === 'livre' && !document.body.classList.contains('mtIlhaOn') && !document.body.classList.contains('cdMapaOn')); };
    function ficha(o) { if (M.fi && o.missao && M.fi.missao) { M.fila = M.fila.filter((q) => !q.missao); M.fi = null; } if (o.missao) M.fila = M.fila.filter((q) => !q.missao); M.fila.push(o); if (!M.fi) proxima(); }
    function proxima() {                                                 // no meio de uma cena (ou com o mapa aberto) a ficha espera na fila: o tick chama de novo quando a rua volta
      clearTimeout(M.tF); const u = UI(), e = u && u.fichinha; if (!e) return; const o = M.fi = (recebeFicha() && M.fila.shift()) || null; u.esq.classList.toggle('comFicha', !!o); e.hidden = !o; if (!o) return;
      e.className = 'cdFichinha' + (o.missao ? ' mis' : ''); e.replaceChildren(ic(o.ico, 22, o.missao ? '#ffd25a' : '#9ff0b8')); const d = no('div'); if (o.de) d.appendChild(no('b', '', o.de)); d.appendChild(no('span', '', o.txt)); e.appendChild(d); e.setAttribute('aria-label', (o.de ? o.de + ': ' : '') + o.txt); void e.offsetWidth; e.classList.add('entra');
      M.tF = setTimeout(proxima, o.missao ? 5000 : 6000);
    }
    const tremer = () => { const c = UI().cel2; c.classList.remove('toca'); void c.offsetWidth; c.classList.add('toca'); };
    function missao(quieta) {
      const ant = M.vistas, prim = !M.viu; M.viu = true; atualizar(); M.vistas = new Set(M.L.map((q) => q.k)); const nv = ant && M.L.find((r) => !ant.has(r.k)); if (nv || prim) tremer(); if (M.ab || quieta || !M.L.length || !recebeFicha()) return;
      if (!nv && !prim) return;                                          // uma missão que só saiu da lista não chama atenção; a primeira chamada lembra o que há para hoje
      const q = nv || M.L.find(naMarca) || M.L[0]; ficha({ missao: true, ico: q.ico, de: q.tit || '', txt: q.sub || q.txt });
    }
    function tirarMissao() { M.fila = M.fila.filter((q) => !q.missao); if (M.fi && M.fi.missao) proxima(); M.t = 0; }
    function receber(de, linhas) { const d = S().dados, m = { de, l: linhas, q: api.quando(), n: 1 }; d.zap = (d.zap || []).concat(m).slice(-20); M.t = 0; return m; }

    // ================================================================ O CELULAR
    const el = no('div'); el.id = 'cdFone'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', T(TX.cel));
    el.innerHTML = '<div class="tl"><header><span class="ci"></span><b></b><span class="d"></span><button type="button" class="fx"></button></header><div class="rol"></div><div class="st"></div><nav></nav></div>'; (document.getElementById('raizJogo') || document.body).appendChild(el);
    const q = (s) => el.querySelector(s), rol = q('.rol'), st = q('.st'), nav = q('nav'); q('.fx').innerHTML = px('fechar', 16, '#ffffff'); q('.fx').setAttribute('aria-label', T(TX.guardar)); q('.fx').onclick = () => { api.som(); fechar(); };
    const ABAS = [['hoje', 'agenda'], ['mapa', 'mapa'], ['zap', 'celular'], ['pausar', 'pausa']], BT = {};
    for (const [a, i] of ABAS) { const b = no('button'); b.type = 'button'; b.append(ic(i, 20, '#ffffff'), no('span', '', T(TX[a]))); BT[a] = b; b.onclick = () => { api.som(); if (a === 'mapa') { fechar(); api.abrirMapa(); } else if (a === 'pausar') { fechar(); api.alternarPausa(); } else abrir(a); }; nav.appendChild(b); }
    const seloZ = no('em', 'cdSelo'); BT.zap.appendChild(seloZ);
    const naIlha = () => document.body.classList.contains('mtIlhaOn');   // (9.6.5) no mapa da cidade grande o modo é 'cena' e o canto da rua está apagado: quem abre e fecha é o hudMetro.js
    function abrir(aba) {
      const s = S(); if (!s || (s.modo !== 'livre' && !naIlha()) || s.pausado || s.mapaAberto) return false; const u = UI(); if (aba) M.aba = aba; if (!M.ab) { M.ab = true; el.hidden = false; document.body.classList.add('cdFoneOn'); M.fila = []; if (M.fi) proxima(); try { M.L = missoes(); } catch (e) { /* fica a lista de antes */ } }
      if (u.cel2 && u.cel2.blur) u.cel2.blur(); M.k = ''; pintar(); rol.scrollTop = 0; setas(); return true;
    }
    function fechar() { if (!M.ab) return; M.ab = false; el.hidden = true; document.body.classList.remove('cdFoneOn'); M.t = 0; }
    function pintar() {
      const s = S(), d = s.dados, P = api.turno(), D = P ? P.dados() : null, z = d.zap || [];
      if (CT() && M.aba !== 'zap') CT().limparTela(el); if (M.aba === 'zap') { M.lidas = M.lidas || new Set(); for (const m of z) if (m.n) { m.n = 0; M.lidas.add(m); } document.querySelectorAll('#cdNotif .nt').forEach((e) => e.remove()); } else M.lidas = null;
      const nz = novas(), tz = nz ? String(nz) : ''; if (seloZ.textContent !== tz) seloZ.textContent = tz; seloZ.hidden = !tz;
      const comMapa = !s.dentro && !api.longe(); if (BT.mapa.hidden === comMapa) BT.mapa.hidden = !comMapa; for (const a in BT) BT[a].classList.toggle('on', a === M.aba);
      const n = api.nivelComida(), cf = api.cafeEfeito(), kst = [d.fakes, Math.round(n * 100), d.precisaBanho || '', cf ? cf.tier : ''].join('|');
      if (kst !== M.kst) {
        M.kst = kst; const e = (i, c, t, cl) => { const x = no('span', cl); x.append(ic(i, 15, c), document.createTextNode(t)); return x; }; st.replaceChildren(e('moeda', '#8a5a00', String(d.fakes), (d.fakes | 0) < 0 ? 'neg' : ''), e('coxa', '#b5521a', Math.round(n * 100) + '%'));
        if (d.precisaBanho) st.appendChild(e('banho', d.precisaBanho === 'cloro' ? '#2f6f9a' : '#2f7a2a', T(TX.suado))); if (cf) st.appendChild(e('cafe', '#7a4a14', T(TX.ativo)));
      }
      const k = M.aba === 'zap' ? 'z' + z.length + (z.length ? z[z.length - 1].q + z[z.length - 1].l[0] : '') + (CT() ? CT().chave() : '') : 'h' + (s.dentro ? 1 : 0) + JSON.stringify(M.L.map((r) => [r.k, r.sub, naMarca(r)])) + (D ? [Math.round(frac(D) * 60), D.itens.map((r) => r.v), D.mao && D.mao.k, (D.cores || []).map((c) => c.cor)].join() : '') + (s.bilhetes ? s.bilhetes.tem().length : '') + (s.halloween && s.halloween.podeVestir() ? s.halloween.agoraUsa() : ''); if (k === M.k) return; M.k = k;
      if (M.aba === 'zap') {
        const av = z.slice().reverse().map((m) => { const e = no('section', 'ms' + (M.lidas.has(m) ? ' nova' : '')), p = no('p'); p.append(no('b', '', m.de), no('span', '', m.q || '')); e.appendChild(p); for (const t of m.l) e.appendChild(no('div', '', t)); return e; });
        if (CT()) CT().tela({ no, ic, el, rol, som: api.som, avisos: av, fechar, refazer: (topo) => { M.k = ''; if (topo) rol.scrollTop = 0; pintar(); } }); else rol.replaceChildren(...(av.length ? av : [no('p', 'vz', T(TX.semMsg))])); return;   // (8.11.0) os contatos, as conversas e, embaixo, os avisos
      }
      const F = []; if (D) F.push(cartaoTurno(D, P));
      for (const r of M.L) {
        const vai = r.x != null && !s.dentro, e = no(vai ? 'button' : 'div', 'li' + (naMarca(r) ? ' sel' : '')), t = no('div'); if (vai) e.type = 'button'; e.append(ic(r.ico || 'missao', 20, naMarca(r) ? '#a8601a' : '#2f6f9a'), t);
        if (r.tit) { const sm = no('small'); (r.foco ? [String(r.sub)] : String(r.sub).split(', ')).forEach((x, i, L) => { sm.append(i ? ' ' : '', no('span', '', x + (i < L.length - 1 ? ',' : ''))); }); t.append(no('b', '', r.tit), sm); }   // cada parte quebra inteira: a hora numa linha, o lugar na outra
        else t.appendChild(no('span', '', r.txt));
        if (vai && d.modoCarreira && s.carreira && s.carreira._M.vis) { e.onclick = () => { api.som(); fechar(); const f = r.foco || lugarNoMapa(r); if (f) s.carreira.focar(f); }; } else if (vai) { const o = no('span', 'on'), m = no('span', 'm'), sv = ic('seta', 14, naMarca(r) ? '#a8601a' : '#2f6f9a'); o.append(m, sv); e.appendChild(o); r.elM = m; r.elS = sv; if (naMarca(r)) e.setAttribute('aria-pressed', 'true'); e.onclick = () => { api.som(); marcar(r); }; }
        F.push(e);
      }
      if (!M.L.length) F.push(no('p', 'vz', T(TX.nada))); const BI = s.bilhetes; if (BI && BI.tem().length) { const e = no('button', 'li'), t = no('div'); e.type = 'button'; t.append(no('b', '', BI.rotulo()), no('small', '', BI.conta())); e.append(ic('missao', 20, '#2f6f9a'), t); e.onclick = () => { const L = BI.tem(); BI.abrir(L[L.length - 1]); }; F.push(e); }   // (8.13.0) os bilhetes pescados, sempre à mão
      const HW = s.halloween; if (HW && HW.podeVestir()) { const e = no('button', 'li'), t = no('div'); e.type = 'button'; t.append(no('b', '', HW.rotulo()), no('small', '', HW.agoraUsa())); e.append(ic('missao', 20, '#7a4fb0'), t); e.onclick = () => { api.som(); fechar(); HW.guardaRoupa(); }; F.push(e); }   // (8.13.0) a fantasia, só no dia do Halloween
      const y = rol.scrollTop; rol.replaceChildren(...F); rol.scrollTop = y; setas();
    }
    function cartaoTurno(D, P) {
      const e = no('section', 'tu'), c = no('div', 'c'), tr = no('span'), en = no('i'); en.style.width = Math.round(frac(D) * 100) + '%'; tr.appendChild(en); c.append(ic(D.ico, 20, '#a8601a'), no('b', '', T(TX.turno)), tr, no('b', '', api.fmtHora(D.fim % 24))); e.appendChild(c); const it = no('div', 'it');
      for (const r of D.itens) { const x = no('span', r.ruim ? 'ruim' : ''); x.append(ic(r.ico, 14, r.ruim ? '#a82018' : '#7a4a14'), document.createTextNode(r.tx)); it.appendChild(x); }
      const nm = D.mao && D.mao.no(24); if (nm) { const x = no('span', '', T(TX.mao)); x.appendChild(nm); it.appendChild(x); } for (const r of D.cores || []) { const x = no('span'), u = no('u'); u.style.background = r.cor; x.append(u, document.createTextNode(T(TX.repor) + ' ' + r.tx)); it.appendChild(x); }
      const b = no('button', '', T(TX.acel)); b.type = 'button'; b.onclick = () => { fechar(); P.acelerar(); }; e.append(it, b); return e;
    }
    // (8.14.1) no modo carreira, com o mapa na tela, tocar numa linha mostra o lugar nele (9.6.0: andando na rua, marca o destino, como na história). O pino certo é o que está mais perto do lugar da linha
    function lugarNoMapa(r) { const H = S().mapaIlha && S().mapaIlha._M.hud, L = H ? H._M.pins : []; let b = null, bd = 30; for (const p of L) { const l = r.id && lugar(r.id), k = Math.min(Math.hypot(p.l.x - r.x, p.l.z - r.z), l ? Math.hypot(p.l.x - l.x, p.l.z - l.z) : 1e9); if (k < bd) { bd = k; b = p.l.id; } } return b; }
    function marcar(r) {                                                 // o destino é escolha dele: o lugar da missão continua guardado (como no "Marcar destino" do mapa)
      const s = S(), mm = api.marcaDaMissao(), J = s.jog; if (Math.hypot(J.x - r.x, J.z - r.z) < 3) { fechar(); return; }
      if (naMarca(r)) api.definirMarca(null); else { api.definirMarca(r.x, r.z); s.marca.mao = true; s.marca.id = r.id || null; } s.marcaMis = mm; fechar(); atualizar();
    }
    function setas() {                                                   // a hora do alto, a distância e a direção de cada missão, do ponto de vista da câmera
      const s = S(), J = s.jog, sy = Math.sin(s.cam.yaw), cy = Math.cos(s.cam.yaw), h = api.fmtHora(s.dados.hora), b = q('header b'); if (b.textContent !== h) { b.textContent = h; q('.d').textContent = api.dataCurta(); const c = api.ceu(); if (c !== M.ceu) { M.ceu = c; q('.ci').innerHTML = px(c, 17, '#ffd25a'); } }
      if (M.aba !== 'hoje' || s.dentro) return;
      for (const r of M.L) if (r.elM && r.x != null) { const dx = r.x - J.x, dz = r.z - J.z, t = Math.round(Math.hypot(dx, dz)) + ' m'; if (r.elM.textContent !== t) r.elM.textContent = t; r.elS.style.transform = 'rotate(' + Math.atan2(dx * cy + dz * -sy, dx * -sy + dz * -cy).toFixed(2) + 'rad)'; }
    }
    function tick(dt) {
      const s = S(); if (M.ab && ((!naIlha() && (s.modo !== 'livre' || !UI().esq.getClientRects().length)) || s.pausado || s.mapaAberto || s.ligando)) fechar();
      if (!M.viu && (M.tV = (M.tV || 0) + dt) > 5) M.viu = true;
      if ((M.t -= dt) <= 0) { M.t = 0.5; const velhos = M.L; atualizar(); if (M.ab && M.aba === 'hoje') for (const r of M.L) if (!r.elM) { const v = velhos.find((x) => x.k === r.k); if (v) { r.elM = v.elM; r.elS = v.elS; } } }   // a lista é refeita, mas as linhas da tela são as mesmas
      if (!M.fi && !M.ab && M.fila.length && recebeFicha()) proxima();
      if (M.ab && (M.tS -= dt) <= 0) { M.tS = 0.12; setas(); }
    }
    function limpar() { if (CT()) CT().limparTela(el); clearTimeout(M.tF); M.fila = []; fechar(); const u = UI(); if (M.fi) { M.fi = null; proxima(); } if (u && u.tur) u.tur.hidden = true; el.remove(); }
    UI().fichinha.onclick = () => { const o = M.fi; if (!o) return; api.som(); if (CT() && o.id) CT().abrirEm(o.id); abrir(o.missao ? 'hoje' : 'zap'); };
    return { abrir, fechar, aberto: () => M.ab, tick, atualizar, missao, tirarMissao, receber, ficha, recebeFicha, tremer, missoes, limpar, nome: () => T(TX.cel), selo: () => UI().selo.textContent, _M: M };
  }

  window.FutebolJS = window.FutebolJS || {};
  const mod = { id: 'celularCidade', nome: 'A HUD da cidadezinha no celular', nucleoMinimo: '8.6.1', iniciar: async () => {}, criar };
  window.FutebolJS._celularCidade = mod; if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(mod);
})();
