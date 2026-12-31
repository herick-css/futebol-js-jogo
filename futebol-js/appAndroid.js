/* =====================================================================
   FUTEBOL JS · appAndroid.js · (9.14.0, pedido do Herick) O JOGO DENTRO DO APLICATIVO ANDROID
   ---------------------------------------------------------------------
   - Só entra quando o jogo roda no aplicativo (pasta android/ do repositório): o index.html chama este arquivo se existir window.AppAndroid,
     a ponte que o MainActivity.java oferece. No navegador, no Canva e no pendrive ele nem é baixado. Não é fase.
   - Vem antes do jogo.js, porque a cópia dos saves precisa voltar antes de o jogo procurar por eles.
   - O QUE ELE LIGA:
       SAIR do menu           FutebolJS.sairDoApp()              fecha o aplicativo (jogo.js, VoltarMenu.sair)
       EXPORTAR um save       FutebolJS.salvarArquivo(nome, tx)  o Android pergunta onde guardar (saves.js). Importar já funciona pelo botão do jogo
       DOWNLOADS              o vídeo do replay e os times do Editar     salvos pelo Android, com a mesma pergunta
       ANÚNCIOS               FutebolJS.anuncioRecompensado()    tentar de novo e outros prêmios: sem anúncio para mostrar, o jogador não é punido
                              FutebolJS.anuncioCinema(seg)       o cinema que paga: só paga se o anúncio foi visto
       O BOTÃO VOLTAR         AppJogo.voltar()                   na partida pausa, no menu pergunta se quer sair, no resto fecha o que está aberto (Esc)
       CÓPIA DOS SAVES        a cada 2 min e ao sair da tela, tudo do localStorage vai para um arquivo do aplicativo, que o backup do Android leva para a
                              conta Google da pessoa. Celular novo ou jogo reinstalado: a cópia volta sozinha na primeira abertura
       PRIVACIDADE            Configurações ganha o botão da política de privacidade (a Play Store exige) e, onde a lei pede (Europa), o de rever a escolha sobre os anúncios
   - OS TEXTOS: os botões dizem quantos anúncios são, em vez de segundos (TEXTOS). Texto novo de anúncio com segundos no jogo: acrescente aqui a versão do aplicativo.
   - DESEMPENHO: nada por quadro. A cópia só é escrita quando algum save mudou.
   ===================================================================== */
