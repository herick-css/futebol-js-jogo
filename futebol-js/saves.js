/* =====================================================================
   FUTEBOL JS · saves.js · (9.7.0, pedido do Herick) CUIDAR DOS JOGOS SALVOS
   ---------------------------------------------------------------------
   - O que faz: a tela "Gerenciar" (menu Carregar, e no meio do jogo quando a memória enche). Mostra os 5 espaços de cada modo, com o tamanho,
     e deixa APAGAR (com confirmação), SALVAR EM ARQUIVO e ABRIR UM ARQUIVO (o backup, ou levar o jogo para outro aparelho).
   - Quem chama: jogo.js (menu Carregar e o aviso da memória cheia, o módulo Memoria). Baixado só quando é preciso.
   - Os saves continuam onde sempre estiveram: história 1 a 5 e carreira 11 a 15 em 'futebolJs.saves.v1'; Mestre em 'futebolJs.mestre.v1' (o índice) e
     '...v1.s1' a 's5' (cada clube). Aqui só se lê, apaga e grava nesses lugares.
   - O arquivo: { jogo: 'jogabunito-save', v: 1, versao, modo, nome, data, save, indice? }. Quem abre um arquivo passa por conferir(): modo conhecido, formato
     certo, até 6 MB, sem os sinais < e > nos textos (nada do arquivo vira código na tela).
   - No aplicativo da loja, window.FutebolJS.salvarArquivo(nome, texto), se existir, cuida de guardar o arquivo; no navegador é um download.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    tit: X('Jogos salvos', 'Saved games', 'Partidas guardadas', 'Partite salvate', 'Parties sauvegardées'),
    historia: X('História', 'Story', 'Historia', 'Storia', 'Histoire'), carreira: X('Carreira', 'Career', 'Carrera', 'Carriera', 'Carrière'), mestre: X('Mestre', 'Club Master', 'Maestro', 'Maestro', 'Maître'),
    arq: X('Salvar arquivo', 'Save file', 'Guardar archivo', 'Salva file', 'Fichier'), apagar: X('Apagar', 'Delete', 'Borrar', 'Elimina', 'Effacer'), abrir: X('Abrir arquivo', 'Open file', 'Abrir archivo', 'Apri file', 'Ouvrir un fichier'),
    voltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'), vazio: X('Vazio', 'Empty', 'Vacío', 'Vuoto', 'Vide'), uso: X('em uso agora', 'in use now', 'en uso ahora', 'in uso ora', 'en cours'),
    certeza: X('Apagar de vez?', 'Delete for good?', '¿Borrar del todo?', 'Eliminare per sempre?', 'Effacer pour de bon ?'), nao: X('Não', 'No', 'No', 'No', 'Non'),
    cheia: X('A memória encheu. Apague um jogo antigo ou guarde em arquivo.', 'Storage is full. Delete an old game or save it to a file.', 'La memoria se llenó. Borra una partida vieja o guárdala en un archivo.', 'La memoria è piena. Elimina una vecchia partita o salvala in un file.', 'La mémoire est pleine. Efface une ancienne partie ou enregistre-la dans un fichier.'),
    ocupa: X('Ocupado: {0}', 'Used: {0}', 'Ocupado: {0}', 'Occupato: {0}', 'Utilisé : {0}'),
    apagou: X('Apagado.', 'Deleted.', 'Borrado.', 'Eliminato.', 'Effacé.'), saiu: X('Arquivo salvo: {0}', 'File saved: {0}', 'Archivo guardado: {0}', 'File salvato: {0}', 'Fichier enregistré : {0}'),
    entrou: X('Pronto: {0}, espaço {1}.', 'Done: {0}, slot {1}.', 'Listo: {0}, espacio {1}.', 'Fatto: {0}, spazio {1}.', 'C’est fait : {0}, emplacement {1}.'),
    ruim: X('Este arquivo não é um jogo salvo daqui.', 'This file is not a saved game from here.', 'Este archivo no es una partida guardada de aquí.', 'Questo file non è una partita salvata di qui.', 'Ce fichier n’est pas une partie sauvegardée d’ici.'),
    lotado: X('Os 5 espaços de {0} estão cheios. Apague um e abra o arquivo de novo.', 'All 5 {0} slots are full. Delete one and open the file again.', 'Los 5 espacios de {0} están llenos. Borra uno y abre el archivo de nuevo.', 'I 5 spazi di {0} sono pieni. Eliminane uno e riapri il file.', 'Les 5 emplacements de {0} sont pleins. Efface-en un et rouvre le fichier.'),
    semLugar: X('Não coube na memória. Apague um jogo e tente de novo.', 'It didn’t fit in storage. Delete a game and try again.', 'No cupo en la memoria. Borra una partida e inténtalo de nuevo.', 'Non c’è spazio in memoria. Elimina una partita e riprova.', 'Pas assez de mémoire. Efface une partie et réessaie.'),
    voltou: X('Pronto: o jogo voltou a ser guardado.', 'Done: the game is being saved again.', 'Listo: el juego vuelve a guardarse.', 'Fatto: il gioco viene di nuovo salvato.', 'C’est bon : le jeu est de nouveau sauvegardé.'),
  };
  const CH = 'futebolJs.saves.v1', CHM = 'futebolJs.mestre.v1', MODOS = ['historia', 'carreira', 'mestre'], LIM = 6e6;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tam = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1000)) + ' KB').replace('.', ',');
  const bruto = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const total = () => { let n = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + (localStorage.getItem(k) || '').length; } } catch (e) { /* sem armazenamento */ } return n; };
  const peso = (modo, x) => (modo === 'mestre' ? bruto(CHM + '.s' + x.n).length : x.sv ? JSON.stringify(x.sv).length : 0);

  // ---- as três ações (também para os testes)
  function apagar(modo, n) {
    if (modo === 'mestre') { try { localStorage.removeItem(CHM + '.s' + n); const I = salvo.ler(CHM, {}) || {}; delete I[n]; localStorage.setItem(CHM, JSON.stringify(I)); } catch (e) { return false; } return true; }
    apagarSave(MODOS_SAVE[modo] + n); return true;
  }
  function pacote(modo, n) {
    const x = espacosDoModo(modo)[n - 1]; if (!x) return null; const P = { jogo: 'jogabunito-save', v: 1, versao: typeof VERSAO_JOGO !== 'undefined' ? VERSAO_JOGO : '', modo, data: new Date().toISOString() };
    if (modo === 'mestre') { let s = null; try { s = JSON.parse(bruto(CHM + '.s' + n)); } catch (e) { s = null; } return s ? Object.assign(P, { nome: (x.sv && x.sv.nome) || '', indice: x.sv, save: s }) : null; }
    const pend = Memoria.pendente(MODOS_SAVE[modo] + n), sv = pend || x.sv;   // (o que não coube na memória é mais novo do que o guardado)
    return sv ? Object.assign(P, { nome: sv.nome || '', save: sv }) : null;
  }
  async function exportar(modo, n) {
    const P = pacote(modo, n); if (!P) return ''; const d = new Date(), z = (v) => String(v).padStart(2, '0');
    const limpo = String(P.nome || 'jogo').normalize('NFD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'jogo', nome = 'jogabunito-' + modo + '-' + limpo + '-' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '.json', texto = JSON.stringify(P);
    if (typeof window.FutebolJS.salvarArquivo === 'function') { const r = await window.FutebolJS.salvarArquivo(nome, texto); return r === false ? '' : nome; }
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([texto], { type: 'application/json' })); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000);
    return nome;
  }
  // o arquivo é de fora: nada dele entra sem passar por aqui
  function conferir(o) {
    if (!o || typeof o !== 'object' || o.jogo !== 'jogabunito-save' || !o.save || typeof o.save !== 'object') return null;
    const limpa = (v, f) => { if (f > 60) return null; if (typeof v === 'string') return v.replace(/[<>]/g, ''); if (Array.isArray(v)) return v.map((x) => limpa(x, f + 1)); if (v && typeof v === 'object') { const r = {}; for (const k of Object.keys(v)) if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') r[k.replace(/[<>]/g, '')] = limpa(v[k], f + 1); return r; } return v; };
    const save = limpa(o.save, 0), nm = (v) => (typeof v === 'string' ? v : '').slice(0, 40);
    if (o.modo === 'mestre') return save.clube && typeof save.clube === 'object' ? { modo: 'mestre', save, indice: Object.assign({ nome: nm(save.clube.nome), resumo: nm(o.indice && limpa(String(o.indice.resumo || ''), 0)), data: new Date().toISOString() }) } : null;
    if (!save.historia || typeof save.historia !== 'object' || !/^[A-Za-z0-9]{1,24}$/.test(String(save.fase || ''))) return null;
    save.nome = nm(save.nome); save.resumo = nm(save.resumo); if (!Number.isFinite(Date.parse(save.data))) save.data = new Date().toISOString();
    return { modo: modoDoSave(save), save };
  }
  // devolve { modo, n } ou { erro: 'ruim' | 'lotado' | 'semLugar', modo }
  function importar(texto, emJogo) {                                     // emJogo: o espaço do jogo aberto (pode ainda parecer vazio): nunca recebe o arquivo
    let R = null; try { R = texto.length <= LIM ? conferir(JSON.parse(texto)) : null; } catch (e) { R = null; } if (!R) return { erro: 'ruim' };
    const L = espacosDoModo(R.modo), x = L.find((y) => !y.sv && y.slot !== emJogo && !Memoria.pendente(y.slot)); if (!x) return { erro: 'lotado', modo: R.modo };
    try {
      if (R.modo === 'mestre') { localStorage.setItem(CHM + '.s' + x.n, JSON.stringify(R.save)); try { const I = salvo.ler(CHM, {}) || {}; I[x.n] = R.indice; localStorage.setItem(CHM, JSON.stringify(I)); } catch (e) { localStorage.removeItem(CHM + '.s' + x.n); throw e; } }
      else { const T0 = lerSaves(); T0[x.slot] = R.save; localStorage.setItem(CH, JSON.stringify(T0)); }
    } catch (e) { return { erro: 'semLugar', modo: R.modo }; }
    return { modo: R.modo, n: x.n };
  }

  // ---------------------------------------------------------------- A TELA
  const CSS = '#svGer{position:absolute;inset:0;z-index:2147480000;display:flex;align-items:center;justify-content:center;background:rgba(10,6,3,.9);padding:6px;box-sizing:border-box;touch-action:none}' +
    '#svGer .cx{width:min(700px,100%);max-height:100%;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;background:#2a1206;border:4px solid #95531f;box-shadow:inset 0 0 0 2px #c98532;color:#fff0c8;padding:8px 10px}' +
    '#svGer .tp{flex:none;display:flex;align-items:center;gap:8px}#svGer h2{margin:0 auto 0 0;font:700 15px/1.1 var(--font-display);letter-spacing:.08em;text-transform:uppercase;color:#f0a020}#svGer .oc{font:600 12px/1.2 var(--font-body);opacity:.85;white-space:nowrap}' +
    '#svGer button{min-height:44px;box-sizing:border-box;padding:4px 12px;font:700 12px/1.15 var(--font-display);letter-spacing:.04em;text-transform:uppercase;color:#fff0c8;background:#6b3a16;border:3px solid #1a0c04;box-shadow:inset 0 2px 0 rgba(255,220,150,.35);cursor:pointer;touch-action:none}' +
    '#svGer button:disabled{opacity:.45;cursor:default}#svGer button.on,#svGer button.pr{background:#2f7a34}#svGer button.pg{background:#a8321e}#svGer button:focus-visible{outline:2px solid #fff0c8}' +
    '#svGer .ab{flex:none;display:flex;gap:6px}#svGer .ab button{flex:1}#svGer .ls{flex:1 1 auto;min-height:0;overflow-y:auto;touch-action:pan-y;display:flex;flex-direction:column;gap:4px}' +
    '#svGer .li{flex:none;display:flex;align-items:center;gap:8px;min-height:48px;background:rgba(255,240,200,.1);padding:2px 6px;box-sizing:border-box}#svGer .li.vz{min-height:30px;opacity:.55}#svGer .li i{font:700 18px/1 var(--font-display);font-style:normal;color:#f0a020;width:16px;text-align:center}' +
    '#svGer .li div{flex:1;min-width:0}#svGer .li b{display:block;font:700 13px/1.2 var(--font-body);overflow-wrap:anywhere}#svGer .li small{display:block;font:500 11px/1.25 var(--font-body);opacity:.85}' +
    '#svGer .ms{flex:none;margin:0;font:600 12px/1.3 var(--font-body);text-align:center;color:#ffd88a}#svGer .ms:empty{display:none}#svGer .pe{flex:none;display:flex;gap:8px;justify-content:center}#svGer .pe button{flex:0 1 220px}';
  let EL = null;
  // o: { modo, emJogo: o espaço aberto agora (não dá para apagar), cheia, aoFechar }
  function abrir(o) {
    o = o || {}; if (EL) EL.remove(); if (!document.getElementById('svGerCss')) { const st = document.createElement('style'); st.id = 'svGerCss'; st.textContent = CSS; document.head.appendChild(st); }
    let modo = MODOS.includes(o.modo) ? o.modo : 'historia', certeza = 0, msg = o.cheia ? T(TX.cheia) : '';
    const el = (EL = document.createElement('div')); el.id = 'svGer'; (document.getElementById('raizJogo') || document.body).appendChild(el);
    const quando = (iso) => { if (!Number.isFinite(Date.parse(iso))) return ''; try { return new Date(iso).toLocaleDateString(({ pt: 'pt-BR', en: 'en-US', es: 'es-ES', it: 'it-IT', fr: 'fr-FR' })[Idioma.atual] || 'pt-BR'); } catch (e) { return ''; } };
    const avisa = (aberto) => { try { window.dispatchEvent(new CustomEvent('futebolJs:telaSaves', { detail: { aberto } })); } catch (e) { /* navegador antigo */ } };
    const tentar = () => { if (Memoria.cheia() && Memoria.tentar()) msg = T(TX.voltou); };
    function pinta() {
      const L = espacosDoModo(modo);
      el.innerHTML = '<div class="cx" role="dialog" aria-modal="true" aria-label="' + esc(T(TX.tit)) + '"><div class="tp"><h2>' + esc(T(TX.tit)) + '</h2><span class="oc">' + esc(Tf(TX.ocupa, tam(total()))) + '</span></div>' +
        '<div class="ab">' + MODOS.map((m) => '<button type="button" data-m="' + m + '"' + (m === modo ? ' class="on"' : '') + '>' + esc(T(TX[m])) + ' ' + espacosDoModo(m).filter((x) => x.sv).length + '/5</button>').join('') + '</div><div class="ls">' +
        L.map((x) => { const uso = o.emJogo && x.slot === o.emJogo; return !x.sv ? '<div class="li vz"><i>' + x.n + '</i><div><small>' + esc(T(TX.vazio)) + '</small></div></div>'
          : '<div class="li"><i>' + x.n + '</i><div><b>' + esc(x.sv.nome || '') + '</b><small>' + esc([quando(x.sv.data), tam(peso(modo, x)), uso ? T(TX.uso) : ''].filter(Boolean).join(' · ')) + '</small></div>' +
            (certeza === x.n ? '<small style="flex:none">' + esc(T(TX.certeza)) + '</small><button type="button" class="pg" data-sim="' + x.n + '">' + esc(T(TX.apagar)) + '</button><button type="button" data-nao="1">' + esc(T(TX.nao)) + '</button>'
              : '<button type="button" data-ex="' + x.n + '">' + esc(T(TX.arq)) + '</button><button type="button" data-ap="' + x.n + '"' + (uso ? ' disabled' : '') + '>' + esc(T(TX.apagar)) + '</button>') + '</div>'; }).join('') +
        '</div><p class="ms" role="status">' + esc(msg) + '</p><div class="pe"><button type="button" data-in="1">' + esc(T(TX.abrir)) + '</button><button type="button" class="pr" data-fe="1">' + esc(T(TX.voltar)) + '</button></div></div>';
    }
    const fechar = () => { window.removeEventListener('keydown', tecla, true); el.remove(); if (EL === el) EL = null; avisa(false); if (o.aoFechar) o.aoFechar(); };
    const tecla = (e) => { if (e.code === 'Tab' || e.code === 'Enter' || e.code === 'Space') return; e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); fechar(); } };   // (as teclas do jogo não passam por baixo da tela)
    window.addEventListener('keydown', tecla, true);
    function pedirArquivo() {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.style.display = 'none'; el.appendChild(i);
      i.onchange = () => { const F = i.files && i.files[0]; if (!F) return; if (F.size > LIM * 2) { msg = T(TX.ruim); pinta(); return; } const l = new FileReader(); l.onload = () => { const r = importar(String(l.result || ''), o.emJogo); certeza = 0; if (r.modo) modo = r.modo; msg = r.erro === 'ruim' ? T(TX.ruim) : r.erro === 'lotado' ? Tf(TX.lotado, T(TX[r.modo])) : r.erro ? T(TX.semLugar) : Tf(TX.entrou, T(TX[r.modo]), r.n); pinta(); }; l.onerror = () => { msg = T(TX.ruim); pinta(); }; l.readAsText(F); };
      i.click();
    }
    el.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; try { if (Som.clique) Som.clique(); } catch (e2) { /* sem som */ } const D = b.dataset;
      if (D.fe) { fechar(); return; } if (D.in) { pedirArquivo(); return; }
      if (D.m) { modo = D.m; certeza = 0; msg = ''; } else if (D.ap) { certeza = +D.ap; msg = ''; } else if (D.nao) certeza = 0;
      else if (D.sim) { certeza = 0; apagar(modo, +D.sim); msg = T(TX.apagou); tentar(); }
      else if (D.ex) { let n = ''; try { n = await exportar(modo, +D.ex); } catch (e2) { console.warn('[Saves] arquivo:', e2); } msg = n ? Tf(TX.saiu, n) : ''; }
      if (el.isConnected) pinta();
    };
    avisa(true); pinta(); return el;
  }
  window.FutebolJS.registrarFase({ id: 'saves', nome: 'Jogos salvos', nucleoMinimo: '9.7.0', iniciar: async () => {}, abrir, apagar, pacote, conferir, importar, exportar, aberta: () => !!EL });
})();