(function () {
  'use strict';
  const P = window.AppAndroid; if (!P) return;
  // a tela cheia e a posição deitada são do aplicativo
  try { Element.prototype.requestFullscreen = undefined; } catch (e) { /* nada */ }

  // ================================================================= A CÓPIA DOS SAVES
  const FORA = /voltarMenu$/, vazio = () => { for (let i = 0; i < localStorage.length; i++) if (/^futebolJs\./.test(localStorage.key(i))) return false; return true; };
  const tudo = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!FORA.test(k)) o[k] = localStorage.getItem(k); } return o; };
  const marca = (o) => { let h = 0; for (const k of Object.keys(o).sort()) { const v = k + o[k], n = v.length; for (let i = 0; i < n; i++) h = (h * 31 + v.charCodeAt(i)) | 0; h = (h * 31 + v.length) | 0; } return h; };   // o texto inteiro: pular letras deixava passar a mudança de um número
  let ultima = null;
  try { if (vazio()) { const tx = P.lerCopia(); if (tx) try { const o = JSON.parse(tx); for (const k of Object.keys(o)) if (typeof o[k] === 'string') localStorage.setItem(k, o[k]); } catch (e) { P.separarCopia(); throw e; } } ultima = marca(tudo()); } catch (e) { console.warn('[App] cópia dos saves:', e); }   // cópia que não abre: fica guardada à parte, a nova não passa por cima dela
  function copiar() { try { if (vazio()) return; const o = tudo(), m = marca(o); if (m === ultima) return; if (P.guardarCopia(JSON.stringify(o))) ultima = m; } catch (e) { console.warn('[App] cópia dos saves:', e); } }
  setInterval(copiar, 120000); document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(copiar, 60); });   // (o jogo salva primeiro, no mesmo aviso)

  // ================================================================= OS PEDIDOS AO ANDROID (a resposta chega em AppJogo.resposta)
  const espera = {}; let num = Date.now() % 1e9;
  const pedir = (fn, prazo) => new Promise((ok) => { const n = ++num; espera[n] = ok; try { fn(n); } catch (e) { delete espera[n]; ok(''); return; } if (prazo) setTimeout(() => { if (espera[n]) { delete espera[n]; ok(''); } }, prazo); });
  // 'visto' | 'fechou' | '' (não havia anúncio). Dois formatos: o PREMIADO, que o jogador escolhe ver, e o de TELA CHEIA, entre uma partida livre e outra (o combinado da tela do Herick, livre.js)
  const anuncio = (tipo) => pedir((n) => P.anuncio(n, tipo || 'premiado'));
  // tudo o que o jogo entrega como download (o vídeo do replay, os times do Editar): o aplicativo pergunta onde guardar
  const clique = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download || !/^blob:/.test(this.href)) return clique.call(this); const nome = this.download;
    fetch(this.href).then((r) => r.blob()).then((b) => new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok([b.type, String(l.result).split(',')[1] || '']); l.onerror = no; l.readAsDataURL(b); })).then(([tipo, d]) => pedir((n) => P.salvarBase64(n, nome, tipo || 'application/octet-stream', d))).catch((e) => console.warn('[App] salvar:', e));
  };
  const TX = { pt: ['Privacidade dos anúncios', 'Política de privacidade'], en: ['Ad privacy', 'Privacy policy'], es: ['Privacidad de los anuncios', 'Política de privacidad'], it: ['Privacy degli annunci', 'Informativa sulla privacy'], fr: ['Confidentialité des annonces', 'Politique de confidentialité'] };
  const visivel = (el) => !!(el && !el.hidden && el.getClientRects().length);

  // ================================================================= OS TEXTOS DOS ANÚNCIOS
  // No aplicativo quem decide a duração é o Google, e o AdMob exige que o botão diga exatamente o que vem: em vez de segundos, quantos anúncios são. A chave é o texto em português do jogo
  const TEXTOS = {
    'Ver um anúncio de {0} s ao final de cada partida': ['Ver um anúncio ao final de cada partida', 'Watch an ad at the end of each match', 'Ver un anuncio al final de cada partido', 'Guardare una pubblicità alla fine di ogni partita', 'Regarder une pub à la fin de chaque match'],
    'Ver um anúncio de 1 min uma única vez enquanto o jogo estiver aberto': ['Ver um anúncio agora e nenhum outro na partida livre enquanto o jogo estiver aberto', 'Watch one ad now and no others in Quick Match while the game is open', 'Ver un anuncio ahora y ningún otro en el partido libre mientras el juego esté abierto', 'Guardare una pubblicità adesso e nessun’altra nella partita libera finché il gioco resta aperto', 'Regarder une pub maintenant et aucune autre en match libre tant que le jeu est ouvert'],
    'Anúncio de 1 min, se quiser': ['Um anúncio, se quiser', 'One ad, if you like', 'Un anuncio, si quieres', 'Una pubblicità, se vuoi', 'Une pub, si vous voulez'],
    'Anúncio de 30 s: comeu e dormiu bem': ['1 anúncio: comeu e dormiu bem', '1 ad: ate and slept well', '1 anuncio: comió y durmió bien', '1 pubblicità: ha mangiato e dormito bene', '1 pub : bien mangé et dormi'],
    'Anúncio de 1 min: também treinou': ['2 anúncios: também treinou', '2 ads: also trained', '2 anuncios: también entrenó', '2 pubblicità: si è anche allenato', '2 pubs : s’est aussi entraîné'],
    'Anúncio de 30 s: acordar no dia do jogo (comeu e dormiu bem)': ['1 anúncio: acordar no dia do jogo (comeu e dormiu bem)', '1 ad: wake up on match day (ate and slept well)', '1 anuncio: despertar el día del partido (comió y durmió bien)', '1 pubblicità: svegliarsi il giorno della partita (mangiato e dormito bene)', '1 pub : se réveiller le jour du match (bien mangé et bien dormi)'],
    'Anúncio de 1 min: também treinou (sobe só a confiança do técnico)': ['2 anúncios: também treinou (sobe só a confiança do técnico)', '2 ads: also trained (only the coach’s confidence goes up)', '2 anuncios: también entrenó (solo sube la confianza del técnico)', '2 pubblicità: anche allenato (sale solo la fiducia dell’allenatore)', '2 pubs : entraîné aussi (seule la confiance du coach monte)'],
    'Ver 30 s de anúncio': ['Ver 1 anúncio', 'Watch 1 ad', 'Ver 1 anuncio', 'Guarda 1 pubblicità', 'Regarder 1 pub'],
    'Ver 1 min de anúncio': ['Ver 2 anúncios', 'Watch 2 ads', 'Ver 2 anuncios', 'Guarda 2 pubblicità', 'Regarder 2 pubs'],
    'Sessão de 15 s (+30 fakes)': ['1 anúncio (+30 fakes)', '1 ad (+30 fakes)', '1 anuncio (+30 fakes)', '1 pubblicità (+30 fakes)', '1 pub (+30 fakes)'],
    'Sessão de 30 s (+100 fakes)': ['2 anúncios (+100 fakes)', '2 ads (+100 fakes)', '2 anuncios (+100 fakes)', '2 pubblicità (+100 fakes)', '2 pubs (+100 fakes)'],
    'Anúncio de 15 s: +1 bola': ['1 anúncio: +1 bola', '1 ad: +1 ball', '1 anuncio: +1 balón', '1 pubblicità: +1 pallone', '1 pub : +1 ballon'],
    'Anúncio de 30 s: +3 bolas': ['2 anúncios: +3 bolas', '2 ads: +3 balls', '2 anuncios: +3 balones', '2 pubblicità: +3 palloni', '2 pubs : +3 ballons'],
    'Simular (anúncio de 15 s)': ['Simular (1 anúncio)', 'Simulate (1 ad)', 'Simular (1 anuncio)', 'Simula (1 pubblicità)', 'Simuler (1 pub)'],
    'Ver um anúncio de {0} s e ganhar {1} fakes': ['Ver 1 anúncio e ganhar {1} fakes', 'Watch 1 ad and get {1} fakes', 'Ver 1 anuncio y ganar {1} fakes', 'Guarda 1 pubblicità e ricevi {1} fakes', 'Regarder 1 pub et gagner {1} fakes'],
    'Quer assistir a um anúncio de 15 segundos para jogar a partida de novo?': ['Quer assistir a um anúncio para jogar a partida de novo?', 'Want to watch an ad to play the match again?', '¿Quieres ver un anuncio para jugar el partido otra vez?', 'Vuoi guardare un annuncio per rigiocare la partita?', 'Tu veux regarder une pub pour rejouer le match ?'],
    'Bilhete de 15 s (+{0} fakes)': ['Bilhete de 1 anúncio (+{0} fakes)', '1-ad ticket (+{0} fakes)', 'Boleto de 1 anuncio (+{0} fakes)', 'Biglietto da 1 pubblicità (+{0} fakes)', 'Billet de 1 pub (+{0} fakes)'],
    'Bilhete de 30 s (+{0} fakes)': ['Bilhete de 2 anúncios (+{0} fakes)', '2-ad ticket (+{0} fakes)', 'Boleto de 2 anuncios (+{0} fakes)', 'Biglietto da 2 pubblicità (+{0} fakes)', 'Billet de 2 pubs (+{0} fakes)'],
    'Mais um de 15 s (+{0} fakes)': ['Mais 1 anúncio (+{0} fakes)', '1 more ad (+{0} fakes)', '1 anuncio más (+{0} fakes)', 'Un’altra pubblicità (+{0} fakes)', 'Encore 1 pub (+{0} fakes)'],
    'Mais um de 30 s (+{0} fakes)': ['Mais 2 anúncios (+{0} fakes)', '2 more ads (+{0} fakes)', '2 anuncios más (+{0} fakes)', 'Altre 2 pubblicità (+{0} fakes)', 'Encore 2 pubs (+{0} fakes)'],
    'Trinta segundos! Assim que eu gosto.': ['Dois! Assim que eu gosto.', 'Two! That’s what I like.', '¡Dos! Así me gusta.', 'Due! Così mi piace.', 'Deux ! C’est comme ça que j’aime.'],
    'Quinze segundinhos. Já ajuda!': ['Um só. Já ajuda!', 'Just one. It helps!', 'Uno solo. ¡Ya ayuda!', 'Uno solo. Già aiuta!', 'Un seul. Ça aide déjà !'],
    'Cada 30 segundos seus valem ouro. Ou melhor: valem 100 fakes.': ['Cada minuto seu vale ouro. Ou melhor: vale 100 fakes.', 'Every minute of yours is worth gold. Or rather: worth 100 fakes.', 'Cada minuto tuyo vale oro. O mejor: vale 100 fakes.', 'Ogni tuo minuto vale oro. Anzi: vale 100 fakes.', 'Chaque minute de ton temps vaut de l’or. Ou plutôt : 100 fakes.'],
    'Qual sessão vai ser hoje? Quinze ou trinta segundos de pura emoção?': ['Qual sessão vai ser hoje? Um ou dois anúncios de pura emoção?', 'Which showing will it be today? One or two ads of pure excitement?', '¿Qué función va a ser hoy? ¿Uno o dos anuncios de pura emoción?', 'Quale spettacolo oggi? Una o due pubblicità di pura emozione?', 'Quelle séance aujourd’hui ? Une ou deux pubs de pure émotion ?'],
    'O anúncio de 30 segundos conta que você comeu bem e dormiu cedo nos dias pulados. O de 1 minuto conta que você também treinou.': ['Um anúncio conta que você comeu bem e dormiu cedo nos dias pulados. Dois contam que você também treinou.', 'One ad counts as you eating well and sleeping early on the skipped days. Two count as you training too.', 'Un anuncio cuenta que comiste bien y dormiste temprano en los días saltados. Dos cuentan que también entrenaste.', 'Una pubblicità conta che hai mangiato bene e dormito presto nei giorni saltati. Due contano che ti sei anche allenato.', 'Une pub compte que tu as bien mangé et dormi tôt les jours sautés. Deux comptent que tu t’es aussi entraîné.'],
    'Anúncio de 30 s: pular 1 mês': ['1 anúncio: pular 1 mês', '1 ad: skip 1 month', '1 anuncio: saltar 1 mes', '1 pubblicità: salta 1 mese', '1 pub : sauter 1 mois'],
    'Anúncio de 30 s: pular até a volta': ['1 anúncio: pular até a volta', '1 ad: skip to your return', '1 anuncio: saltar hasta la vuelta', '1 pubblicità: salta fino al rientro', '1 pub : sauter jusqu’au retour'],
    'Ver o anúncio (30 s)': ['Ver o anúncio', 'Watch the ad', 'Ver el anuncio', 'Guarda la pubblicità', 'Regarder la pub'],
  };
  function ligarTextos() {
    if (typeof T !== 'function' || window.T.app) return; const antes = window.T, IX = { pt: 0, en: 1, es: 2, it: 3, fr: 4 };
    const nova = (k) => { const q = TEXTOS[k]; if (q) return q[IX[Idioma.atual] || 0]; const r = antes(k); return typeof k === 'string' && k.indexOf('Você vê 30 s de anúncio') === 0 ? r.replace('30 s de anúncio', 'um anúncio').replace('a 30 s ad', 'an ad').replace('30 s de anuncio', 'un anuncio').replace('30 s di pubblicità', 'una pubblicità').replace('30 s de pub', 'une pub') : r; };
    nova.app = true; nova.tem = (k) => !!TEXTOS[k]; window.T = nova;
  }

  window.AppJogo = {
    resposta(n, v) { const f = espera[n]; if (f) { delete espera[n]; f(v); } },
    copiar,
    // o botão (ou o gesto) voltar do Android. Devolve false quando o jogo não tem o que fechar: aí o aplicativo vai para o fundo
    voltar() {
      try {
        if (!window.FutebolJS || document.getElementById('capaJogo') || (typeof Abertura !== 'undefined' && Abertura.ativa) || !localStorage.getItem('futebolJs.idioma.v1')) return false;   // a capa, as logos e a primeira escolha do idioma
        const at = document.activeElement; if (at && /^(INPUT|TEXTAREA)$/.test(at.tagName)) { at.blur(); return true; }
        if (typeof G !== 'undefined' && G.state === 'play' && visivel(document.getElementById('pauseBtn')) && typeof pauseGame === 'function') { pauseGame(); return true; }
        if (typeof G !== 'undefined' && G.state === 'paused' && typeof resumeGame === 'function') { resumeGame(); return true; }
        const q = (x) => document.querySelector(x);                        // o mapa da cidade grande não ouve o Esc: fecha o celular, tira da pausa ou pausa
        if (document.body.classList.contains('mtIlhaOn') && !visivel(q('#mtCard'))) { const b = visivel(q('#cdFone')) ? q('#cdFone .fx') : visivel(q('#cdPausa')) ? q('#cdPausa .cdCont') : q('#cdFone nav button:last-child'); if (b) { b.click(); return true; } }
        const s = [...document.querySelectorAll('[data-acao="sair"]')].find(visivel); if (s) { const r = s.getBoundingClientRect(), c = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (c && s.contains(c)) { s.click(); return true; } }   // o menu, sem nada por cima: a pergunta de sair
        const alvo = at && at !== document.body && at.isConnected ? at : document.body;
        for (const tipo of ['keydown', 'keyup']) alvo.dispatchEvent(new KeyboardEvent(tipo, { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
        return true;
      } catch (e) { console.warn('[App] voltar:', e); return true; }
    },
    botaoConfig() { let v = false; try { v = !!P.temPrivacidade(); } catch (e) { v = false; } const t = TX[typeof Idioma !== 'undefined' ? Idioma.atual : 'pt'] || TX.pt, b = (a, x) => '<button type="button" class="pxBtn" data-acao="' + a + '">' + x + '</button>'; return (v ? b('privAnuncio', t[0]) : '') + b('politicaApp', t[1]); },
    abrirPolitica() { try { P.abrirPolitica(); } catch (e) { /* sem navegador */ } },
    abrirPrivacidade() { try { P.abrirPrivacidade(); } catch (e) { /* sem o formulário */ } },
  };
  (function ligar() {
    const F = window.FutebolJS; if (!F || !F.registrarFase) { setTimeout(ligar, 60); return; }
    F.sairDoApp = () => { copiar(); P.sair(); };
    F.salvarArquivo = async (nome, texto) => (await pedir((n) => P.salvarArquivo(n, nome, texto))) === 'ok';
    F.anuncioRecompensado = async () => (await anuncio()) !== 'fechou';
    F.anuncioCinema = async (seg, op) => {
      const nome = (op && op.nome) || ''; if (nome === 'livre-fim') { await anuncio('tela'); return true; }
      const n = nome === 'livre-unico' || /^mestre-/.test(nome) ? 1 : seg >= 60 || (seg === 30 && (!nome || /^(treino|complexo)-/.test(nome))) ? 2 : 1;   // a opção que paga mais são dois anúncios, e o botão diz isso (TEXTOS, abaixo)
      for (let i = 0; i < n; i++) { const r = await anuncio(); if (r === 'fechou' || (!i && r !== 'visto')) return false; } return true;   // o segundo não chegou: vale o que ele já viu
    };
    ligarTextos();
  })();
})();
