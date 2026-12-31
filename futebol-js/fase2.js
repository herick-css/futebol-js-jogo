/* =====================================================================
   FUTEBOL JS · fase2.js · Fase 2 — "Dez anos depois" (arquivo SEPARADO do jogo.js)
   ---------------------------------------------------------------------
   8.16.0 — (pedido do Herick) O PRIMEIRO EMPREGO usa a mesma pilha de avisos do resto do jogo (Efeitos, no jogo.js): a tela "Tranquilo +2" só existia aqui.
     Os corações da conversa em casa e a grosseria com o vizinho também vão para a pilha; a mariposa só vem no que ele lembra depois.
   8.1.2 — (pedidos do Herick) AS VAGAS DO COMPUTADOR: títulos e descrições que dizem o trabalho de verdade, com o horário e QUANTO PAGA (PAGA_EMPREGO
     do jogo.js); com clube, o emprego é o clube (acertarEmprego) e a tela mostra o salário por jogo. No celular deitado o anúncio cabe
     inteiro. A CARTA DA PENEIRA é reativa a quem namora com ele (PAR_CARTA) e tem a cena sozinho (o envelope por baixo da porta e a
     mensagem de quem é mais amigo: MSG_CARTA). O emprego de antes fica em cidade.exEmprego para a despedida (vidaB.js).
   8.0.39 — (pedido do Herick) A CAMA NO BRASILEIRÃO B: além de dormir, um anúncio opcional acorda direto no dia do próximo jogo
     (30 s: comeu e dormiu cedo nos dias pulados; 1 min: também treinou, e isso só sobe a confiança do técnico). A conta é do
     serieb.js (dados.puloB); a opção aparece depois da conversa com o Herick (cinema.js), que marca cidade.pro.puloB.
   6.6.17 — ENCONTRO NO QUARTO: o jogador e a Lúcia sentam com 0,82 m entre os dois na cama (antes 0,6: os ombros e os braços se atravessavam).
   6.1.0 — SONO: dormir sempre leva para o dia seguinte (antes, quem dormia depois da meia-noite acordava no mesmo dia). Dormiu mal
     (depois das 22h; na noite de trabalho da pizzaria, depois das 2h) ou apagou de sono: −5 de Saudável (Sono.registrar, soma toda noite)
     e reclama ao acordar; dormiu bem não reclama. Noite de trabalho (pizzaria, quinta a domingo): acorda às 9h e apaga às 4h.
   Como funciona
     - O jogo.js NÃO traz este arquivo junto. Quando a Fase 1 termina, o jogo baixa o fase2.js do mesmo lugar de onde veio
       (GitHub → jsDelivr, ou a pasta local), roda e chama iniciar(ctx).
     - O carregador do Canva não muda: ele continua baixando só o jogo.js.
     - Suba o fase2.js no GitHub junto do jogo.js (mesma pasta futebol-js/) e atualize o versao.txt.
     - Como a Fase 1, este arquivo usa as variáveis internas do jogo.js (makeAthlete, Lote, scene, camera, GANCHO_RENDER, Dialogo,
       Escolha, Musica, Som, T/Tf/Tg, I18N, HistoriaSave...). Por isso nucleoMinimo exige a versão do jogo.js em que ele foi feito.

   O que a fase recebe em ctx
     ctx.historia   tudo o que está salvo da história: { fase1: {...}, fase2: {...} }  (cópia: mexer aqui não grava nada)
     ctx.personagem nome, apelido, nomeCamisa, numero, aparencia, pe, genero, voz...   (cópia)
     ctx.args       { retomar: 'inicio' | 'emprego' | 'escada' | 'fim' } quando a fase é aberta por um save (tela CARREGAR; o jogo.js chama a fase)
                    { volta: true } o jogador voltou do prédio vindo da cidade; { volta: true, acordar: true } além de voltar,
                    a madrugada() da cidade pegou ele acordado até as 2h: acorda direto na cama em vez de parar na entrada do prédio
     ctx.api        ferramentas do jogo: T, Tf, Tg, Tgf, Dialogo, Escolha, Musica, Som, Atributos, salvo, PERSONAGEM, esperar(ms) e api.historia
     ctx.raiz       elemento onde as telas da fase podem ser colocadas

   O QUE ESTA FASE FAZ
     1. Continua a narração da Fase 1 (tela preta): "Mas... isso não é tudo..." e salva o jogo (história + espaço de save "CARREGAR").
     2. A tela de anos avança 10 anos (a mesma tela de "12 anos atrás": de {ano-12} até {ano-2}) e o personagem diz "Quando eu tinha 16...".
     3. O QUARTO do personagem (às escuras: ele acorda, liga a luz, usa o computador/guarda-roupa/banheiro) com cores e objetos
        de quarto masculino ou feminino (PERSONAGEM.genero). Dois pôsteres (imagens minúsculas embutidas em POSTER_A / POSTER_B).
     4. O guarda-roupa: 18 roupas masculinas e 22 femininas, cada uma com 4 cores: primária, secundária, detalhes e estampa.
        (7.1.12) Cada roupa tem o seu ESTILO (estampar: listras, xadrez, tie-dye, desenho, texto, bolso, zíper...; só a de time tem
        escudo), a BARRA da blusa cobre a cintura da calça (barraRoupa) e mais 25 roupas por gênero vêm da loja (loja: 1, só aparecem
        no guarda-roupa depois de compradas: dados.roupasLoja).
     5. O computador: navegador → site "LoggedOn" → 3 notificações de vaga → escolher UM emprego (Mercado, Cafeteria ou Pizzaria).
        Qualquer um dá pontos em "Tranquilo" (espectro Tranquilo ↔ Problemático). A escolha fica salva.
     6. A escada do prédio (4 lances, câmeras fixas que mudam) com o vizinho que fuma, até a porta da rua.
        (7.6.23) Depois do 1º dia o vizinho (o Seu Alcimar, vizinho.js) só fica na escada nas horas da rotina dele (o cigarro da manhã
        e o da noite) e a conversa é a do vizinho.js: reage ao dia 1 (vizinho.grosso: a grosseria fica salva), se apresenta, e depois
        papos, reações e o limite de 2 papos por dia (o mesmo papoDia da cidade).
        Na porta da rua a fase passa o bastão para a CIDADEZINHA (cidade.js, arquivo separado; se ele não vier, fica o "Continua...").

   O QUE FICA SALVO (FutebolJS.historia.ler('fase2'))
     { ponto, ano, idade, luz, roupa: { id, cores:[c1,c2,c3,c4] }, emprego: 'mercado'|'cafeteria'|'pizzaria'|null,
       tranquilo: número (positivo = Tranquilo, negativo = Problemático),
       vizinho: { pediuCigarro, mandouFumarFora, perguntouComer, sabeValdemar, grosso } }   (grosso: 7.6.23)
     e um save no espaço da tela CARREGAR: { fase:'fase2', ponto, autosave:true, historia, personagem, versao }. Espaço usado: o que já
     tem autosave da fase 2; senão o primeiro vazio; senão o mais antigo. Salva no começo ('inicio'), ao escolher o emprego
     ('emprego') e ao chegar na escada ('escada'). Textos novos: tabela TRAD_F2 (en/es/it/fr), registrada no I18N ao carregar.
   - (8.6.0) o bicho adotado na veterinária mora no quarto (bichoNoQuarto, adocao.js).
   - (8.4.22) as roupas da Botão e Linha (vit 'ind', vendidas pelo Índigo no irmaos.js).
   ===================================================================== */
(function () {
  'use strict';

  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const esperar = (ms) => (typeof Cena !== 'undefined' ? Cena.esperar(ms) : new Promise((r) => setTimeout(r, ms)));   // pulável (botão "Pular cena")
  const pulando = () => typeof Cena !== 'undefined' && Cena.pulando;
  const rad = Math.PI / 180;
  const OX = 2000;                       // onde as cenas ficam no mundo (longe do campo, da Fase 1 e do criador)
  const IDADE = 16, ANOS_ATRAS = 12, ANOS_FRENTE = 10;
  let UI = null, S = null, API = null;

  // ------------------------------------------------------------------ pôsteres (imagens minúsculas de propósito: baixa qualidade)
  const POSTER_A = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCAAkACQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCdPC+noCFnm+U56qT0+lVr3RbOGNtkkz7sAjKj+lO/tGVlMSA+dg7TnrVRUmWJmnkLzA7hzj04/Q0mxrUdb6VbGaNYWkZS21vmGR+lbS6XZptDTspP97aP6VS0ue5aOSMxqTCdyHcBgkfj61Df6hPE6eYCzEZLY7Uaiuaq6XZuu7z2/Aj/AAorC/tSZsmJSV/KimFzVTS4Qqr5LKAevmcisFxfTXtyluP3cD/Mc9sn862/tMm7PyhAoYknnBJH9KqwXJjeYqjkSSZJ45/+tXKq1R/Z/EhS8jRt4hbf6RawmUSqNzFwevNMKW+os8M0QWSMYKg44pkFysUbwqDgDjjj8KY0oSUTAYYjaT3xVSqTi9i+WTXNbQf/AGTAoAEUgAHGJBRTTdMT96isPrcv5TP2y/lMGa5kYbc4HtT4LqVIGw546e1FFW27EX0Fgu55JQGlbHtVtpn6E5ooobfNY1o6z1AOT3ooorne5zz+Jn//2Q==';
  const POSTER_B = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCAAhACwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDKi2pNgnAqeSzbcG7NTVjWWUZIXPU0/wAx92xmAA4yaRKTY+xiSR2EikbSeQR/Wq86He656GrkcflyBoztcruyBncPpUJhD85+Z+RmhKSbuU1oVZchBgVEJB3FWZlcMqkYNN8hT944NMgnC4VvUdMVBcTlz8gBLDjH8I71eZfnyp6LUTgLA5CgEg8D1pRdncpOwWszFAWPRStQGc+dGAoG1Rz681WR9sZIPO7irunqJpiQoLBQRntWstjV/C3/AF/WpdeJph5zIAfpVWSLLnIq7mcxmPHFV2YocFSx9ax9DEkX+lU7r/Vn6GiimtxrczD/AKlPrWvpP+s/4AKKK1fwmktjUX7r1UfrRRXOtzN7H//Z';

  // ------------------------------------------------------------------ guarda-roupa
  // t: bermuda | calca | short | saia | vestido | jardineira.  m: 1 = manga longa.  c: [primária, secundária, terciária]
  //   primária = blusa/vestido · secundária = calça, short, saia (ou a barra do vestido) · terciária = detalhes (barra, gola, meias)
  const PAL = ['#f2f2ee', '#1c1c1f', '#8c9199', '#c8352b', '#e8742a', '#f2c230', '#6cae3e', '#1f7a4d', '#3fb7b0', '#3a64b8', '#1f3a73', '#7a4fb0',
    '#d95fa0', '#f4a6c0', '#7a4a2a', '#d8c39a', '#4a6fa5', '#2a3f66', '#9bd1f0', '#a3162a', '#556b2f', '#ffb199', '#b9b6ae', '#5b5f66'];
  const ROUPAS = {
    M: [
      { n: 'Camiseta e bermuda', t: 'bermuda', e: { d: 'onda' }, c: ['#3a64b8', '#8c9199', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta e calça jeans', t: 'calca', e: { txt: 'RIO' }, c: ['#f2f2ee', '#2a3f66', '#c8352b', '#c8352b'] },
      { n: 'Moletom com capuz', t: 'calca', m: 1, capuz: 1, solta: 1, e: { p: 'moletom' }, c: ['#7a7e86', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Polo e bermuda', t: 'bermuda', e: { p: 'polo' }, c: ['#1f7a4d', '#d8c39a', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta de barra colorida', t: 'calca', e: { p: 'barra' }, c: ['#f2f2ee', '#4a6fa5', '#c8352b', '#c8352b'] },
      { n: 'Jaqueta e calça', t: 'calca', m: 1, jaqueta: 1, solta: 1, e: { p: 'ziper' }, c: ['#1c1c1f', '#2a3f66', '#f2c230', '#f2c230'] },
      { n: 'Camisa social e calça', t: 'calca', m: 1, dentro: 1, e: { p: 'social' }, c: ['#9bd1f0', '#1f3a73', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camisa de time e short', t: 'short', time: 1, c: ['#c8352b', '#f2f2ee', '#1c1c1f'] },
      { n: 'Agasalho esportivo', t: 'calca', m: 1, solta: 1, e: { p: 'esporte', ziper: 1 }, c: ['#1f3a73', '#1f3a73', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta e short curto', t: 'short', e: { d: 'raio' }, c: ['#e8742a', '#1c1c1f', '#f2f2ee', '#1c1c1f'] },
      { n: 'Camiseta de manga longa', t: 'calca', m: 1, e: { p: 'listras' }, c: ['#556b2f', '#1c1c1f', '#d8c39a', '#d8c39a'] },
      { n: 'Moletom e bermuda', t: 'bermuda', m: 1, capuz: 1, solta: 1, e: { p: 'moletom', txt: 'GOL' }, c: ['#a3162a', '#8c9199', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta e jeans escuro', t: 'calca', e: { d: 'estrela' }, c: ['#7a4fb0', '#2a3f66', '#f2f2ee', '#f2c230'] },
      { n: 'Camiseta larga e bermuda', t: 'bermuda', solta: 1, e: { p: 'faixa' }, c: ['#f2c230', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Camisa social e bermuda', t: 'bermuda', e: { p: 'social', listrasV: 1 }, c: ['#f2f2ee', '#7a4a2a', '#1f3a73', '#9bd1f0'] },
      { n: 'Regata e bermuda', t: 'bermuda', regata: 1, e: { p: 'listras' }, c: ['#f2f2ee', '#2a3f66', '#c8352b', '#2a3f66'] },
      { n: 'Regata de time e short', t: 'short', time: 1, regata: 1, c: ['#3a64b8', '#f2f2ee', '#f2c230'] },
      { n: 'Regata e calça jeans', t: 'calca', regata: 1, e: { d: 'sol' }, c: ['#1c1c1f', '#4a6fa5', '#f2f2ee', '#e8742a'] },
      // (7.1.12) ROUPAS DA LOJA (Golaço Esportes, com a Kelly): loja: 1 + preco. Ficam SEMPRE no fim da lista (o save guarda o número)
      //   e só aparecem no guarda-roupa depois de compradas (dados.roupasLoja = [nomes]).
      { n: 'Camiseta marinheiro', t: 'bermuda', loja: 3, vit: 'ind', preco: 180, e: { p: 'listras' }, c: ['#f2f2ee', '#1f3a73', '#1f3a73', '#1f3a73'] },
      { n: 'Camiseta tie-dye', t: 'short', loja: 1, preco: 240, e: { p: 'tiedye' }, c: ['#f4a6c0', '#3a64b8', '#3fb7b0', '#f2c230'] },
      { n: 'Camiseta camuflada', t: 'calca', loja: 1, preco: 220, e: { p: 'camuflado' }, c: ['#556b2f', '#1c1c1f', '#2e3b1f', '#b9a36a'] },
      { n: 'Camisa xadrez', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 300, e: { p: 'xadrez', botoes: 1 }, c: ['#a3162a', '#2a3f66', '#1c1c1f', '#1c1c1f'] },
      { n: 'Camiseta degradê', t: 'bermuda', loja: 1, preco: 220, e: { p: 'degrade' }, c: ['#3fb7b0', '#1c1c1f', '#f2f2ee', '#1f3a73'] },
      { n: 'Camiseta de bolinhas', t: 'short', loja: 3, vit: 'ind', preco: 180, e: { p: 'bolinhas' }, c: ['#c8352b', '#f2f2ee', '#f2f2ee', '#f2f2ee'] },
      { n: 'Moletom com estampa', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 1, preco: 380, e: { p: 'moletom', d: 'bola' }, c: ['#1f3a73', '#8c9199', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta palmeira', t: 'bermuda', loja: 1, preco: 200, e: { d: 'palmeira' }, c: ['#9bd1f0', '#d8c39a', '#f2f2ee', '#1f7a4d'] },
      { n: 'Camiseta pôr do sol', t: 'short', loja: 3, vit: 'ind', preco: 260, e: { p: 'degrade', d: 'sol' }, c: ['#f2c230', '#1c1c1f', '#f2f2ee', '#c8352b'] },
      { n: 'Camiseta diagonal', t: 'calca', loja: 1, preco: 200, e: { p: 'diagonal' }, c: ['#1c1c1f', '#4a6fa5', '#f2f2ee', '#e8742a'] },
      { n: 'Camiseta bicolor', t: 'bermuda', loja: 1, preco: 190, e: { p: 'meia' }, c: ['#f2c230', '#2a3f66', '#1c1c1f', '#1f7a4d'] },
      { n: 'Camiseta raglan', t: 'calca', m: 1, loja: 1, preco: 210, e: { p: 'ombros' }, c: ['#f2f2ee', '#1c1c1f', '#1c1c1f', '#c8352b'] },
      { n: 'Corta-vento', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 1, preco: 420, e: { p: 'faixa', ziper: 1 }, c: ['#3fb7b0', '#1c1c1f', '#f2f2ee', '#7a4fb0'] },
      { n: 'Camiseta montanha', t: 'calca', loja: 1, preco: 210, e: { d: 'montanha' }, c: ['#2a3f66', '#5b5f66', '#f2f2ee', '#9bd1f0'] },
      { n: 'Camiseta coroa', t: 'bermuda', loja: 3, vit: 'ind', preco: 230, e: { d: 'coroa' }, c: ['#1c1c1f', '#1c1c1f', '#c8352b', '#f2c230'] },
      { n: 'Camiseta craque', t: 'short', loja: 1, preco: 200, e: { txt: 'CRAQUE', d: 'bola', dy: 14 }, c: ['#1f7a4d', '#f2f2ee', '#f2c230', '#f2f2ee'] },
      { n: 'Polo listrada', t: 'bermuda', loja: 3, vit: 'ind', preco: 280, e: { p: 'polo', listras: 1 }, c: ['#1f3a73', '#d8c39a', '#f2f2ee', '#f2f2ee'] },
      { n: 'Regata listrada', t: 'bermuda', regata: 1, loja: 1, preco: 160, e: { p: 'listrasV' }, c: ['#f2f2ee', '#3a64b8', '#3a64b8', '#3fb7b0'] },
      { n: 'Camisa havaiana', t: 'bermuda', loja: 3, vit: 'ind', preco: 320, e: { p: 'havaiana', botoes: 1 }, c: ['#3fb7b0', '#d8c39a', '#f2c230', '#f2f2ee'] },
      { n: 'Moletom raio', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 1, preco: 360, e: { p: 'moletom', d: 'raio' }, c: ['#1c1c1f', '#1c1c1f', '#f2f2ee', '#f2c230'] },
      { n: 'Camisa social listrada', t: 'calca', m: 1, dentro: 1, loja: 3, vit: 'ind', preco: 340, e: { p: 'social', listrasV: 1 }, c: ['#f2f2ee', '#1c1c1f', '#f2f2ee', '#3a64b8'] },
      { n: 'Agasalho retrô', t: 'calca', m: 1, solta: 1, loja: 1, preco: 400, e: { p: 'esporte', ziper: 1, faixa: 1 }, c: ['#c8352b', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta smile', t: 'bermuda', loja: 1, preco: 190, e: { d: 'smile' }, c: ['#7a4fb0', '#5b5f66', '#f2f2ee', '#f2c230'] },
      { n: 'Regata de basquete', t: 'short', regata: 1, loja: 1, preco: 260, e: { p: 'esporte', num: '23' }, c: ['#e8742a', '#e8742a', '#1c1c1f', '#f2f2ee'] },
      { n: 'Camiseta estrelada', t: 'calca', loja: 1, preco: 240, e: { p: 'listrasFinas', d: 'estrela' }, c: ['#1f3a73', '#4a6fa5', '#f2f2ee', '#f2c230'] },      // (mais 30 da loja: entram depois das outras para os números das já salvas não mudarem)
      { n: 'Camiseta oceano', t: 'bermuda', loja: 1, preco: 210, e: { p: 'degrade', d: 'onda' }, c: ['#9bd1f0', '#2a3f66', '#f2f2ee', '#1f3a73'] },
      { n: 'Camiseta vintage listrada', t: 'calca', loja: 3, vit: 'ind', preco: 190, e: { p: 'listrasFinas' }, c: ['#d8c39a', '#7a4a2a', '#7a4a2a', '#a3162a'] },
      { n: 'Camisa jeans', t: 'calca', m: 1, loja: 3, vit: 'ind', preco: 330, e: { p: 'social', botoes: 1 }, c: ['#4a6fa5', '#1c1c1f', '#9bd1f0', '#f2f2ee'] },
      { n: 'Moletom degradê', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 1, preco: 390, e: { p: 'degrade' }, c: ['#7a4fb0', '#1c1c1f', '#f2f2ee', '#3fb7b0'] },
      { n: 'Camiseta trovão', t: 'short', loja: 1, preco: 220, e: { p: 'faixa', d: 'raio' }, c: ['#1c1c1f', '#1c1c1f', '#f2c230', '#f2c230'] },
      { n: 'Polo xadrez', t: 'bermuda', loja: 3, vit: 'ind', preco: 290, e: { p: 'xadrez', g: 'polo' }, c: ['#1f7a4d', '#d8c39a', '#1c1c1f', '#f2c230'] },
      { n: 'Regata tropical', t: 'bermuda', regata: 1, loja: 1, preco: 210, e: { p: 'havaiana' }, c: ['#f2c230', '#1f3a73', '#c8352b', '#1f7a4d'] },
      { n: 'Camiseta verde-oliva', t: 'calca', loja: 1, preco: 200, e: { p: 'ombros' }, c: ['#556b2f', '#1c1c1f', '#1c1c1f', '#d8c39a'] },
      { n: 'Jaqueta universitária', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 1, preco: 450, e: { p: 'ombros', ziper: 1 }, c: ['#a3162a', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta número 10', t: 'short', loja: 1, preco: 230, e: { num: '10' }, c: ['#f2c230', '#1f7a4d', '#1f7a4d', '#1f7a4d'] },
      { n: 'Camiseta coração', t: 'bermuda', loja: 3, vit: 'ind', preco: 180, e: { d: 'coracao' }, c: ['#f2f2ee', '#5b5f66', '#c8352b', '#c8352b'] },
      { n: 'Camisa social xadrez', t: 'calca', m: 1, dentro: 1, loja: 3, vit: 'ind', preco: 360, e: { p: 'xadrez', botoes: 1, g: 'polo' }, c: ['#f2f2ee', '#2a3f66', '#3a64b8', '#9bd1f0'] },
      { n: 'Camiseta neon', t: 'short', loja: 1, preco: 240, e: { p: 'diagonal' }, c: ['#6cae3e', '#1c1c1f', '#1c1c1f', '#f2c230'] },
      { n: 'Agasalho noturno', t: 'calca', m: 1, solta: 1, loja: 1, preco: 430, e: { p: 'esporte', ziper: 1 }, c: ['#1c1c1f', '#1c1c1f', '#7a4fb0', '#3fb7b0'] },
      { n: 'Camiseta estrela cadente', t: 'calca', loja: 1, preco: 250, e: { p: 'listrasFinas', d: 'estrela' }, c: ['#2a3f66', '#1c1c1f', '#4a6fa5', '#f2c230'] },
      { n: 'Camiseta bolinhas azul', t: 'bermuda', loja: 3, vit: 'ind', preco: 180, e: { p: 'bolinhas' }, c: ['#3a64b8', '#d8c39a', '#f2f2ee', '#f2f2ee'] },
      { n: 'Moletom flor', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 3, vit: 'ind', preco: 370, e: { p: 'moletom', d: 'flor' }, c: ['#ffb199', '#8c9199', '#f2f2ee', '#c8352b'] },
      { n: 'Regata vermelha e preta', t: 'short', regata: 1, loja: 1, preco: 170, e: { p: 'meia' }, c: ['#c8352b', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Camiseta tie-dye verde', t: 'bermuda', loja: 1, preco: 250, e: { p: 'tiedye' }, c: ['#6cae3e', '#5b5f66', '#1f7a4d', '#f2c230'] },
      { n: 'Camiseta montanha nevada', t: 'calca', m: 1, loja: 1, preco: 260, e: { p: 'degrade', d: 'montanha' }, c: ['#4a6fa5', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta GOL', t: 'short', loja: 1, preco: 210, e: { p: 'barra', txt: 'GOL' }, c: ['#f2f2ee', '#1c1c1f', '#c8352b', '#c8352b'] },
      { n: 'Corta-vento listrado', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 1, preco: 440, e: { p: 'listras', ziper: 1 }, c: ['#f2c230', '#1c1c1f', '#1c1c1f', '#1f3a73'] },
      { n: 'Camiseta sol nascente', t: 'bermuda', loja: 1, preco: 200, e: { d: 'sol' }, c: ['#e8742a', '#d8c39a', '#f2f2ee', '#f2c230'] },
      { n: 'Camiseta camuflada areia', t: 'calca', loja: 1, preco: 230, e: { p: 'camuflado' }, c: ['#d8c39a', '#7a4a2a', '#b9a36a', '#7a4a2a'] },
      { n: 'Polo de tênis', t: 'short', loja: 1, preco: 270, e: { p: 'polo', faixa: 1 }, c: ['#f2f2ee', '#f2f2ee', '#1f7a4d', '#1f7a4d'] },
      { n: 'Camiseta smile neon', t: 'bermuda', loja: 1, preco: 220, e: { p: 'listrasV', d: 'smile' }, c: ['#1c1c1f', '#5b5f66', '#f2f2ee', '#6cae3e'] },
      { n: 'Camiseta coroa dourada', t: 'calca', m: 1, loja: 1, preco: 260, e: { d: 'coroa' }, c: ['#7a4fb0', '#1c1c1f', '#f2f2ee', '#f2c230'] },
      { n: 'Regata de praia', t: 'short', regata: 1, loja: 1, preco: 190, e: { p: 'degrade', d: 'palmeira' }, c: ['#f2c230', '#3fb7b0', '#f2f2ee', '#e8742a'] },
      { n: 'Camiseta bola de ouro', t: 'bermuda', loja: 1, preco: 280, e: { d: 'bola' }, c: ['#1c1c1f', '#1c1c1f', '#f2f2ee', '#f2c230'] },
      { n: 'Jaqueta jeans', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 3, vit: 'ind', preco: 480, e: { p: 'ziper' }, c: ['#4a6fa5', '#2a3f66', '#f2f2ee', '#9bd1f0'] },
      // (8.0.9) AS TRÊS LOJAS DA CIDADE GRANDE (metropole.js + roupasMetro.js): loja: 2, vit = 'alf' (alfaiataria, a mais cara) | 'str'
      //   (streetwear) | 'ger' (a loja geral). 15 por loja e por gênero, SEMPRE no fim da lista (o save guarda o número). Compradas: roupasLoja.
      { n: 'Terno preto clássico', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 4200, e: { p: 'terno', lenco: 1 }, c: ['#1c1c1f', '#1c1c1f', '#f2f2ee', '#1c1c1f'] },
      { n: 'Terno azul-marinho', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 4600, e: { p: 'terno' }, c: ['#1f2a44', '#1f2a44', '#f2f2ee', '#a3162a'] },
      { n: 'Terno cinza-chumbo', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 4400, e: { p: 'terno', lenco: 3 }, c: ['#4a4d52', '#4a4d52', '#f2f2ee', '#1f3a73'] },
      { n: 'Terno risca de giz', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 5800, e: { p: 'terno', giz: 1 }, c: ['#2a2d33', '#2a2d33', '#f2f2ee', '#7a1c2a'] },
      { n: 'Terno com colete', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 6900, e: { p: 'terno', colete: 1 }, c: ['#3a3f47', '#3a3f47', '#f2f2ee', '#c9a43a'] },
      { n: 'Terno de linho bege', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 5200, e: { p: 'terno', lenco: 3 }, c: ['#d8c39a', '#d8c39a', '#f2f2ee', '#7a4a2a'] },
      { n: 'Terno vinho', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 6200, e: { p: 'terno' }, c: ['#5a1a26', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Blazer e gola alta', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 3600, e: { p: 'terno', in: 'gola' }, c: ['#2a2d33', '#5b5f66', '#1c1c1f', '#1c1c1f'] },
      { n: 'Blazer e camiseta', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 2800, e: { p: 'terno', in: 'camiseta' }, c: ['#1f3a73', '#d8c39a', '#f2f2ee', '#f2f2ee'] },
      { n: 'Blazer príncipe de gales', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 4900, e: { p: 'terno', quadri: 1 }, c: ['#5b5f66', '#2a2d33', '#f2f2ee', '#1f3a73'] },
      { n: 'Smoking clássico', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 9800, e: { p: 'smoking', lenco: 1 }, c: ['#141416', '#141416', '#f8f8f4', '#141416'] },
      { n: 'Smoking branco', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 11500, e: { p: 'smoking' }, c: ['#f2efe6', '#141416', '#f8f8f4', '#141416'] },
      { n: 'Smoking azul-meia-noite', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 12600, e: { p: 'smoking' }, c: ['#141c34', '#141c34', '#f8f8f4', '#141416'] },
      { n: 'Smoking de veludo bordô', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 13800, e: { p: 'smoking', veludo: 1 }, c: ['#6a1424', '#141416', '#f8f8f4', '#141416'] },
      { n: 'Casaca de gala', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 18000, e: { p: 'smoking', colete: 1, coleteCor: '#e2dac4', lenco: 1 }, c: ['#101012', '#101012', '#f8f8f4', '#cfc8b4'] },
      { n: 'Moletom grafite', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 2, vit: 'str', preco: 1800, e: { p: 'grafite' }, c: ['#1c1c1f', '#5b5f66', '#e8742a', '#3fb7b0'] },
      { n: 'Jaqueta college', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'str', preco: 3200, e: { p: 'college', txt: 'R' }, c: ['#1f3a73', '#1c1c1f', '#f2f2ee', '#f2c230'] },
      { n: 'Jaqueta puffer', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 2, vit: 'str', preco: 4500, e: { p: 'puffer' }, c: ['#e8742a', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Camiseta larga chama', t: 'bermuda', solta: 1, loja: 2, vit: 'str', preco: 900, e: { d: 'chama' }, c: ['#1c1c1f', '#556b2f', '#c8352b', '#f2c230'] },
      { n: 'Corta-vento em blocos', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 2, vit: 'str', preco: 2600, e: { p: 'blocos' }, c: ['#7a4fb0', '#1c1c1f', '#3fb7b0', '#f2c230'] },
      { n: 'Camiseta tie-dye neon', t: 'bermuda', solta: 1, loja: 2, vit: 'str', preco: 1100, e: { p: 'tiedye' }, c: ['#3fe06a', '#1c1c1f', '#f2f2ee', '#d95fa0'] },
      { n: 'Moletom asas', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 2, vit: 'str', preco: 2200, e: { p: 'moletom', d: 'asas' }, c: ['#f2f2ee', '#5b5f66', '#1c1c1f', '#1c1c1f'] },
      { n: 'Regata de basquete larga', t: 'short', regata: 1, loja: 2, vit: 'str', preco: 1300, e: { num: '23', g: 'v' }, c: ['#c8352b', '#c8352b', '#f2f2ee', '#f2f2ee'] },
      { n: 'Jaqueta jeans com patches', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'str', preco: 2400, e: { p: 'social', botoes: 1, d: 'estrela' }, c: ['#4a6fa5', '#1c1c1f', '#9bd1f0', '#f2c230'] },
      { n: 'Camiseta larga listrada', t: 'bermuda', solta: 1, loja: 2, vit: 'str', preco: 800, e: { p: 'listras' }, c: ['#f2f2ee', '#1c1c1f', '#1c1c1f', '#c8352b'] },
      { n: 'Conjunto de moletom', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 2, vit: 'str', preco: 2800, e: { p: 'esporte' }, c: ['#5b5f66', '#5b5f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta RUA', t: 'bermuda', solta: 1, loja: 2, vit: 'str', preco: 700, e: { txt: 'RUA' }, c: ['#f2c230', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Corta-vento camuflado', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 2, vit: 'str', preco: 3400, e: { p: 'camuflado' }, c: ['#556b2f', '#1c1c1f', '#2e3b1f', '#b9a36a'] },
      { n: 'Camiseta diamante', t: 'bermuda', solta: 1, loja: 2, vit: 'str', preco: 1000, e: { d: 'diamante' }, c: ['#1c1c1f', '#2a3f66', '#f2f2ee', '#9bd1f0'] },
      { n: 'Jaqueta bomber', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'str', preco: 3900, e: { p: 'ziper', g: 'redonda' }, c: ['#556b2f', '#1c1c1f', '#e8742a', '#e8742a'] },
      { n: 'Polo de piquê', t: 'calca', loja: 2, vit: 'ger', preco: 380, e: { p: 'polo' }, c: ['#1f3a73', '#d8c39a', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camisa de linho', t: 'bermuda', m: 1, loja: 2, vit: 'ger', preco: 650, e: { p: 'social' }, c: ['#f2efe6', '#d8c39a', '#f2efe6', '#f2efe6'] },
      { n: 'Camiseta branca e jeans', t: 'calca', loja: 2, vit: 'ger', preco: 180, c: ['#f2f2ee', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta preta e chino', t: 'calca', loja: 2, vit: 'ger', preco: 180, c: ['#1c1c1f', '#b9a36a', '#1c1c1f', '#1c1c1f'] },
      { n: 'Camisa florida', t: 'bermuda', loja: 2, vit: 'ger', preco: 420, e: { p: 'havaiana', botoes: 1 }, c: ['#3fb7b0', '#f2efe6', '#f2f2ee', '#e8742a'] },
      { n: 'Suéter de tricô', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'ger', preco: 890, e: { p: 'trico' }, c: ['#7a4a2a', '#2a3f66', '#d8c39a', '#d8c39a'] },
      { n: 'Cardigã', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'ger', preco: 980, e: { p: 'listrasFinas', botoes: 1, g: 'v' }, c: ['#5b5f66', '#1c1c1f', '#f2f2ee', '#6a6e76'] },
      { n: 'Camisa oxford', t: 'calca', m: 1, dentro: 1, loja: 2, vit: 'ger', preco: 560, e: { p: 'social' }, c: ['#9bd1f0', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Jaqueta de couro marrom', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 2, vit: 'ger', preco: 1900, e: { p: 'ziper' }, c: ['#5a3a22', '#1c1c1f', '#c9ced4', '#c9ced4'] },
      { n: 'Camiseta marinheira', t: 'bermuda', loja: 2, vit: 'ger', preco: 260, e: { p: 'listrasFinas' }, c: ['#f2f2ee', '#1f3a73', '#1f3a73', '#1f3a73'] },
      { n: 'Henley de botões', t: 'calca', m: 1, loja: 2, vit: 'ger', preco: 340, e: { p: 'polo', g: 'redonda' }, c: ['#b9b6ae', '#2a3f66', '#5b5f66', '#f2f2ee'] },
      { n: 'Moletom liso', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 2, vit: 'ger', preco: 520, e: { p: 'moletom' }, c: ['#8c9199', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camisa de flanela', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'ger', preco: 610, e: { p: 'xadrez', botoes: 1 }, c: ['#1f7a4d', '#2a3f66', '#1c1c1f', '#1c1c1f'] },
      { n: 'Sobretudo camelo', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'ger', preco: 1700, e: { p: 'terno', in: 'gola' }, c: ['#b98a5a', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Corta-vento leve', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 2, vit: 'ger', preco: 1100, e: { p: 'ombros' }, c: ['#2a64b8', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      // (8.4.22) mais roupa de ESPORTE na Golaço (loja: 1); o casual e o social foram para a Botão e Linha, do Índigo (loja: 3, vit: 'ind'; as da linha de alfaiataria, de 1.000 para cima, só abrem depois da estreia dele)
      { n: 'Conjunto de treino azul', t: 'short', loja: 1, preco: 240, e: { p: 'esporte' }, c: ['#2a64b8', '#1f3a73', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camisa de goleiro', t: 'calca', m: 1, loja: 1, preco: 320, e: { p: 'ombros', num: '1' }, c: ['#3fb76a', '#1c1c1f', '#1c1c1f', '#f2f2ee'] },
      { n: 'Regata de treino', t: 'short', regata: 1, loja: 1, preco: 180, e: { p: 'ombros' }, c: ['#c8352b', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Colete de treino', t: 'short', regata: 1, loja: 1, preco: 160, e: { num: '7' }, c: ['#f2c230', '#1c1c1f', '#1c1c1f', '#f2f2ee'] },
      { n: 'Agasalho da comissão', t: 'calca', m: 1, solta: 1, loja: 1, preco: 460, e: { p: 'esporte', ziper: 1 }, c: ['#1f7a4d', '#1c1c1f', '#f2c230', '#f2f2ee'] },
      { n: 'Camisa de vôlei', t: 'short', loja: 1, preco: 230, e: { p: 'raglan', num: '12' }, c: ['#f2c230', '#2a64b8', '#1f7a4d', '#1f7a4d'] },
      { n: 'Conjunto de corrida', t: 'short', regata: 1, loja: 1, preco: 250, e: { p: 'diagonal' }, c: ['#e8742a', '#1c1c1f', '#1c1c1f', '#f2f2ee'] },
      { n: 'Corta-vento de chuva', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 1, preco: 430, e: { p: 'ombros', ziper: 1 }, c: ['#f2c230', '#1f2a44', '#f2f2ee', '#1f2a44'] },
      { n: 'Camisa térmica', t: 'calca', m: 1, loja: 1, preco: 270, e: { p: 'faixa' }, c: ['#1c1c1f', '#1c1c1f', '#c8352b', '#c8352b'] },
      { n: 'Polo de treinador', t: 'bermuda', loja: 1, preco: 260, e: { p: 'polo' }, c: ['#f2f2ee', '#1f2a44', '#1f2a44', '#1f2a44'] },
      { n: 'Moletom de atleta', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 1, preco: 390, e: { p: 'moletom', txt: 'GOL' }, c: ['#8c9199', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camisa retrô de 70', t: 'short', loja: 1, preco: 300, e: { p: 'listrasV', g: 'v', num: '10' }, c: ['#2f7a3a', '#f2f2ee', '#f2c230', '#f2c230'] },
      { n: 'Camiseta lisa e jeans', t: 'calca', loja: 3, vit: 'ind', preco: 120, c: ['#f2f2ee', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta preta e jeans', t: 'calca', loja: 3, vit: 'ind', preco: 120, c: ['#1c1c1f', '#2a3f66', '#1c1c1f', '#1c1c1f'] },
      { n: 'Camiseta areia e bermuda', t: 'bermuda', loja: 3, vit: 'ind', preco: 130, c: ['#d8c39a', '#4f7a5a', '#d8c39a', '#d8c39a'] },
      { n: 'Henley e calça de sarja', t: 'calca', m: 1, loja: 3, vit: 'ind', preco: 210, e: { p: 'polo', g: 'redonda' }, c: ['#b9b6ae', '#7a4a2a', '#5b5f66', '#f2f2ee'] },
      { n: 'Camisa de linho branca', t: 'calca', m: 1, loja: 3, vit: 'ind', preco: 290, e: { p: 'social' }, c: ['#f2efe6', '#b9a36a', '#f2efe6', '#f2efe6'] },
      { n: 'Suéter azul-marinho', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 340, e: { p: 'trico' }, c: ['#1f2a44', '#d8c39a', '#f2f2ee', '#f2f2ee'] },
      { n: 'Cardigã verde', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 360, e: { p: 'listrasFinas', botoes: 1, g: 'v' }, c: ['#4f7a5a', '#1c1c1f', '#f2f2ee', '#3f6a4a'] },
      { n: 'Jaqueta de sarja', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 3, vit: 'ind', preco: 410, e: { p: 'ziper' }, c: ['#b98a5a', '#2a3f66', '#7a4a2a', '#7a4a2a'] },
      { n: 'Camisa oxford azul', t: 'calca', m: 1, dentro: 1, loja: 3, vit: 'ind', preco: 320, e: { p: 'social' }, c: ['#9bd1f0', '#1f2a44', '#f2f2ee', '#f2f2ee'] },
      { n: 'Colete e camisa', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 480, e: { p: 'terno', colete: 1 }, c: ['#5b5f66', '#5b5f66', '#f2f2ee', '#a3162a'] },
      { n: 'Blazer marinho e jeans', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 620, e: { p: 'terno', in: 'camiseta' }, c: ['#1f2a44', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Blazer de tweed', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 690, e: { p: 'terno', quadri: 1 }, c: ['#7a6a4a', '#3a2f22', '#f2efe6', '#6a1424'] },
      { n: 'Terno Índigo', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1250, e: { p: 'terno', lenco: 1 }, c: ['#2c3a5c', '#2c3a5c', '#f2f2ee', '#c9a43a'] },
      { n: 'Terno grafite', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1180, e: { p: 'terno' }, c: ['#3a3f47', '#3a3f47', '#f2f2ee', '#6a1424'] },
      { n: 'Terno violeta', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1450, e: { p: 'terno', lenco: 1 }, c: ['#4a2f6a', '#4a2f6a', '#f2f2ee', '#1c1c1f'] },
      { n: 'Terno creme com gola alta', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1320, e: { p: 'terno', in: 'gola' }, c: ['#f2efe6', '#f2efe6', '#1c1c1f', '#1c1c1f'] },
      { n: 'Smoking da estreia', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1900, e: { p: 'smoking' }, c: ['#141416', '#141416', '#f8f8f4', '#141416'] },
      { n: 'Sobretudo do Índigo', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1650, e: { p: 'terno', in: 'gola', lenco: 1 }, c: ['#1f2a44', '#1c1c1f', '#c9a43a', '#c9a43a'] },
    ],
    F: [
      { n: 'Camiseta e short', t: 'short', e: { d: 'coracao' }, c: ['#d95fa0', '#4a6fa5', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta e calça jeans', t: 'calca', e: { p: 'listras' }, c: ['#f2f2ee', '#4a6fa5', '#d95fa0', '#d95fa0'] },
      { n: 'Vestido simples', t: 'vestido', e: { g: 'v' }, c: ['#7a4fb0', '#f2f2ee', '#f2f2ee', '#f2f2ee'] },
      { n: 'Saia e camiseta', t: 'saia', e: { d: 'flor' }, c: ['#f2f2ee', '#d95fa0', '#1c1c1f', '#d95fa0'] },
      { n: 'Moletom e legging', t: 'calca', m: 1, capuz: 1, solta: 1, e: { p: 'moletom' }, c: ['#f4a6c0', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Vestido com barra', t: 'vestido', e: { p: 'bolinhas' }, c: ['#3a64b8', '#f2f2ee', '#f2f2ee', '#f2f2ee'] },
      { n: 'Jaqueta e saia', t: 'saia', m: 1, jaqueta: 1, solta: 1, e: { p: 'ziper' }, c: ['#c8352b', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Blusa de manga longa e calça', t: 'calca', m: 1, e: { p: 'listrasFinas' }, c: ['#3fb7b0', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camisa social e saia', t: 'saia', e: { p: 'social' }, c: ['#f2f2ee', '#1f3a73', '#3a64b8', '#3a64b8'] },
      { n: 'Polo e short', t: 'short', e: { p: 'polo' }, c: ['#6cae3e', '#f2f2ee', '#f2f2ee', '#f2f2ee'] },
      { n: 'Jardineira', t: 'jardineira', e: { p: 'listrasFinas' }, c: ['#f2f2ee', '#4a6fa5', '#f2c230', '#f2c230'] },
      { n: 'Vestido de manga longa', t: 'vestido', m: 1, e: { g: 'v' }, c: ['#a3162a', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Agasalho esportivo', t: 'calca', m: 1, solta: 1, e: { p: 'esporte', ziper: 1 }, c: ['#7a4fb0', '#7a4fb0', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta e bermuda', t: 'bermuda', e: { d: 'sol' }, c: ['#ffb199', '#d8c39a', '#f2f2ee', '#e8742a'] },
      { n: 'Blusa e saia longa', t: 'saia', longa: 1, e: { p: 'faixa' }, c: ['#f2c230', '#1f7a4d', '#f2f2ee', '#1f7a4d'] },
      { n: 'Regata e short', t: 'short', regata: 1, e: { p: 'listras' }, c: ['#f2f2ee', '#4a6fa5', '#d95fa0', '#d95fa0'] },
      { n: 'Regata e calça jeans', t: 'calca', regata: 1, e: { d: 'estrela' }, c: ['#d95fa0', '#4a6fa5', '#f2f2ee', '#f2f2ee'] },
      { n: 'Regata e saia', t: 'saia', regata: 1, c: ['#3fb7b0', '#f2f2ee', '#1c1c1f'] },
      { n: 'Top e short', t: 'short', top: 1, c: ['#e8742a', '#2a3f66', '#f2f2ee'] },
      { n: 'Top e calça jeans', t: 'calca', top: 1, e: { p: 'listrasFinas' }, c: ['#f2f2ee', '#4a6fa5', '#d95fa0', '#d95fa0'] },
      { n: 'Top e saia', t: 'saia', top: 1, c: ['#7a4fb0', '#1c1c1f', '#f2f2ee'] },
      { n: 'Macacão', t: 'macacao', c: ['#8a1f3d', '#f2c230', '#f2f2ee'] },       // (6.1.1) peça única, sem saia: dobra certo ao sentar (a Lúcia usa no encontro)
      // (7.1.12) ROUPAS DA LOJA (Golaço Esportes, com a Kelly): loja: 1 + preco. Ficam SEMPRE no fim da lista (o save guarda o número)
      //   e só aparecem no guarda-roupa depois de compradas (dados.roupasLoja = [nomes]).
      { n: 'Camiseta marinheiro', t: 'bermuda', loja: 1, preco: 180, e: { p: 'listras' }, c: ['#f2f2ee', '#1f3a73', '#1f3a73', '#1f3a73'] },
      { n: 'Camiseta tie-dye', t: 'short', loja: 1, preco: 240, e: { p: 'tiedye' }, c: ['#f4a6c0', '#3a64b8', '#3fb7b0', '#f2c230'] },
      { n: 'Camiseta camuflada', t: 'calca', loja: 1, preco: 220, e: { p: 'camuflado' }, c: ['#556b2f', '#1c1c1f', '#2e3b1f', '#b9a36a'] },
      { n: 'Camisa xadrez', t: 'calca', m: 1, solta: 1, loja: 1, preco: 300, e: { p: 'xadrez', botoes: 1 }, c: ['#a3162a', '#2a3f66', '#1c1c1f', '#1c1c1f'] },
      { n: 'Camiseta degradê', t: 'bermuda', loja: 1, preco: 220, e: { p: 'degrade' }, c: ['#3fb7b0', '#1c1c1f', '#f2f2ee', '#1f3a73'] },
      { n: 'Camiseta de bolinhas', t: 'short', loja: 1, preco: 180, e: { p: 'bolinhas' }, c: ['#c8352b', '#f2f2ee', '#f2f2ee', '#f2f2ee'] },
      { n: 'Moletom com estampa', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 1, preco: 380, e: { p: 'moletom', d: 'bola' }, c: ['#1f3a73', '#8c9199', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta palmeira', t: 'bermuda', loja: 1, preco: 200, e: { d: 'palmeira' }, c: ['#9bd1f0', '#d8c39a', '#f2f2ee', '#1f7a4d'] },
      { n: 'Camiseta pôr do sol', t: 'short', loja: 1, preco: 260, e: { p: 'degrade', d: 'sol' }, c: ['#f2c230', '#1c1c1f', '#f2f2ee', '#c8352b'] },
      { n: 'Camiseta diagonal', t: 'calca', loja: 1, preco: 200, e: { p: 'diagonal' }, c: ['#1c1c1f', '#4a6fa5', '#f2f2ee', '#e8742a'] },
      { n: 'Camiseta bicolor', t: 'bermuda', loja: 1, preco: 190, e: { p: 'meia' }, c: ['#f2c230', '#2a3f66', '#1c1c1f', '#1f7a4d'] },
      { n: 'Camiseta raglan', t: 'calca', m: 1, loja: 1, preco: 210, e: { p: 'ombros' }, c: ['#f2f2ee', '#1c1c1f', '#1c1c1f', '#c8352b'] },
      { n: 'Corta-vento', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 1, preco: 420, e: { p: 'faixa', ziper: 1 }, c: ['#3fb7b0', '#1c1c1f', '#f2f2ee', '#7a4fb0'] },
      { n: 'Camiseta montanha', t: 'calca', loja: 1, preco: 210, e: { d: 'montanha' }, c: ['#2a3f66', '#5b5f66', '#f2f2ee', '#9bd1f0'] },
      { n: 'Camiseta coroa', t: 'bermuda', loja: 1, preco: 230, e: { d: 'coroa' }, c: ['#1c1c1f', '#1c1c1f', '#c8352b', '#f2c230'] },
      { n: 'Camiseta craque', t: 'short', loja: 1, preco: 200, e: { txt: 'CRAQUE', d: 'bola', dy: 14 }, c: ['#1f7a4d', '#f2f2ee', '#f2c230', '#f2f2ee'] },
      { n: 'Polo listrada', t: 'bermuda', loja: 1, preco: 280, e: { p: 'polo', listras: 1 }, c: ['#1f3a73', '#d8c39a', '#f2f2ee', '#f2f2ee'] },
      { n: 'Regata listrada', t: 'bermuda', regata: 1, loja: 1, preco: 160, e: { p: 'listrasV' }, c: ['#f2f2ee', '#3a64b8', '#3a64b8', '#3fb7b0'] },
      { n: 'Vestido florido', t: 'vestido', loja: 3, vit: 'ind', preco: 360, e: { p: 'havaiana', g: 'v' }, c: ['#f4a6c0', '#f2f2ee', '#f2f2ee', '#c8352b'] },
      { n: 'Vestido listrado', t: 'vestido', loja: 3, vit: 'ind', preco: 320, e: { p: 'listras' }, c: ['#f2f2ee', '#1f3a73', '#1f3a73', '#1f3a73'] },
      { n: 'Blusa xadrez e saia', t: 'saia', loja: 3, vit: 'ind', preco: 300, e: { p: 'xadrez' }, c: ['#3a64b8', '#1c1c1f', '#1c1c1f', '#f2f2ee'] },
      { n: 'Moletom coração', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 1, preco: 360, e: { p: 'moletom', d: 'coracao' }, c: ['#b9b6ae', '#1c1c1f', '#f2f2ee', '#c8352b'] },
      { n: 'Top tie-dye e short', t: 'short', top: 1, loja: 1, preco: 240, e: { p: 'tiedye' }, c: ['#9bd1f0', '#f2f2ee', '#d95fa0', '#f2c230'] },
      { n: 'Vestido degradê', t: 'vestido', m: 1, loja: 3, vit: 'ind', preco: 380, e: { p: 'degrade', g: 'v' }, c: ['#f2c230', '#c8352b', '#f2f2ee', '#d95fa0'] },
      { n: 'Camiseta smile e saia', t: 'saia', loja: 1, preco: 220, e: { d: 'smile' }, c: ['#f2c230', '#4a6fa5', '#1c1c1f', '#1c1c1f'] },      // (mais 30 da loja: entram depois das outras para os números das já salvas não mudarem)
      { n: 'Vestido de bolinhas', t: 'vestido', loja: 3, vit: 'ind', preco: 340, e: { p: 'bolinhas', g: 'v' }, c: ['#1c1c1f', '#f2f2ee', '#f2f2ee', '#f2f2ee'] },
      { n: 'Vestido tie-dye', t: 'vestido', loja: 3, vit: 'ind', preco: 360, e: { p: 'tiedye' }, c: ['#f4a6c0', '#f2f2ee', '#7a4fb0', '#9bd1f0'] },
      { n: 'Camiseta estrela e saia vermelha', t: 'saia', loja: 1, preco: 260, e: { d: 'estrela' }, c: ['#f2f2ee', '#a3162a', '#1c1c1f', '#c8352b'] },
      { n: 'Top listrado e calça', t: 'calca', top: 1, loja: 1, preco: 240, e: { p: 'listras' }, c: ['#f2f2ee', '#2a3f66', '#2a3f66', '#1f3a73'] },
      { n: 'Jardineira jeans', t: 'jardineira', loja: 3, vit: 'ind', preco: 380, e: { p: 'listrasFinas' }, c: ['#f2f2ee', '#4a6fa5', '#c8352b', '#c8352b'] },
      { n: 'Macacão verde', t: 'macacao', loja: 3, vit: 'ind', preco: 400, c: ['#1f7a4d', '#f2c230', '#f2f2ee', '#f2f2ee'] },
      { n: 'Moletom lilás', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 1, preco: 370, e: { p: 'moletom', d: 'estrela' }, c: ['#c9b3e8', '#1c1c1f', '#f2f2ee', '#7a4fb0'] },
      { n: 'Vestido sol', t: 'vestido', loja: 3, vit: 'ind', preco: 330, e: { d: 'sol', g: 'v' }, c: ['#f2c230', '#e8742a', '#f2f2ee', '#e8742a'] },
      { n: 'Blusa havaiana e short', t: 'short', loja: 1, preco: 300, e: { p: 'havaiana', botoes: 1 }, c: ['#d95fa0', '#f2f2ee', '#f2c230', '#1f7a4d'] },
      { n: 'Regata neon e legging', t: 'calca', regata: 1, loja: 1, preco: 220, e: { p: 'diagonal' }, c: ['#6cae3e', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Camiseta coração e saia rosa', t: 'saia', loja: 3, vit: 'ind', preco: 230, e: { d: 'coracao' }, c: ['#f2f2ee', '#d95fa0', '#d95fa0', '#c8352b'] },
      { n: 'Vestido longo listrado', t: 'vestido', m: 1, loja: 3, vit: 'ind', preco: 380, e: { p: 'listrasV' }, c: ['#f2f2ee', '#3a64b8', '#3a64b8', '#3a64b8'] },
      { n: 'Top estrela e short', t: 'short', top: 1, loja: 1, preco: 230, e: { d: 'estrela' }, c: ['#1c1c1f', '#4a6fa5', '#f2f2ee', '#f2c230'] },
      { n: 'Agasalho rosa', t: 'calca', m: 1, solta: 1, loja: 1, preco: 420, e: { p: 'esporte', ziper: 1 }, c: ['#f4a6c0', '#f4a6c0', '#f2f2ee', '#f2f2ee'] },
      { n: 'Blusa listrada e saia longa', t: 'saia', longa: 1, loja: 3, vit: 'ind', preco: 300, e: { p: 'listrasFinas' }, c: ['#f2f2ee', '#7a4a2a', '#7a4a2a', '#1c1c1f'] },
      { n: 'Camiseta flor e calça', t: 'calca', loja: 3, vit: 'ind', preco: 210, e: { d: 'flor' }, c: ['#9bd1f0', '#2a3f66', '#f2f2ee', '#d95fa0'] },
      { n: 'Vestido camuflado', t: 'vestido', loja: 3, vit: 'ind', preco: 340, e: { p: 'camuflado' }, c: ['#556b2f', '#1c1c1f', '#2e3b1f', '#b9a36a'] },
      { n: 'Corta-vento roxo', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 1, preco: 440, e: { p: 'faixa', ziper: 1 }, c: ['#7a4fb0', '#1c1c1f', '#f2f2ee', '#f2c230'] },
      { n: 'Camiseta palmeira e short', t: 'short', loja: 1, preco: 200, e: { d: 'palmeira' }, c: ['#f2c230', '#3fb7b0', '#f2f2ee', '#1f7a4d'] },
      { n: 'Vestido xadrez', t: 'vestido', loja: 3, vit: 'ind', preco: 360, e: { p: 'xadrez' }, c: ['#c8352b', '#1c1c1f', '#1c1c1f', '#f2f2ee'] },
      { n: 'Top degradê e calça', t: 'calca', top: 1, loja: 1, preco: 260, e: { p: 'degrade' }, c: ['#d95fa0', '#2a3f66', '#f2f2ee', '#f2c230'] },
      { n: 'Camisa social rosa e calça', t: 'calca', m: 1, dentro: 1, loja: 3, vit: 'ind', preco: 340, e: { p: 'social' }, c: ['#f4a6c0', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Regata smile e saia', t: 'saia', regata: 1, loja: 1, preco: 210, e: { d: 'smile' }, c: ['#f2c230', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Moletom montanha', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 1, preco: 380, e: { p: 'moletom', d: 'montanha' }, c: ['#3fb7b0', '#5b5f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Vestido coroa', t: 'vestido', m: 1, loja: 3, vit: 'ind', preco: 400, e: { d: 'coroa', g: 'v' }, c: ['#1c1c1f', '#1c1c1f', '#c8352b', '#f2c230'] },
      { n: 'Blusa bicolor e bermuda', t: 'bermuda', loja: 3, vit: 'ind', preco: 210, e: { p: 'meia' }, c: ['#f4a6c0', '#d8c39a', '#1c1c1f', '#9bd1f0'] },
      { n: 'Macacão listrado', t: 'macacao', loja: 3, vit: 'ind', preco: 420, e: { p: 'listras' }, c: ['#f2f2ee', '#1f3a73', '#1f3a73', '#1f3a73'] },
      { n: 'Camiseta raio e short', t: 'short', loja: 1, preco: 220, e: { p: 'barra', d: 'raio' }, c: ['#1c1c1f', '#c8352b', '#c8352b', '#f2c230'] },
      { n: 'Jaqueta jeans e saia', t: 'saia', m: 1, jaqueta: 1, solta: 1, loja: 3, vit: 'ind', preco: 460, e: { p: 'ziper' }, c: ['#4a6fa5', '#1c1c1f', '#f2f2ee', '#9bd1f0'] },
      { n: 'Vestido estrelado', t: 'vestido', loja: 3, vit: 'ind', preco: 380, e: { p: 'listrasFinas', d: 'estrela', g: 'v' }, c: ['#1f3a73', '#1f3a73', '#4a6fa5', '#f2c230'] },
      // (8.0.9) AS TRÊS LOJAS DA CIDADE GRANDE: loja: 2, vit = 'alf' | 'str' | 'ger' (ver o comentário da lista M)
      { n: 'Tailleur preto', t: 'saia', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 4200, e: { p: 'terno', gravata: 'nenhuma' }, c: ['#1c1c1f', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Tailleur rosa-antigo', t: 'saia', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 4600, e: { p: 'terno', gravata: 'nenhuma', lenco: 1 }, c: ['#c98a96', '#c98a96', '#f2f2ee', '#f2f2ee'] },
      { n: 'Terno feminino marinho', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 4800, e: { p: 'terno', gravata: 'nenhuma' }, c: ['#1f2a44', '#1f2a44', '#f2f2ee', '#f2f2ee'] },
      { n: 'Terno branco de alfaiataria', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 5600, e: { p: 'terno', in: 'camiseta' }, c: ['#f2efe6', '#f2efe6', '#1c1c1f', '#1c1c1f'] },
      { n: 'Blazer xadrez e saia', t: 'saia', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 4300, e: { p: 'terno', quadri: 1, gravata: 'nenhuma' }, c: ['#5b5f66', '#2a2d33', '#f2f2ee', '#f2f2ee'] },
      { n: 'Blazer caramelo e gola alta', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 3400, e: { p: 'terno', in: 'gola' }, c: ['#7a4a2a', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Vestido tubinho preto', t: 'vestido', m: 0, loja: 2, vit: 'alf', preco: 2900, e: { g: 'v' }, c: ['#1c1c1f', '#1c1c1f', '#1c1c1f', '#c9a43a'] },
      { n: 'Vestido midi esmeralda', t: 'vestido', m: 0, loja: 2, vit: 'alf', preco: 5200, e: { p: 'cetim', g: 'v' }, c: ['#1f6a4d', '#1f6a4d', '#1f6a4d', '#f2f2ee'] },
      { n: 'Vestido longo vermelho', t: 'vestido', m: 0, longa: 1, regata: 1, loja: 2, vit: 'alf', preco: 9800, e: { p: 'cetim', g: 'nenhuma' }, c: ['#a3162a', '#a3162a', '#a3162a', '#f2f2ee'] },
      { n: 'Vestido longo de paetê dourado', t: 'vestido', m: 0, longa: 1, regata: 1, loja: 2, vit: 'alf', preco: 14800, e: { p: 'paete', g: 'nenhuma' }, c: ['#c9a43a', '#c9a43a', '#8a6a10', '#f8f0c8'] },
      { n: 'Vestido longo azul-noite', t: 'vestido', m: 0, longa: 1, regata: 1, loja: 2, vit: 'alf', preco: 11200, e: { p: 'cetim', g: 'nenhuma' }, c: ['#141c34', '#141c34', '#141c34', '#f2f2ee'] },
      { n: 'Vestido longo prateado', t: 'vestido', m: 0, longa: 1, regata: 1, loja: 2, vit: 'alf', preco: 13600, e: { p: 'paete', g: 'nenhuma' }, c: ['#b9bcc4', '#b9bcc4', '#7a7e86', '#f8f8ff'] },
      { n: 'Macacão de alfaiataria', t: 'macacao', m: 1, loja: 2, vit: 'alf', preco: 6400, e: { g: 'v' }, c: ['#1c1c1f', '#c9a43a', '#1c1c1f', '#c9a43a'] },
      { n: 'Smoking feminino', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'alf', preco: 9600, e: { p: 'smoking' }, c: ['#141416', '#141416', '#f8f8f4', '#141416'] },
      { n: 'Vestido longo de veludo', t: 'vestido', m: 0, longa: 1, regata: 1, loja: 2, vit: 'alf', preco: 17500, e: { p: 'veludo', g: 'nenhuma' }, c: ['#6a1424', '#6a1424', '#6a1424', '#c9a43a'] },
      { n: 'Moletom grafite rosa', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 2, vit: 'str', preco: 1800, e: { p: 'grafite' }, c: ['#d95fa0', '#1c1c1f', '#1c1c1f', '#3fb7b0'] },
      { n: 'Jaqueta college e saia', t: 'saia', m: 1, solta: 1, loja: 2, vit: 'str', preco: 3200, e: { p: 'college', txt: 'N' }, c: ['#a3162a', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Jaqueta puffer lilás', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 2, vit: 'str', preco: 4500, e: { p: 'puffer' }, c: ['#b9a6e0', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Top e calça cargo', t: 'calca', top: 1, loja: 2, vit: 'str', preco: 1200, c: ['#1c1c1f', '#556b2f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Corta-vento em blocos rosa', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 2, vit: 'str', preco: 2600, e: { p: 'blocos' }, c: ['#d95fa0', '#1c1c1f', '#f2f2ee', '#3fb7b0'] },
      { n: 'Camiseta larga chama e short', t: 'short', solta: 1, loja: 2, vit: 'str', preco: 900, e: { d: 'chama' }, c: ['#1c1c1f', '#1c1c1f', '#c8352b', '#f2c230'] },
      { n: 'Moletom asas e legging', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 2, vit: 'str', preco: 2200, e: { p: 'moletom', d: 'asas' }, c: ['#f2f2ee', '#5b5f66', '#1c1c1f', '#1c1c1f'] },
      { n: 'Regata de basquete e short', t: 'short', regata: 1, loja: 2, vit: 'str', preco: 1300, e: { num: '23', g: 'v' }, c: ['#7a4fb0', '#7a4fb0', '#f2c230', '#f2c230'] },
      { n: 'Jaqueta jeans com patches e saia', t: 'saia', m: 1, solta: 1, loja: 2, vit: 'str', preco: 2400, e: { p: 'social', botoes: 1, d: 'coracao' }, c: ['#4a6fa5', '#1c1c1f', '#9bd1f0', '#c8352b'] },
      { n: 'Vestido camiseta grafite', t: 'vestido', m: 0, loja: 2, vit: 'str', preco: 1600, e: { p: 'grafite' }, c: ['#f2f2ee', '#f2f2ee', '#1c1c1f', '#d95fa0'] },
      { n: 'Conjunto de moletom cinza', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 2, vit: 'str', preco: 2800, e: { p: 'esporte' }, c: ['#8c9199', '#8c9199', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta RUA e saia vermelha', t: 'saia', loja: 2, vit: 'str', preco: 900, e: { txt: 'RUA' }, c: ['#f2f2ee', '#a3162a', '#1c1c1f', '#1c1c1f'] },
      { n: 'Corta-vento camuflado e cargo', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 2, vit: 'str', preco: 3400, e: { p: 'camuflado' }, c: ['#556b2f', '#1c1c1f', '#2e3b1f', '#b9a36a'] },
      { n: 'Top diamante e short', t: 'short', top: 1, loja: 2, vit: 'str', preco: 1000, e: { d: 'diamante' }, c: ['#1c1c1f', '#2a3f66', '#f2f2ee', '#9bd1f0'] },
      { n: 'Jaqueta bomber rosa', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'str', preco: 3900, e: { p: 'ziper', g: 'redonda' }, c: ['#e8a0b8', '#1c1c1f', '#1c1c1f', '#1c1c1f'] },
      { n: 'Blusa básica e jeans', t: 'calca', loja: 2, vit: 'ger', preco: 180, c: ['#f2f2ee', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Vestido florido midi', t: 'vestido', m: 0, loja: 2, vit: 'ger', preco: 680, e: { p: 'havaiana', g: 'v' }, c: ['#f2efe6', '#f2efe6', '#3fb7b0', '#d95fa0'] },
      { n: 'Camisa de linho e saia', t: 'saia', m: 1, loja: 2, vit: 'ger', preco: 540, e: { p: 'social' }, c: ['#f2efe6', '#b9a36a', '#f2efe6', '#f2efe6'] },
      { n: 'Suéter de tricô rosa', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'ger', preco: 890, e: { p: 'trico' }, c: ['#f4a6c0', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Cardigã e saia', t: 'saia', m: 1, solta: 1, loja: 2, vit: 'ger', preco: 980, e: { p: 'listrasFinas', botoes: 1, g: 'v' }, c: ['#d8c39a', '#7a4a2a', '#f2f2ee', '#c9b48a'] },
      { n: 'Vestido chemise listrado', t: 'vestido', m: 1, loja: 2, vit: 'ger', preco: 720, e: { p: 'social', listrasV: 1 }, c: ['#9bd1f0', '#9bd1f0', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camiseta listrada e saia jeans', t: 'saia', loja: 2, vit: 'ger', preco: 320, e: { p: 'listrasFinas' }, c: ['#f2f2ee', '#4a6fa5', '#1f3a73', '#1f3a73'] },
      { n: 'Jaqueta de couro preta', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 2, vit: 'ger', preco: 1900, e: { p: 'ziper' }, c: ['#1c1c1f', '#2a3f66', '#c9ced4', '#c9ced4'] },
      { n: 'Macacão jeans', t: 'macacao', loja: 2, vit: 'ger', preco: 860, e: { p: 'social', botoes: 1 }, c: ['#4a6fa5', '#c9a43a', '#4a6fa5', '#9bd1f0'] },
      { n: 'Regata canelada e pantalona', t: 'calca', regata: 1, loja: 2, vit: 'ger', preco: 420, e: { p: 'listrasV' }, c: ['#f2efe6', '#1c1c1f', '#f2efe6', '#e2ddd0'] },
      { n: 'Moletom liso cinza', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 2, vit: 'ger', preco: 520, e: { p: 'moletom' }, c: ['#8c9199', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Vestido de verão listrado', t: 'vestido', m: 0, loja: 2, vit: 'ger', preco: 640, e: { p: 'listras' }, c: ['#f2f2ee', '#f2f2ee', '#e8742a', '#e8742a'] },
      { n: 'Camisa de flanela e jeans', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'ger', preco: 610, e: { p: 'xadrez', botoes: 1 }, c: ['#a3162a', '#2a3f66', '#1c1c1f', '#1c1c1f'] },
      { n: 'Sobretudo camelo e gola alta', t: 'calca', m: 1, solta: 1, loja: 2, vit: 'ger', preco: 1700, e: { p: 'terno', in: 'gola' }, c: ['#b98a5a', '#1c1c1f', '#f2efe6', '#f2efe6'] },
      { n: 'Jardineira de sarja', t: 'jardineira', loja: 2, vit: 'ger', preco: 760, c: ['#f2f2ee', '#b98a5a', '#f2f2ee', '#f2f2ee'] },
      // (8.4.22) mais roupa de ESPORTE na Golaço (loja: 1); o casual e o social foram para a Botão e Linha, do Índigo (loja: 3, vit: 'ind'; as da linha de alfaiataria, de 1.000 para cima, só abrem depois da estreia dele)
      { n: 'Conjunto de treino azul', t: 'short', loja: 1, preco: 240, e: { p: 'esporte' }, c: ['#2a64b8', '#1f3a73', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camisa de goleira', t: 'calca', m: 1, loja: 1, preco: 320, e: { p: 'ombros', num: '1' }, c: ['#3fb76a', '#1c1c1f', '#1c1c1f', '#f2f2ee'] },
      { n: 'Regata de treino e legging', t: 'calca', regata: 1, loja: 1, preco: 200, e: { p: 'ombros' }, c: ['#c8352b', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Colete de treino', t: 'short', regata: 1, loja: 1, preco: 160, e: { num: '7' }, c: ['#f2c230', '#1c1c1f', '#1c1c1f', '#f2f2ee'] },
      { n: 'Agasalho da comissão', t: 'calca', m: 1, solta: 1, loja: 1, preco: 460, e: { p: 'esporte', ziper: 1 }, c: ['#1f7a4d', '#1c1c1f', '#f2c230', '#f2f2ee'] },
      { n: 'Camisa de vôlei', t: 'short', loja: 1, preco: 230, e: { p: 'raglan', num: '12' }, c: ['#f2c230', '#2a64b8', '#1f7a4d', '#1f7a4d'] },
      { n: 'Conjunto de corrida', t: 'short', regata: 1, loja: 1, preco: 250, e: { p: 'diagonal' }, c: ['#e8742a', '#1c1c1f', '#1c1c1f', '#f2f2ee'] },
      { n: 'Corta-vento de chuva', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 1, preco: 430, e: { p: 'ombros', ziper: 1 }, c: ['#f2c230', '#1f2a44', '#f2f2ee', '#1f2a44'] },
      { n: 'Top de academia e legging', t: 'calca', top: 1, loja: 1, preco: 210, e: { p: 'faixa' }, c: ['#3fb7b0', '#1c1c1f', '#1c1c1f', '#f2f2ee'] },
      { n: 'Polo de tênis e saia', t: 'saia', loja: 1, preco: 280, e: { p: 'polo' }, c: ['#f2f2ee', '#f2f2ee', '#1f2a44', '#1f2a44'] },
      { n: 'Moletom de atleta', t: 'calca', m: 1, capuz: 1, solta: 1, loja: 1, preco: 390, e: { p: 'moletom', txt: 'GOL' }, c: ['#8c9199', '#1c1c1f', '#f2f2ee', '#f2f2ee'] },
      { n: 'Camisa retrô de 70', t: 'short', loja: 1, preco: 300, e: { p: 'listrasV', g: 'v', num: '10' }, c: ['#2f7a3a', '#f2f2ee', '#f2c230', '#f2c230'] },
      { n: 'Blusa lisa e jeans', t: 'calca', loja: 3, vit: 'ind', preco: 120, c: ['#f2f2ee', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Blusa preta e jeans', t: 'calca', loja: 3, vit: 'ind', preco: 120, c: ['#1c1c1f', '#2a3f66', '#1c1c1f', '#1c1c1f'] },
      { n: 'Regata de linho e saia', t: 'saia', regata: 1, loja: 3, vit: 'ind', preco: 150, c: ['#d8c39a', '#4f7a5a', '#d8c39a', '#d8c39a'] },
      { n: 'Vestido básico', t: 'vestido', m: 0, loja: 3, vit: 'ind', preco: 180, e: { g: 'v' }, c: ['#c98a96', '#c98a96', '#c98a96', '#f2efe6'] },
      { n: 'Camisa de linho branca', t: 'calca', m: 1, loja: 3, vit: 'ind', preco: 290, e: { p: 'social' }, c: ['#f2efe6', '#b9a36a', '#f2efe6', '#f2efe6'] },
      { n: 'Suéter azul-marinho e saia', t: 'saia', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 340, e: { p: 'trico' }, c: ['#1f2a44', '#d8c39a', '#f2f2ee', '#f2f2ee'] },
      { n: 'Cardigã verde e calça', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 360, e: { p: 'listrasFinas', botoes: 1, g: 'v' }, c: ['#4f7a5a', '#1c1c1f', '#f2f2ee', '#3f6a4a'] },
      { n: 'Jaqueta de sarja', t: 'calca', m: 1, jaqueta: 1, solta: 1, loja: 3, vit: 'ind', preco: 410, e: { p: 'ziper' }, c: ['#b98a5a', '#2a3f66', '#7a4a2a', '#7a4a2a'] },
      { n: 'Vestido chemise azul', t: 'vestido', m: 1, loja: 3, vit: 'ind', preco: 380, e: { p: 'social' }, c: ['#9bd1f0', '#9bd1f0', '#f2f2ee', '#f2f2ee'] },
      { n: 'Macacão de linho', t: 'macacao', m: 1, loja: 3, vit: 'ind', preco: 450, e: { g: 'v' }, c: ['#f2efe6', '#c9a43a', '#f2efe6', '#c9a43a'] },
      { n: 'Blazer marinho e jeans', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 620, e: { p: 'terno', in: 'camiseta' }, c: ['#1f2a44', '#2a3f66', '#f2f2ee', '#f2f2ee'] },
      { n: 'Blazer de tweed e saia', t: 'saia', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 690, e: { p: 'terno', quadri: 1, gravata: 'nenhuma' }, c: ['#7a6a4a', '#3a2f22', '#f2efe6', '#f2efe6'] },
      { n: 'Tailleur Índigo', t: 'saia', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1250, e: { p: 'terno', gravata: 'nenhuma', lenco: 1 }, c: ['#2c3a5c', '#2c3a5c', '#f2f2ee', '#c9a43a'] },
      { n: 'Terno feminino grafite', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1180, e: { p: 'terno', gravata: 'nenhuma' }, c: ['#3a3f47', '#3a3f47', '#f2f2ee', '#f2f2ee'] },
      { n: 'Terno feminino violeta', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1450, e: { p: 'terno', in: 'camiseta' }, c: ['#4a2f6a', '#4a2f6a', '#1c1c1f', '#1c1c1f'] },
      { n: 'Vestido midi de cetim', t: 'vestido', m: 0, loja: 3, vit: 'ind', preco: 1320, e: { p: 'cetim', g: 'v' }, c: ['#6a1424', '#6a1424', '#6a1424', '#c9a43a'] },
      { n: 'Vestido longo da estreia', t: 'vestido', m: 0, longa: 1, regata: 1, loja: 3, vit: 'ind', preco: 1900, e: { p: 'cetim', g: 'nenhuma' }, c: ['#141c34', '#141c34', '#141c34', '#f2f2ee'] },
      { n: 'Sobretudo do Índigo', t: 'calca', m: 1, solta: 1, loja: 3, vit: 'ind', preco: 1650, e: { p: 'terno', in: 'gola' }, c: ['#1f2a44', '#1c1c1f', '#c9a43a', '#c9a43a'] },
    ],
  };
  const NU = { n: 'Nu', t: 'short', nu: 1, c: ['#000000', '#000000', '#000000', '#000000'] };          // só no banho (as cores viram a pele em vestirNu)
  // (7.6.0) a roupa de baixo (o estúdio de tatuagem da Golaço Esportes: o jogador fica de cueca/lingerie para ver onde fica o desenho)
  const INTIMA = { M: { n: 'Cueca', t: 'short', intima: 1 }, F: { n: 'Lingerie', t: 'short', intima: 1, top: 1 } };
  const COR_INTIMA = { M: '#2a3a5a', F: '#1c1c1f' };
  const PIJAMA = { M: { n: 'Pijama', t: 'short', c: ['#6b7a99', '#6b7a99', '#6b7a99'] }, F: { n: 'Pijama', t: 'short', c: ['#e9a3c4', '#e9a3c4', '#e9a3c4'] } };

  const c4 = (c) => [c[0], c[1], c[2], c[3] || '#f2f2ee'];                  // 4ª cor: a BORDA do emblema do peito (saves antigos, com 3 cores, ganham branco)
  const hexN = (h) => (typeof h === 'number' ? h : parseInt(String(h).slice(1), 16));
  const sombra = (h, k) => { const n = hexN(h); const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k); return (r << 16) | (g << 8) | b; };

  // opções do makeAthlete para uma roupa + as 3 cores
  function roupaOpts(R, c, pele) {
    const o = { camisa: c[0], calcao: c[1], listra: c[2], gola: c[2], meia: '#f2f2ee', sola: '#e6e6e0', manga: R.m ? 1 : 0, meiao: 1, numero: '', nomeCamisa: null, emblema: null };
    if (R.t === 'calca') { o.meia = c[1]; o.meiao = 1; }
    else if (R.t === 'bermuda') { o.meia = pele; o.meiao = 1; }
    else if (R.t === 'short') { o.meiao = 0; o.meia = '#f2f2ee'; }
    else if (R.t === 'saia') { o.meiao = 0; o.meia = '#f2f2ee'; }
    else if (R.t === 'vestido') { o.camisa = c[0]; o.calcao = c[0]; o.listra = c[1]; o.gola = c[2]; o.meiao = 0; }
    else if (R.t === 'jardineira') { o.meia = c[1]; o.meiao = 1; o.gola = c[0]; }
    else if (R.t === 'macacao') { o.camisa = c[0]; o.calcao = c[0]; o.meia = c[0]; o.meiao = 1; o.listra = c[1]; o.gola = c[2]; }
    if (R.nu) { o.camisa = o.calcao = o.listra = o.gola = o.meia = o.sola = pele; o.meiao = 0; o.manga = 0; }          // banho: o corpo todo é só pele
    if (R.intima) { o.camisa = o.listra = o.gola = R.top ? c[0] : pele; o.calcao = c[1]; o.meia = o.sola = pele; o.meiao = 0; o.manga = 0; }   // (7.6.0) de cueca: descalço
    if (R.time) {
      o.meiao = 2; o.meia = c[2]; o.numero = '10'; o.nomeCamisa = (PERSONAGEM.nomeCamisa || '').toUpperCase();
      o.emblema = { forma: 'escudo', cor1: c[2], cor2: c[0], letras: 'FC' };
    }
    return o;
  }
  // (7.1.12) ESTAMPAS: cada roupa tem o SEU estilo na frente e nas costas da blusa (antes todas tinham o quadradinho de emblema no peito).
  //   R.e = { p: padrão, d: desenho no peito, txt: texto no peito, num: número (frente e costas), g: gola ('v' | 'polo' | 'nenhuma'),
  //   ziper / botoes / listras / listrasV / faixa: detalhes por cima }. Cores: c[0] base · c[2] detalhes (gola, linhas) · c[3] estampa.
  //   Padrões: liso (sem p) · listras · listrasFinas · listrasV · faixa · barra · diagonal · xadrez · meia (bicolor) · ombros (raglan) ·
  //   degrade · tiedye · camuflado · bolinhas · havaiana (flores) · social (botões e bolso) · polo · moletom (bolso canguru e cordões) ·
  //   ziper · esporte (faixas laterais). A camisa de time continua com o escudo (pintarEmblema).
  //   A textura da blusa tem 32x32 por lado: x cresce para a DIREITA de quem olha (o peito esquerdo do personagem fica em x 19..26),
  //   linha 0 = gola, linha 20 = cintura; as linhas 20..31 vão na barra solta (barraRoupa) das blusas por fora da calça.
  const DESENHOS = {
    coracao: ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
    estrela: ['....#....', '...###...', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '#.......#'],
    raio: ['...####', '..####.', '..###..', '.###...', '.######', '#######', '...###.', '..###..', '..##...', '.##....', '.#.....'],
    onda: ['......###...', '....##+++#..', '...#++##++#.', '..#++#..#+#.', '.#++#....#..', '#++#........', '############'],
    palmeira: ['..##...##..', '.####.####.', '##..###..##', '#...+#+...#', '.....+.....', '....++.....', '....+......', '....++.....', '.....+.....', '.....++....', '....++++...', '..+++++++..'],
    coroa: ['#....#....#', '##..###..##', '###.###.###', '###########', '#+#+#+#+#+#', '###########', '###########'],
    montanha: ['......#......', '.....#+#.....', '....#+++#....', '...#######...', '..#########..', '.###########.', '#############'],
    smile: ['...#####...', '.##.....##.', '.#..#.#..#.', '#...#.#...#', '#.........#', '#.#.....#.#', '#..#...#..#', '.#..###..#.', '.##.....##.', '...#####...'],
    flor: ['...##...', '..####..', '##+##+##', '###++###', '###++###', '##+##+##', '..####..', '...##...'],
    bola: ['..#####..', '.##+#+##.', '##+++++##', '#+#+#+#+#', '##+++++##', '#+#+#+#+#', '##+++++##', '.##+#+##.', '..#####..'],
    sol: ['#...#...#', '.#..#..#.', '..#####..', '.#######.', '#########', '.#######.', '..#####..', '.#..#..#.', '#...#...#'],
    // (8.0.9) os desenhos das lojas da cidade grande (streetwear)
    chama: ['....#......', '...##...#..', '..###..##..', '..####.###.', '.#####+###.', '.###++++##.', '####+++++##', '###++++++##', '.##+++++##.', '..#######..'],
    asas: ['##.........##', '###.......###', '.####...####.', '..####.####..', '...#######...', '....#+++#....', '.....###.....'],
    diamante: ['..#######..', '.##+#+#+##.', '###########', '.#+##+##+#.', '..##+#+##..', '...##+##...', '....###....', '.....#.....'],
  };
  const FONTE = {
    A: '.#.#.#####.##.#', B: '##.#.###.#.###.', C: '.###..#..#...##', D: '##.#.##.##.###.', E: '####..##.#..###', F: '####..##.#..#..', G: '.###..#.##.#.##', H: '#.##.#####.##.#',
    I: '###.#..#..#.###', J: '..#..#..##.#.#.', K: '#.##.###.#.##.#', L: '#..#..#..#..###', M: '#.########.##.#', N: '##.#.##.##.##.#', O: '.#.#.##.##.#.#.', P: '##.#.###.#..#..',
    Q: '.#.#.##.###..##', R: '##.#.###.#.##.#', S: '.###...#...###.', T: '###.#..#..#..#.', U: '#.##.##.##.####', V: '#.##.##.##.#.#.', W: '#.##.########.#', X: '#.##.#.#.#.##.#',
    Y: '#.##.#.#..#..#.', Z: '###..#.#.#..###', 0: '####.##.##.####', 1: '.#.##..#..#.###', 2: '##...#.#.#..###', 3: '##...#.#...###.', 4: '#.##.####..#..#', 5: '####..##...###.',
    6: '.###..####.####', 7: '###..#.#..#..#.', 8: '####.#####.####', 9: '####.####..###.',
  };
  const cssCor = (h) => (typeof h === 'number' ? '#' + h.toString(16).padStart(6, '0') : h);
  const misturaCss = (a, b, t) => { const A = hexN(a), B = hexN(b), m = (s) => Math.round(((A >> s) & 255) + (((B >> s) & 255) - ((A >> s) & 255)) * t); return '#' + ((m(16) << 16) | (m(8) << 8) | m(0)).toString(16).padStart(6, '0'); };
  const hashR = (x, y, k) => { let h = (x * 374761393 + y * 668265263 + k * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // (8.0.9) O PALETÓ (terno, blazer, smoking, tailleur): o "V" aberto até a linha 13 mostra o que vai por dentro (E.in: 'camisa',
  //   'camiseta' ou 'gola' alta, na cor c2), a gravata (E.gravata: 'reta' | 'borboleta' | 'nenhuma', na cor c3), o colete (E.colete,
  //   mais escuro que o paletó; E.coleteCor = 2 usa a cor da camisa), a lapela (cetim brilhante no smoking), os botões e os bolsos.
  function paleto(px, P, E, c0, c2, c3, sombraC, luzC) {
    const sm = P === 'smoking', inn = E.in || 'camisa', gv = E.gravata || (sm ? 'borboleta' : inn === 'camisa' ? 'reta' : 'nenhuma');
    const FUNDO = 13, lap = sm || E.cetim ? misturaCss(c0, '#ffffff', 0.16) : misturaCss(c0, '#000000', 0.1), escuro = misturaCss(c0, '#000000', 0.34);
    const hw = (r) => Math.max(0, Math.round(6 - (r * 6) / FUNDO));
    const cv = E.coleteCor === 2 ? c2 : typeof E.coleteCor === 'string' ? E.coleteCor : misturaCss(c0, '#000000', 0.22);
    for (let r = 0; r <= FUNDO; r++) {
      const h = hw(r); if (!h) continue;
      px(16 - h, r, h * 2, 1, c2);                                                     // o que vai por dentro
      if (E.colete && r >= 5) { const k = Math.max(0, 3 - (r - 5)); px(16 - h, r, h * 2, 1, cv); if (k) px(16 - k, r, k * 2, 1, c2); }
      px(16 - h - 2, r, 2, 1, lap); px(16 + h, r, 2, 1, lap);                          // a lapela
      px(16 - h - 3, r, 1, 1, escuro); px(16 + h + 2, r, 1, 1, escuro);
    }
    px(16 - hw(4) - 4, 4, 2, 1, escuro); px(16 + hw(4) + 2, 4, 2, 1, escuro);          // o pique da lapela
    if (inn === 'gola') px(11, 0, 10, 3, c2);
    if (inn === 'camiseta') { px(13, 0, 6, 1, misturaCss(c2, '#000000', 0.15)); }
    if (inn === 'camisa' && gv === 'nenhuma') { px(14, 0, 1, 2, misturaCss(c2, '#000000', 0.18)); px(17, 0, 1, 2, misturaCss(c2, '#000000', 0.18)); }
    if (gv === 'reta') { px(15, 1, 2, 2, misturaCss(c3, '#000000', 0.18)); px(15, 3, 2, FUNDO - 4, c3); px(15, FUNDO - 1, 1, 1, c3); }
    if (gv === 'borboleta') { px(13, 1, 2, 3, c3); px(17, 1, 2, 3, c3); px(15, 1, 2, 2, misturaCss(c3, '#000000', 0.25)); px(12, 2, 1, 1, c3); px(19, 2, 1, 1, c3); }
    if (E.colete) for (const y of [8, 11]) px(15, y, 2, 1, misturaCss(cv, '#000000', 0.4));
    px(16, FUNDO, 1, 32 - FUNDO, escuro);                                              // o fechamento e os botões
    for (const y of sm ? [FUNDO + 3] : [FUNDO + 2, FUNDO + 6]) px(14, y, 2, 1, sm ? lap : escuro);
    px(4, 22, 7, 1, sombraC); px(21, 22, 7, 1, sombraC); px(20, 9, 5, 1, sombraC);    // os bolsos
    if (E.lenco) px(21, 8, 3, 1, E.lenco === 3 ? c3 : c2);                              // o lenço no bolso
    void luzC;
  }
  // pinta um lado da blusa (ox = 16 frente, 48 costas) com o estilo da roupa
  function estampar(g, ox, R, c, costas) {
    const E = R.e || {}, P = E.p || 'liso', c0 = cssCor(c[0]), c2 = cssCor(c[2]), c3 = cssCor(c[3] || '#f2f2ee');
    const px = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(ox + x, y, w || 1, h || 1); };
    const sombraC = misturaCss(c0, '#000000', 0.16), luzC = misturaCss(c0, '#ffffff', 0.18);
    px(0, 0, 32, 32, c0);
    // ---- o padrão (frente e costas)
    if (P === 'listras' || E.listras) for (let y = 3; y < 32; y += 4) px(0, y, 32, 2, c3);
    if (P === 'listrasFinas') for (let y = 2; y < 32; y += 3) px(0, y, 32, 1, c3);
    if (P === 'listrasV' || E.listrasV) for (let x = 1; x < 32; x += 4) px(x, 0, E.listrasV ? 1 : 2, 32, c3);
    if (P === 'faixa' || E.faixa) { px(0, 9, 32, 5, c3); px(0, 8, 32, 1, c2); px(0, 14, 32, 1, c2); }
    if (P === 'barra') { px(0, 25, 32, 4, c2); px(0, 29, 32, 1, c3); }
    if (P === 'diagonal') for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x + y) % 9 < 3) px(x, y, 1, 1, c3);
    if (P === 'xadrez') for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const v = x % 8 < 3, h = y % 8 < 3;
      if (x % 8 === 6 || y % 8 === 6) px(x, y, 1, 1, c2); else if (v && h) px(x, y, 1, 1, misturaCss(c3, '#000000', 0.2)); else if (v || h) px(x, y, 1, 1, misturaCss(c0, c3, 0.5));
    }
    if (P === 'meia') px(costas ? 0 : 16, 0, 16, 32, c3);
    if (P === 'ombros') { px(0, 0, 32, 7, c3); px(0, 7, 32, 1, c2); }
    if (P === 'degrade') for (let y = 0; y < 32; y++) px(0, y, 32, 1, misturaCss(c0, c3, y / 31));
    if (P === 'tiedye') for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const dx = x - 16, dy = y - 13, r = Math.hypot(dx, dy) + 2.4 * Math.sin(Math.atan2(dy, dx) * 3 + Math.hypot(dx, dy) * 0.35), k = Math.floor(r / 3.2) % 3;
      px(x, y, 1, 1, k === 0 ? c0 : k === 1 ? c3 : c2);
    }
    if (P === 'camuflado') for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const n = Math.sin(x * 0.55 + Math.sin(y * 0.45) * 2.2 + (costas ? 3 : 0)) + Math.sin(y * 0.6 + x * 0.25);
      if (n > 0.85) px(x, y, 1, 1, c3); else if (n < -0.9) px(x, y, 1, 1, c2);
    }
    if (P === 'bolinhas') for (let y = 2, l = 0; y < 32; y += 6, l++) for (let x = (l % 2) * 3 + 1; x < 32; x += 6) px(x, y, 2, 2, c3);
    if (P === 'havaiana') for (let k = 0; k < 13; k++) {
      const x = Math.floor(hashR(k, 1, costas ? 7 : 3) * 28) + 1, y = Math.floor(hashR(1, k, costas ? 9 : 5) * 28) + 1, cor = k % 3 ? c3 : c2;
      px(x, y - 1, 1, 1, cor); px(x - 1, y, 3, 1, cor); px(x, y + 1, 1, 1, cor); px(x, y, 1, 1, '#f2c230'); px(x + 2, y + 2, 2, 1, misturaCss(c0, '#1f7a4d', 0.6));
    }
    if (P === 'esporte') for (const x of [1, 28]) { px(x, 0, 3, 32, c3); px(x === 1 ? 4 : 27, 0, 1, 32, c2); }
    // (8.0.9) os padrões das lojas da cidade grande (alfaiataria, streetwear e a loja geral)
    const alf = P === 'terno' || P === 'smoking';
    if (E.giz) for (let x = 2; x < 32; x += 4) px(x, 0, 1, 32, luzC);                                   // risca de giz
    if (E.quadri) { const q = misturaCss(c0, c3, 0.35); for (let x = 3; x < 32; x += 8) px(x, 0, 1, 32, q); for (let y = 4; y < 32; y += 8) px(0, y, 32, 1, q); }   // príncipe de gales
    if (E.veludo || P === 'veludo') for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const h = hashR(x, y, costas ? 11 : 4); if (h < 0.09) px(x, y, 1, 1, luzC); else if (h > 0.93) px(x, y, 1, 1, sombraC); }
    if (P === 'puffer') for (let y = 3; y < 32; y += 5) { px(0, y, 32, 1, sombraC); px(0, y + 1, 32, 1, luzC); }   // os gomos da jaqueta acolchoada
    if (P === 'blocos') { px(0, 0, 32, 10, c3); px(0, 20, 32, 12, c2); px(0, 10, 32, 1, sombraC); px(0, 19, 32, 1, sombraC); }
    if (P === 'cetim') { const meio = misturaCss(c0, '#ffffff', 0.08); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const k = (x * 2 - y + 64) % 23; if (k < 2) px(x, y, 1, 1, luzC); else if (k === 2) px(x, y, 1, 1, meio); } }
    if (P === 'paete') for (let y = 1; y < 32; y += 3) for (let x = (y % 2) * 1 + 1; x < 32; x += 3) { const h = hashR(x, y, costas ? 5 : 2); px(x, y, 1, 1, h < 0.5 ? c3 : h < 0.8 ? luzC : c2); }
    if (P === 'trico') { for (let x = 2; x < 32; x += 6) { px(x, 0, 1, 32, sombraC); for (let y = 0; y < 32; y += 4) { px(x + 1, y, 2, 2, luzC); px(x + 3, y + 2, 2, 2, luzC); } } for (let x = 0; x < 32; x += 2) px(x, 28, 1, 4, sombraC); }
    if (P === 'grafite') for (let k = 0; k < 9; k++) {                                                    // o spray: manchas e escorridos
      const cx = Math.floor(hashR(k, 3, costas ? 13 : 7) * 30) + 1, cy = Math.floor(hashR(3, k, costas ? 17 : 9) * 24) + 2, r = 2 + Math.floor(hashR(k, k, 3) * 3), cor = k % 2 ? c3 : c2;
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 1 && cx + x >= 0 && cx + x < 32 && cy + y >= 0) px(cx + x, cy + y, 1, 1, cor);
      const esc = 2 + Math.floor(hashR(k, 9, 1) * 5); px(cx, cy + r, 1, Math.min(esc, 31 - cy - r), cor);
    }
    if (P === 'college') { for (let x = 0; x < 32; x += 2) { px(x, 28, 1, 4, c2); px(x + 1, 28, 1, 4, c3); } px(0, 27, 32, 1, c2); }   // a barra de malha listrada
    // ---- detalhes de modelagem (só na frente)
    if (!costas) {
      if (P === 'social' || E.botoes) { px(15, 1, 2, 31, sombraC); for (let y = 5; y < 32; y += 5) px(15, y, 1, 1, c3); }
      if (P === 'social') { px(20, 6, 6, 1, sombraC); px(20, 6, 1, 6, sombraC); px(25, 6, 1, 6, sombraC); px(20, 11, 6, 1, sombraC); }   // o bolso
      if (P === 'polo') { px(15, 1, 2, 8, sombraC); px(15, 4, 1, 1, c3); px(15, 7, 1, 1, c3); }
      if (P === 'moletom') {
        px(7, 22, 18, 1, sombraC); px(7, 22, 1, 9, sombraC); px(24, 22, 1, 9, sombraC); px(8, 23, 16, 8, luzC); px(9, 24, 1, 6, sombraC); px(22, 24, 1, 6, sombraC);   // o bolso canguru (na barra)
        px(11, 1, 1, 5, c3); px(20, 1, 1, 5, c3); px(11, 6, 1, 1, c2); px(20, 6, 1, 1, c2);                                                                          // os cordões do capuz
      }
      if (P === 'ziper' || E.ziper || R.jaqueta) { px(16, 1, 1, 31, c2); px(15, 3, 3, 2, c3); if (P === 'ziper') { px(5, 20, 6, 1, sombraC); px(21, 20, 6, 1, sombraC); } }
      if (alf) paleto(px, P, E, c0, c2, c3, sombraC, luzC);                                                // (8.0.9) o paletó: lapela, camisa, gravata e bolsos
      if (P === 'college') for (const y of [19, 23]) { px(15, y, 2, 2, c3); px(15, y, 1, 1, c2); }   // os botões abaixo da letra
    } else if (alf) { px(16, 20, 1, 12, sombraC); px(4, 6, 1, 14, sombraC); px(27, 6, 1, 14, sombraC); }   // as costas do paletó: a fenda e as costuras
    // ---- a gola
    if (!costas) {
      const G = E.g || (alf ? 'nenhuma' : P === 'polo' || P === 'social' || E.botoes ? 'polo' : 'redonda');
      if (G === 'redonda') { px(11, 0, 10, 2, c2); px(12, 2, 8, 1, c2); }
      else if (G === 'v') for (let r = 0; r < 6; r++) { px(10 + r, r, 2, 1, c2); px(20 - r, r, 2, 1, c2); }
      else if (G === 'polo') { px(10, 0, 12, 2, c2); px(10, 2, 4, 2, c2); px(18, 2, 4, 2, c2); }
    } else if ((E.g || '') !== 'nenhuma') px(11, 0, 10, 2, c2);
    // ---- desenho e texto no peito (frente) · número (frente e costas)
    const carimbo = (rows, x0, y0) => rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const ch = row[x]; if (ch === '#') px(x0 + x, y0 + y, 1, 1, c3); else if (ch === '+') px(x0 + x, y0 + y, 1, 1, c2); } });
    const texto = (s, y0, k) => {                                      // fonte 3x5 (k = tamanho do pixel)
      s = String(s).toUpperCase(); const w = s.length * 4 * k - k, x0 = Math.round(16 - w / 2);
      [...s].forEach((ch, i) => { const L = FONTE[ch]; if (!L) return; for (let q = 0; q < 15; q++) if (L[q] === '#') px(x0 + i * 4 * k + (q % 3) * k, y0 + Math.floor(q / 3) * k, k, k, c3); });
    };
    const temD = E.d && DESENHOS[E.d], D = temD ? DESENHOS[E.d] : null;
    const kD = E.k || (D && !E.txt && D.length <= (P === 'moletom' ? 8 : R.dentro || R.t === 'saia' || R.t === 'vestido' ? 9 : 12) ? 2 : 1), dy = E.dy != null ? E.dy : (P === 'moletom' ? 5 : kD === 2 ? 3 : 5);   // o desenho em dobro quando cabe no peito
    if (!costas) {
      if (temD) { const rows = kD === 1 ? D : D.flatMap((r) => { const l = [...r].map((ch) => ch + ch).join(''); return [l, l]; }); carimbo(rows, Math.round(16 - rows[0].length / 2), dy); }
      if (E.txt) texto(E.txt, temD ? 4 : (P === 'moletom' ? 9 : 7), E.txt.length <= 3 ? 2 : 1);
    }
    if (E.num) texto(E.num, costas ? 6 : 8, 2);
  }
  // o emblema do peito é desenhado pelo jogo.js: na camisa de TIME vira o escudo com a 4ª cor; nas outras a blusa inteira é repintada
  //   com o estilo dela (estampar), frente e costas
  function pintarEmblema(m, R, c) {
    let cv = null, tex = null;
    m.raiz.traverse((o) => { if (!cv && o.material && o.material.map && o.material.map.image && o.material.map.image.getContext && o.material.map.image.width === 128) { tex = o.material.map; cv = tex.image; } });
    if (!cv || R.nu || R.intima) return;
    const g = cv.getContext('2d'), css = cssCor, borda = css(c[3]);
    if (!R.time) { estampar(g, 16, R, c, false); estampar(g, 48, R, c, true); }
    else {                                                      // escudo do time: contorno com a 4ª cor
      g.fillStyle = css(c[0]); g.fillRect(34, 4, 10, 11);
      const escudo = (x, y, w, h, cor) => { g.fillStyle = cor; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h * 0.6); g.lineTo(x + w / 2, y + h); g.lineTo(x, y + h * 0.6); g.closePath(); g.fill(); };
      escudo(35, 5, 8, 9, borda); escudo(36, 6, 6, 7, css(c[2]));
      g.fillStyle = css(c[0]); g.fillRect(36, 9, 6, 1);
    }
    tex.needsUpdate = true;
  }
  // a amostra de uma roupa (frente da blusa) num canvas: a loja usa no catálogo
  function amostraRoupa(cv, R, c) { const g = cv.getContext('2d'); estampar(g, -0, R, c4(c || R.c), false); }
  // (7.1.12) a BARRA da blusa por fora da calça: a caixa da calça/short é maior que o tronco e subia até a cintura (0,93 m),
  //   cortando o moletom e a blusa com uma faixa da cor da calça. Agora a barra (com o desenho das linhas 20..31 da blusa) cobre
  //   a cintura: curta nas camisetas, comprida (com o punho de malha) nos moletons, jaquetas e blusas de manga longa.
  //   Ficam para dentro: camisa de time, camisa social com calça (dentro: 1), top, vestido, saia, jardineira e macacão.
  function barraRoupa(m, R, c) {
    if (R.nu || R.intima || R.time || R.dentro || R.top || R.t === 'vestido' || R.t === 'saia' || R.t === 'jardineira' || R.t === 'macacao') return;
    let mat = null; m.raiz.traverse((o) => { if (!mat && o.material && o.material.map && o.material.map.image && o.material.map.image.width === 128) mat = o.material; });
    if (!mat || typeof regiao !== 'function') return;
    const longa = !!(R.m || R.solta || R.capuz || R.jaqueta), L = new Lote(UV_BRANCO);
    L.caixa(0.352, 0.21, 0.612, hexN(c[0]), 0, 0.85, 0, (i) => (i === 0 ? regiao(16, 20, 48, 32) : i === 1 ? regiao(48, 20, 80, 32) : null));   // 0,745..0,955
    if (longa) L.caixa(0.356, 0.11, 0.616, sombra(c[0], 0.86), 0, 0.69, 0);                                                                       // o punho: 0,635..0,745
    m.corpo.add(L.malha(mat));
  }
  // braços de regata/top: o ombro (primeira caixa de cada malha do braço) fica da cor da pele
  function pintarBracos(m, pele) {
    const n = hexN(pele), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    for (const br of [m.bracoE, m.bracoD]) for (const mesh of [br.inteira, br.ombro]) {
      const at = mesh && mesh.geometry && mesh.geometry.attributes.color; if (!at) continue;
      for (let i = 0; i < 24 && i < at.count; i++) at.setXYZ(i, r, g, b);
      at.needsUpdate = true;
    }
  }
  // as pernas de calça/bermuda: a coxa (primeira caixa de cada malha da perna) ganha a cor da calça
  function pintarCoxas(m, cor) {
    const n = hexN(cor), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    for (const pe of [m.pernaE, m.pernaD]) for (const mesh of [pe.inteira, pe.coxa]) {
      const at = mesh && mesh.geometry && mesh.geometry.attributes.color; if (!at) continue;
      for (let i = 0; i < 24 && i < at.count; i++) at.setXYZ(i, r, g, b);
      at.needsUpdate = true;
    }
  }
  // pernas inteiras da cor da pele (sem bota nem meia): o banho
  function pintarPernasTodas(m, pele) {
    const n = hexN(pele), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    for (const pe of [m.pernaE, m.pernaD]) {
      const meshes = [pe.inteira, pe.coxa]; pe.traverse((o) => { if (o.isMesh && meshes.indexOf(o) < 0) meshes.push(o); });
      for (const mesh of meshes) { const at = mesh && mesh.geometry && mesh.geometry.attributes.color; if (!at) continue; for (let i = 0; i < at.count; i++) at.setXYZ(i, r, g, b); at.needsUpdate = true; }
    }
  }
  // peças extras coladas no corpo (saia, capuz, jaqueta, jardineira). (9.1.0) nenhuma medida pode ser IGUAL à do corpo (0,32 x 0,58, topo em 1,32) nem à do calção (0,34 x 0,6): no mesmo plano as duas piscam
  function extrasRoupa(m, R, c, pele) {
    const L = new Lote(); let tem = false;
    const F = (w, h, d, cor, x, y, z) => { L.caixa(w, h, d, hexN(cor), x, y, z); tem = true; };
    if (R.t === 'saia' || R.t === 'vestido') {
      const cs = R.t === 'vestido' ? c[0] : c[1];
      F(0.46, 0.16, 0.7, cs, 0, 0.83, 0); F(0.5, 0.14, 0.74, cs, 0, 0.68, 0);
      if (R.t === 'vestido' && R.m === undefined) F(0.52, 0.06, 0.76, c[1], 0, 0.6, 0);
      if (R.longa) { F(0.54, 0.2, 0.78, cs, 0, 0.5, 0); F(0.56, 0.22, 0.8, cs, 0, 0.3, 0); }
      else if (R.t === 'vestido') F(0.54, 0.12, 0.78, c[0], 0, 0.54, 0);
    }
    // (7.1.12) a barra por cima da calça agora é a barraRoupa (com textura); o bolso canguru e o zíper são pintados (estampar)
    if (R.solta && R.t === 'saia') { F(0.37, 0.22, 0.63, c[0], 0, 0.72, 0); F(0.38, 0.05, 0.64, sombra(c[0], 0.88), 0, 0.615, 0); }   // jaqueta com saia: a barra cai por cima da saia
    if (R.regata || R.top) { F(0.327, 0.106, 0.24, pele, 0, 1.27, 0); }              // decote fundo (frente e costas); os braços ficam de fora
    if (R.top) F(0.327, 0.262, 0.587, pele, 0, 0.875, 0);                          // top curto: a barriga aparece
    if (R.capuz) F(0.2, 0.3, 0.5, sombra(c[0], 0.85), -0.2, 1.42, 0);                 // o capuz caído nas costas
    if (R.jaqueta) F(0.06, 0.12, 0.5, c[2], 0.165, 1.32, 0);                          // a gola alta da jaqueta
    if (R.t === 'macacao') { F(0.346, 0.06, 0.606, c[1], 0, 0.8, 0); F(0.02, 0.05, 0.07, c[1], 0.172, 0.8, 0); }   // cinto dourado na cintura
    if (R.t === 'jardineira') { F(0.04, 0.36, 0.44, c[1], 0.17, 1.0, 0); F(0.04, 0.3, 0.07, c[1], 0.17, 1.28, 0.15); F(0.04, 0.3, 0.07, c[1], 0.17, 1.28, -0.15); }
    if (tem) m.corpo.add(L.malha(MAT_CORES));
    barraRoupa(m, R, c);
  }

  // ------------------------------------------------------------------ interface
  function montarUI() {
    if (UI) return UI;
    const css = document.createElement('style');
    css.id = 'f2Css';
    css.textContent = `
#f2Preto { position: fixed; inset: 0; z-index: 20; background: #000; opacity: 1; transition: opacity 0.9s ease; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; color: #fff; text-align: center; padding: 0 20px; box-sizing: border-box; --mx-ink: #2a1206; --mx-creme: #fff0c8; }
#f2Preto[hidden] { display: none; }
#f2Preto.claro { opacity: 0; pointer-events: none; }
#f2Preto .f2Num { margin: 0; font: 700 clamp(56px, calc(24 * var(--avh, 1vh)), 130px)/1 var(--font-display); letter-spacing: 0.06em; color: #fff; font-variant-numeric: tabular-nums; display: none; }
#f2Preto .f2Num.on { display: block; }
#f2Preto .f2Leg { margin: 0; font: 700 clamp(15px, calc(4.6 * var(--avh, 1vh)), 26px)/1.35 var(--font-display); letter-spacing: 0.12em; text-transform: uppercase; opacity: 0; transition: opacity 0.8s ease; }
#f2Preto .f2Leg.on { opacity: 1; }
#f2Preto .pxBtn { width: min(320px, 90%); --p: var(--p3, 3px); height: 46px; white-space: nowrap; font-size: 14px; }
#f2Missao { position: fixed; z-index: 9; left: max(10px, env(safe-area-inset-left, 0px)); top: calc(8px + env(safe-area-inset-top, 0px)); max-width: min(46vw, 420px); box-sizing: border-box; --p: var(--p2, 2px); padding: 3px 8px;
  border: solid transparent; border-width: calc(var(--p) * 4); border-image: var(--sp-madeira) 4 fill / calc(var(--p) * 4) stretch; image-rendering: pixelated;
  font: 700 12px/1.25 var(--font-display); letter-spacing: 0.04em; color: #fff0c8; text-shadow: 0 2px 0 #2a1206; }
#f2Missao[hidden], #f2Ctl[hidden], #f2Pc[hidden], #f2Roupa[hidden], #f2Aviso[hidden], #f2Toast[hidden] { display: none; }
#f2Ctl { position: fixed; inset: 0; z-index: 9; pointer-events: none; --mx-ink: #2a1206; --mx-creme: #fff0c8; }
#f2Ctl .f2Pad { position: absolute; left: max(18px, env(safe-area-inset-left, 0px)); bottom: calc(18px + env(safe-area-inset-bottom, 0px)); width: 112px; height: 112px; border-radius: 50%; pointer-events: auto; touch-action: none;
  background: rgba(21, 13, 6, 0.38); border: 4px solid rgba(255, 240, 200, 0.55); box-sizing: border-box; }
#f2Ctl .f2Knob { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; background: #f0a020; border: 4px solid #2a1206; box-sizing: border-box; }
#f2Ctl .f2Dica { position: absolute; right: max(18px, env(safe-area-inset-right, 0px)); bottom: calc(86px + env(safe-area-inset-bottom, 0px)); max-width: 46vw; text-align: right; font: 700 13px/1.2 var(--font-display); letter-spacing: 0.04em;
  color: #fff0c8; text-shadow: 0 2px 0 #2a1206, 0 0 6px #000; min-height: 16px; }
#f2Ctl .f2Btn { position: absolute; right: max(18px, env(safe-area-inset-right, 0px)); bottom: calc(18px + env(safe-area-inset-bottom, 0px)); width: 128px; pointer-events: auto; --p: var(--p3, 3px); height: 52px; font-size: 14px; }
#f2Ctl .f2Btn:disabled { opacity: 0.45; }
#f2Aviso { position: fixed; z-index: 10; left: 50%; bottom: calc(24% + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); padding: 6px 14px; font: 700 14px/1.2 var(--font-display); letter-spacing: 0.06em; color: #fff0c8;
  background: rgba(42, 18, 6, 0.86); border: 3px solid #f0a020; pointer-events: none; text-align: center; }
#f2Toast { position: fixed; z-index: 22; left: 50%; top: 20%; transform: translateX(-50%); padding: 10px 18px; text-align: center; background: rgba(42, 18, 6, 0.92); border: 3px solid #f0a020; color: #fff0c8;
  font: 700 15px/1.3 var(--font-display); letter-spacing: 0.08em; text-transform: uppercase; opacity: 0; transition: opacity 0.6s ease; pointer-events: none; }
#f2Toast.on { opacity: 1; }
#f2Toast b { color: #f0a020; font-size: 19px; display: block; }
/* ---- guarda-roupa ---- */
#f2Roupa { position: fixed; z-index: 12; top: 0; right: 0; bottom: 0; width: min(46vw, 400px); box-sizing: border-box; padding: calc(8px + env(safe-area-inset-top, 0px)) max(8px, env(safe-area-inset-right, 0px)) calc(8px + env(safe-area-inset-bottom, 0px)) 8px;
  display: flex; flex-direction: column; gap: 6px; --mx-ink: #2a1206; --mx-creme: #fff0c8; color: #fff0c8; background: linear-gradient(90deg, rgba(10,6,3,0), rgba(10,6,3,0.82) 14%); }
#f2Roupa .rTit { margin: 0 0 0 14px; font: 700 15px/1.2 var(--font-display); letter-spacing: 0.1em; text-transform: uppercase; text-shadow: 0 2px 0 #2a1206; }
#f2Roupa .rCorpo { flex: 1 1 auto; min-height: 0; overflow-y: auto; margin-left: 14px; padding-right: 4px; }
#f2Roupa .rGrade { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; }
#f2Roupa .pxBtn { --p: var(--p2, 2px); height: auto; min-height: 38px; font-size: 11px; line-height: 1.15; padding: 3px 4px; white-space: normal; }
#f2Roupa .pxBtn.on { border-image-source: var(--sp-laranja); color: #fff; }
#f2Roupa .rSec { margin: 10px 0 4px; font: 700 12px/1.2 var(--font-display); letter-spacing: 0.08em; text-transform: uppercase; color: #f0a020; }
#f2Roupa .rSec small { font-weight: 400; opacity: 0.8; text-transform: none; letter-spacing: 0; }
#f2Roupa .rCores { display: grid; grid-template-columns: repeat(12, 1fr); gap: 3px; }
#f2Roupa .rAbas { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-left: 14px; }
#f2Roupa .rCor { aspect-ratio: 1; border: 2px solid #2a1206; padding: 0; cursor: pointer; box-sizing: border-box; }
#f2Roupa .rCor.on { border-color: #fff0c8; outline: 2px solid #f0a020; }
#f2Roupa .rFim { margin-left: 14px; }
/* ---- computador ---- */
#f2Pc { position: fixed; inset: 0; z-index: 13; display: grid; place-items: center; background: rgba(6, 4, 2, 0.72); padding: 8px; box-sizing: border-box; --mx-ink: #2a1206; --mx-creme: #fff0c8; font-family: system-ui, sans-serif; }
#f2Pc .pcMonitor { position: relative; width: min(900px, 100%); height: min(560px, 100%); box-sizing: border-box; background: #1b1d22; border: 10px solid #34373f; border-bottom-width: 16px; border-radius: 8px; display: flex; flex-direction: column; overflow: hidden; }
#f2Pc .pcTela { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; background: linear-gradient(160deg, #1a4a7a, #0d2a4a 55%, #14395c); color: #1c1c1f; }
#f2Pc .pcBarra { flex: 0 0 auto; height: 26px; display: flex; align-items: center; gap: 8px; padding: 0 8px; background: #20242c; color: #dfe6f2; font-size: 12px; }
#f2Pc .pcBarra .pcHora { margin-left: auto; }
#f2Pc .pcSair { position: absolute; z-index: 2; right: 6px; top: 6px; border: 0; background: rgba(0,0,0,0.55); color: #fff; font: 700 12px/1 system-ui; padding: 6px 10px; cursor: pointer; border-radius: 4px; }
#f2Pc .pcIcones { position: absolute; left: 14px; top: 14px; display: grid; gap: 14px; grid-template-columns: 78px; }
#f2Pc .pcIcone { background: none; border: 0; color: #fff; text-align: center; font: 600 12px/1.2 system-ui; cursor: pointer; padding: 4px; border-radius: 4px; }
#f2Pc .pcIcone:hover, #f2Pc .pcIcone:focus-visible { background: rgba(255,255,255,0.18); outline: none; }
#f2Pc .pcIcone span { display: block; font-size: 34px; line-height: 1.1; }
#f2Pc .pcJanela { position: absolute; inset: 22px 22px 8px 22px; background: #fff; border-radius: 6px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.5); }
#f2Pc .pcAbas { flex: 0 0 auto; display: flex; align-items: center; gap: 6px; background: #dfe3ea; padding: 5px 8px 0; font-size: 12px; }
#f2Pc .pcAba { background: #fff; padding: 5px 12px; border-radius: 6px 6px 0 0; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#f2Pc .pcUrl { flex: 0 0 auto; display: flex; gap: 6px; align-items: center; background: #fff; padding: 6px 8px; border-bottom: 1px solid #d5d9e0; }
#f2Pc .pcUrl div { flex: 1; background: #eef1f5; border-radius: 12px; padding: 5px 12px; font-size: 13px; color: #444; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#f2Pc .pcPag { flex: 1 1 auto; min-height: 0; overflow-y: auto; background: #f3f2ef; }
#f2Pc .pcBusca { padding: 22px 16px; text-align: center; }
#f2Pc .pcBusca h3 { margin: 0 0 12px; font-size: 26px; color: #3a64b8; letter-spacing: 0.04em; }
#f2Pc .pcCampo { max-width: 420px; margin: 0 auto 16px; background: #fff; border: 1px solid #ccd; border-radius: 20px; padding: 8px 14px; text-align: left; color: #777; font-size: 14px; }
#f2Pc .pcFavs { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
#f2Pc .pcFav { background: #fff; border: 1px solid #ccd; border-radius: 8px; padding: 10px 14px; font-size: 13px; cursor: pointer; min-width: 110px; }
#f2Pc .pcFav:hover, #f2Pc .pcFav:focus-visible { border-color: #3a64b8; outline: none; }
#f2Pc .pcMsg { margin: 14px 0 0; font-size: 13px; color: #8a5a00; min-height: 18px; }
#f2Pc .loTopo { display: flex; align-items: center; gap: 10px; background: #fff; padding: 8px 14px; border-bottom: 1px solid #d5d9e0; position: sticky; top: 0; z-index: 1; }
#f2Pc .loLogo { display: flex; align-items: center; font: 800 20px/1 system-ui; color: #26478f; letter-spacing: -0.02em; }
#f2Pc .loLogo i { font-style: normal; background: #3a64b8; color: #fff; border-radius: 4px; padding: 2px 5px; margin-left: 3px; }
#f2Pc .loBusca { flex: 1; background: #eaf0f6; border-radius: 4px; padding: 6px 10px; font-size: 12px; color: #667; }
#f2Pc .loSino { position: relative; background: none; border: 0; font-size: 22px; cursor: pointer; padding: 2px 6px; }
#f2Pc .loSino b { position: absolute; right: -2px; top: -4px; background: #d11a2a; color: #fff; font: 700 11px/1 system-ui; border-radius: 10px; padding: 3px 6px; }
#f2Pc .loSino.pulsa b { animation: f2Pulsa 1s infinite; }
@keyframes f2Pulsa { 50% { transform: scale(1.3); } }
#f2Pc .loCorpo { padding: 14px; max-width: 640px; margin: 0 auto; }
#f2Pc .loCard { background: #fff; border: 1px solid #d5d9e0; border-radius: 8px; padding: 12px 14px; margin-bottom: 10px; }
#f2Pc .loCard h4 { margin: 0 0 4px; font-size: 16px; color: #1c1c1f; }
#f2Pc .loCard p { margin: 0 0 6px; font-size: 13px; color: #555; }
#f2Pc .loCard small { color: #777; }
#f2Pc .loVaga { display: flex; gap: 12px; align-items: center; cursor: pointer; width: 100%; text-align: left; font: inherit; }
#f2Pc .loVaga:hover, #f2Pc .loVaga:focus-visible { border-color: #3a64b8; outline: none; }
#f2Pc .loPaga { display: block; font-size: 14px; color: #1f7a4d; margin: 0 0 2px; }
#f2Pc .loPag { background: #eef6f0; border-left: 4px solid #1f7a4d; padding: 7px 10px; margin: 0 0 8px; }
#f2Pc .loPag p { margin: 2px 0 0; font-size: 12px; }
#f2Pc .loDuas { display: grid; grid-template-columns: 1.1fr 1fr; gap: 14px; align-items: start; }
#f2Pc .loDuas .loCab { display: flex; gap: 10px; align-items: center; margin-bottom: 6px; }
#f2Pc .loDuas .loCab p { margin: 0; }
#f2Pc .loCorpo.larga { max-width: 860px; }
#f2Pc .loVagas { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 8px; }
#f2Pc .loVagas .loVaga { flex-direction: column; align-items: flex-start; gap: 6px; margin: 0; padding: 10px; }
#f2Pc .loVagas .loVaga p { font-size: 12px; }
@media (max-width: 560px) { #f2Pc .loDuas, #f2Pc .loVagas { grid-template-columns: 1fr; } }
/* (8.1.2) no celular deitado: sem a aba e o endereço, a página inteira para o anúncio (o pagamento e os botões aparecem sem rolar) */
@media (max-height: 430px) {
  #f2Pc { padding: 3px; } #f2Pc .pcMonitor { border-width: 5px; } #f2Pc .pcBarra { height: 20px; }
  #f2Pc .pcJanela { inset: 4px; } #f2Pc .pcAbas, #f2Pc .pcUrl { display: none; } #f2Pc .loTopo { padding: 6px 170px 6px 12px; }
  #f2Pc .loCorpo { padding: 8px 10px; } #f2Pc .loCard { padding: 9px 12px; margin-bottom: 0; } #f2Pc .loCard p { font-size: 12.5px; line-height: 1.32; } #f2Pc .loPag { padding: 5px 9px; margin-bottom: 5px; } #f2Pc .loPag p { font-size: 11.5px; }
  #f2Pc .loVagas .loIco, #f2Pc .loDuas .loIco { width: 44px; height: 44px; } #f2Pc .loVagas .loCard h4 { font-size: 14px; } #f2Pc .loDuas h4 { font-size: 15px; } #f2Pc .pcIcones { grid-template-columns: repeat(4, 78px); top: 40px; }
  #f2Pc .pcSair { top: 8px; right: 10px; }
}
#f2Pc .loIco { flex: 0 0 auto; font-size: 34px; width: 54px; height: 54px; display: grid; place-items: center; background: #eaf0f6; border-radius: 8px; }
#f2Pc .loBtn { background: #3a64b8; color: #fff; border: 0; border-radius: 20px; padding: 9px 20px; font: 700 14px/1 system-ui; cursor: pointer; }
#f2Pc .loBtn.sec { background: #fff; color: #3a64b8; border: 1px solid #3a64b8; }
#f2Pc .crTopo { display: flex; align-items: center; gap: 8px; background: #1f2a44; color: #fff; padding: 8px 12px; position: sticky; top: 0; z-index: 1; font: 800 16px/1 system-ui; }
#f2Pc .crTopo small { margin-left: auto; font: 600 11px/1 system-ui; opacity: 0.8; }
#f2Pc .crAbas { display: flex; gap: 6px; padding: 8px 12px 0; background: #e6e9ef; position: sticky; top: 32px; z-index: 1; }
#f2Pc .crAba { border: 0; background: #cfd5df; color: #1c2a36; font: 700 13px/1 system-ui; padding: 8px 14px; border-radius: 6px 6px 0 0; cursor: pointer; }
#f2Pc .crAba.on { background: #fff; color: #c8642a; }
#f2Pc .crCorpo { padding: 10px 12px 14px; display: flex; flex-direction: column; gap: 10px; }
#f2Pc .crNums { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 8px; }
#f2Pc .crNum { background: #fff; border: 1px solid #d5d9e0; border-radius: 8px; padding: 8px 10px; }
#f2Pc .crNum b { display: block; font: 800 20px/1.1 system-ui; color: #1f2a44; }
#f2Pc .crNum span { font-size: 11px; color: #667; }
#f2Pc .crCard { background: #fff; border: 1px solid #d5d9e0; border-radius: 8px; padding: 10px 12px; font-size: 13px; color: #333; }
#f2Pc .crCard h4 { margin: 0 0 6px; font-size: 14px; color: #1c1c1f; display: flex; align-items: center; gap: 6px; }
#f2Pc .crCard h4 img { width: 24px; height: 24px; image-rendering: pixelated; }
#f2Pc .crTab { width: 100%; border-collapse: collapse; font-size: 12px; }
#f2Pc .crTab td, #f2Pc .crTab th { padding: 3px 5px; text-align: center; border-bottom: 1px solid #eceff3; }
#f2Pc .crTab td:nth-child(2), #f2Pc .crTab th:nth-child(2) { text-align: left; }
#f2Pc .crTab tr.nos td { background: #fff1e4; font-weight: 700; }
#f2Pc .crTab img { width: 16px; height: 16px; image-rendering: pixelated; vertical-align: -3px; margin-right: 4px; }
#f2Pc .crVazio { color: #667; font-size: 13px; padding: 6px 2px; }
#f2Pc .loBtns { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 8px; }
#f2Pc .pcCarrega { display: grid; place-items: center; height: 100%; color: #667; font-size: 14px; }
#f2Pc .pcCarrega::before { content: ''; width: 34px; height: 34px; border: 4px solid #ccd; border-top-color: #3a64b8; border-radius: 50%; animation: f2Gira 0.8s linear infinite; margin-bottom: 40px; position: absolute; }
@keyframes f2Gira { to { transform: rotate(360deg); } }
body.f2Ativo #dialogo, body.f2Ativo #escolha { z-index: 21; }`;
    document.head.appendChild(css);
    const raiz = $('raizJogo') || document.body;
    const preto = document.createElement('div'); preto.id = 'f2Preto'; preto.hidden = true; preto.innerHTML = '<p class="f2Num"></p><p class="f2Leg"></p>';
    const missao = document.createElement('div'); missao.id = 'f2Missao'; missao.hidden = true;
    const ctl = document.createElement('div'); ctl.id = 'f2Ctl'; ctl.hidden = true;
    ctl.innerHTML = '<div class="f2Pad" aria-label="Mover"><div class="f2Knob"></div></div><div class="f2Dica"></div><button type="button" class="pxBtn pxPrim f2Btn"></button>';
    const aviso = document.createElement('div'); aviso.id = 'f2Aviso'; aviso.hidden = true;
    const toast = document.createElement('div'); toast.id = 'f2Toast'; toast.hidden = true;
    const pc = document.createElement('div'); pc.id = 'f2Pc'; pc.hidden = true;
    const roupa = document.createElement('div'); roupa.id = 'f2Roupa'; roupa.hidden = true;
    raiz.append(preto, missao, ctl, aviso, toast, pc, roupa);
    UI = { preto, num: preto.querySelector('.f2Num'), leg: preto.querySelector('.f2Leg'), missao, ctl, pad: ctl.querySelector('.f2Pad'), knob: ctl.querySelector('.f2Knob'), dica: ctl.querySelector('.f2Dica'), btn: ctl.querySelector('.f2Btn'), aviso, toast, pc, roupa, css };
    // joystick (toque/mouse) e teclado
    const joy = { id: null, x: 0, y: 0 };
    const mover = (e) => {
      const r = UI.pad.getBoundingClientRect(), R = r.width / 2;
      let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (R * 0.85));
      dx = dx / d * k; dy = dy / d * k; joy.x = dx; joy.y = dy;
      UI.knob.style.transform = 'translate(' + (dx * R * 0.55) + 'px,' + (dy * R * 0.55) + 'px)';
    };
    UI.pad.addEventListener('pointerdown', (e) => { joy.id = e.pointerId; UI.pad.setPointerCapture(e.pointerId); mover(e); });
    UI.pad.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) mover(e); });
    const solta = (e) => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; UI.knob.style.transform = ''; };
    UI.pad.addEventListener('pointerup', solta); UI.pad.addEventListener('pointercancel', solta);
    UI.pad.addEventListener('lostpointercapture', solta);               // o direcional sumiu debaixo do dedo (cena começou): solta, senão ele voltava andando sozinho
    UI.joy = joy; UI.teclas = {};
    window.addEventListener('keydown', (e) => {
      if (!S || !S.ativo) return;
      UI.teclas[e.code] = true;
      if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') && S.modo === 'livre' && !e.repeat) { e.preventDefault(); interagir(); }
      if (/^(Arrow|Key[WASD])/.test(e.code) && S.modo === 'livre') e.preventDefault();
    });
    window.addEventListener('keyup', (e) => { UI.teclas[e.code] = false; });
    UI.btn.addEventListener('click', () => { if (S && S.ativo && S.modo === 'livre') interagir(); });
    return UI;
  }
  const preto = async (ligado, ms) => {
    UI.preto.hidden = false; UI.preto.style.transitionDuration = pulando() ? '0s' : ((ms == null ? 900 : ms) / 1000) + 's'; await esperar(30);
    UI.preto.classList.toggle('claro', !ligado); await esperar(ms == null ? 900 : ms); if (!ligado) UI.preto.hidden = true;
  };
  const legenda = async (txt, ms) => { UI.leg.textContent = txt; UI.leg.classList.add('on'); await esperar(ms || 2600); UI.leg.classList.remove('on'); await esperar(850); };
  const aviso = (txt) => { if (!txt) { UI.aviso.hidden = true; return; } UI.aviso.textContent = txt; UI.aviso.hidden = false; };
  async function toast(html, ms) { UI.toast.innerHTML = html; UI.toast.hidden = false; await esperar(30); UI.toast.classList.add('on'); await esperar(ms || 2600); UI.toast.classList.remove('on'); await esperar(650); UI.toast.hidden = true; }
  const missao = (txt) => { UI.missao.textContent = txt || ''; UI.missao.hidden = !txt; };

  // ------------------------------------------------------------------ sons (sintetizados, como o resto do jogo)
  const audio = () => { const A = typeof Som !== 'undefined' && Som.audio; return A && !Som.mudo ? A : null; };
  let _ruido = null;
  function bufRuido(ctx) { if (_ruido && _ruido.sampleRate === ctx.sampleRate) return _ruido; const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; _ruido = b; return b; }
  function somClique() {
    const A = audio(); if (!A) return; const { ctx, mestre } = A, t0 = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(1500, t0); o.frequency.exponentialRampToValueAtTime(600, t0 + 0.04);
    g.gain.setValueAtTime(0.12, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06); o.connect(g); g.connect(mestre); o.start(t0); o.stop(t0 + 0.08);
  }
  function somRonco() {                                          // barriga roncando: grave que oscila e desce
    const A = audio(); if (!A) return; const { ctx, mestre } = A;
    for (const [d, dur, f0] of [[0, 1.1, 95], [1.35, 0.8, 80]]) {
      const t0 = ctx.currentTime + 0.05 + d;
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sawtooth'; o2.type = 'square';
      o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t0 + dur); o2.frequency.setValueAtTime(f0 * 1.5, t0); o2.frequency.exponentialRampToValueAtTime(f0 * 0.8, t0 + dur);
      f.type = 'lowpass'; f.frequency.setValueAtTime(260, t0); f.frequency.exponentialRampToValueAtTime(140, t0 + dur); f.Q.value = 6;
      lfo.frequency.value = 17; lg.gain.value = 0.5; lfo.connect(lg); lg.connect(g.gain);
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.5, t0 + 0.12); g.gain.linearRampToValueAtTime(0.35, t0 + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(mestre);
      o.start(t0); o2.start(t0); lfo.start(t0); o.stop(t0 + dur + 0.1); o2.stop(t0 + dur + 0.1); lfo.stop(t0 + dur + 0.1);
    }
  }
  function somAgua(dur, graveInicio) {                           // descarga (grave que sobe) ou torneira (chiado agudo)
    const A = audio(); if (!A) return; const { ctx, mestre } = A, t0 = ctx.currentTime + 0.02;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bufRuido(ctx); s.loop = true;
    f.type = graveInicio ? 'lowpass' : 'highpass';
    if (graveInicio) { f.frequency.setValueAtTime(500, t0); f.frequency.linearRampToValueAtTime(1800, t0 + dur * 0.4); f.frequency.linearRampToValueAtTime(400, t0 + dur); } else f.frequency.value = 2600;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(graveInicio ? 0.45 : 0.16, t0 + 0.15); g.gain.setValueAtTime(graveInicio ? 0.4 : 0.16, t0 + dur - 0.3); g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(mestre); s.start(t0); s.stop(t0 + dur + 0.1);
  }
  function somPorta(bate) {
    const A = audio(); if (!A) return; const { ctx, mestre } = A, t0 = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(bate ? 150 : 110, t0); o.frequency.exponentialRampToValueAtTime(50, t0 + 0.18);
    g.gain.setValueAtTime(bate ? 0.6 : 0.3, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22); o.connect(g); g.connect(mestre); o.start(t0); o.stop(t0 + 0.25);
    if (bate) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g2 = ctx.createGain(); s.buffer = bufRuido(ctx); f.type = 'lowpass'; f.frequency.value = 900; g2.gain.setValueAtTime(0.35, t0); g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12); s.connect(f); f.connect(g2); g2.connect(mestre); s.start(t0); s.stop(t0 + 0.15); }
  }

  // ------------------------------------------------------------------ texturas
  const texMadeira = (c1, c2) => drawTexture(32, 32, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let y = 0; y < h; y += 8) { g.fillRect(0, y, w, 1); g.fillRect((y * 5 + 3) % w, y, 1, 8); } g.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 14; i++) g.fillRect((i * 13) % w, (i * 7) % h, 3, 1); });
  const texParedeQuarto = (cor, rodape) => drawTexture(32, 64, (g, w, h) => {
    g.fillStyle = cor; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 30; i++) g.fillRect((i * 29) % w, (i * 11) % 50, 2, 1);
    g.fillStyle = rodape; g.fillRect(0, 56, w, 8); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 55, w, 1);
  });
  const texParedeBanheiro = () => drawTexture(32, 64, (g, w, h) => {
    g.fillStyle = '#cfe6ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#b4d2dc'; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 1, 40); for (let y = 0; y < 40; y += 8) g.fillRect(0, y, w, 1);
    g.fillStyle = '#e8f4f8'; g.fillRect(0, 40, w, 24); g.fillStyle = '#7fa9b8'; g.fillRect(0, 40, w, 2); g.fillStyle = '#b4d2dc'; for (let y = 48; y < 64; y += 8) g.fillRect(0, y, w, 1);
  });
  const texParedeEscada = () => drawTexture(32, 32, (g, w, h) => {                       // período de 1,4 m (um lance): faixa escura embaixo (rodapé) e parede clara em cima
    g.fillStyle = '#e6d9b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9caa0'; for (let i = 0; i < 20; i++) g.fillRect((i * 29) % w, (i * 11) % 20, 2, 1);
    g.fillStyle = '#7d8c86'; g.fillRect(0, 22, w, 10); g.fillStyle = '#5f6c67'; g.fillRect(0, 22, w, 1);
  });
  const texPlaca = (txt, fundo, cor) => drawTexture(48, 24, (g, w, h) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); g.fillStyle = cor; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 1); });
  const texCampo = () => drawTexture(48, 32, (g, w, h) => {       // pôster: campo de futebol visto de cima (listras no gramado, linhas brancas, áreas, círculo central, gols)
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#3f8f3a' : '#4aa043'; g.fillRect(0, Math.floor(i * h / 6), w, Math.ceil(h / 6)); }
    g.strokeStyle = '#f4f4ee'; g.lineWidth = 1; g.fillStyle = '#f4f4ee';
    g.strokeRect(2.5, 2.5, w - 5, h - 5);                                   // linhas laterais e de fundo
    g.beginPath(); g.moveTo(w / 2, 2.5); g.lineTo(w / 2, h - 2.5); g.stroke(); // meio de campo
    g.beginPath(); g.arc(w / 2, h / 2, 5, 0, Math.PI * 2); g.stroke();      // círculo central
    g.fillRect(Math.round(w / 2) - 1, Math.round(h / 2) - 1, 2, 2);
    g.strokeRect(2.5, h / 2 - 8.5, 8, 17); g.strokeRect(w - 10.5, h / 2 - 8.5, 8, 17);            // grandes áreas
    g.strokeRect(2.5, h / 2 - 4.5, 3, 9); g.strokeRect(w - 5.5, h / 2 - 4.5, 3, 9);               // pequenas áreas
    g.fillRect(8, Math.round(h / 2), 1, 1); g.fillRect(w - 9, Math.round(h / 2), 1, 1);           // marcas do pênalti
    g.fillStyle = '#e8e8e0'; g.fillRect(0, Math.floor(h / 2) - 2, 2, 4); g.fillRect(w - 2, Math.floor(h / 2) - 2, 2, 4);   // traves dos gols
  });
  const texBolaF = () => drawTexture(32, 16, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1c1f'; for (const [x, y] of [[4, 4], [14, 3], [24, 5], [9, 11], [20, 11], [29, 11]]) g.fillRect(x, y, 4, 4); });
  function texDaImagem(url) {                                    // pôster: imagem minúscula, sem suavizar (pixels grandes de propósito)
    const img = new Image(), tx = new THREE.Texture(img); tx.magFilter = tx.minFilter = THREE.NearestFilter; tx.generateMipmaps = false;
    img.onload = () => { tx.needsUpdate = true; }; img.src = url; return tx;
  }

  // ------------------------------------------------------------------ personagens
  const ci = (n) => Math.max(0, ESTILOS_CABELO.findIndex((c) => new RegExp(n, 'i').test(c.nome)));
  const bi = (n) => Math.max(0, ESTILOS_BARBA.findIndex((c) => new RegExp(n, 'i').test(c.nome)));
  function criar(grupo, d, esc) {
    const o = Object.assign({ camisa: '#F2F2EE', listra: '#F2F2EE', gola: '#F2F2EE', calcao: 0x2a4f9a, meia: '#F2F2EE', sola: '#d9d9d9', corTexto: '#F2F2EE', numero: '', nome: ' ', fundoNome: 'rgba(0,0,0,0)',
      barba: 0, manga: 0, meiao: 1, labio: 3, cabecao: 1.08, escala: 0.9 }, d);
    const m = makeAthlete(o);
    m.etiqueta.visible = false; m.sombra.visible = false;
    grupo.add(m.raiz);
    const A = { m, opt: o, x: 0, y: 0, z: 0, yaw: Math.PI / 2, yawAlvo: Math.PI / 2, rota: null, rotaRes: null, vel: 1.9, fase: 0, fala: false, pose: 'pe', assento: 0.46, oculto: false, extra: 0, seguir: true };
    const blob = new THREE.Mesh(new THREE.CircleGeometry(0.3 * (o.escala / 0.9), 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    blob.rotation.x = -Math.PI / 2; grupo.add(blob); A.blob = blob;
    S.elenco.push(A);
    return A;
  }
  function descartarAtor(A) {
    ATLETAS.delete(A.m); if (A.m.raiz.parent) A.m.raiz.parent.remove(A.m.raiz); if (A.blob && A.blob.parent) A.blob.parent.remove(A.blob);
    A.m.raiz.traverse((o) => { if (o.geometry && o.geometry !== SHADOW_GEO) o.geometry.dispose(); if (o.material && o.material !== SHADOW_MAT && o.material !== MAT_CORES) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
  }
  // aparência do jogador (a que ele criou) com 16 anos: proporção de adolescente, sem barba
  // (7.6.16) a barba do criador só aparece quando a história chega no PRESENTE (cidade: pro.presente, a peneira "dois anos depois");
  //   antes disso ela "ainda está crescendo". Personagem feminina nunca tem barba nem bigode.
  function barbaNoPresente() { return PERSONAGEM.genero !== 'F' && noPresente(); }
  function noPresente() {                                              // (8.0.14) no presente ele(a) é adulto(a): corpo e cabeça de adulto
    let c = null;
    try { c = API ? API.historia.ler('cidade') : (typeof HistoriaSave !== 'undefined' ? HistoriaSave.ler('cidade') : null); } catch (e) { c = null; }   // a cidade pode chamar antes da Fase 2 ter rodado (API ainda nula)
    return !!(c && ((c.pro && c.pro.presente) || c.modoCarreira));   // (8.0.59) no modo carreira ele(a) já tem 17 anos: altura e barba de adulto
  }
  function aparenciaJogador() {
    const ap = PERSONAGEM.aparencia || {}, comBarba = barbaNoPresente(), adulto = noPresente();
    return { pele: ap.pele || '#946042', cabelo: ap.cabelo || '#1C140F', estilo: ap.estilo | 0, rosto: ap.rosto | 0, labio: ap.labio == null ? 3 : ap.labio, corBarba: (comBarba && ap.corBarba) || ap.cabelo || '#1C140F', barba: comBarba ? ap.barba | 0 : 0, cabecao: adulto ? 1 : 1.08, escala: adulto ? 1 : 0.9 };
  }
  // troca a roupa (refaz o modelo, como o vestir() da Fase 1) — R: roupa, c: 3 cores
  function vestirRoupa(A, R, c) {
    const velho = A.m, pai = velho.raiz.parent;
    const base = A.base || A.opt; c = c4(c);
    const opt = Object.assign({}, base, roupaOpts(R, c, base.pele));
    const m = makeAthlete(opt);
    m.etiqueta.visible = false; m.sombra.visible = false;
    if (R.t === 'calca' || R.t === 'bermuda' || R.t === 'jardineira') pintarCoxas(m, c[1]);
    if (R.t === 'macacao') pintarCoxas(m, c[0]);
    if (R.nu) pintarPernasTodas(m, base.pele);
    if (R.regata || R.top) pintarBracos(m, base.pele);
    extrasRoupa(m, R, c, base.pele);
    pintarEmblema(m, R, c);
    if (pai) { pai.add(m.raiz); pai.remove(velho.raiz); }
    velho.raiz.traverse((o) => { if (o.geometry && o.geometry !== SHADOW_GEO) o.geometry.dispose(); if (o.material && o.material !== SHADOW_MAT && o.material !== MAT_CORES) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    ATLETAS.delete(velho);
    A.m = m; A.opt = opt; A.base = base; A.mats = null; A.roupaAtual = { R, c: c.slice() };
    if (A.cigarro) { A.cigarro = null; fazCigarro(A); }
  }
  // (cidade.js) o personagem com a roupa salva no guarda-roupa, sem ator nem cena: a cidadezinha usa isto (Fases.carregar('fase2').modeloJogador)
  function vestirModelo(base, R, c) {
    const opt = Object.assign({ corTexto: '#F2F2EE', numero: '', nome: ' ', fundoNome: 'rgba(0,0,0,0)', barba: 0, manga: 0, meiao: 1, labio: 3, cabecao: 1.08, escala: 0.9 }, base, roupaOpts(R, c, base.pele));
    if (R.intima && R.top && opt.enfeites && opt.enfeites.t && (opt.enfeites.t.tp || opt.enfeites.t.tc)) { opt.semCamisa = true; opt.top = c[0]; opt.camisa = opt.listra = opt.gola = base.pele; }   // (8.0.48) ela, com tatuagem no peito ou nas costas: o top por cima da pele (a lingerie inteiriça tapava o desenho)
    const m = makeAthlete(opt);
    m.etiqueta.visible = false; m.sombra.visible = false;
    if (R.t === 'calca' || R.t === 'bermuda' || R.t === 'jardineira') pintarCoxas(m, c[1]);
    if (R.t === 'macacao') pintarCoxas(m, c[0]);
    if (R.regata || R.top) pintarBracos(m, base.pele);
    extrasRoupa(m, R, c, base.pele); pintarEmblema(m, R, c);
    return { m, opt };
  }
  function modeloJogador(d, extra) {      // (7.1.10) extra = { chuteira }: a cidade usa para o jogador provar chuteira na loja
    const fem = PERSONAGEM.genero === 'F', lista = ROUPAS[fem ? 'F' : 'M'], pij = PIJAMA[fem ? 'F' : 'M'];
    const rs = d && d.roupa, sx = fem ? 'F' : 'M';
    if (rs && rs.nu) { const pl = (PERSONAGEM.aparencia || {}).pele || aparenciaJogador().pele; return vestirModelo(Object.assign(aparenciaJogador(), extra || {}), NU, c4([pl, pl, pl, pl])); }   // (8.0.53) o banho a dois na cidade grande (casaVida.js): só a pele, a tarja vem de lá
    if (rs && rs.tatua) return vestirModelo(Object.assign(aparenciaJogador(), { enfeites: (PERSONAGEM.aparencia || {}).enfeites || null }, extra || {}), { n: 'Regata e short', t: 'short', regata: 1 }, c4(['#2a2430', '#1c1c1f', '#7a4fb0', '#7a4fb0']));   // (8.4.22) no estúdio da Violeta ele prova a tatuagem de regata e short (os braços e as pernas à mostra)
    if (rs && rs.intima) { const ci = rs.cor || COR_INTIMA[sx]; return vestirModelo(Object.assign(aparenciaJogador(), { enfeites: (PERSONAGEM.aparencia || {}).enfeites || null }, extra || {}), INTIMA[sx], c4([ci, ci, ci, ci])); }   // (7.6.0) de cueca/lingerie
    const R = rs && rs.id >= 0 && lista[rs.id] ? lista[rs.id] : (lista[0] || pij), c = c4(rs && rs.cores ? rs.cores : R.c);
    return vestirModelo(Object.assign(aparenciaJogador(), { enfeites: (PERSONAGEM.aparencia || {}).enfeites || null }, extra || {}), R, c);   // brinco, colar, luva e tatuagens da Golaço Esportes
  }
  // (cidade.js) as pessoas da cidade: adultas (corpo e cabeça normais), com as mesmas roupas do guarda-roupa (menos as de time, que levam o nome do jogador)
  //   (8.0.9) o.roupaId = o número na lista COMPLETA do gênero (o presente da loja da cidade grande, com o.coresId): vale até a da loja
  function modeloPessoa(o) {
    const todas = ROUPAS[o.fem ? 'F' : 'M'], dada = o.roupaId != null && o.roupaId >= 0 && todas[o.roupaId] && !todas[o.roupaId].time ? todas[o.roupaId] : null;
    const lista = todas.filter((R) => !R.time && !R.loja), R = dada || lista[(o.roupa | 0) % lista.length], c = c4(dada ? o.coresId || dada.c : o.cores || R.c);
    const ap = o.ap || {}, base = { pele: ap.pele, cabelo: ap.cabelo, estilo: ap.estilo | 0, rosto: ap.rosto | 0, labio: ap.labio == null ? 3 : ap.labio, corBarba: ap.corBarba || ap.cabelo, barba: o.fem ? 0 : ap.barba | 0, cabecao: o.cabecao || 1, escala: o.escala || 1,
      enfeites: (o.cabecao || 1) > 1.05 ? null : ap.enfeites || null };
    if (o.nu) return vestirModelo(base, NU, c4([ap.pele, ap.pele, ap.pele, ap.pele]));   // (8.0.53) o banho a dois (casaVida.js): só a pele
    if (o.intima) { const ci = o.cor || COR_INTIMA[o.fem ? 'F' : 'M']; return vestirModelo(base, INTIMA[o.fem ? 'F' : 'M'], c4([ci, ci, ci, ci])); }   // (8.0.53) a roupa de banho na piscina (sunga, biquíni): a mesma peça íntima, colorida
    return vestirModelo(base, R, c);
  }
  function fazCigarro(A) {
    // o cigarro fica NA MÃO (no antebraço, que dobra no cotovelo) e acompanha o braço até a boca; a ponta acesa aponta para fora
    const L = new Lote(); L.caixa(0.17, 0.028, 0.028, 0xf2f2ee, 0.03, 0, 0); L.caixa(0.03, 0.03, 0.03, 0xe8742a, 0.125, 0, 0);
    const mesh = L.malha(MAT_CORES); mesh.position.set(0.07, -0.27, 0.0); A.m.bracoD.cotovelo.add(mesh); A.cigarro = mesh;
  }

  // poses (as mesmas ideias da Fase 1, com a altura do chão A.y)
  function posePe(A, t, dt, andando) {
    const m = A.m, r = m.raiz, e = Math.min(1, dt * 10);
    usarJoelhos(m, 0, 0); usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); r.rotation.z = 0; r.rotation.x = 0; m.corpo.rotation.z = 0;
    if (andando && A.correndo) {                                  // correndo (escada): passada larga, cotovelos dobrados
      A.fase += dt * A.vel * 2.9; const s = Math.sin(A.fase);
      m.pernaE.rotation.z = s * 1.1; m.pernaD.rotation.z = -s * 1.1; m.bracoE.rotation.z = -s * 0.9; m.bracoD.rotation.z = s * 0.9;
      usarCotovelo(m.bracoE, 0, 1.3); usarCotovelo(m.bracoD, 0, 1.3);
      r.position.y = A.y + Math.abs(Math.cos(A.fase)) * 0.07;
    } else if (andando) {
      A.fase += dt * A.vel * 4.6; const s = Math.sin(A.fase);
      m.pernaE.rotation.z = s * 0.75; m.pernaD.rotation.z = -s * 0.75; m.bracoE.rotation.z = -s * 0.6; m.bracoD.rotation.z = s * 0.6;
      r.position.y = A.y + Math.abs(Math.cos(A.fase)) * 0.025;
    } else {
      m.pernaE.rotation.z = lerp(m.pernaE.rotation.z, 0, e); m.pernaD.rotation.z = lerp(m.pernaD.rotation.z, 0, e);
      m.bracoE.rotation.z = lerp(m.bracoE.rotation.z, A.fala ? Math.sin(t * 5) * 0.35 + 0.4 : 0, e); m.bracoD.rotation.z = lerp(m.bracoD.rotation.z, A.fala ? Math.sin(t * 5 + 2) * 0.35 + 0.4 : 0, e);
      r.position.y = A.y;
    }
    m.bracoE.rotation.x = m.bracoD.rotation.x = 0;
  }
  function poseSentado(A, t, dt, digita) {
    const m = A.m, r = m.raiz, e = Math.min(1, dt * 12), es = A.opt.escala || 1;
    usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); r.rotation.z = 0; r.rotation.x = 0; m.corpo.rotation.z = 0;
    r.position.y = A.y + A.assento - 0.67 * es; m.pernaE.rotation.z = m.pernaD.rotation.z = 1.5; usarJoelhos(m, -1.5, -1.5);
    m.bracoE.rotation.z = lerp(m.bracoE.rotation.z, digita ? 1.25 : 0.5, e); m.bracoD.rotation.z = lerp(m.bracoD.rotation.z, digita ? 1.25 + Math.sin(t * 9) * 0.06 : 0.5, e);
    m.bracoE.rotation.x = m.bracoD.rotation.x = 0;
  }
  function poseDeitado(A) {                                      // de costas, cabeça no travesseiro (x/z = onde ficam os pés)
    const m = A.m, r = m.raiz, es = A.opt.escala || 1;
    usarJoelhos(m, 0, 0); usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0);
    m.pernaE.rotation.z = m.pernaD.rotation.z = 0; m.bracoE.rotation.z = m.bracoD.rotation.z = 0.05; m.bracoE.rotation.x = -0.12; m.bracoD.rotation.x = 0.12; m.corpo.rotation.z = 0;
    r.rotation.z = Math.PI / 2; r.rotation.x = 0; r.position.y = A.y + 0.2 * es;
  }
  function poseLava(A, t, dt) {                                  // mãos juntas na pia, esfregando
    const m = A.m, r = m.raiz; usarJoelhos(m, 0, 0); usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); r.rotation.z = 0; r.rotation.x = 0; m.corpo.rotation.z = 0; r.position.y = A.y;
    m.pernaE.rotation.z = m.pernaD.rotation.z = 0;
    const f = Math.sin(t * 11) * 0.12;
    m.bracoE.rotation.z = 0.85 + f; m.bracoD.rotation.z = 0.85 - f; m.bracoE.rotation.x = -0.28; m.bracoD.rotation.x = 0.28;
  }
  function poseBanho(A, t, dt) {                                 // de costas para a câmera, as duas mãos esfregando o cabelo debaixo do chuveiro
    const m = A.m, r = m.raiz, e = Math.min(1, dt * 10); usarJoelhos(m, 0, 0); usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); r.rotation.z = 0; r.rotation.x = 0; m.corpo.rotation.z = 0; r.position.y = A.y;
    m.pernaE.rotation.z = m.pernaD.rotation.z = 0;
    const f = Math.sin(t * 8.5), g = Math.cos(t * 8.5);
    m.bracoE.rotation.z = lerp(m.bracoE.rotation.z, 2.5 + f * 0.14, e); m.bracoD.rotation.z = lerp(m.bracoD.rotation.z, 2.5 - f * 0.14, e);
    m.bracoE.rotation.x = lerp(m.bracoE.rotation.x, 0.2 + g * 0.08, e); m.bracoD.rotation.x = lerp(m.bracoD.rotation.x, -0.2 + g * 0.08, e);
    m.corpo.rotation.y = Math.sin(t * 4.2) * 0.05;
  }
  function poseLiga(A, t, dt) {                                  // estica o braço direito até o interruptor
    const m = A.m, r = m.raiz, e = Math.min(1, dt * 14); usarJoelhos(m, 0, 0); usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); r.rotation.z = 0; r.rotation.x = 0; m.corpo.rotation.z = 0; r.position.y = A.y;
    m.pernaE.rotation.z = lerp(m.pernaE.rotation.z, 0, e); m.pernaD.rotation.z = lerp(m.pernaD.rotation.z, 0, e);
    m.bracoD.rotation.z = lerp(m.bracoD.rotation.z, 2.1, e); m.bracoE.rotation.z = lerp(m.bracoE.rotation.z, 0, e); m.bracoD.rotation.x = 0; m.bracoE.rotation.x = 0;
  }
  function poseFuma(A, t, dt) {                                  // encostado, de braços soltos; de tempos em tempos leva o cigarro à boca
    const m = A.m, r = m.raiz, e = Math.min(1, dt * 8); usarJoelhos(m, 0, 0); r.rotation.z = 0; r.rotation.x = 0; m.corpo.rotation.z = 0; r.position.y = A.y;
    m.pernaE.rotation.z = lerp(m.pernaE.rotation.z, 0.08, e); m.pernaD.rotation.z = lerp(m.pernaD.rotation.z, -0.05, e);
    const ciclo = (t * 0.28 + A.fase) % 1, puxa = ciclo > 0.55 && ciclo < 0.8, k = puxa ? 1 : 0; A.puxando = puxa;
    A.kf = lerp(A.kf || 0, k, Math.min(1, dt * 5));                 // 0 = braço relaxado com o cigarro na mão, 1 = mão na boca
    // antes (1,75 + 2,15 rad) o antebraço voltava para trás e a mão entrava no rosto. Agora a conta fecha com a mão ~14 cm na
    // FRENTE da boca: ombro 1,45 rad (cotovelo à frente do peito) + cotovelo 1,26 (antebraço subindo até a altura da boca).
    const ombro = lerp(0.3, 1.4, A.kf), cot = lerp(0.35, 0.95, A.kf);
    m.bracoD.rotation.z = ombro; m.bracoD.rotation.x = 0.45 * A.kf; usarCotovelo(m.bracoD, 0, cot);                  // (fecha um pouco para dentro: a mão fica na frente da boca, não na bochecha)
    if (A.cigarro) A.cigarro.rotation.z = lerp(-0.8, -0.1, A.kf) - (ombro + cot);   // o ângulo do cigarro no mundo: apontando para a frente/baixo e a ponta acesa longe do rosto
    m.bracoE.rotation.z = lerp(m.bracoE.rotation.z, 0.15, e); m.bracoE.rotation.x = 0; usarCotovelo(m.bracoE, 0, 0);
    m.corpo.rotation.z = lerp(m.corpo.rotation.z, k ? -0.05 : 0.02, e);
  }
  function tickAtor(A, t, dt) {
    const m = A.m, r = m.raiz, es = A.opt.escala || 1;
    let mov = false;
    if (A.rota && A.rota.length) {
      const p = A.rota[0], dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz), st = A.vel * dt;
      if (d <= st) { A.x = p.x; A.z = p.z; A.rota.shift(); if (!A.rota.length) { A.rota = null; if (A === S.jog) A.correndo = false; const rr = A.rotaRes; A.rotaRes = null; if (rr) rr(); } }
      else { A.x += dx / d * st; A.z += dz / d * st; A.yawAlvo = Math.atan2(-dz, dx); mov = true; if (A === S.jog && S.modo !== 'livre') A.correndo = A.vel > 3.2; }   // no roteiro: corre só se a cena mandou rápido
    }
    if (A === S.jog && A.livreAndando && S.modo === 'livre') mov = true;
    const dy = ((A.yawAlvo - A.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; A.yaw += dy * Math.min(1, dt * 10);
    if (A.seguir && S.altura) { const ty = S.altura(A.x, A.z, A); A.y = A.ySnap ? ty : A.y + (ty - A.y) * Math.min(1, dt * 22); A.ySnap = false; }
    if (mov) posePe(A, t, dt, true);
    else if (A.pose === 'sentado') poseSentado(A, t, dt, A.digita);
    else if (A.pose === 'deitado') poseDeitado(A);
    else if (A.pose === 'lava') poseLava(A, t, dt);
    else if (A.pose === 'liga') poseLiga(A, t, dt);
    else if (A.pose === 'banho') poseBanho(A, t, dt);
    else if (A.pose === 'fuma') poseFuma(A, t, dt);
    else if (typeof A.pose === 'function') A.pose(A, t, dt);           // poses de cena (encontro com a Lúcia)
    else posePe(A, t, dt, false);
    let av = 0;                                                      // (8.1.4) senta na beirada: a canela não atravessa a cama, a cadeira nem o vaso (BordaAssento, jogo.js)
    if (!mov && A.assento && r.parent && BordaAssento.dobrado(m)) { av = BordaAssento.doAtor(A, S.lugar === 'quarto' ? S.quarto : S.lugar === 'escada' ? S.esc : S.banh, r.parent, null, t, scene); if (A.borda.fundo) BordaAssento.esticar(m); }
    r.position.x = A.x + Math.cos(A.yaw) * av; r.position.z = A.z - Math.sin(A.yaw) * av; r.rotation.y = A.yaw;
    r.visible = !A.oculto;
    if (A.blob) { A.blob.visible = !A.oculto && A.pose !== 'deitado'; A.blob.position.set(r.position.x, A.y + 0.03, r.position.z); }
  }

  // ------------------------------------------------------------------ cenários (tudo montado longe do campo; fora das paredes é preto sólido)
  function planoParede(g, mat, w, h, ry, px, cy, pz, tw, th) {          // plano virado para DENTRO (visto de fora ele some: a câmera pode ficar atrás da parede)
    const geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tw, uv.getY(i) * h / th + (cy - h / 2) / th);
    const m = new THREE.Mesh(geo, mat); m.rotation.y = ry; m.position.set(px, cy, pz); g.add(m); return m;
  }
  const chaoPreto = (g) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: 0x000000 })); c.rotation.x = -Math.PI / 2; c.position.y = -0.04; g.add(c); };
  const dentro = (x, z, r, R) => x > r[0] - R && x < r[1] + R && z > r[2] - R && z < r[3] + R;
  function fazSeta() {
    const La = new Lote(); La.caixa(0.18, 0.18, 0.18, 0xffd92b, 0, 0.3, 0); La.caixa(0.34, 0.12, 0.34, 0xffd92b, 0, 0.12, 0); La.caixa(0.1, 0.12, 0.1, 0xffd92b, 0, 0.0, 0);
    return La.malha(new THREE.MeshBasicMaterial({ vertexColors: true }));
  }

  // ----- O QUARTO (8 x 5,6 m). Câmera fixa de frente, sem a parede da frente. Cores e objetos mudam com o gênero.
  const Q = { W: 8, D: 5.6, ALT: 2.8 };
  const Q_CAM = [0.2, 4.7, 7.3, 0, 0.55, -0.45];
  Q.cama = { cx: -3.05, x0: -3.8, x1: -2.3, z0: -2.8, z1: -0.7 };
  Q.guarda = { cx: -0.5, x0: -1.4, x1: 0.4, z0: -2.8, z1: -2.2, spot: [-0.5, -1.5] };
  Q.mesa = { cx: 2.4, x0: 1.45, x1: 3.35, z0: -2.8, z1: -2.0, cadeira: [2.4, -1.5] };
  Q.luz = { x: 1.05, spot: [1.05, -2.3] };
  Q.pBanheiro = { z: 0.2, spot: [3.35, 0.2] };
  Q.pSaida = { z: 1.5, spot: [-3.35, 1.5] };
  const Q_RETS = [[Q.cama.x0, Q.cama.x1, Q.cama.z0, Q.cama.z1], [Q.guarda.x0, Q.guarda.x1, Q.guarda.z0, Q.guarda.z1 + 0.05], [Q.mesa.x0, Q.mesa.x1, Q.mesa.z0, Q.mesa.z1 + 0.15], [3.15, 3.55, -2.7, -2.1],
    [3.3, 3.8, 2.15, 2.65], [-3.8, -3.3, 2.15, 2.65]];   // os dois vasos de planta perto da porta agora têm corpo (o jogador e a bola batem neles)
  function montarQuarto(fem) {
    const g = new THREE.Group(); g.position.set(OX, 0, 0);
    const mats = S.matsQuarto = [];
    const basic = (p) => { const m = new THREE.MeshBasicMaterial(p); m.userData.c0 = m.color.clone(); mats.push(m); return m; };
    const brilho = (cor) => new THREE.MeshBasicMaterial({ color: cor });               // não escurece com o quarto (tela do PC, luzinhas)
    const P = fem
      ? { parede: '#e7b3cf', rodape: '#b9759a', piso1: '#d9b98c', piso2: '#c8a679', tapete: 0xf6e4ee, tapete2: 0xe9a3c4, madeira: 0xf2ede8, lencol: 0xf7d6e6, coberta: 0xb78bd6, trav: 0xffffff, armario: 0xf2e6ee, puxador: 0xc88aa8, mesa: 0xf2ede8, cadeira: 0xb78bd6 }
      : { parede: '#86a6cc', rodape: '#4a5f82', piso1: '#b98a58', piso2: '#a3774a', tapete: 0x2f4a7a, tapete2: 0x3e5f98, madeira: 0x6b4a2c, lencol: 0x9bb5d8, coberta: 0x2f4a7a, trav: 0xf2f2ee, armario: 0x7a5430, puxador: 0xd8d8d0, mesa: 0xa9784a, cadeira: 0x3a3f4a };
    const tw = texParedeQuarto(P.parede, P.rodape); tw.wrapS = tw.wrapT = THREE.RepeatWrapping;
    const mp = basic({ map: tw });
    const { W, D, ALT } = Q;
    planoParede(g, mp, W, ALT, 0, 0, ALT / 2, -D / 2, 2.5, ALT);                         // fundo
    planoParede(g, mp, D, ALT, Math.PI / 2, -W / 2, ALT / 2, 0, 2.5, ALT);               // esquerda
    planoParede(g, mp, D, ALT, -Math.PI / 2, W / 2, ALT / 2, 0, 2.5, ALT);               // direita
    const pf = texMadeira(P.piso1, P.piso2); pf.wrapS = pf.wrapT = THREE.RepeatWrapping; pf.repeat.set(W / 1.5, D / 1.5);
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(W, D), basic({ map: pf })); piso.rotation.x = -Math.PI / 2; g.add(piso);
    chaoPreto(g);
    const tap = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), basic({ color: P.tapete })); tap.rotation.x = -Math.PI / 2; tap.position.set(0.3, 0.012, 0.5); g.add(tap);
    const tap2 = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.6), basic({ color: P.tapete2 })); tap2.rotation.x = -Math.PI / 2; tap2.position.set(0.3, 0.014, 0.5); g.add(tap2);
    const L = new Lote(), F = (w, h, d, c, x, y, z) => L.caixa(w, h, d, c, x, y, z);
    // cama (cabeceira na parede do fundo)
    const cb = Q.cama;
    F(1.56, 0.26, 2.1, P.madeira, cb.cx, 0.17, -1.75); F(1.5, 0.22, 2.0, P.lencol, cb.cx, 0.42, -1.75); F(1.64, 0.95, 0.08, P.madeira, cb.cx, 0.72, -2.76); F(1.64, 0.4, 0.08, P.madeira, cb.cx, 0.33, -0.7);
    F(0.5, 0.12, 0.36, P.trav, cb.cx - 0.35, 0.59, -2.45); F(0.5, 0.12, 0.36, P.trav, cb.cx + 0.3, 0.59, -2.45);   // dois travesseiros lado a lado
    F(1.54, 0.42, 0.8, P.coberta, cb.cx, 0.72, -1.16); F(1.56, 0.1, 0.3, sombra(P.coberta === 0x2f4a7a ? '#5f7fb8' : '#d9b8ee', 1), cb.cx, 0.9, -1.6);   // o cobertor termina antes do pé da cama
    // guarda-roupa
    const gr = Q.guarda;
    F(1.8, 2.2, 0.6, P.armario, gr.cx, 1.1, -2.5); F(0.03, 2.1, 0.02, sombra(P.armario, 0.7), gr.cx, 1.1, -2.19); F(0.03, 2.12, 0.02, sombra(P.armario, 0.7), gr.cx - 0.45, 1.1, -2.19); F(0.03, 2.12, 0.02, sombra(P.armario, 0.7), gr.cx + 0.45, 1.1, -2.19);
    F(0.05, 0.3, 0.05, P.puxador, gr.cx - 0.08, 1.1, -2.17); F(0.05, 0.3, 0.05, P.puxador, gr.cx + 0.08, 1.1, -2.17);
    // mesa, cadeira e computador (a tela é de fora)
    const ms = Q.mesa;
    F(1.9, 0.06, 0.8, P.mesa, ms.cx, 0.74, -2.4); for (const sx of [-0.88, 0.88]) F(0.06, 0.72, 0.7, sombra(P.mesa, 0.8), ms.cx + sx, 0.36, -2.4);
    F(0.7, 0.42, 0.05, 0x1c1c1f, ms.cx, 1.12, -2.62); F(0.1, 0.2, 0.1, 0x1c1c1f, ms.cx, 0.87, -2.62); F(0.34, 0.02, 0.2, 0x1c1c1f, ms.cx, 0.78, -2.58);
    F(0.5, 0.025, 0.18, 0x2a2d33, ms.cx, 0.775, -2.28); F(0.07, 0.025, 0.1, 0x2a2d33, ms.cx + 0.4, 0.775, -2.28); F(0.22, 0.46, 0.46, 0x2a2d33, 3.15, 0.23, -2.42);
    F(0.5, 0.06, 0.5, P.cadeira, ms.cadeira[0], 0.43, ms.cadeira[1]); F(0.5, 0.52, 0.06, P.cadeira, ms.cadeira[0], 0.74, ms.cadeira[1] + 0.22); F(0.06, 0.4, 0.06, 0x2a2d33, ms.cadeira[0], 0.2, ms.cadeira[1]); F(0.44, 0.04, 0.44, 0x2a2d33, ms.cadeira[0], 0.03, ms.cadeira[1]);
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), brilho(0x6fb4ff)); tela.position.set(ms.cx, 1.12, -2.588); g.add(tela);
    // interruptor (parede do fundo) com uma lucinha verde para achar no escuro
    F(0.12, 0.18, 0.03, 0xf2f2ee, Q.luz.x, 1.3, -D / 2 + 0.02); F(0.05, 0.07, 0.03, 0xc9c9c0, Q.luz.x, 1.3, -D / 2 + 0.04);
    const ponto = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.02), brilho(0x4dff7a)); ponto.position.set(Q.luz.x, 1.41, -D / 2 + 0.05); g.add(ponto);
    // portas: banheiro (parede direita) e saída (parede esquerda)
    F(0.06, 2.05, 0.95, fem ? 0xf2ede8 : 0xb98042, W / 2 - 0.04, 1.03, Q.pBanheiro.z); F(0.1, 0.08, 1.16, sombra(P.madeira, 1), W / 2 - 0.05, 2.1, Q.pBanheiro.z); F(0.1, 2.1, 0.08, sombra(P.madeira, 1), W / 2 - 0.05, 1.05, Q.pBanheiro.z - 0.55); F(0.1, 2.1, 0.08, sombra(P.madeira, 1), W / 2 - 0.05, 1.05, Q.pBanheiro.z + 0.55);
    F(0.1, 0.06, 0.06, 0xd8d8d0, W / 2 - 0.1, 1.0, Q.pBanheiro.z - 0.35);
    F(0.06, 2.05, 0.95, 0xe8e2d4, -W / 2 + 0.04, 1.03, Q.pSaida.z); F(0.1, 0.08, 1.16, 0x7a5430, -W / 2 + 0.05, 2.1, Q.pSaida.z); F(0.1, 2.1, 0.08, 0x7a5430, -W / 2 + 0.05, 1.05, Q.pSaida.z - 0.55); F(0.1, 2.1, 0.08, 0x7a5430, -W / 2 + 0.05, 1.05, Q.pSaida.z + 0.55);
    F(0.1, 0.06, 0.06, 0xd8d8d0, -W / 2 + 0.1, 1.0, Q.pSaida.z + 0.35);
    // objetos de cada tipo de quarto
    if (fem) {
      F(0.34, 0.3, 0.26, 0x9c6a43, cb.cx + 0.3, 0.84, -2.4); F(0.28, 0.26, 0.26, 0x9c6a43, cb.cx + 0.3, 1.08, -2.4); F(0.1, 0.1, 0.06, 0x9c6a43, cb.cx + 0.16, 1.24, -2.4); F(0.1, 0.1, 0.06, 0x9c6a43, cb.cx + 0.44, 1.24, -2.4); F(0.12, 0.08, 0.04, 0xe8c9a0, cb.cx + 0.3, 1.05, -2.27);   // ursinho
      for (const [px, pz] of [[3.55, 2.4], [-3.55, 2.4]]) { F(0.34, 0.3, 0.34, 0xc8683c, px, 0.15, pz); F(0.5, 0.4, 0.5, 0x2f8a4a, px, 0.5, pz); F(0.3, 0.3, 0.3, 0x3fb65e, px, 0.85, pz); }                 // plantas
      F(0.04, 1.5, 0.62, 0xe8d3a0, -W / 2 + 0.03, 1.0, -0.8); F(0.02, 1.4, 0.52, 0xbfe4f5, -W / 2 + 0.05, 1.0, -0.8);                                                                       // espelho
    } else {
      F(0.3, 0.1, 0.12, 0x1c1c1f, -1.55, 0.05, -1.9); F(0.1, 0.05, 0.05, 0xe8742a, -1.55, 0.12, -1.9); F(0.3, 0.1, 0.12, 0x1c1c1f, -1.55, 0.05, -1.7); F(0.1, 0.05, 0.05, 0xe8742a, -1.55, 0.12, -1.7);   // chuteiras
      F(0.2, 0.03, 0.72, 0xc8352b, 3.45, 0.115, 1.55); for (const sz of [-0.24, 0.24]) for (const sx of [-0.06, 0.06]) F(0.05, 0.07, 0.05, 0xf2f2ee, 3.45 + sx * 1.3, 0.04, 1.55 + sz);          // skate deitado no chão
      { const mc = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), basic({ map: texCampo() })); mc.rotation.y = Math.PI / 2; mc.position.set(-W / 2 + 0.013, 1.62, -0.8); g.add(mc);     // quadro com um campo de verdade
        F(0.03, 0.05, 1.28, 0x3a2a1a, -W / 2 + 0.018, 2.04, -0.8); F(0.03, 0.05, 1.28, 0x3a2a1a, -W / 2 + 0.018, 1.2, -0.8); F(0.03, 0.89, 0.05, 0x3a2a1a, -W / 2 + 0.018, 1.62, -1.43); F(0.03, 0.89, 0.05, 0x3a2a1a, -W / 2 + 0.018, 1.62, -0.17); }
    }
    const mob = L.malha(MAT_CORES); g.add(mob);
    let bola = null, bolaSombra = null;
    if (!fem) {                                                                                                                                            // a bola do quarto tem física (bolaTick)
      bola = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), new THREE.MeshLambertMaterial({ map: texBolaF() })); bola.position.set(0.9, 0.17, 1.6); g.add(bola);
      bolaSombra = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); bolaSombra.rotation.x = -Math.PI / 2; bolaSombra.position.set(0.9, 0.02, 1.6); g.add(bolaSombra);
    }
    else for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.03), brilho([0xffd92b, 0xff7ab8, 0x7ad8ff, 0xb98bff][i % 4])); l.position.set(-3.7 + i * 0.55, 2.5 - Math.abs(Math.sin(i * 0.5)) * 0.18, -D / 2 + 0.03); g.add(l); }   // luzinhas
    // pôsteres colados na parede (imagens minúsculas, de baixa qualidade, com fita nos cantos)
    const poster = (url, w, h, x, y) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ map: texDaImagem(url) })); m.position.set(x, y, -D / 2 + 0.012); g.add(m);
      const Lf = new Lote(); for (const sx of [-1, 1]) for (const sy of [-1, 1]) Lf.caixa(0.09, 0.09, 0.012, 0xe8e0c0, x + sx * w / 2, y + sy * h / 2, -D / 2 + 0.016);
      g.add(Lf.malha(MAT_CORES));
    };
    poster(POSTER_A, 0.82, 0.82, -3.05, 1.85);
    poster(POSTER_B, 1.1, 0.82, 2.4, 1.95);
    const seta = fazSeta(); g.add(seta);
    scene.add(g);
    return { g, seta, tela, mats, bola, bolaSombra };
  }

  // ----- O BANHEIRO (4,4 x 4,4 m): porta na parede da esquerda; vaso, pia e chuveiro no fundo
  const B_CAM = [0.1, 3.3, 4.2, 0.1, 0.65, -0.7];
  const B = { vaso: { x: -0.9, spot: [-0.9, -1.2], sent: [-0.9, -1.78] }, pia: { x: 0.5, spot: [0.5, -1.35] }, chuveiro: { spot: [1.55, -0.45] }, porta: { z: 0.6, spot: [-1.7, 0.6] } };
  const B_RETS = [[-1.2, -0.6, -2.2, -1.5], [0.1, 0.95, -2.2, -1.72], [1.05, 2.2, -2.2, -0.85]];
  function montarBanheiro() {
    const g = new THREE.Group(); g.position.set(OX + 100, 0, 0);
    const basic = (p) => new THREE.MeshBasicMaterial(p);
    const tw = texParedeBanheiro(); tw.wrapS = tw.wrapT = THREE.RepeatWrapping; const mp = basic({ map: tw });
    const W = 4.4, D = 4.4, ALT = 2.6;
    planoParede(g, mp, W, ALT, 0, 0, ALT / 2, -D / 2, 2.2, ALT); planoParede(g, mp, D, ALT, Math.PI / 2, -W / 2, ALT / 2, 0, 2.2, ALT); planoParede(g, mp, D, ALT, -Math.PI / 2, W / 2, ALT / 2, 0, 2.2, ALT);
    const pf = drawTexture(32, 32, (c, w, h) => { c.fillStyle = '#e9edf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9d2d8'; c.fillRect(0, 0, w, 1); c.fillRect(0, 0, 1, h); c.fillRect(16, 16, 16, 16); c.fillRect(0, 0, 16, 16); }); pf.wrapS = pf.wrapT = THREE.RepeatWrapping; pf.repeat.set(W / 0.8, D / 0.8);
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(W, D), basic({ map: pf })); piso.rotation.x = -Math.PI / 2; g.add(piso);
    chaoPreto(g);
    const tap = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), basic({ color: 0x6aa6c8 })); tap.rotation.x = -Math.PI / 2; tap.position.set(0.1, 0.012, -0.9); g.add(tap);
    const L = new Lote(), F = (w, h, d, c, x, y, z) => L.caixa(w, h, d, c, x, y, z);
    F(0.5, 0.45, 0.2, 0xf4f4f0, B.vaso.x, 0.62, -2.08); F(0.42, 0.38, 0.5, 0xf4f4f0, B.vaso.x, 0.2, -1.84); F(0.44, 0.04, 0.46, 0xe6e6e0, B.vaso.x, 0.4, -1.82); F(0.08, 0.04, 0.06, 0xb9b6ae, B.vaso.x, 0.86, -2.0);
    F(0.2, 0.7, 0.2, 0xf4f4f0, B.pia.x, 0.35, -2.05); F(0.62, 0.12, 0.44, 0xf4f4f0, B.pia.x, 0.76, -1.98); F(0.06, 0.12, 0.06, 0xb9b6ae, B.pia.x, 0.9, -2.13); F(0.04, 0.04, 0.14, 0xb9b6ae, B.pia.x, 0.96, -2.07);
    F(0.84, 0.74, 0.03, 0x8a8f96, B.pia.x, 1.6, -2.19); F(0.76, 0.66, 0.02, 0xbfe4f5, B.pia.x, 1.6, -2.17);
    F(1.1, 0.1, 1.3, 0xe6e6e0, 1.65, 0.05, -1.55); F(0.04, 1.0, 0.04, 0xb9b6ae, 2.05, 1.5, -2.14); F(0.04, 0.04, 0.3, 0xb9b6ae, 2.05, 2.0, -2.0); F(0.2, 0.04, 0.2, 0xb9b6ae, 2.05, 1.96, -1.86);
    F(0.4, 0.55, 0.04, 0xf2f2ee, 0.0 + 1.2, 1.2, -2.18);                                                                                  // toalha
    F(0.06, 2.05, 0.95, 0xe8e2d4, -W / 2 + 0.04, 1.03, B.porta.z); F(0.1, 0.08, 1.16, 0x7a5430, -W / 2 + 0.05, 2.1, B.porta.z); F(0.1, 2.1, 0.08, 0x7a5430, -W / 2 + 0.05, 1.05, B.porta.z - 0.55); F(0.1, 2.1, 0.08, 0x7a5430, -W / 2 + 0.05, 1.05, B.porta.z + 0.55);
    F(0.1, 0.06, 0.06, 0xd8d8d0, -W / 2 + 0.1, 1.0, B.porta.z + 0.35);
    g.add(L.malha(MAT_CORES));
    const vidro = new THREE.MeshLambertMaterial({ color: 0xbfe4f5, transparent: true, opacity: 0.28, depthWrite: false });
    const v1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.0, 1.3), vidro); v1.position.set(1.1, 1.05, -1.55); g.add(v1);
    const v2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.04), vidro); v2.position.set(1.65, 1.05, -0.9); g.add(v2);
    const seta = fazSeta(); g.add(seta);
    scene.add(g);
    return { g, seta, vidro };
  }

  // ----- A ESCADA DO PRÉDIO: um anel quadrado em volta de um vão vazio. Quatro lances de 1,4 m cada, de cima (5,6 m) até o térreo.
  //   Vista de cima (norte para cima):   NW(5,6) ──N──▶ NE(4,2)      lance N: x de -IN a +IN (desce para o leste)
  //                                       ▲               │          lance E: z de -IN a +IN (desce para o sul)
  //                                       W               E          lance S: x de +IN a -IN (desce para o oeste)
  //                                       │               ▼          lance W: z de +IN a -IN (desce para o norte)
  //                                     SW(1,4) ◀──S── SE(2,8)       No canto NW há DOIS andares: o de cima (5,6) e o térreo (0, o saguão).
  const IN = 2.4, OUT = 5.0, MID = 3.7, ALTO = 12, NIVEL = { NW: 5.6, NE: 4.2, SE: 2.8, SW: 1.4, T: 0 };
  const rotK = (k, x, z) => { for (let i = 0; i < k; i++) { const t = x; x = -z; z = t; } return [x, z]; };
  const degrau = (a, b, u) => (u <= 0 ? a : u >= 1 ? b : a + (b - a) * (Math.min(8, Math.floor(u * 9)) + 1) / 10);
  function zonaEsc(x, z) {
    if (Math.abs(x) < IN && Math.abs(z) < IN) return 'vazio';
    if (x < -IN && z < -IN) return 'NW'; if (x > IN && z < -IN) return 'NE'; if (x > IN && z > IN) return 'SE'; if (x < -IN && z > IN) return 'SW';
    if (z < -IN) return 'N'; if (x > IN) return 'E'; if (z > IN) return 'S'; return 'W';
  }
  function alturaEsc(x, z, A) {
    switch (zonaEsc(x, z)) {
      case 'N': return degrau(5.6, 4.2, (x + IN) / (2 * IN));
      case 'E': return degrau(4.2, 2.8, (z + IN) / (2 * IN));
      case 'S': return degrau(2.8, 1.4, (IN - x) / (2 * IN));
      case 'W': return degrau(1.4, 0, (IN - z) / (2 * IN));
      case 'NE': return 4.2; case 'SE': return 2.8; case 'SW': return 1.4;
      case 'NW': return A && A.y > 2.8 ? 5.6 : 0;
      default: return A ? A.y : 0;
    }
  }
  function viga(g, x0, y0, z0, x1, y1, z1, esp, cor) {                 // barra inclinada (corrimão)
    const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), d = b.clone().sub(a), len = d.length();
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, esp, esp), new THREE.MeshLambertMaterial({ color: cor }));
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()); g.add(m); return m;
  }
  // porta de apartamento na parede externa: (x, z) é o ponto na parede; (nx, nz) a normal para dentro do prédio
  function portaApto(pai, x, y, z, nx, nz, num, cor) {
    const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = Math.atan2(nx, nz);
    const L = new Lote(), F = (w, h, d, c, px, py, pz) => L.caixa(w, h, d, c, px, py, pz);
    F(1.22, 0.1, 0.12, 0x5b4630, 0, 2.16, 0.05); F(0.1, 2.16, 0.12, 0x5b4630, -0.56, 1.08, 0.05); F(0.1, 2.16, 0.12, 0x5b4630, 0.56, 1.08, 0.05); F(0.9, 0.03, 0.34, 0x3a3f4a, 0, 0.02, 0.2);
    G.add(L.malha(MAT_CORES));
    const escuro = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.1), new THREE.MeshBasicMaterial({ color: 0x050403 })); escuro.position.set(0, 1.05, 0.012); escuro.visible = false; G.add(escuro);
    const pivo = new THREE.Group(); pivo.position.set(-0.51, 0, 0.04); G.add(pivo);
    const Lf = new Lote(); Lf.caixa(1.0, 2.08, 0.06, cor, 0.5, 1.04, 0); Lf.caixa(0.05, 0.05, 0.1, 0xd8d8d0, 0.88, 1.0, 0.05); Lf.caixa(0.04, 0.04, 0.04, 0x1c1c1f, 0.5, 1.62, 0.04);
    pivo.add(Lf.malha(MAT_CORES));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), new THREE.MeshBasicMaterial({ map: texPlaca(num, '#f2f2ee', '#3a3f4a') })); pl.position.set(0.5, 1.8, 0.035); pivo.add(pl);
    pai.add(G);
    return { G, pivo, escuro, abrir(v) { pivo.rotation.y = v; escuro.visible = v > 0.05; } };
  }
  function montarEscada() {
    const g = new THREE.Group(); g.position.set(OX + 200, 0, 0);
    const pecas = [], portas = {};
    const basic = (p) => new THREE.MeshBasicMaterial(p);
    const tx = texParedeEscada(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    const mp = basic({ map: tx });
    planoParede(g, mp, 2 * OUT, ALTO, 0, 0, ALTO / 2, -OUT, 2.6, 1.4); planoParede(g, mp, 2 * OUT, ALTO, Math.PI / 2, -OUT, ALTO / 2, 0, 2.6, 1.4);
    planoParede(g, mp, 2 * OUT, ALTO, -Math.PI / 2, OUT, ALTO / 2, 0, 2.6, 1.4); planoParede(g, mp, 2 * OUT, ALTO, Math.PI, 0, ALTO / 2, OUT, 2.6, 1.4);
    chaoPreto(g);
    // chão do térreo: ladrilho de xadrez cinza
    const tl = drawTexture(16, 16, (c, w, h) => { c.fillStyle = '#b9b6ae'; c.fillRect(0, 0, w, h); c.fillStyle = '#9c998f'; c.fillRect(0, 0, 8, 8); c.fillRect(8, 8, 8, 8); }); tl.wrapS = tl.wrapT = THREE.RepeatWrapping; tl.repeat.set((OUT - IN) / 1.0, (OUT - IN) / 1.0);
    // só o saguão tem chão: o resto do térreo (o vão e o que ficava "barrado" atrás do armário) não existe mais, vira preto
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(OUT - IN, OUT - IN), basic({ map: tl })); chao.rotation.x = -Math.PI / 2; chao.position.set(-MID, 0.002, -MID); g.add(chao);
    const peca = (yMin) => { const G = new THREE.Group(); G.userData.yMin = yMin; g.add(G); pecas.push(G); return G; };
    const cinza = [0xa89f88, 0x9a917b], pisoPat = 0x8f8874;
    // patamares dos cantos de cima (NW 5,6 · NE 4,2 · SE 2,8 · SW 1,4)
    const cantos = [['NW', -1, -1], ['NE', 1, -1], ['SE', 1, 1], ['SW', -1, 1]];
    for (const [n, sx, sz] of cantos) {
      const y = NIVEL[n], G = peca(y), L = new Lote();
      L.caixa(OUT - IN, 0.3, OUT - IN, pisoPat, sx * MID, y - 0.15, sz * MID);
      L.caixa(OUT - IN, 0.06, 0.1, 0x8c8676, sx * MID, y + 0.03, sz * (IN + 0.05));                                // frisos
      G.add(L.malha(MAT_CORES));
    }
    // lances
    const lances = [['N', 0, NIVEL.NW, NIVEL.NE], ['E', 1, NIVEL.NE, NIVEL.SE], ['S', 2, NIVEL.SE, NIVEL.SW], ['W', 3, NIVEL.SW, NIVEL.T]];
    for (const [nome, k, yA, yB] of lances) {
      const yMin = Math.min(yA, yB), G = peca(yMin), L = new Lote(), larg = OUT - IN, passo = 2 * IN / 9;
      for (let i = 0; i < 9; i++) {
        const lx = -IN + (i + 0.5) * passo, lz = -(IN + OUT) / 2, topo = yA + (yB - yA) * (i + 1) / 10;
        const [wx, wz] = rotK(k, lx, lz), alongX = k % 2 === 0;
        L.caixa(alongX ? passo : larg, 0.22, alongX ? larg : passo, cinza[i % 2], wx, topo - 0.11, wz);
      }
      // corrimão do lado do vão (borda interna) + montantes
      const pts = [];
      for (let i = 0; i <= 9; i++) {
        const lx = -IN + i * passo + (i === 9 ? 0 : 0), lz = -IN + 0.1, yy = i === 0 ? yA : i === 9 ? yB : yA + (yB - yA) * i / 10;
        const [wx, wz] = rotK(k, Math.min(IN, Math.max(-IN, lx)), lz); pts.push([wx, yy, wz]);
        if (i > 0 && i < 9) { L.caixa(0.05, 1.0, 0.05, 0x4a4f58, wx, yy + 0.5, wz); }
      }
      G.add(L.malha(MAT_CORES));
      viga(G, pts[0][0], pts[0][1] + 1.0, pts[0][2], pts[9][0], pts[9][1] + 1.0, pts[9][2], 0.07, 0x3a3f4a);
      viga(G, pts[0][0], pts[0][1] + 0.5, pts[0][2], pts[9][0], pts[9][1] + 0.5, pts[9][2], 0.04, 0x4a4f58);
      // janela na parede externa, no meio do lance
      const [jx, jz] = rotK(k, 0, -OUT + 0.02), jy = (yA + yB) / 2 + 1.55, [nx, nz] = rotK(k, 0, 1);
      const jan = new THREE.Group(); jan.position.set(jx, jy, jz); jan.rotation.y = Math.atan2(nx, nz);
      const Lj = new Lote(); Lj.caixa(1.3, 0.08, 0.06, 0x6b5a3a, 0, 0.78, 0); Lj.caixa(1.3, 0.08, 0.06, 0x6b5a3a, 0, -0.78, 0); Lj.caixa(0.08, 1.64, 0.06, 0x6b5a3a, -0.65, 0, 0); Lj.caixa(0.08, 1.64, 0.06, 0x6b5a3a, 0.65, 0, 0); Lj.caixa(0.05, 1.5, 0.05, 0x6b5a3a, 0, 0, 0);
      jan.add(Lj.malha(MAT_CORES)); const vidro = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.5), basic({ color: 0xcfe9ff })); vidro.position.z = -0.01; jan.add(vidro); G.add(jan);
    }
    // portas dos apartamentos (cada uma no grupo do patamar do seu andar)
    const peNW = pecas[0], peNE = pecas[1], peSE = pecas[2], peSW = pecas[3];
    portas.minha = portaApto(peNW, -OUT + 0.03, 5.6, -MID, 1, 0, '41', 0xb98042);
    portaApto(peNW, -MID + 0.3, 5.6, -OUT + 0.03, 0, 1, '42', 0x8a4a3a);
    portaApto(peNE, MID, 4.2, -OUT + 0.03, 0, 1, '31', 0x6d8a5a); portaApto(peNE, OUT - 0.03, 4.2, -MID, -1, 0, '32', 0xb98042);
    portas.vizinho = portaApto(peSE, OUT - 0.03, 2.8, MID, -1, 0, '21', 0x7a5430); portaApto(peSE, MID, 2.8, OUT - 0.03, 0, -1, '22', 0x4a6fa5);
    portaApto(peSW, -MID, 1.4, OUT - 0.03, 0, -1, '11', 0x8a4a3a); portaApto(peSW, -OUT + 0.03, 1.4, MID, 1, 0, '12', 0x6d8a5a);
    // barreira do alto: o patamar NW de cima não desce direto para o lance W (é um precipício) → corrimão
    { const Lb = new Lote(); const y = 5.6;
      for (let i = 0; i <= 5; i++) Lb.caixa(0.06, 1.0, 0.06, 0x4a4f58, -OUT + 0.15 + i * (OUT - IN - 0.3) / 5, y + 0.5, -IN - 0.06);
      peNW.add(Lb.malha(MAT_CORES)); viga(peNW, -OUT + 0.15, y + 1.0, -IN - 0.06, -IN - 0.15, y + 1.0, -IN - 0.06, 0.07, 0x3a3f4a); viga(peNW, -OUT + 0.15, y + 0.5, -IN - 0.06, -IN - 0.15, y + 0.5, -IN - 0.06, 0.04, 0x4a4f58); }
    // térreo (saguão): porta da rua na parede norte, caixas de correio na oeste, armário de medidores no lugar do lance N
    const T = peca(0), LT = new Lote(), FT = (w, h, d, c, x, y, z) => LT.caixa(w, h, d, c, x, y, z);
    FT(OUT - IN, 0.04, OUT - IN, 0x8c8676, -MID, 0.0, -MID); FT(0.1, 2.3, 0.1, 0x243a57, -MID - 0.9, 1.15, -OUT + 0.06); FT(0.1, 2.3, 0.1, 0x243a57, -MID + 0.9, 1.15, -OUT + 0.06); FT(1.9, 0.1, 0.1, 0x243a57, -MID, 2.25, -OUT + 0.06); FT(1.5, 0.04, 0.3, 0x3a3f4a, -MID, 0.02, -OUT + 0.3);   // só a moldura: a folha é o portão de grade (o lado de fora, abaixo)
        for (let i = 0; i < 6; i++) { FT(0.06, 0.2, 0.28, i % 2 ? 0x8c9199 : 0x6c7279, -OUT + 0.06, 1.1 + (i >> 1) * 0.24, -4.2 + (i & 1) * 0.34 + 0.0); FT(0.02, 0.05, 0.1, 0xf2c230, -OUT + 0.1, 1.15 + (i >> 1) * 0.24, -4.2 + (i & 1) * 0.34); }
    FT(0.14, 0.62, OUT - IN, 0x9a9484, -IN, 0.31, -MID); FT(0.2, 0.06, OUT - IN, 0xb3ad9c, -IN, 0.65, -MID);               // mureta baixa no lugar do armário alto: o lado do saguão deixou de ser uma parede enorme
    T.add(LT.malha(MAT_CORES));
    const vidroPorta = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.14), basic({ color: 0x93a9b3 })); vidroPorta.position.set(-MID, 1.07, -OUT + 0.015); T.add(vidroPorta);   // fundo claro atrás da grade, só visto de dentro (a parede interna fica em -OUT): a porta é a mesma grade azul dos dois lados
    // (9.6.0, defeito que o Herick mostrou: "fica um quadrado azul ou branco e a gente atravessa ele") O PORTÃO DA RUA. Eram dois desenhos parados no vão, que ficavam BRANCOS na saída, e o
    //   jogador passava por dentro deles. Agora são duas folhas de grade com dobradiça, que abrem para a calçada antes de ele passar. A câmera do saguão fica do lado de fora, olhando para dentro
    const folhas = []; for (const ld of [-1, 1]) {
      const L = new Lote(), w = 0.82, c = -ld * w / 2, az = 0x2f5fa8, es = 0x24497f, barra = (lw, lh, lp, cor, x, y) => L.caixa(lw, lh, lp, cor, x, y, 0);
      for (const y of [0.06, 0.74, 1.42, 2.1]) barra(w, 0.09, 0.05, es, c, y); for (const x of [-w / 2 + 0.035, w / 2 - 0.035]) barra(0.07, 2.12, 0.056, es, c + x, 1.08); for (let i = 1; i < 6; i++) barra(0.045, 2.0, 0.036, az, c - w / 2 + i * w / 6, 1.08); L.caixa(0.07, 0.12, 0.09, 0xaab5c2, c - ld * (w / 2 - 0.09), 1.12, 0);
      const piv = new THREE.Group(); piv.position.set(-MID + ld * 0.85, 0, -OUT + 0.06); piv.add(L.malha(MAT_CORES)); T.add(piv); folhas.push({ piv, lado: ld });
    }
    { const L = new Lote(); L.caixa(3.6, 0.1, 1.7, 0x6b6964, -MID, -0.06, -OUT - 0.86); for (let i = 0; i < 4; i++) L.caixa(0.03, 0.012, 1.7, 0x56544f, -MID - 1.35 + i * 0.9, -0.008, -OUT - 0.86); L.caixa(3.6, 0.13, 0.12, 0x807d76, -MID, -0.07, -OUT - 1.77); T.add(L.malha(MAT_CORES)); }   // a calçada do lado de fora: quem sai pisa nela
    portas.rua = { vidro: vidroPorta, k: 0, alvo: 0, tick(dt) { if (Math.abs(this.k - this.alvo) < 0.001) return; this.k += Math.max(-dt * 2.2, Math.min(dt * 2.2, this.alvo - this.k)); const e = this.k * this.k * (3 - 2 * this.k); for (const f of folhas) f.piv.rotation.y = -f.lado * e * 1.5; vidroPorta.visible = this.k < 0.02; } };
    const plM = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), basic({ map: texPlaca('LUZ', '#f2c230', '#2a1206') })); plM.rotation.y = Math.PI / 2; plM.position.set(-OUT + 0.04, 1.75, -4.03); T.add(plM);   // placa dos medidores, agora ao lado da porta
    const seta = fazSeta(); g.add(seta);
    scene.add(g);
    return { g, pecas, portas, seta };
  }
  // câmera de cada setor: a mesma "forma" girada de 90° em 90°. Fica fixa (só o olhar acompanha o personagem de leve).
  const CAM_SETOR = { N: { k: 0, base: 4.9 }, E: { k: 1, base: 3.5 }, S: { k: 2, base: 2.1 }, W: { k: 3, base: 0.7 } };
  function camEscada(J) {
    const z = zonaEsc(J.x, J.z), nw = z === 'NW' && J.y <= 2.8;
    if (nw) return [-1.2, 5.2, -8.4, -3.9, 0.7, -3.5, 'L'];     // do lado de fora do prédio, olhando para dentro: a saída fica na direção da câmera
    const set = z === 'N' || z === 'NW' || z === 'NE' ? 'N' : z === 'E' || z === 'SE' ? 'E' : z === 'S' || z === 'SW' ? 'S' : 'W';
    const c = CAM_SETOR[set], k = c.k, [ux] = rotK((4 - k) % 4, J.x, J.z);                    // ux: posição do personagem ao longo do lance (no referencial N)
    const [px, pz] = rotK(k, 0, 2.0), [tx, tz] = rotK(k, ux * 0.62, -3.7);
    return [px, c.base + 3.1, pz, tx, c.base + 0.55, tz, set];
  }

  // ------------------------------------------------------------------ dados, texto e save
  const OFFS = { quarto: 0, banheiro: 100, escada: 200 };
  // (8.1.2, pedido do Herick) AS VAGAS: o título diz o que se faz lá, a descrição conta o trabalho de verdade, e o anúncio traz o horário e
  //   QUANTO PAGA (os valores vêm do PAGA_EMPREGO do jogo.js, os mesmos que a cafeteria, o mercado e a pizzaria usam no fim do turno).
  const XV = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const tv = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = PERSONAGEM.genero === 'F' ? q[1] : q[0]; } a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
  const PE = PAGA_EMPREGO;
  const VAGAS = [
    { id: 'mercado', emp: 'Mercadinho Bom Preço', titulo: XV('Caixa e Repositor de Mercado|Caixa e Repositora de Mercado', 'Supermarket Cashier and Stocker', 'Cajero y Repositor de Mercado|Cajera y Repositora de Mercado', 'Cassiere e Scaffalista di Mercato|Cassiera e Scaffalista di Mercato', 'Caissier et Employé de Rayon|Caissière et Employée de Rayon'),
      desc: XV('Você fica no caixa: passa as compras, recebe em dinheiro ou cartão e dá o troco certo. Quando uma prateleira esvazia, você busca no estoque e repõe.', 'You run the register: scan the shopping, take cash or card and give the right change. When a shelf empties, you restock it from the back.', 'Estás en la caja: pasas las compras, cobras en efectivo o tarjeta y das el cambio correcto. Cuando un estante se vacía, vas al depósito y lo repones.', 'Stai alla cassa: passi la spesa, incassi in contanti o con carta e dai il resto giusto. Quando uno scaffale si svuota, lo riempi dal magazzino.', 'Tu tiens la caisse : tu passes les courses, tu encaisses en espèces ou par carte et tu rends la monnaie exacte. Quand un rayon se vide, tu le remplis depuis la réserve.'),
      hora: XV('Segunda a sexta, das 14h às 22h', 'Monday to Friday, 2 p.m. to 10 p.m.', 'Lunes a viernes, de 14 a 22 h', 'Da lunedì a venerdì, dalle 14 alle 22', 'Du lundi au vendredi, de 14 h à 22 h'),
      paga: () => tv(XV('{0} fakes por turno', '{0} fakes per shift', '{0} fakes por turno', '{0} fakes a turno', '{0} fakes par service'), PE.mercado.base),
      regra: () => tv(XV('Desconto de {0} por troco errado, {1} por produto em falta e {2} por cliente que desiste da fila.', 'Minus {0} per wrong change, {1} per missing product and {2} per customer who leaves the line.', 'Descuento de {0} por cambio equivocado, {1} por producto faltante y {2} por cliente que abandona la fila.', 'Meno {0} per resto sbagliato, {1} per prodotto mancante e {2} per cliente che lascia la fila.', 'Moins {0} par erreur de monnaie, {1} par produit manquant et {2} par client qui quitte la file.'), PE.mercado.troco, PE.mercado.falta, PE.mercado.irritado) },
    { id: 'cafeteria', emp: 'Café da Esquina', titulo: XV('Barista e Atendente de Cafeteria', 'Barista and Café Server', 'Barista y Camarero de Cafetería|Barista y Camarera de Cafetería', 'Barista e Cameriere di Caffetteria|Barista e Cameriera di Caffetteria', 'Barista et Serveur de Café|Barista et Serveuse de Café'),
      desc: XV('Você anota os pedidos nas mesas, prepara os cafés na bancada e leva até o cliente antes que ele se canse de esperar.', 'You take orders at the tables, make the coffees at the counter and bring them over before the customer gets tired of waiting.', 'Anotas los pedidos en las mesas, preparas los cafés en la barra y los llevas antes de que el cliente se canse de esperar.', 'Prendi le ordinazioni ai tavoli, prepari i caffè al banco e li porti prima che il cliente si stanchi di aspettare.', 'Tu prends les commandes aux tables, tu prépares les cafés au comptoir et tu les apportes avant que le client se lasse.'),
      hora: XV('Segunda a sexta, das 8h às 16h', 'Monday to Friday, 8 a.m. to 4 p.m.', 'Lunes a viernes, de 8 a 16 h', 'Da lunedì a venerdì, dalle 8 alle 16', 'Du lundi au vendredi, de 8 h à 16 h'),
      paga: () => tv(XV('{0} fakes por dia + {1} por pedido', '{0} fakes a day + {1} per order', '{0} fakes por día + {1} por pedido', '{0} fakes al giorno + {1} a ordinazione', '{0} fakes par jour + {1} par commande'), PE.cafeteria.base, PE.cafeteria.pedido),
      regra: () => tv(XV('Cada cliente atendido ainda deixa de {0} a {1} fakes de gorjeta, na hora.', 'Each customer served also leaves a tip of {0} to {1} fakes, on the spot.', 'Cada cliente atendido deja además de {0} a {1} fakes de propina, al momento.', 'Ogni cliente servito lascia anche da {0} a {1} fakes di mancia, subito.', 'Chaque client servi laisse aussi de {0} à {1} fakes de pourboire, sur-le-champ.'), PE.cafeteria.gorjeta[0], PE.cafeteria.gorjeta[1]) },
    { id: 'pizzaria', emp: 'Pizzaria Forno a Lenha', titulo: XV('Entregador de Pizza de Bicicleta|Entregadora de Pizza de Bicicleta', 'Pizza Delivery by Bike', 'Repartidor de Pizza en Bicicleta|Repartidora de Pizza en Bicicleta', 'Fattorino di Pizze in Bicicletta', 'Livreur de Pizzas à Vélo|Livreuse de Pizzas à Vélo'),
      desc: XV('Você pega a pizza no balcão, põe no caixote da bicicleta e pedala até a casa do cliente. São {0} segundos por entrega, e se cair a pizza amassa.', 'You pick up the pizza at the counter, put it in the bike crate and ride to the customer’s house. You get {0} seconds per delivery, and if you fall the pizza gets squashed.', 'Tomas la pizza en el mostrador, la pones en la caja de la bici y pedaleas hasta la casa del cliente. Son {0} segundos por entrega, y si te caes la pizza se aplasta.', 'Prendi la pizza al banco, la metti nella cassetta della bici e pedali fino a casa del cliente. Hai {0} secondi a consegna, e se cadi la pizza si schiaccia.', 'Tu prends la pizza au comptoir, tu la mets dans la caisse du vélo et tu pédales jusque chez le client. Tu as {0} secondes par livraison, et si tu tombes la pizza s’écrase.'),
      descV: () => [PE.pizzaria.segundos],
      hora: XV('Quinta a domingo, das 17h à meia-noite', 'Thursday to Sunday, 5 p.m. to midnight', 'Jueves a domingo, de 17 h a medianoche', 'Da giovedì a domenica, dalle 17 a mezzanotte', 'Du jeudi au dimanche, de 17 h à minuit'),
      paga: () => tv(XV('{0} fakes por noite + {1} por entrega no prazo', '{0} fakes a night + {1} per on-time delivery', '{0} fakes por noche + {1} por entrega a tiempo', '{0} fakes a notte + {1} a consegna puntuale', '{0} fakes par nuit + {1} par livraison à l’heure'), PE.pizzaria.base, PE.pizzaria.prazo),
      regra: () => tv(XV('Desconto de {0} por entrega atrasada. Pizza amassada não ganha o extra.', 'Minus {0} per late delivery. Squashed pizzas earn no extra.', 'Descuento de {0} por entrega atrasada. La pizza aplastada no gana el extra.', 'Meno {0} per consegna in ritardo. La pizza schiacciata non dà l’extra.', 'Moins {0} par livraison en retard. Une pizza écrasée ne rapporte pas le supplément.'), PE.pizzaria.atraso) },
  ];
  // os desenhos das vagas em pixel art (nada de emoji): [cor, x, y, largura, altura] numa grade de 16
  const PX_VAGA = {
    mercado: [['#2a3f66', 1, 2, 3, 1], ['#2a3f66', 3, 2, 1, 7], ['#c8352b', 4, 4, 10, 5], ['#8a1f24', 4, 8, 10, 1], ['#f2c230', 6, 2, 3, 3], ['#3f8a3a', 10, 1, 2, 4], ['#2a3f66', 4, 10, 9, 1], ['#1c1c1f', 5, 12, 2, 2], ['#1c1c1f', 11, 12, 2, 2]],
    cafeteria: [['#c9ced4', 5, 1, 1, 2], ['#c9ced4', 8, 1, 1, 2], ['#f4efe2', 3, 4, 8, 7], ['#6b4423', 4, 5, 6, 2], ['#d8cfb8', 11, 5, 2, 1], ['#d8cfb8', 12, 6, 1, 3], ['#d8cfb8', 11, 8, 2, 1], ['#8a5a2b', 2, 12, 10, 1], ['#8a5a2b', 3, 13, 8, 1]],
    pizzaria: [['#c8352b', 2, 3, 6, 4], ['#f2c230', 3, 4, 4, 1], ['#1c1c1f', 1, 9, 4, 1], ['#1c1c1f', 1, 13, 4, 1], ['#1c1c1f', 0, 10, 1, 3], ['#1c1c1f', 5, 10, 1, 3], ['#1c1c1f', 11, 9, 4, 1], ['#1c1c1f', 11, 13, 4, 1], ['#1c1c1f', 10, 10, 1, 3], ['#1c1c1f', 15, 10, 1, 3], ['#2a64b8', 3, 8, 8, 1], ['#2a64b8', 7, 9, 1, 3], ['#2a64b8', 11, 5, 1, 5], ['#2a64b8', 10, 4, 3, 1]],
    clube: [['#f4f4ec', 4, 1, 8, 14], ['#f4f4ec', 1, 4, 14, 8], ['#f4f4ec', 2, 2, 12, 12], ['#1c1c1f', 6, 6, 4, 4], ['#1c1c1f', 7, 1, 2, 2], ['#1c1c1f', 1, 6, 2, 3], ['#1c1c1f', 13, 6, 2, 3], ['#1c1c1f', 4, 12, 2, 2], ['#1c1c1f', 10, 12, 2, 2]],
  };
  const PX_PC = {   // os ícones do computador (o sino, a bola, o globo, a pasta e o controle)
    sino: [['#f2c230', 7, 1, 2, 2], ['#f2c230', 5, 3, 6, 7], ['#f2c230', 3, 10, 10, 2], ['#c9982a', 7, 13, 2, 2]],
    bola: [['#f4f4ec', 4, 1, 8, 14], ['#f4f4ec', 1, 4, 14, 8], ['#f4f4ec', 2, 2, 12, 12], ['#1c1c1f', 6, 6, 4, 4], ['#1c1c1f', 7, 1, 2, 2], ['#1c1c1f', 1, 6, 2, 3], ['#1c1c1f', 13, 6, 2, 3], ['#1c1c1f', 4, 12, 2, 2], ['#1c1c1f', 10, 12, 2, 2]],
    globo: [['#3a8ad8', 4, 1, 8, 14], ['#3a8ad8', 1, 4, 14, 8], ['#3a8ad8', 2, 2, 12, 12], ['#4fae5a', 4, 3, 4, 4], ['#4fae5a', 5, 7, 2, 4], ['#4fae5a', 10, 5, 3, 4], ['#4fae5a', 9, 11, 2, 2]],
    pasta: [['#c9982a', 1, 3, 6, 2], ['#f2c230', 1, 5, 14, 8], ['#ffe08a', 1, 5, 14, 1]],
    controle: [['#9aa1ab', 2, 5, 12, 6], ['#9aa1ab', 1, 8, 3, 5], ['#9aa1ab', 12, 8, 3, 5], ['#1c1c1f', 4, 6, 1, 3], ['#1c1c1f', 3, 7, 3, 1], ['#c8352b', 11, 6, 1, 1], ['#3a64b8', 10, 8, 1, 1]],
  };
  const icoPc = (k, t) => '<svg viewBox="0 0 16 16" width="' + t + '" height="' + t + '" shape-rendering="crispEdges" aria-hidden="true">' + PX_PC[k].map(([c, x, y, w, h]) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>').join('') + '</svg>';
  const icoVaga = (k) => '<svg viewBox="0 0 16 16" width="38" height="38" shape-rendering="crispEdges" aria-hidden="true">' + (PX_VAGA[k] || PX_VAGA.clube).map(([c, x, y, w, h]) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>').join('') + '</svg>';
  const PONTOS_TRANQUILO = 2;            // qualquer emprego dá pontos no lado "Tranquilo" (negativo = Problemático)
  const NOME_PONTO = { inicio: 'Dez anos depois', emprego: 'Emprego escolhido', escada: 'A escada do prédio', fim: 'Saída do prédio' };
  const dadosPadrao = () => ({ ponto: 'inicio', ano: 0, idade: IDADE, luz: false, roupa: null, emprego: null, tranquilo: 0, vizinho: { grosso: false, pediuCigarro: false, mandouFumarFora: false, perguntouComer: false, sabeValdemar: false } });
  const nomeJog = () => PERSONAGEM.apelido || PERSONAGEM.nome || T('Você');
  const Tx = (m, f) => T(PERSONAGEM.genero === 'F' ? f : m);
  // ---------------------------------------------------------------------------------------------------
  // IDIOMAS: textos novos da Fase 2 (chave = português; ordem [en, es, it, fr]). Só entra o que ainda NÃO existe na tabela I18N do jogo.js.
  const TRAD_F2 = {
    'Modo carreira · Em casa': ['Career mode · At home', 'Modo carrera · En casa', 'Modalità carriera · A casa', 'Mode carrière · À la maison'],   // (8.0.59)
    // (8.0.9) as roupas das três lojas da cidade grande
    'Terno preto clássico': ['Classic black suit', 'Traje negro clásico', 'Abito nero classico', 'Costume noir classique'],
    'Terno azul-marinho': ['Navy suit', 'Traje azul marino', 'Abito blu navy', 'Costume bleu marine'],
    'Terno cinza-chumbo': ['Charcoal suit', 'Traje gris marengo', 'Abito grigio antracite', 'Costume gris anthracite'],
    'Terno risca de giz': ['Pinstripe suit', 'Traje de raya diplomática', 'Abito gessato', 'Costume à fines rayures'],
    'Terno com colete': ['Three-piece suit', 'Traje con chaleco', 'Abito con gilet', 'Costume trois pièces'],
    'Terno de linho bege': ['Beige linen suit', 'Traje de lino beige', 'Abito di lino beige', 'Costume en lin beige'],
    'Terno vinho': ['Burgundy suit', 'Traje burdeos', 'Abito bordeaux', 'Costume bordeaux'],
    'Blazer e gola alta': ['Blazer and turtleneck', 'Blazer y cuello alto', 'Blazer e dolcevita', 'Blazer et col roulé'],
    'Blazer e camiseta': ['Blazer and T-shirt', 'Blazer y camiseta', 'Blazer e maglietta', 'Blazer et t-shirt'],
    'Blazer príncipe de gales': ['Glen check blazer', 'Blazer príncipe de Gales', 'Blazer principe di Galles', 'Blazer prince-de-galles'],
    'Smoking clássico': ['Classic tuxedo', 'Esmoquin clásico', 'Smoking classico', 'Smoking classique'],
    'Smoking branco': ['White tuxedo', 'Esmoquin blanco', 'Smoking bianco', 'Smoking blanc'],
    'Smoking azul-meia-noite': ['Midnight blue tuxedo', 'Esmoquin azul medianoche', 'Smoking blu notte', 'Smoking bleu nuit'],
    'Smoking de veludo bordô': ['Burgundy velvet tuxedo', 'Esmoquin de terciopelo burdeos', 'Smoking di velluto bordeaux', 'Smoking en velours bordeaux'],
    'Casaca de gala': ['White-tie tailcoat', 'Frac de gala', 'Frac da cerimonia', 'Habit de gala'],
    'Moletom grafite': ['Graffiti hoodie', 'Sudadera grafiti', 'Felpa graffiti', 'Sweat à capuche graffiti'],
    'Jaqueta college': ['Varsity jacket', 'Chaqueta universitaria', 'Giacca college', 'Veste universitaire'],
    'Jaqueta puffer': ['Puffer jacket', 'Chaqueta acolchada', 'Piumino', 'Doudoune'],
    'Camiseta larga chama': ['Oversized flame tee', 'Camiseta ancha llama', 'Maglietta oversize fiamma', 'T-shirt ample flamme'],
    'Corta-vento em blocos': ['Color-block windbreaker', 'Cortavientos por bloques', 'Giacca a vento a blocchi', 'Coupe-vent color block'],
    'Camiseta tie-dye neon': ['Neon tie-dye tee', 'Camiseta tie-dye neón', 'Maglietta tie-dye neon', 'T-shirt tie-dye fluo'],
    'Moletom asas': ['Wings hoodie', 'Sudadera alas', 'Felpa ali', 'Sweat à capuche ailes'],
    'Regata de basquete larga': ['Loose basketball jersey', 'Camiseta de baloncesto ancha', 'Canotta da basket larga', 'Maillot de basket ample'],
    'Jaqueta jeans com patches': ['Denim jacket with patches', 'Chaqueta vaquera con parches', 'Giacca di jeans con toppe', 'Veste en jean à patchs'],
    'Camiseta larga listrada': ['Oversized striped tee', 'Camiseta ancha a rayas', 'Maglietta oversize a righe', 'T-shirt ample rayé'],
    'Conjunto de moletom': ['Sweatsuit', 'Conjunto de sudadera', 'Tuta in felpa', 'Ensemble jogging'],
    'Camiseta RUA': ['RUA tee', 'Camiseta RUA', 'Maglietta RUA', 'T-shirt RUA'],
    'Corta-vento camuflado': ['Camo windbreaker', 'Cortavientos camuflado', 'Giacca a vento mimetica', 'Coupe-vent camouflage'],
    'Camiseta diamante': ['Diamond tee', 'Camiseta diamante', 'Maglietta diamante', 'T-shirt diamant'],
    'Jaqueta bomber': ['Bomber jacket', 'Chaqueta bomber', 'Bomber', 'Blouson bomber'],
    'Polo de piquê': ['Piqué polo', 'Polo de piqué', 'Polo in piquet', 'Polo en piqué'],
    'Camisa de linho': ['Linen shirt', 'Camisa de lino', 'Camicia di lino', 'Chemise en lin'],
    'Camiseta branca e jeans': ['White tee and jeans', 'Camiseta blanca y vaqueros', 'Maglietta bianca e jeans', 'T-shirt blanc et jean'],
    'Camiseta preta e chino': ['Black tee and chinos', 'Camiseta negra y chinos', 'Maglietta nera e chino', 'T-shirt noir et chino'],
    'Camisa florida': ['Floral shirt', 'Camisa de flores', 'Camicia a fiori', 'Chemise à fleurs'],
    'Suéter de tricô': ['Knit sweater', 'Suéter de punto', 'Maglione di lana', 'Pull en maille'],
    'Cardigã': ['Cardigan', 'Cárdigan', 'Cardigan', 'Cardigan'],
    'Camisa oxford': ['Oxford shirt', 'Camisa oxford', 'Camicia oxford', 'Chemise oxford'],
    'Jaqueta de couro marrom': ['Brown leather jacket', 'Chaqueta de cuero marrón', 'Giacca di pelle marrone', 'Veste en cuir marron'],
    'Camiseta marinheira': ['Breton tee', 'Camiseta marinera', 'Maglietta alla marinara', 'Marinière'],
    'Henley de botões': ['Button henley', 'Henley de botones', 'Henley con bottoni', 'Henley à boutons'],
    'Moletom liso': ['Plain hoodie', 'Sudadera lisa', 'Felpa liscia', 'Sweat à capuche uni'],
    'Camisa de flanela': ['Flannel shirt', 'Camisa de franela', 'Camicia di flanella', 'Chemise en flanelle'],
    'Sobretudo camelo': ['Camel overcoat', 'Abrigo camel', 'Cappotto cammello', 'Manteau camel'],
    'Corta-vento leve': ['Light windbreaker', 'Cortavientos ligero', 'Giacca a vento leggera', 'Coupe-vent léger'],
    'Tailleur preto': ['Black skirt suit', 'Traje sastre negro', 'Tailleur nero', 'Tailleur noir'],
    'Tailleur rosa-antigo': ['Dusty pink skirt suit', 'Traje sastre rosa palo', 'Tailleur rosa antico', 'Tailleur vieux rose'],
    'Terno feminino marinho': ['Navy pantsuit', 'Traje de pantalón marino', 'Completo pantalone blu navy', 'Tailleur pantalon marine'],
    'Terno branco de alfaiataria': ['White tailored suit', 'Traje blanco de sastrería', 'Completo bianco sartoriale', 'Costume blanc sur mesure'],
    'Blazer xadrez e saia': ['Check blazer and skirt', 'Blazer a cuadros y falda', 'Blazer a quadri e gonna', 'Blazer à carreaux et jupe'],
    'Blazer caramelo e gola alta': ['Caramel blazer and turtleneck', 'Blazer caramelo y cuello alto', 'Blazer caramello e dolcevita', 'Blazer caramel et col roulé'],
    'Vestido tubinho preto': ['Little black dress', 'Vestido tubo negro', 'Tubino nero', 'Petite robe noire'],
    'Vestido midi esmeralda': ['Emerald midi dress', 'Vestido midi esmeralda', 'Abito midi smeraldo', 'Robe midi émeraude'],
    'Vestido longo vermelho': ['Long red gown', 'Vestido largo rojo', 'Abito lungo rosso', 'Robe longue rouge'],
    'Vestido longo de paetê dourado': ['Long gold sequin gown', 'Vestido largo de lentejuelas doradas', 'Abito lungo di paillettes oro', 'Robe longue à sequins dorés'],
    'Vestido longo azul-noite': ['Long midnight blue gown', 'Vestido largo azul noche', 'Abito lungo blu notte', 'Robe longue bleu nuit'],
    'Vestido longo prateado': ['Long silver gown', 'Vestido largo plateado', 'Abito lungo argento', 'Robe longue argentée'],
    'Macacão de alfaiataria': ['Tailored jumpsuit', 'Mono de sastrería', 'Tuta sartoriale', 'Combinaison tailleur'],
    'Smoking feminino': ['Women’s tuxedo', 'Esmoquin femenino', 'Smoking da donna', 'Smoking féminin'],
    'Vestido longo de veludo': ['Long velvet gown', 'Vestido largo de terciopelo', 'Abito lungo di velluto', 'Robe longue en velours'],
    'Moletom grafite rosa': ['Pink graffiti hoodie', 'Sudadera grafiti rosa', 'Felpa graffiti rosa', 'Sweat à capuche graffiti rose'],
    'Jaqueta college e saia': ['Varsity jacket and skirt', 'Chaqueta universitaria y falda', 'Giacca college e gonna', 'Veste universitaire et jupe'],
    'Jaqueta puffer lilás': ['Lilac puffer jacket', 'Chaqueta acolchada lila', 'Piumino lilla', 'Doudoune lilas'],
    'Top e calça cargo': ['Top and cargo pants', 'Top y pantalón cargo', 'Top e pantaloni cargo', 'Top et pantalon cargo'],
    'Corta-vento em blocos rosa': ['Pink color-block windbreaker', 'Cortavientos por bloques rosa', 'Giacca a vento a blocchi rosa', 'Coupe-vent color block rose'],
    'Camiseta larga chama e short': ['Oversized flame tee and shorts', 'Camiseta ancha llama y short', 'Maglietta oversize fiamma e short', 'T-shirt ample flamme et short'],
    'Moletom asas e legging': ['Wings hoodie and leggings', 'Sudadera alas y leggings', 'Felpa ali e leggings', 'Sweat ailes et legging'],
    'Regata de basquete e short': ['Basketball jersey and shorts', 'Camiseta de baloncesto y short', 'Canotta da basket e short', 'Maillot de basket et short'],
    'Jaqueta jeans com patches e saia': ['Patched denim jacket and skirt', 'Chaqueta vaquera con parches y falda', 'Giacca di jeans con toppe e gonna', 'Veste en jean à patchs et jupe'],
    'Vestido camiseta grafite': ['Graffiti T-shirt dress', 'Vestido camiseta grafiti', 'Abito t-shirt graffiti', 'Robe t-shirt graffiti'],
    'Conjunto de moletom cinza': ['Gray sweatsuit', 'Conjunto de sudadera gris', 'Tuta in felpa grigia', 'Ensemble jogging gris'],
    'Camiseta RUA e saia vermelha': ['RUA tee and red skirt', 'Camiseta RUA y falda roja', 'Maglietta RUA e gonna rossa', 'T-shirt RUA et jupe rouge'],
    'Corta-vento camuflado e cargo': ['Camo windbreaker and cargo pants', 'Cortavientos camuflado y cargo', 'Giacca a vento mimetica e cargo', 'Coupe-vent camouflage et cargo'],
    'Top diamante e short': ['Diamond top and shorts', 'Top diamante y short', 'Top diamante e short', 'Top diamant et short'],
    'Jaqueta bomber rosa': ['Pink bomber jacket', 'Chaqueta bomber rosa', 'Bomber rosa', 'Blouson bomber rose'],
    'Blusa básica e jeans': ['Basic top and jeans', 'Blusa básica y vaqueros', 'Maglia basic e jeans', 'Haut basique et jean'],
    'Vestido florido midi': ['Floral midi dress', 'Vestido midi de flores', 'Abito midi a fiori', 'Robe midi fleurie'],
    'Camisa de linho e saia': ['Linen shirt and skirt', 'Camisa de lino y falda', 'Camicia di lino e gonna', 'Chemise en lin et jupe'],
    'Suéter de tricô rosa': ['Pink knit sweater', 'Suéter de punto rosa', 'Maglione di lana rosa', 'Pull en maille rose'],
    'Cardigã e saia': ['Cardigan and skirt', 'Cárdigan y falda', 'Cardigan e gonna', 'Cardigan et jupe'],
    'Vestido chemise listrado': ['Striped shirt dress', 'Vestido camisero a rayas', 'Abito chemisier a righe', 'Robe chemise rayée'],
    'Camiseta listrada e saia jeans': ['Striped tee and denim skirt', 'Camiseta a rayas y falda vaquera', 'Maglietta a righe e gonna di jeans', 'T-shirt rayé et jupe en jean'],
    'Jaqueta de couro preta': ['Black leather jacket', 'Chaqueta de cuero negra', 'Giacca di pelle nera', 'Veste en cuir noir'],
    'Macacão jeans': ['Denim jumpsuit', 'Mono vaquero', 'Tuta di jeans', 'Combinaison en jean'],
    'Regata canelada e pantalona': ['Ribbed tank and wide-leg pants', 'Camiseta de tirantes acanalada y pantalón ancho', 'Canotta a coste e pantaloni palazzo', 'Débardeur côtelé et pantalon large'],
    'Moletom liso cinza': ['Plain gray hoodie', 'Sudadera lisa gris', 'Felpa grigia liscia', 'Sweat à capuche gris uni'],
    'Vestido de verão listrado': ['Striped summer dress', 'Vestido de verano a rayas', 'Abito estivo a righe', 'Robe d’été rayée'],
    'Camisa de flanela e jeans': ['Flannel shirt and jeans', 'Camisa de franela y vaqueros', 'Camicia di flanella e jeans', 'Chemise en flanelle et jean'],
    'Sobretudo camelo e gola alta': ['Camel overcoat and turtleneck', 'Abrigo camel y cuello alto', 'Cappotto cammello e dolcevita', 'Manteau camel et col roulé'],
    'Jardineira de sarja': ['Twill overalls', 'Peto de sarga', 'Salopette di tela', 'Salopette en sergé'],
    // (7.1.12) as roupas da loja (Golaço Esportes)
    'Camiseta marinheiro': ['Sailor tee', 'Camiseta marinera', 'Maglietta alla marinara', 'T-shirt marinière'],
    'Camiseta tie-dye': ['Tie-dye tee', 'Camiseta tie-dye', 'Maglietta tie-dye', 'T-shirt tie-dye'],
    'Camiseta camuflada': ['Camo tee', 'Camiseta camuflada', 'Maglietta mimetica', 'T-shirt camouflage'],
    'Camisa xadrez': ['Plaid shirt', 'Camisa a cuadros', 'Camicia a quadri', 'Chemise à carreaux'],
    'Camiseta degradê': ['Gradient tee', 'Camiseta degradada', 'Maglietta sfumata', 'T-shirt dégradé'],
    'Camiseta de bolinhas': ['Polka-dot tee', 'Camiseta de lunares', 'Maglietta a pois', 'T-shirt à pois'],
    'Moletom com estampa': ['Printed hoodie', 'Sudadera estampada', 'Felpa con stampa', 'Sweat à capuche imprimé'],
    'Camiseta palmeira': ['Palm tree tee', 'Camiseta palmera', 'Maglietta palma', 'T-shirt palmier'],
    'Camiseta pôr do sol': ['Sunset tee', 'Camiseta atardecer', 'Maglietta tramonto', 'T-shirt coucher de soleil'],
    'Camiseta diagonal': ['Diagonal stripe tee', 'Camiseta diagonal', 'Maglietta a righe diagonali', 'T-shirt rayures diagonales'],
    'Camiseta bicolor': ['Two-tone tee', 'Camiseta bicolor', 'Maglietta bicolore', 'T-shirt bicolore'],
    'Camiseta raglan': ['Raglan tee', 'Camiseta raglán', 'Maglietta raglan', 'T-shirt raglan'],
    'Corta-vento': ['Windbreaker', 'Cortavientos', 'Giacca a vento', 'Coupe-vent'],
    'Camiseta montanha': ['Mountain tee', 'Camiseta montaña', 'Maglietta montagna', 'T-shirt montagne'],
    'Camiseta coroa': ['Crown tee', 'Camiseta corona', 'Maglietta corona', 'T-shirt couronne'],
    'Camiseta craque': ['Star player tee', 'Camiseta crack', 'Maglietta campione', 'T-shirt crack'],
    'Polo listrada': ['Striped polo', 'Polo a rayas', 'Polo a righe', 'Polo rayé'],
    'Regata listrada': ['Striped tank top', 'Camiseta sin mangas a rayas', 'Canottiera a righe', 'Débardeur rayé'],
    'Camisa havaiana': ['Hawaiian shirt', 'Camisa hawaiana', 'Camicia hawaiana', 'Chemise hawaïenne'],
    'Moletom raio': ['Lightning hoodie', 'Sudadera rayo', 'Felpa fulmine', 'Sweat à capuche éclair'],
    'Camisa social listrada': ['Striped dress shirt', 'Camisa de vestir a rayas', 'Camicia elegante a righe', 'Chemise habillée rayée'],
    'Agasalho retrô': ['Retro tracksuit', 'Chándal retro', 'Tuta retrò', 'Survêtement rétro'],
    'Camiseta smile': ['Smiley tee', 'Camiseta sonrisa', 'Maglietta smile', 'T-shirt smiley'],
    'Regata de basquete': ['Basketball jersey', 'Camiseta de baloncesto', 'Canotta da basket', 'Maillot de basket'],
    'Camiseta estrelada': ['Starry tee', 'Camiseta estrellada', 'Maglietta stellata', 'T-shirt étoilé'],
    'Vestido florido': ['Floral dress', 'Vestido floreado', 'Vestito a fiori', 'Robe fleurie'],
    'Vestido listrado': ['Striped dress', 'Vestido a rayas', 'Vestito a righe', 'Robe rayée'],
    'Blusa xadrez e saia': ['Plaid blouse and skirt', 'Blusa a cuadros y falda', 'Camicetta a quadri e gonna', 'Chemisier à carreaux et jupe'],
    'Moletom coração': ['Heart hoodie', 'Sudadera corazón', 'Felpa cuore', 'Sweat à capuche cœur'],
    'Top tie-dye e short': ['Tie-dye top and shorts', 'Top tie-dye y short', 'Top tie-dye e shorts', 'Top tie-dye et short'],
    'Vestido degradê': ['Gradient dress', 'Vestido degradado', 'Vestito sfumato', 'Robe dégradée'],
    'Camiseta smile e saia': ['Smiley tee and skirt', 'Camiseta sonrisa y falda', 'Maglietta smile e gonna', 'T-shirt smiley et jupe'],
    'Camiseta oceano': ['Ocean tee', 'Camiseta océano', 'Maglietta oceano', 'T-shirt océan'],
    'Camiseta vintage listrada': ['Vintage striped tee', 'Camiseta vintage a rayas', 'Maglietta vintage a righe', 'T-shirt vintage rayé'],
    'Camisa jeans': ['Denim shirt', 'Camisa vaquera', 'Camicia di jeans', 'Chemise en jean'],
    'Moletom degradê': ['Gradient hoodie', 'Sudadera degradada', 'Felpa sfumata', 'Sweat à capuche dégradé'],
    'Camiseta trovão': ['Thunder tee', 'Camiseta trueno', 'Maglietta tuono', 'T-shirt tonnerre'],
    'Polo xadrez': ['Plaid polo', 'Polo a cuadros', 'Polo a quadri', 'Polo à carreaux'],
    'Regata tropical': ['Tropical tank top', 'Camiseta sin mangas tropical', 'Canottiera tropicale', 'Débardeur tropical'],
    'Camiseta verde-oliva': ['Olive tee', 'Camiseta verde oliva', 'Maglietta verde oliva', 'T-shirt vert olive'],
    'Jaqueta universitária': ['Varsity jacket', 'Chaqueta universitaria', 'Giacca college', 'Veste universitaire'],
    'Camiseta número 10': ['Number 10 tee', 'Camiseta número 10', 'Maglietta numero 10', 'T-shirt numéro 10'],
    'Camiseta coração': ['Heart tee', 'Camiseta corazón', 'Maglietta cuore', 'T-shirt cœur'],
    'Camisa social xadrez': ['Plaid dress shirt', 'Camisa de vestir a cuadros', 'Camicia elegante a quadri', 'Chemise habillée à carreaux'],
    'Camiseta neon': ['Neon tee', 'Camiseta neón', 'Maglietta neon', 'T-shirt fluo'],
    'Agasalho noturno': ['Night tracksuit', 'Chándal nocturno', 'Tuta notturna', 'Survêtement de nuit'],
    'Camiseta estrela cadente': ['Shooting star tee', 'Camiseta estrella fugaz', 'Maglietta stella cadente', 'T-shirt étoile filante'],
    'Camiseta bolinhas azul': ['Blue polka-dot tee', 'Camiseta azul de lunares', 'Maglietta blu a pois', 'T-shirt bleu à pois'],
    'Moletom flor': ['Flower hoodie', 'Sudadera flor', 'Felpa fiore', 'Sweat à capuche fleur'],
    'Regata vermelha e preta': ['Red and black tank top', 'Camiseta sin mangas roja y negra', 'Canottiera rossa e nera', 'Débardeur rouge et noir'],
    'Camiseta tie-dye verde': ['Green tie-dye tee', 'Camiseta tie-dye verde', 'Maglietta tie-dye verde', 'T-shirt tie-dye vert'],
    'Camiseta montanha nevada': ['Snowy mountain tee', 'Camiseta montaña nevada', 'Maglietta montagna innevata', 'T-shirt montagne enneigée'],
    'Camiseta GOL': ['GOAL tee', 'Camiseta GOL', 'Maglietta GOL', 'T-shirt BUT'],
    'Corta-vento listrado': ['Striped windbreaker', 'Cortavientos a rayas', 'Giacca a vento a righe', 'Coupe-vent rayé'],
    'Camiseta sol nascente': ['Sunrise tee', 'Camiseta sol naciente', 'Maglietta sole nascente', 'T-shirt soleil levant'],
    'Camiseta camuflada areia': ['Desert camo tee', 'Camiseta camuflaje arena', 'Maglietta mimetica sabbia', 'T-shirt camouflage sable'],
    'Polo de tênis': ['Tennis polo', 'Polo de tenis', 'Polo da tennis', 'Polo de tennis'],
    'Camiseta smile neon': ['Neon smiley tee', 'Camiseta sonrisa neón', 'Maglietta smile neon', 'T-shirt smiley fluo'],
    'Camiseta coroa dourada': ['Golden crown tee', 'Camiseta corona dorada', 'Maglietta corona d’oro', 'T-shirt couronne dorée'],
    'Regata de praia': ['Beach tank top', 'Camiseta sin mangas de playa', 'Canottiera da spiaggia', 'Débardeur de plage'],
    'Camiseta bola de ouro': ['Golden ball tee', 'Camiseta balón de oro', 'Maglietta pallone d’oro', 'T-shirt ballon d’or'],
    'Jaqueta jeans': ['Denim jacket', 'Chaqueta vaquera', 'Giacca di jeans', 'Veste en jean'],
    'Vestido de bolinhas': ['Polka-dot dress', 'Vestido de lunares', 'Vestito a pois', 'Robe à pois'],
    'Vestido tie-dye': ['Tie-dye dress', 'Vestido tie-dye', 'Vestito tie-dye', 'Robe tie-dye'],
    'Camiseta estrela e saia vermelha': ['Star tee and red skirt', 'Camiseta estrella y falda roja', 'Maglietta stella e gonna rossa', 'T-shirt étoile et jupe rouge'],
    'Top listrado e calça': ['Striped top and pants', 'Top a rayas y pantalón', 'Top a righe e pantaloni', 'Top rayé et pantalon'],
    'Jardineira jeans': ['Denim overalls', 'Peto vaquero', 'Salopette di jeans', 'Salopette en jean'],
    'Macacão verde': ['Green jumpsuit', 'Mono verde', 'Tuta verde', 'Combinaison verte'],
    'Moletom lilás': ['Lilac hoodie', 'Sudadera lila', 'Felpa lilla', 'Sweat à capuche lilas'],
    'Vestido sol': ['Sun dress', 'Vestido sol', 'Vestito sole', 'Robe soleil'],
    'Blusa havaiana e short': ['Hawaiian blouse and shorts', 'Blusa hawaiana y short', 'Camicetta hawaiana e shorts', 'Chemisier hawaïen et short'],
    'Regata neon e legging': ['Neon tank top and leggings', 'Camiseta sin mangas neón y leggings', 'Canottiera neon e leggings', 'Débardeur fluo et legging'],
    'Camiseta coração e saia rosa': ['Heart tee and pink skirt', 'Camiseta corazón y falda rosa', 'Maglietta cuore e gonna rosa', 'T-shirt cœur et jupe rose'],
    'Vestido longo listrado': ['Long striped dress', 'Vestido largo a rayas', 'Vestito lungo a righe', 'Robe longue rayée'],
    'Top estrela e short': ['Star top and shorts', 'Top estrella y short', 'Top stella e shorts', 'Top étoile et short'],
    'Agasalho rosa': ['Pink tracksuit', 'Chándal rosa', 'Tuta rosa', 'Survêtement rose'],
    'Blusa listrada e saia longa': ['Striped blouse and long skirt', 'Blusa a rayas y falda larga', 'Camicetta a righe e gonna lunga', 'Chemisier rayé et jupe longue'],
    'Camiseta flor e calça': ['Flower tee and pants', 'Camiseta flor y pantalón', 'Maglietta fiore e pantaloni', 'T-shirt fleur et pantalon'],
    'Vestido camuflado': ['Camo dress', 'Vestido camuflado', 'Vestito mimetico', 'Robe camouflage'],
    'Corta-vento roxo': ['Purple windbreaker', 'Cortavientos morado', 'Giacca a vento viola', 'Coupe-vent violet'],
    'Camiseta palmeira e short': ['Palm tree tee and shorts', 'Camiseta palmera y short', 'Maglietta palma e shorts', 'T-shirt palmier et short'],
    'Vestido xadrez': ['Plaid dress', 'Vestido a cuadros', 'Vestito a quadri', 'Robe à carreaux'],
    'Top degradê e calça': ['Gradient top and pants', 'Top degradado y pantalón', 'Top sfumato e pantaloni', 'Top dégradé et pantalon'],
    'Camisa social rosa e calça': ['Pink dress shirt and pants', 'Camisa de vestir rosa y pantalón', 'Camicia elegante rosa e pantaloni', 'Chemise habillée rose et pantalon'],
    'Regata smile e saia': ['Smiley tank top and skirt', 'Camiseta sin mangas sonrisa y falda', 'Canottiera smile e gonna', 'Débardeur smiley et jupe'],
    'Moletom montanha': ['Mountain hoodie', 'Sudadera montaña', 'Felpa montagna', 'Sweat à capuche montagne'],
    'Vestido coroa': ['Crown dress', 'Vestido corona', 'Vestito corona', 'Robe couronne'],
    'Blusa bicolor e bermuda': ['Two-tone blouse and Bermuda shorts', 'Blusa bicolor y bermuda', 'Camicetta bicolore e bermuda', 'Chemisier bicolore et bermuda'],
    'Macacão listrado': ['Striped jumpsuit', 'Mono a rayas', 'Tuta a righe', 'Combinaison rayée'],
    'Camiseta raio e short': ['Lightning tee and shorts', 'Camiseta rayo y short', 'Maglietta fulmine e shorts', 'T-shirt éclair et short'],
    'Jaqueta jeans e saia': ['Denim jacket and skirt', 'Chaqueta vaquera y falda', 'Giacca di jeans e gonna', 'Veste en jean et jupe'],
    'Vestido estrelado': ['Starry dress', 'Vestido estrellado', 'Vestito stellato', 'Robe étoilée'],
    'Dormir': ['Sleep', 'Dormir', 'Dormi', 'Dormir'],
    'Ainda não é hora de dormir. Dormir mesmo assim e acordar amanhã às 5h?': ["It's not bedtime yet. Sleep anyway and wake up tomorrow at 5 AM?", 'Todavía no es hora de dormir. ¿Dormir igual y despertar mañana a las 5h?', 'Non è ancora ora di dormire. Dormire comunque e svegliarsi domani alle 5?', "Ce n'est pas encore l'heure de dormir. Dormir quand même et se réveiller demain à 5 h ?"],
    'Agora não': ['Not now', 'Ahora no', 'Non ora', 'Pas maintenant'],
    'Ainda não estou com sono.': ["I'm not sleepy yet.", 'Todavía no tengo sueño.', 'Non ho ancora sonno.', "Je n'ai pas encore sommeil."],
    'Ainda não é hora de dormir. Dormir mesmo assim e acordar amanhã às {0}h?': ["It's not bedtime yet. Sleep anyway and wake up tomorrow at {0}?", 'Todavía no es hora de dormir. ¿Dormir igual y despertar mañana a las {0}h?', 'Non è ancora ora di dormire. Dormire comunque e svegliarsi domani alle {0}?', "Ce n'est pas encore l'heure de dormir. Dormir quand même et se réveiller demain à {0} h ?"],
    'Nossa, já são 4h da manhã... não aguento mais de sono.': ["Wow, it's already 4 AM... I can't stay awake any longer.", 'Uf, ya son las 4 de la mañana... no aguanto más el sueño.', 'Accidenti, sono già le 4 del mattino... non reggo più il sonno.', "Ouah, il est déjà 4 h du matin... je tombe de sommeil."],
    'Bom dia! Hora de começar o dia.': ['Good morning! Time to start the day.', '¡Buenos días! Hora de empezar el día.', 'Buongiorno! È ora di iniziare la giornata.', "Bonjour ! C'est l'heure de commencer la journée."],
    'Dormi fedendo, estou me sentindo meio mal.': ['I slept stinky, I feel kind of sick.', 'Dormí apestando, me siento medio mal.', 'Ho dormito puzzolente, mi sento un po\' male.', "J'ai dormi en puant, je me sens un peu mal."],
    'Dormi pouco... acho que não vou render como deveria hoje.': ["I barely slept... I don't think I'll perform as well as I should today.", 'Dormí poco... creo que hoy no voy a rendir como debería.', 'Ho dormito poco... credo che oggi non renderò come dovrei.', "J'ai peu dormi... je crois que je ne serai pas aussi performant que je devrais aujourd'hui."],
    'Você': ['You', 'Tú', 'Tu', 'Toi'],
    'Modo história · Fase 2 · {0}': ['Story mode · Phase 2 · {0}', 'Modo historia · Fase 2 · {0}', 'Modalità storia · Fase 2 · {0}', 'Mode histoire · Phase 2 · {0}'],
    'Fase 2 · {0}': ['Phase 2 · {0}', 'Fase 2 · {0}', 'Fase 2 · {0}', 'Phase 2 · {0}'],
    'Dez anos depois': ['Ten years later', 'Diez años después', 'Dieci anni dopo', 'Dix ans plus tard'],
    'Emprego escolhido': ['Job chosen', 'Empleo elegido', 'Lavoro scelto', 'Emploi choisi'],
    'A escada do prédio': ['The building stairs', 'La escalera del edificio', 'Le scale del palazzo', "L'escalier de l'immeuble"],
    'Saída do prédio': ['Building exit', 'Salida del edificio', "Uscita del palazzo", "Sortie de l'immeuble"],
    'Jogo salvo': ['Game saved', 'Juego guardado', 'Partita salvata', 'Jeu sauvegardé'],
    'Interruptor': ['Light switch', 'Interruptor', 'Interruttore', 'Interrupteur'],
    'Guarda-roupa': ['Wardrobe', 'Armario', 'Armadio', 'Armoire'],
    'Computador': ['Computer', 'Computadora', 'Computer', 'Ordinateur'],
    'Banheiro': ['Bathroom', 'Baño', 'Bagno', 'Salle de bain'],
    'Sair do quarto': ['Leave the room', 'Salir del cuarto', 'Uscire dalla camera', 'Sortir de la chambre'],
    'Vaso sanitário': ['Toilet', 'Inodoro', 'Water', 'Toilettes'],
    'Pia': ['Sink', 'Lavabo', 'Lavandino', 'Lavabo'],
    'Chuveiro': ['Shower', 'Ducha', 'Doccia', 'Douche'],
    'Voltar ao quarto': ['Back to the bedroom', 'Volver al cuarto', 'Tornare in camera', 'Retourner dans la chambre'],
    'Conversar com o vizinho': ['Talk to the neighbor', 'Hablar con el vecino', 'Parlare con il vicino', 'Parler au voisin'],
    'Entrar no apartamento': ['Enter the apartment', 'Entrar al apartamento', "Entrare nell'appartamento", "Entrer dans l'appartement"],
    'Sair do prédio': ['Leave the building', 'Salir del edificio', 'Uscire dal palazzo', "Sortir de l'immeuble"],
    'Vizinho': ['Neighbor', 'Vecino', 'Vicino', 'Voisin'],
    'Missão: veja o computador.': ['Mission: check the computer.', 'Misión: mira la computadora.', 'Missione: guarda il computer.', "Mission : regarde l'ordinateur."],
    'Missão: acenda a luz.': ['Mission: turn on the light.', 'Misión: enciende la luz.', 'Missione: accendi la luce.', 'Mission : allume la lumière.'],
    'Missão: troque de roupa e saia do quarto.': ['Mission: change clothes and leave the room.', 'Misión: cámbiate de ropa y sal del cuarto.', 'Missione: cambiati e esci dalla camera.', 'Mission : change de vêtements et sors de la chambre.'],
    'Missão: encontre um lugar para comer.': ['Mission: find a place to eat.', 'Misión: encuentra un lugar para comer.', 'Missione: trova un posto dove mangiare.', 'Mission : trouve un endroit pour manger.'],
    'Missão: vá até a lanchonete do seu Valdemar.': ["Mission: go to Mr. Valdemar's snack bar.", 'Misión: ve a la lonchería de don Valdemar.', 'Missione: vai al chiosco di Valdemar.', 'Mission : va au snack de monsieur Valdemar.'],
    'Procure um lugar para comer. Cuidado com os degraus!': ['Look for a place to eat. Watch the steps!', '¡Busca un lugar para comer. Cuidado con los escalones!', 'Cerca un posto dove mangiare. Attenzione ai gradini!', 'Cherche un endroit pour manger. Attention aux marches !'],
    'Use o direcional para andar e o botão Interagir.': ['Use the joystick to walk and the Interact button.', 'Usa el joystick para caminar y el botón Interactuar.', 'Usa il joystick per camminare e il pulsante Interagisci.', 'Utilise le joystick pour marcher et le bouton Interagir.'],
    'Interagir': ['Interact', 'Interactuar', 'Interagisci', 'Interagir'],
    'Eu preciso ver se alguém respondeu as minhas candidaturas de emprego no LoggedOn': ['I need to see if anyone answered my job applications on LoggedOn', 'Necesito ver si alguien respondió a mis solicitudes de empleo en LoggedOn', 'Devo vedere se qualcuno ha risposto alle mie candidature di lavoro su LoggedOn', "Je dois voir si quelqu'un a répondu à mes candidatures d'emploi sur LoggedOn"],
    'Hmm... está tudo escuro...': ['Hmm... it is all dark...', 'Hmm... está todo oscuro...', 'Hmm... è tutto buio...', 'Hmm... il fait tout noir...'],
    'Preciso acender a luz.': ['I need to turn on the light.', 'Necesito encender la luz.', 'Devo accendere la luce.', "Il faut que j'allume la lumière."],
    'Quando eu tinha {0} anos, eu já precisava ser independente...': ['When I was {0}, I already had to be independent...', 'Cuando yo tenía {0} años, ya necesitaba ser independiente...', 'Quando avevo {0} anni, dovevo già essere indipendente...', "Quand j'avais {0} ans, je devais déjà être indépendant..."],
    'Mas... isso não é tudo.': ['But... that is not all.', 'Pero... eso no es todo.', 'Ma... non è tutto qui.', 'Mais... ce n\'est pas tout.'],
    'Eu não cheguei onde eu estou só por causa dessa partida...': ['I did not get where I am only because of that match...', 'No llegué a donde estoy solo por ese partido...', 'Non sono arrivato dove sono solo per quella partita...', "Je ne suis pas arrivé là où j'en suis seulement à cause de ce match..."],
    'Na verdade, ela foi só o começo...': ['In fact, it was only the beginning...', 'En realidad, fue solo el comienzo...', "In realtà, è stato solo l'inizio...", "En fait, ce n'était que le début..."],
    'Cor principal': ['Main color', 'Color principal', 'Colore principale', 'Couleur principale'],
    'Cor secundária': ['Secondary color', 'Color secundario', 'Colore secondario', 'Couleur secondaire'],
    'Cor da estampa': ['Print color', 'Color del estampado', 'Colore della stampa', 'Couleur de l’imprimé'],
    'desenho, padrão ou escudo': ['design, pattern or crest', 'dibujo, patrón o escudo', 'disegno, motivo o stemma', 'dessin, motif ou écusson'],
    'Cor da borda do emblema': ['Emblem border color', 'Color del borde del emblema', 'Colore del bordo dello stemma', 'Couleur du contour de l\'écusson'],
    'o quadradinho ou escudo do peito': ['the little square or crest on the chest', 'el cuadradito o escudo del pecho', 'il quadratino o lo stemma sul petto', 'le petit carré ou l\'écusson sur la poitrine'],
    'Regata e bermuda': ['Tank top and bermuda shorts', 'Camiseta sin mangas y bermudas', 'Canotta e bermuda', 'Débardeur et bermuda'],
    'Regata de time e short': ['Team tank top and shorts', 'Camiseta de equipo sin mangas y short', 'Canotta della squadra e pantaloncini', 'Débardeur d\'équipe et short'],
    'Regata e calça jeans': ['Tank top and jeans', 'Camiseta sin mangas y vaqueros', 'Canotta e jeans', 'Débardeur et jean'],
    'Regata e short': ['Tank top and shorts', 'Camiseta sin mangas y short', 'Canotta e pantaloncini', 'Débardeur et short'],
    'Regata e saia': ['Tank top and skirt', 'Camiseta sin mangas y falda', 'Canotta e gonna', 'Débardeur et jupe'],
    'Top e short': ['Crop top and shorts', 'Top corto y short', 'Top corto e pantaloncini', 'Brassière et short'],
    'Top e calça jeans': ['Crop top and jeans', 'Top corto y vaqueros', 'Top corto e jeans', 'Brassière et jean'],
    'Top e saia': ['Crop top and skirt', 'Top corto y falda', 'Top corto e gonna', 'Brassière et jupe'],
    'Ahh, agora sim! Banho tomado.': ['Ahh, that feels better! All clean.', '¡Ahh, ahora sí! Ya me bañé.', 'Ahh, ora sì! Doccia fatta.', 'Ahh, ça fait du bien ! Douche prise.'],
    'Nossa, já são 2h da manhã... não aguento mais de sono.': ['Wow, it\'s already 2 AM... I can\'t stay awake anymore.', 'Uf, ya son las 2 de la mañana... no aguanto más el sueño.', 'Accidenti, sono già le 2 di notte... non ce la faccio più dal sonno.', 'Ouah, il est déjà 2 h du matin... je tombe de sommeil.'],
    'Cor dos detalhes': ['Detail color', 'Color de los detalles', 'Colore dei dettagli', 'Couleur des détails'],
    'blusa, camiseta ou vestido': ['top, T-shirt or dress', 'blusa, camiseta o vestido', 'top, maglietta o vestito', 'haut, t-shirt ou robe'],
    'calça, short ou saia': ['pants, shorts or skirt', 'pantalón, short o falda', 'pantaloni, pantaloncini o gonna', 'pantalon, short ou jupe'],
    'gola, barra, listras': ['collar, hem, stripes', 'cuello, dobladillo, rayas', 'colletto, orlo, righe', 'col, ourlet, rayures'],
    'Roupa': ['Outfit', 'Ropa', 'Vestito', 'Tenue'],
    'Cores': ['Colors', 'Colores', 'Colori', 'Couleurs'],
    'Pronto': ['Done', 'Listo', 'Fatto', 'Prêt'],
    'Voltar': ['Back', 'Volver', 'Indietro', 'Retour'],
    'Pijama': ['Pajamas', 'Pijama', 'Pigiama', 'Pyjama'],
    // guarda-roupa masculino
    'Camiseta e bermuda': ['T-shirt and bermuda shorts', 'Camiseta y bermudas', 'Maglietta e bermuda', 'T-shirt et bermuda'],
    'Camiseta e calça jeans': ['T-shirt and jeans', 'Camiseta y jeans', 'Maglietta e jeans', 'T-shirt et jean'],
    'Moletom com capuz': ['Hoodie', 'Sudadera con capucha', 'Felpa con cappuccio', 'Sweat à capuche'],
    'Polo e bermuda': ['Polo and bermuda shorts', 'Polo y bermudas', 'Polo e bermuda', 'Polo et bermuda'],
    'Camiseta de barra colorida': ['Color-trimmed T-shirt', 'Camiseta con borde de color', 'Maglietta con bordo colorato', 'T-shirt à bordure colorée'],
    'Jaqueta e calça': ['Jacket and pants', 'Chaqueta y pantalón', 'Giacca e pantaloni', 'Veste et pantalon'],
    'Camisa social e calça': ['Dress shirt and pants', 'Camisa de vestir y pantalón', 'Camicia elegante e pantaloni', 'Chemise et pantalon'],
    'Camisa de time e short': ['Team jersey and shorts', 'Camiseta de equipo y short', 'Maglia da squadra e pantaloncini', "Maillot d'équipe et short"],
    'Agasalho esportivo': ['Tracksuit', 'Equipo deportivo', 'Tuta sportiva', 'Survêtement'],
    'Camiseta e short curto': ['T-shirt and short shorts', 'Camiseta y short corto', 'Maglietta e pantaloncini corti', 'T-shirt et short court'],
    'Camiseta de manga longa': ['Long-sleeve T-shirt', 'Camiseta de manga larga', 'Maglietta a maniche lunghe', 'T-shirt à manches longues'],
    'Moletom e bermuda': ['Sweatshirt and bermuda shorts', 'Sudadera y bermudas', 'Felpa e bermuda', 'Sweat et bermuda'],
    'Camiseta e jeans escuro': ['T-shirt and dark jeans', 'Camiseta y jeans oscuros', 'Maglietta e jeans scuri', 'T-shirt et jean foncé'],
    'Camiseta larga e bermuda': ['Baggy T-shirt and bermuda shorts', 'Camiseta holgada y bermudas', 'Maglietta larga e bermuda', 'T-shirt ample et bermuda'],
    'Camisa social e bermuda': ['Dress shirt and bermuda shorts', 'Camisa de vestir y bermudas', 'Camicia elegante e bermuda', 'Chemise et bermuda'],
    // guarda-roupa feminino
    'Camiseta e short': ['T-shirt and shorts', 'Camiseta y short', 'Maglietta e pantaloncini', 'T-shirt et short'],
    'Vestido simples': ['Simple dress', 'Vestido sencillo', 'Vestito semplice', 'Robe simple'],
    'Saia e camiseta': ['Skirt and T-shirt', 'Falda y camiseta', 'Gonna e maglietta', 'Jupe et T-shirt'],
    'Moletom e legging': ['Sweatshirt and leggings', 'Sudadera y leggings', 'Felpa e leggings', 'Sweat et legging'],
    'Vestido com barra': ['Dress with trim', 'Vestido con ribete', 'Vestito con bordo', 'Robe à bordure'],
    'Jaqueta e saia': ['Jacket and skirt', 'Chaqueta y falda', 'Giacca e gonna', 'Veste et jupe'],
    'Blusa de manga longa e calça': ['Long-sleeve top and pants', 'Blusa de manga larga y pantalón', 'Top a maniche lunghe e pantaloni', 'Haut à manches longues et pantalon'],
    'Camisa social e saia': ['Dress shirt and skirt', 'Camisa de vestir y falda', 'Camicia elegante e gonna', 'Chemise et jupe'],
    'Polo e short': ['Polo and shorts', 'Polo y short', 'Polo e pantaloncini', 'Polo et short'],
    'Jardineira': ['Overalls', 'Overol', 'Salopette', 'Salopette'],
    'Macacão': ['Jumpsuit', 'Mono', 'Tuta', 'Combinaison'],
    'Vestido de manga longa': ['Long-sleeve dress', 'Vestido de manga larga', 'Vestito a maniche lunghe', 'Robe à manches longues'],
    'Blusa e saia longa': ['Top and long skirt', 'Blusa y falda larga', 'Top e gonna lunga', 'Haut et jupe longue'],
    // computador / LoggedOn
    '{0} respondeu à sua candidatura': ['{0} replied to your application', '{0} respondió a tu solicitud', '{0} ha risposto alla tua candidatura', '{0} a répondu à votre candidature'],
    'Nova aba': ['New tab', 'Nueva pestaña', 'Nuova scheda', 'Nouvel onglet'],
    'Buscar vagas, empresas e pessoas': ['Search jobs, companies and people', 'Buscar empleos, empresas y personas', 'Cerca lavori, aziende e persone', 'Rechercher des offres, des entreprises et des personnes'],
    'Notificações': ['Notifications', 'Notificaciones', 'Notifiche', 'Notifications'],
    'Navegador': ['Browser', 'Navegador', 'Browser', 'Navigateur'],
    'Arquivos': ['Files', 'Archivos', 'File', 'Fichiers'],
    'Carreira': ['Career', 'Carrera', 'Carriera', 'Carrière'],
    'Sintético': ['Turf', 'Sintético', 'Sintetico', 'Synthétique'],
    'Futsal': ['Futsal', 'Fútbol sala', 'Calcio a 5', 'Futsal'],
    'Várzea': ['Amateur', 'Barrio', 'Dilettanti', 'Amateur'],
    'Jogos': ['Games', 'Partidos', 'Partite', 'Matchs'],
    'Vitórias / empates / derrotas': ['Wins / draws / losses', 'Victorias / empates / derrotas', 'Vittorie / pareggi / sconfitte', 'Victoires / nuls / défaites'],
    'Chutes no gol / chutes': ['Shots on target / shots', 'Tiros al arco / tiros', 'Tiri in porta / tiri', 'Tirs cadrés / tirs'],
    'Passes certos': ['Completed passes', 'Pases acertados', 'Passaggi riusciti', 'Passes réussies'],
    'Dribles certos': ['Successful dribbles', 'Regates exitosos', 'Dribbling riusciti', 'Dribbles réussis'],
    'Desarmes': ['Tackles', 'Quites', 'Contrasti vinti', 'Tacles'],
    'Nota média': ['Average rating', 'Nota media', 'Voto medio', 'Note moyenne'],
    'Melhor nota': ['Best rating', 'Mejor nota', 'Voto migliore', 'Meilleure note'],
    'Jogos bons (nota 8+)': ['Good games (rating 8+)', 'Buenos partidos (nota 8+)', 'Partite buone (voto 8+)', 'Bons matchs (note 8+)'],
    'Nenhum jogo aqui ainda.': ['No games here yet.', 'Todavía no hay partidos aquí.', 'Ancora nessuna partita qui.', 'Aucun match ici pour l\'instant.'],
    'Conquistas': ['Achievements', 'Logros', 'Traguardi', 'Palmarès'],
    'Campeão da várzea: {0}x': ['Amateur champion: {0}x', 'Campeón del barrio: {0}x', 'Campione dei dilettanti: {0}x', 'Champion amateur : {0}x'],
    'Você ainda não joga em nenhum time de várzea.': ['You don\'t play for any amateur team yet.', 'Todavía no juegas en ningún equipo de barrio.', 'Non giochi ancora in nessuna squadra di dilettanti.', 'Tu ne joues encore dans aucune équipe amateur.'],
    'encerrado': ['finished', 'terminado', 'concluso', 'terminé'],
    'em andamento': ['in progress', 'en curso', 'in corso', 'en cours'],
    'Time': ['Team', 'Equipo', 'Squadra', 'Équipe'],
    'SG': ['GD', 'DG', 'DR', 'DB'],
    'Artilharia': ['Top scorers', 'Goleadores', 'Marcatori', 'Buteurs'],
    'Campeão: {0}': ['Champion: {0}', 'Campeón: {0}', 'Campione: {0}', 'Champion : {0}'],
    'Jogos': ['Games', 'Juegos', 'Giochi', 'Jeux'],
    'Pesquisar na internet...': ['Search the internet...', 'Buscar en internet...', 'Cerca su internet...', 'Rechercher sur internet...'],
    'Notícias': ['News', 'Noticias', 'Notizie', 'Actualités'],
    'Vídeos': ['Videos', 'Videos', 'Video', 'Vidéos'],
    'Futebol': ['Football', 'Fútbol', 'Calcio', 'Football'],
    'Carregando...': ['Loading...', 'Cargando...', 'Caricamento...', 'Chargement...'],
    'Olá, {0}!': ['Hello, {0}!', '¡Hola, {0}!', 'Ciao, {0}!', 'Bonjour, {0} !'],
    'Você tem 3 notificações novas: empresas responderam às suas candidaturas.': ['You have 3 new notifications: companies replied to your applications.', 'Tienes 3 notificaciones nuevas: las empresas respondieron a tus solicitudes.', 'Hai 3 nuove notifiche: le aziende hanno risposto alle tue candidature.', 'Vous avez 3 nouvelles notifications : des entreprises ont répondu à vos candidatures.'],
    'Ver notificações': ['See notifications', 'Ver notificaciones', 'Vedi le notifiche', 'Voir les notifications'],
    'Suas candidaturas': ['Your applications', 'Tus solicitudes', 'Le tue candidature', 'Vos candidatures'],
    '3 enviadas · 3 respostas': ['3 sent · 3 replies', '3 enviadas · 3 respuestas', '3 inviate · 3 risposte', '3 envoyées · 3 réponses'],
    'escolha UMA vaga para aceitar': ['choose ONE job to accept', 'elige UN empleo para aceptar', 'scegli UN lavoro da accettare', 'choisissez UNE offre à accepter'],
    'Aceitar esta vaga': ['Accept this job', 'Aceptar este empleo', 'Accetta questo lavoro', 'Accepter cette offre'],
    'Aceitar esta vaga?': ['Accept this job?', '¿Aceptar este empleo?', 'Accettare questo lavoro?', 'Accepter cette offre ?'],
    'Você só pode aceitar uma vaga.': ['You can only accept one job.', 'Solo puedes aceptar un empleo.', 'Puoi accettare un solo lavoro.', 'Vous ne pouvez accepter qu\'une seule offre.'],
    'Sim, aceitar': ['Yes, accept', 'Sí, aceptar', 'Sì, accetta', 'Oui, accepter'],
    'Vaga aceita!': ['Job accepted!', '¡Empleo aceptado!', 'Lavoro accettato!', 'Offre acceptée !'],
    'A empresa vai entrar em contato com você.': ['The company will contact you.', 'La empresa se pondrá en contacto contigo.', "L'azienda ti contatterà.", "L'entreprise va vous contacter."],
    'Fechar o computador': ['Close the computer', 'Cerrar la computadora', 'Chiudere il computer', "Fermer l'ordinateur"],
    'Sair do computador': ['Leave the computer', 'Dejar la computadora', 'Lasciare il computer', "Quitter l'ordinateur"],
    'Agora não... tenho muita coisa pra fazer hoje.': ['Not now... I have a lot to do today.', 'Ahora no... tengo mucho que hacer hoy.', 'Ora no... ho un sacco di cose da fare oggi.', 'Pas maintenant... j’ai plein de choses à faire aujourd’hui.'],
    'Agora não... eu preciso ver as candidaturas.': ['Not now... I need to check the applications.', 'Ahora no... necesito ver las solicitudes.', 'Ora no... devo vedere le candidature.', 'Pas maintenant... je dois voir les candidatures.'],
    'Tranquilo': ['Easygoing', 'Tranquilo', 'Tranquillo', 'Tranquille'],
    'Você escolheu um emprego': ['You chose a job', 'Elegiste un empleo', 'Hai scelto un lavoro', 'Vous avez choisi un emploi'],
    // vagas
    'Mercadinho Bom Preço': ['Bom Preço Minimarket', 'Minimercado Bom Preço', 'Minimarket Bom Preço', 'Supérette Bom Preço'],
    'Café da Esquina': ['Corner Café', 'Café de la Esquina', "Caffè all'Angolo", 'Café du Coin'],
    'Pizzaria Forno a Lenha': ['Wood-Fired Oven Pizzeria', 'Pizzería Horno de Leña', 'Pizzeria Forno a Legna', 'Pizzeria au Feu de Bois'],
    // casa / vizinho / banheiro
    'Eu não preciso tomar banho agora.': ['I do not need a shower right now.', 'No necesito bañarme ahora.', 'Non ho bisogno di fare la doccia adesso.', "Je n'ai pas besoin de prendre une douche maintenant."],
    'Antes de sair, eu preciso ver as candidaturas no computador.': ['Before leaving, I need to check the applications on the computer.', 'Antes de salir, necesito ver las solicitudes en la computadora.', 'Prima di uscire, devo vedere le candidature al computer.', "Avant de sortir, je dois voir les candidatures sur l'ordinateur."],
    'Eu não vou sair de pijama... Preciso me trocar.': ['I am not going out in pajamas... I need to change.', 'No voy a salir en pijama... Tengo que cambiarme.', 'Non esco in pigiama... Devo cambiarmi.', 'Je ne sors pas en pyjama... Je dois me changer.'],
    'Nossa... que fome!': ['Wow... I am so hungry!', 'Uf... ¡qué hambre!', 'Accidenti... che fame!', "Oh là là... j'ai trop faim !"],
    'Talvez eu devesse dar uma volta pela cidadezinha e ver o que encontro por aí.': ['Maybe I should take a walk around the little town and see what I find.', 'Quizás debería dar una vuelta por el pueblito y ver qué encuentro.', 'Forse dovrei fare un giro per il paesino e vedere cosa trovo.', 'Je devrais peut-être faire un tour dans la petite ville et voir ce que je trouve.'],
    'O que você vai fazer?': ['What are you going to do?', '¿Qué vas a hacer?', 'Cosa farai?', 'Que vas-tu faire ?'],
    'Pedir um cigarro': ['Ask for a cigarette', 'Pedir un cigarrillo', 'Chiedere una sigaretta', 'Demander une cigarette'],
    'Pedir para ir fumar em outro lugar': ['Ask him to smoke somewhere else', 'Pedirle que fume en otro lugar', 'Chiedergli di fumare altrove', 'Lui demander de fumer ailleurs'],
    'Perguntar sobre um lugar para comer': ['Ask about a place to eat', 'Preguntar por un lugar para comer', 'Chiedere di un posto dove mangiare', 'Demander où manger'],
    'Deixar para lá': ['Never mind', 'Dejarlo así', 'Lasciar perdere', 'Laisser tomber'],
    'Moço, você me dá um cigarro?': ['Mister, can you give me a cigarette?', 'Señor, ¿me da un cigarrillo?', 'Signore, mi dà una sigaretta?', 'Monsieur, vous me donnez une cigarette ?'],
    'Cigarro?! Você é de menor, nem devia pensar nisso!': ['A cigarette?! You are underage, you should not even think about it!', '¡¿Un cigarrillo?! ¡Eres menor de edad, ni deberías pensarlo!', 'Una sigaretta?! Sei minorenne, non dovresti nemmeno pensarci!', 'Une cigarette ?! Tu es mineur, tu ne devrais même pas y penser !'],
    'Eu mesmo odeio esse vício... ele vicia demais. Lembre-se disso quando for mais velho.': ['I hate this habit myself... it is so addictive. Remember that when you are older.', 'Yo mismo odio este vicio... engancha demasiado. Acuérdate de esto cuando seas mayor.', "Io stesso odio questo vizio... crea troppa dipendenza. Ricordatelo quando sarai più grande.", "Moi-même, je déteste ce vice... il rend trop dépendant. Souviens-toi de ça quand tu seras plus grand."],
    'Moço, dá para fumar em outro lugar? A fumaça fica subindo pela escada...': ['Mister, could you smoke somewhere else? The smoke keeps going up the stairs...', 'Señor, ¿podría fumar en otro lugar? El humo sube por la escalera...', 'Signore, potrebbe fumare altrove? Il fumo sale per le scale...', "Monsieur, vous pourriez fumer ailleurs ? La fumée monte dans l'escalier..."],
    'Tsc... eu não posso nem fumar em paz nesse prédio?!': ['Tsk... can I not even smoke in peace in this building?!', 'Tsk... ¡¿ni siquiera puedo fumar en paz en este edificio?!', 'Tsk... non posso nemmeno fumare in pace in questo palazzo?!', "Tss... je ne peux même pas fumer en paix dans cet immeuble ?!"],
    'Que saco! Dá licença, vou fumar lá dentro!': ['What a pain! Excuse me, I will smoke inside!', '¡Qué fastidio! Con permiso, ¡voy a fumar adentro!', 'Che seccatura! Permesso, vado a fumare dentro!', "Quelle barbe ! Excusez-moi, je vais fumer à l'intérieur !"],
    'Eita... ele ficou bravo.': ['Whoa... he got angry.', 'Vaya... se enojó.', 'Accidenti... si è arrabbiato.', 'Ouh là... il s\'est fâché.'],
    'Moço, você sabe onde tem um lugar para comer por aqui?': ['Mister, do you know where there is a place to eat around here?', 'Señor, ¿sabe dónde hay un lugar para comer por aquí?', 'Signore, sa dove si può mangiare qui vicino?', "Monsieur, vous savez où on peut manger par ici ?"],
    'Hm? Ah, vai na lanchonete do seu Valdemar, é pertinho daqui.': ["Hm? Ah, go to Mr. Valdemar's snack bar, it is very close.", 'Mm? Ah, ve a la lonchería de don Valdemar, está muy cerca.', 'Hm? Ah, vai al chiosco di Valdemar, è vicinissimo.', "Hm ? Ah, va au snack de monsieur Valdemar, c'est tout près."],
    'O podrão de lá é divino!': ['The "podrão" there is divine!', '¡El "podrão" de allí es divino!', 'Il "podrão" di lì è divino!', 'Le « podrão » de là-bas est divin !'],
    'Podrão? Vou lá conferir. Valeu!': ['"Podrão"? I will go check it out. Thanks!', '¿"Podrão"? Voy a probarlo. ¡Gracias!', '"Podrão"? Vado a vedere. Grazie!', '« Podrão » ? Je vais voir ça. Merci !'],
    'Continua...': ['To be continued...', 'Continuará...', 'Continua...', 'À suivre...'],
  };
  Object.assign(TRAD_F2, {
    // o encontro no quarto e a manhã seguinte
    'Hahahaha! Você ainda manda bem!': ['Hahahaha! You’ve still got it!', '¡Jajajaja! ¡Todavía lo haces bien!', 'Ahahahah! Sei ancora bravissima!', 'Hahahaha ! Tu assures toujours !'],
    'Que noite boa ontem...': ['What a great night last night...', 'Qué buena noche la de ayer...', 'Che bella serata ieri...', 'Quelle belle soirée hier...'],
    'Te liberei do serviço e você ainda pede demissão logo em seguida? É cuspir no prato que comeu mesmo...': ['I gave you the night off and right after you quit? That’s really biting the hand that feeds you...', '¿Te di libre y enseguida renuncias? Eso es escupir en el plato en que comiste...', 'Ti ho dato la serata libera e subito dopo ti licenzi? È proprio sputare nel piatto in cui hai mangiato...', 'Je t’ai libéré et juste après tu démissionnes ? C’est vraiment cracher dans la soupe...'],
    'Me desculpa, seu Mário... Mas eu precisava ajudar quem eu gosto.': ['I’m sorry, Mr. Mário... But I had to help someone I care about.', 'Perdón, don Mário... Pero tenía que ayudar a quien quiero.', 'Mi scusi, signor Mário... Ma dovevo aiutare chi mi sta a cuore.', 'Désolé, M. Mário... Mais je devais aider quelqu’un que j’aime.'],
    'Hunf... Boa sorte lá.': ['Hmph... Good luck there.', 'Hmpf... Suerte allá.', 'Mpf... Buona fortuna.', 'Pff... Bonne chance là-bas.'],
    'Poxa, tem certeza?': ['Oh no, are you sure?', 'Vaya, ¿estás seguro?', 'Accidenti, sei sicuro?', 'Mince, tu es sûr ?'],
    'Tenho sim': ['Yes, I am', 'Sí, lo estoy', 'Sì, lo sono', 'Oui, j’en suis sûr'],
    'É uma pena ouvir isso, mas tudo bem! Sucesso no novo trabalho': ['Sorry to hear that, but that’s okay! Good luck at your new job', 'Qué pena oír eso, ¡pero está bien! Éxito en el nuevo trabajo', 'Mi dispiace sentirlo, ma va bene! In bocca al lupo per il nuovo lavoro', 'Dommage, mais pas de souci ! Bonne chance dans ton nouveau travail'],
    'Hoje começa o trabalho novo na cafeteria!': ['Today my new job at the café starts!', '¡Hoy empieza el trabajo nuevo en la cafetería!', 'Oggi comincia il nuovo lavoro al bar!', 'Aujourd’hui je commence mon nouveau travail au café !'],
    'Trabalho': ['Work', 'Trabajo', 'Lavoro', 'Travail'],
  });
  Object.assign(TRAD_F2, {                                              // quem não conhecia a Lúcia da escola · a grosseria com o vizinho
    'Hahahaha! Você manda muito bem!': ['Hahahaha! You’re really good!', '¡Jajajaja! ¡Eres muy buena!', 'Ahahahah! Sei bravissima!', 'Hahahaha ! Tu te débrouilles super bien !'],
    'Reclamar da fumaça dele': ['Complain about his smoke', 'Quejarse de su humo', 'Lamentarsi del suo fumo', 'Se plaindre de sa fumée'],
    'Que fedor, hein, tio. Vai fumar na sua casa.': ['What a stink, old man. Go smoke in your own place.', 'Qué peste, ¿eh, señor? Vaya a fumar a su casa.', 'Che puzza, eh, signore. Vada a fumare a casa sua.', 'Quelle odeur, hein, monsieur. Allez fumer chez vous.'],
    'Ô moleque abusado! Respeita os mais velhos!': ['Hey, you cheeky brat! Respect your elders!', '¡Oye, mocoso atrevido! ¡Respeta a los mayores!', 'Ehi, ragazzino sfacciato! Rispetta i più grandi!', 'Hé, petit insolent ! Respecte tes aînés !'],
    'Ô menina abusada! Respeita os mais velhos!': ['Hey, you cheeky girl! Respect your elders!', '¡Oye, niña atrevida! ¡Respeta a los mayores!', 'Ehi, ragazzina sfacciata! Rispetta i più grandi!', 'Hé, petite insolente ! Respecte tes aînés !'],
  });
  Object.assign(TRAD_F2, {   // (8.0.39) o anúncio da cama: pular para o dia do jogo do Brasileirão B
    'Próximo jogo: {0}, contra o {1}. Dias pulados: {2}.': ['Next match: {0}, against {1}. Days skipped: {2}.', 'Próximo partido: {0}, contra {1}. Días saltados: {2}.', 'Prossima partita: {0}, contro {1}. Giorni saltati: {2}.', 'Prochain match : {0}, contre {1}. Jours sautés : {2}.'],
    'Dormir normalmente': ['Sleep normally', 'Dormir normalmente', 'Dormire normalmente', 'Dormir normalement'],
    'Anúncio de 30 s: acordar no dia do jogo (comeu e dormiu bem)': ['30 s ad: wake up on match day (ate and slept well)', 'Anuncio de 30 s: despertar el día del partido (comió y durmió bien)', 'Pubblicità di 30 s: svegliarsi il giorno della partita (mangiato e dormito bene)', 'Pub de 30 s : se réveiller le jour du match (bien mangé et bien dormi)'],
    'Anúncio de 1 min: também treinou (sobe só a confiança do técnico)': ['1 min ad: also trained (only the coach’s confidence goes up)', 'Anuncio de 1 min: también entrenó (solo sube la confianza del técnico)', 'Pubblicità di 1 min: anche allenato (sale solo la fiducia dell’allenatore)', 'Pub de 1 min : entraîné aussi (seule la confiance du coach monte)'],
    'Ir para o dia do jogo': ['Go to match day', 'Ir al día del partido', 'Vai al giorno della partita', 'Aller au jour du match'],
    'Assista até o fim para pular para o dia da partida.': ['Watch to the end to skip to match day.', 'Mira hasta el final para saltar al día del partido.', 'Guarda fino alla fine per saltare al giorno della partita.', 'Regarde jusqu’au bout pour passer au jour du match.'],
    'Pronto! Indo para o dia do jogo.': ['Done! Heading to match day.', '¡Listo! Vamos al día del partido.', 'Fatto! Si va al giorno della partita.', 'C’est bon ! En route pour le jour du match.'],
    'Nenhum anúncio disponível agora. Vou tentar de novo daqui a pouco.': ['No ad available right now. I’ll try again in a bit.', 'No hay anuncios disponibles ahora. Lo intento de nuevo en un rato.', 'Nessuna pubblicità disponibile ora. Riprovo tra poco.', 'Aucune pub disponible pour l’instant. Je réessaie dans un moment.'],
    'Bom dia! Hoje é dia de jogo contra o {0}.': ['Good morning! Today is match day against {0}.', '¡Buenos días! Hoy hay partido contra {0}.', 'Buongiorno! Oggi si gioca contro {0}.', 'Bonjour ! Aujourd’hui, c’est jour de match contre {0}.'],
    'Dias pulados: {0}, comendo bem e dormindo cedo, sem treino. Confiança do técnico: {1}.': ['Days skipped: {0}, eating well and sleeping early, without training. Coach’s confidence: {1}.', 'Días saltados: {0}, comiendo bien y durmiendo temprano, sin entrenamiento. Confianza del técnico: {1}.', 'Giorni saltati: {0}, mangiando bene e dormendo presto, senza allenamento. Fiducia dell’allenatore: {1}.', 'Jours sautés : {0}, en mangeant bien et en dormant tôt, sans entraînement. Confiance du coach : {1}.'],
    'Dias pulados: {0}, com treino, comida saudável e sono em dia. Confiança do técnico: {1}.': ['Days skipped: {0}, with training, healthy food and sleep in order. Coach’s confidence: {1}.', 'Días saltados: {0}, con entrenamiento, comida sana y sueño al día. Confianza del técnico: {1}.', 'Giorni saltati: {0}, con allenamento, cibo sano e sonno in regola. Fiducia dell’allenatore: {1}.', 'Jours sautés : {0}, avec entraînement, repas sains et sommeil en ordre. Confiance du coach : {1}.'],
  });
  Object.assign(TRAD_F2, {   // a carta da peneira (serieb.js)
    "Vamos lá, vamos ver isso...": ["Here we go, let's see this...", "Vamos allá, a ver esto...", "Vediamo un po'...", "Allez, voyons ça..."],
    "Vai dar certo, amor. Eu confio.": ["It's going to work out, love. I believe in you.", "Va a salir bien, amor. Yo confío.", "Andrà bene, amore. Io ci credo.", "Ça va marcher, mon amour. J'ai confiance."],
    "Hmm... a carta veio sem as propostas.": ["Hmm... the letter came without the offers.", "Hmm... la carta vino sin las propuestas.", "Hmm... la lettera è arrivata senza le offerte.", "Hmm... la lettre est arrivée sans les offres."],
    "Mas... isso significa que eu vou ter que sair do trabalho?! Eu não posso deixar você sozinha.": ["But... does that mean I'll have to quit my job?! I can't leave you on your own.", "Pero... ¿¡eso significa que voy a tener que dejar el trabajo!? No puedo dejarte sola.", "Ma... vuol dire che dovrò lasciare il lavoro?! Non posso lasciarti da sola.", "Mais... ça veut dire que je vais devoir quitter le travail ?! Je ne peux pas te laisser seule."],
    "Nem pense em recusar isso por causa de mim. É o seu sonho! Vai dar tudo certo no meu trabalho.": ["Don't you dare turn this down because of me. It's your dream! Everything will be fine at work.", "Ni se te ocurra rechazarlo por mí. ¡Es tu sueño! Todo va a ir bien en mi trabajo.", "Non pensare nemmeno di rifiutare per colpa mia. È il tuo sogno! Al lavoro andrà tutto bene.", "N'essaie même pas de refuser à cause de moi. C'est ton rêve ! Tout va bien se passer au travail."],
    "Obrigado, amor. De verdade.": ["Thank you, love. Really.", "Gracias, amor. De verdad.", "Grazie, amore. Davvero.", "Merci, mon amour. Vraiment."],
    "Obrigada, amor. De verdade.": ["Thank you, love. Really.", "Gracias, amor. De verdad.", "Grazie, amore. Davvero.", "Merci, mon amour. Vraiment."],
    "Eu sabia! Estou muito orgulhosa de você.": ["I knew it! I'm so proud of you.", "¡Lo sabía! Estoy muy orgullosa de ti.", "Lo sapevo! Sono orgogliosissima di te.", "Je le savais ! Je suis trop fière de toi."],
    "Obrigado por estar sempre do meu lado.": ["Thank you for always being by my side.", "Gracias por estar siempre a mi lado.", "Grazie di essere sempre al mio fianco.", "Merci d'être toujours à mes côtés."],
    "Obrigada por estar sempre do meu lado.": ["Thank you for always being by my side.", "Gracias por estar siempre a mi lado.", "Grazie di essere sempre al mio fianco.", "Merci d'être toujours à mes côtés."],
    "Uma nova jornada vai começar agora.": ["A new journey begins now.", "Ahora empieza un nuevo camino.", "Adesso comincia un nuovo viaggio.", "Une nouvelle aventure commence maintenant."],
    "Missão: o primeiro jogo é na {0} (dia {1}) às {2}. O ônibus do clube passa no ponto da avenida 1h30 antes.": ["Mission: the first game is on {0} (day {1}) at {2}. The club bus stops at the avenue bus stop 1h30 before.", "Misión: el primer partido es el {0} (día {1}) a las {2}. El autobús del club pasa por la parada de la avenida 1h30 antes.", "Missione: la prima partita è {0} (giorno {1}) alle {2}. Il pullman del club passa alla fermata del viale 1h30 prima.", "Mission : le premier match est {0} (jour {1}) à {2}. Le bus du club passe à l'arrêt de l'avenue 1h30 avant."],
    "Brasileirão B": ["Brasileirão B", "Brasileirão B", "Brasileirão B", "Brasileirão B"],
    "Jogador profissional": ["Professional player", "Jugador profesional", "Giocatore professionista", "Joueur professionnel"],
    "Clube do Brasileirão B": ["Brasileirão B club", "Club del Brasileirão B", "Club del Brasileirão B", "Club du Brasileirão B"],
  });
  for (const k of Object.keys(TRAD_F2)) if (!I18N[k]) I18N[k] = TRAD_F2[k];
  // (7.6.0) os textos novos (en, es, it, fr)
  const TRAD_760 = {
    "Nossa, já são {0}h da manhã... não aguento mais de sono.": ["Wow, it’s already {0} in the morning... I can’t keep my eyes open.", "Vaya, ya son las {0} de la mañana... me muero de sueño.", "Accidenti, sono già le {0} del mattino... non ce la faccio più dal sonno.", "Ouah, il est déjà {0} h du matin... je tombe de sommeil."],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD_760)) if (!I18N[k]) I18N[k] = TRAD_760[k];
  if (typeof FEM_PT !== 'undefined') Object.assign(FEM_PT, {"Obrigado, amor. De verdade.": "Obrigada, amor. De verdade.", "Obrigado por estar sempre do meu lado.": "Obrigada por estar sempre do meu lado."});
  // Variantes FEMININAS (it/fr; null = igual): só as falas do jogador ou ditas a ele que mudam de gênero nesses idiomas.
  const TRAD_F2_F = {
    'Eu não cheguei onde eu estou só por causa dessa partida...': [null, null, 'Non sono arrivata dove sono solo per quella partita...', "Je ne suis pas arrivée là où j'en suis seulement à cause de ce match..."],
    'Quando eu tinha {0} anos, eu já precisava ser independente...': [null, null, null, "Quand j'avais {0} ans, je devais déjà être indépendante..."],
    'Cigarro?! Você é de menor, nem devia pensar nisso!': [null, null, null, 'Une cigarette ?! Tu es mineure, tu ne devrais même pas y penser !'],
    'Eu mesmo odeio esse vício... ele vicia demais. Lembre-se disso quando for mais velho.': [null, null, null, "Moi-même, je déteste ce vice... il rend trop dépendant. Souviens-toi de ça quand tu seras plus grande."],
  };
  // T com variante feminina (só quando o personagem é feminino e o idioma não é o português).
  const Tj = (chave) => {
    if (PERSONAGEM.genero === 'F' && Idioma.atual !== 'pt') { const x = TRAD_F2_F[chave]; const v = x && x[_IDX[Idioma.atual]]; if (v) return v; }
    return T(chave);
  };
  const Tjf = (chave, ...a) => Tj(chave).replace(/\{(\d+)\}/g, (m, n) => (a[n] != null ? a[n] : m));
  const vozJog = () => (typeof PERSONAGEM.voz === 'number' ? PERSONAGEM.voz : 2);

  function gravarSlot(d) {                                       // espaço do CARREGAR: reaproveita o autosave desta história, senão o primeiro vazio, senão o mais antigo
    const F = window.FutebolJS; if (!F || !F.salvarJogo || !F.listarSaves) return;
    const slot = (F.slotHistoria && F.slotHistoria()) || F.espacoPara((API.historia.ler('cidade') || {}).modoCarreira ? 'carreira' : 'historia');   // (8.3.0) o espaço escolhido no menu; sem ele, um dos 5 do mesmo modo
    const per = JSON.parse(JSON.stringify(PERSONAGEM)); delete per.historia;
    const car = !!((API.historia.ler('cidade') || {}).modoCarreira);   // (8.0.59) o modo carreira também usa o apartamento
    F.salvarJogo(slot, { nome: nomeJog(), resumo: car ? T('Modo carreira · Em casa') : Tf('Modo história · Fase 2 · {0}', T(NOME_PONTO[d.ponto] || d.ponto)), fase: 'fase2', ponto: d.ponto, autosave: true, historia: API.historia.tudo(), personagem: per, versao: API.versao });
  }
  function gravar(ponto) {
    const d = S.dados; d.ponto = ponto;
    try { API.historia.gravar('fase2', JSON.parse(JSON.stringify(d))); } catch (e) { console.warn('[Fase 2] save da história:', e); }
    try { gravarSlot(d); } catch (e) { console.warn('[Fase 2] save do CARREGAR:', e); }
  }

  // ------------------------------------------------------------------ mundo, luz e câmera
  function prepararMundo() {
    const M = S.mundo = { bg: scene.background, fogN: scene.fog ? scene.fog.near : 0, fogF: scene.fog ? scene.fog.far : 0, vis: [], luz: [], gancho: GANCHO_RENDER };
    scene.background = new THREE.Color(0x000000);
    if (scene.fog) { scene.fog.near = 1e5; scene.fog.far = 2e5; }
    for (const c of scene.children) { if (c.isLight) M.luz.push([c, c.intensity]); else { M.vis.push([c, c.visible]); c.visible = false; } }
  }
  function restaurarMundo() {
    const M = S.mundo; if (!M) return;
    scene.background = M.bg; if (scene.fog) { scene.fog.near = M.fogN; scene.fog.far = M.fogF; }
    for (const [c, v] of M.vis) c.visible = v;
    for (const [l, i] of M.luz) l.intensity = i;
  }
  function brilho(k) {                                           // k: 1 = luz acesa · perto de 0 = quarto no escuro
    S.k = k; for (const [l, i] of S.mundo.luz) l.intensity = i * k;
    for (const m of (S.quarto.mats || [])) m.color.copy(m.userData.c0).multiplyScalar(k);
    if (S.quarto.tela) S.quarto.tela.material.color.setHex(k > 0.5 ? 0x6fb4ff : 0x0b0f16);
  }
  const esconderBola = () => { try { ball.mesh.visible = ball.shadow.visible = false; userRing.visible = false; targetRing.visible = false; dribbleRing.visible = false; aimArrow.visible = false; } catch (e) { /* sem bola */ } };
  function camAlvo() {
    if (S.camEspecial) return S.camEspecial;
    if (S.lugar === 'quarto') return Q_CAM; if (S.lugar === 'banheiro') return B_CAM;
    return camEscada(S.jog);
  }
  function atualizarMapa() {
    const C = S.cam; let fx = C.tx - C.px, fz = C.tz - C.pz; const d = Math.hypot(fx, fz) || 1; S.mapa = { fx: fx / d, fz: fz / d };
  }
  function entrada() {
    const j = UI.joy, t = UI.teclas; let ix = j.x, iy = j.y;
    if (t.ArrowLeft || t.KeyA) ix -= 1; if (t.ArrowRight || t.KeyD) ix += 1; if (t.ArrowUp || t.KeyW) iy -= 1; if (t.ArrowDown || t.KeyS) iy += 1;
    const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    return { ix, iy, m: Math.min(1, m) };
  }
  function livre(x, z, A) {
    if (S.lugar === 'quarto') {
      if (x < -Q.W / 2 + 0.3 || x > Q.W / 2 - 0.3 || z < -Q.D / 2 + 0.35 || z > 2.4) return false;
      for (const r of Q_RETS) if (dentro(x, z, r, 0.22)) return false;
      return true;
    }
    if (S.lugar === 'banheiro') {
      if (x < -1.9 || x > 1.9 || z < -1.95 || z > 2.0) return false;
      for (const r of B_RETS) if (dentro(x, z, r, 0.22)) return false;
      return true;
    }
    const m = Math.max(Math.abs(x), Math.abs(z)); if (m < IN + 0.32 || m > OUT - 0.32) return false;
    const z1 = zonaEsc(A.x, A.z), z2 = zonaEsc(x, z);
    if (z1 === 'NW' && z2 === 'W' && A.y > 2.8) return false;                 // no andar de cima, o canto NW não desce direto para o lance W (é o vão)
    if (z1 === 'NW' && z2 === 'N' && A.y <= 2.8) return false;                // no térreo, o lance N é parede (armário de medidores)
    if (z2 === 'NW' && A.y > 2.8 && z > -IN - 0.4) return false;                // o corrimão do patamar de cima (em z = -IN - 0,06): o corpo não entra nele
    if (z2 === 'NW' && A.y <= 2.8 && x > -IN - 0.42) return false;              // a mureta do saguão (em x = -IN)
    if (S.viz && !S.viz.oculto && Math.hypot(x - S.viz.x, z - S.viz.z) < 0.55 && Math.hypot(A.x - S.viz.x, A.z - S.viz.z) >= 0.55) return false;
    return true;
  }
  function mover(dt) {
    const J = S.jog, e = entrada();
    if (e.m < 0.12) { atualizarMapa(); J.livreAndando = false; J.correndo = false; return; }
    const M = S.mapa || { fx: 0, fz: -1 };
    // na escada dá para CORRER (direcional na borda ou Shift), como na cidade
    const tc = UI.teclas, corre = S.lugar === 'escada' && (tc.ShiftLeft || tc.ShiftRight || (UI.joy.id != null && e.m >= 0.95));
    const vb = corre ? 4.4 : 2.15, dx = M.fx * -e.iy - M.fz * e.ix, dz = M.fz * -e.iy + M.fx * e.ix, sp = vb * dt;
    let moveu = false;
    if (livre(J.x + dx * sp, J.z, J)) { J.x += dx * sp; moveu = true; }
    if (livre(J.x, J.z + dz * sp, J)) { J.z += dz * sp; moveu = true; }
    J.livreAndando = moveu; J.correndo = moveu && corre; J.vel = corre ? 4.4 : 2.15 * Math.max(0.5, e.m);
    const d = Math.hypot(dx, dz) || 1; J.yawAlvo = Math.atan2(-dz, dx); S.face = { x: dx / d, z: dz / d };
  }

  // ------------------------------------------------------------------ interações
  function alvos() {
    const L = S.lugar, D = S.dados, J = S.jog, v = [];
    if (L === 'quarto') {
      if (S.escuro) return [{ id: 'luz', x: Q.luz.spot[0], z: Q.luz.spot[1], r: 1.25, alt: 1.9, txt: T('Interruptor'), fn: ligarLuz }];
      v.push({ id: 'guarda', x: Q.guarda.spot[0], z: Q.guarda.spot[1], r: 1.0, alt: 2.5, txt: T('Guarda-roupa'), fn: abrirGuardaRoupa });
      v.push({ id: 'pc', x: 2.4, z: -1.15, r: 0.95, alt: 1.9, txt: T('Computador'), fn: usarPc });
      if (S.volta) v.push({ id: 'cama', x: -1.95, z: -1.5, r: 0.95, alt: 1.3, txt: T('Dormir'), fn: dormir });       // depois que saiu para a cidade: dá para dormir (acorda às 6h)
      v.push({ id: 'banh', x: Q.pBanheiro.spot[0], z: Q.pBanheiro.spot[1], r: 0.9, alt: 2.5, txt: T('Banheiro'), fn: irBanheiro });
      if (S.bicho) { const b = S.bicho.alvo(); if (b) v.push(b); }     // (8.6.0) o bicho adotado na veterinária (adocao.js)
      v.push({ id: 'saida', x: Q.pSaida.spot[0], z: Q.pSaida.spot[1], r: 0.9, alt: 2.5, txt: T('Sair do quarto'), fn: sairQuarto });
    } else if (L === 'banheiro') {
      v.push({ id: 'vaso', x: B.vaso.spot[0], z: B.vaso.spot[1], r: 0.95, alt: 1.5, txt: T('Vaso sanitário'), fn: usarVaso });
      v.push({ id: 'pia', x: B.pia.spot[0], z: B.pia.spot[1], r: 0.9, alt: 1.5, txt: T('Pia'), fn: usarPia });
      v.push({ id: 'chuveiro', x: B.chuveiro.spot[0], z: B.chuveiro.spot[1], r: 0.95, alt: 2.4, txt: T('Chuveiro'), fn: usarChuveiro });
      v.push({ id: 'porta', x: B.porta.spot[0], z: B.porta.spot[1], r: 0.85, alt: 2.5, txt: T('Voltar ao quarto'), fn: voltarDoBanheiro });
    } else {
      if (S.viz && !S.viz.oculto) v.push({ id: 'viz', x: S.viz.x, z: S.viz.z, r: 1.55, alt: 2.5, txt: nomeViz() === T('Vizinho') ? T('Conversar com o vizinho') : T('Falar com o Seu Alcimar'), fn: conversarViz });
      if (J.y > 5) v.push({ id: 'minha', x: -4.35, z: -MID, r: 0.9, alt: 2.6, txt: T('Entrar no apartamento'), fn: voltarAoQuarto });
      if (J.y < 1 && zonaEsc(J.x, J.z) === 'NW') v.push({ id: 'rua', x: -MID, z: -4.3, r: 1.2, alt: 2.7, txt: T('Sair do prédio'), fn: sairDoPredio });
    }
    return v;
  }
  function alvoAtual() {
    if (!S || S.modo !== 'livre') return null;
    const J = S.jog; let best = null, bs = 1e9;
    for (const a of alvos()) { const d = Math.hypot(a.x - J.x, a.z - J.z); if (d > a.r) continue; const s = d - 0.4 * ((a.x - J.x) * S.face.x + (a.z - J.z) * S.face.z) / (d || 1); if (s < bs) { bs = s; best = a; } }
    return best;
  }
  async function interagir() {
    if (performance.now() < (S.bloq || 0)) return;
    const a = alvoAtual(); if (!a) return;
    somClique(); S.modo = 'cena'; UI.ctl.hidden = true; aviso('');
    S.jog.livreAndando = false;    // idem cidade.js: não travar a animação de andar se a cena começou enquanto ele andava
    try { await a.fn(a); } catch (e) { console.error(e); }
    if (S && S.ativo && !S.fimDaFase && S.modo === 'cena') liberar();
  }
  function liberar() { S.modo = 'livre'; UI.ctl.hidden = false; S.bloq = performance.now() + 350; S.jog.pose = 'pe'; S.jog.rota = null; S.camEspecial = null; }

  // ------------------------------------------------------------------ cena: falas e movimentos
  const olhar = (A, x, z) => { A.yawAlvo = Math.atan2(-(z - A.z), x - A.x); };
  const andar = (A, pts, vel) => new Promise((ok) => { A.vel = vel || 1.9; A.rota = pts.map((p) => ({ x: p[0] != null ? p[0] : p.x, z: p[1] != null ? p[1] : p.z })); A.rotaRes = ok; });
  async function fala(quem, texto) {
    if (quem === 'lucia') return falaLucia(texto);
    const A = quem === 'jog' ? S.jog : quem === 'viz' ? S.viz : null;
    if (A) A.fala = true;
    await Dialogo.mostrar([texto], { nome: quem === 'jog' ? nomeJog() : quem === 'viz' ? nomeViz() : '', voz: quem === 'viz' ? 4 : vozJog(), manter: true });
    if (A) A.fala = false;
  }
  async function dizer(...ls) { for (const [q, t] of ls) await fala(q, t); Dialogo.esconder(); }
  function mudarLugar(l, x, z, yaw, y) {
    S.lugar = l; S.palco.position.x = OX + OFFS[l];
    S.quarto.g.visible = l === 'quarto'; S.banh.g.visible = l === 'banheiro'; S.esc.g.visible = l === 'escada';
    const J = S.jog; J.x = x; J.z = z; J.rota = null; J.yaw = J.yawAlvo = yaw; J.pose = 'pe'; J.ySnap = true; J.y = y || 0;
    if (camera.fov !== (l === 'escada' ? 64 : 52)) { camera.fov = l === 'escada' ? 64 : 52; camera.updateProjectionMatrix(); }
    S.altura = l === 'escada' ? alturaEsc : () => 0; S.camSnap = true; S.camEspecial = null; S.mapa = null;
    if (S.viz) { S.viz.oculto = l !== 'escada' || S.viz.sumiu; if (S.viz.blob) S.viz.blob.visible = !S.viz.oculto; }
    brilho(l === 'quarto' && S.escuro ? 0.1 : 1);
  }
  async function trocarLugar(l, x, z, yaw, y) { await preto(true, 450); mudarLugar(l, x, z, yaw, y); await esperar(120); await preto(false, 450); }

  // ----- acender a luz
  async function ligarLuz() {
    const J = S.jog;
    await andar(J, [[Q.luz.spot[0], Q.luz.spot[1]]], 1.9); J.yawAlvo = Math.PI / 2; await esperar(250);
    J.pose = 'liga'; await esperar(450);
    somClique(); S.escuro = false; S.dados.luz = true;
    for (const k of [0.5, 0.1, 0.8, 0.4]) { brilho(k); await esperar(70); }
    S.brilhoAlvo = 1; brilho(1); await esperar(500);
    J.pose = 'pe'; olhar(J, 2.4, -2.5);
    Musica.tocar('jazz');
    missao(T('Missão: veja o computador.'));
    await dizer(['jog', T('Eu preciso ver se alguém respondeu as minhas candidaturas de emprego no LoggedOn')]);
  }

  // ----- guarda-roupa
  function abrirGuardaRoupa() {
    return new Promise(async (fim) => {
      const J = S.jog, lista = ROUPAS[S.fem ? 'F' : 'M'], R0 = S.dados.roupa;
      await andar(J, [[Q.guarda.spot[0], -0.95]], 2.3); J.yawAlvo = -Math.PI / 2; await esperar(250);
      S.camEspecial = [0.85, 1.25, 2.5, 0.85, 1.0, -1.0]; S.modo = 'roupa'; UI.ctl.hidden = true; aviso('');
      let idx = R0 ? R0.id : -1, cores = R0 ? c4(R0.cores) : c4(PIJAMA[S.fem ? 'F' : 'M'].c);
      const nomeDe = (i) => (i < 0 ? PIJAMA[S.fem ? 'F' : 'M'].n : lista[i].n);
      const rot = [T('Cor principal'), T('Cor secundária'), T('Cor dos detalhes'), T('Cor da estampa')], dica = [T('blusa, camiseta ou vestido'), T('calça, short ou saia'), T('gola, barra, listras'), T('desenho, padrão ou escudo')];
      const minhas = new Set(S.dados.roupasLoja || []), mostra = (i) => !lista[i].loja || minhas.has(lista[i].n) || i === idx;   // (7.1.12) as da loja só depois de compradas
      const aplicar = () => { const R = idx < 0 ? PIJAMA[S.fem ? 'F' : 'M'] : lista[idx]; vestirRoupa(J, R, cores); S.dados.roupa = { id: idx, cores: cores.slice() }; };
      let aba = 'roupa';
      const render = (manterScroll) => {
        const corpoAntes = UI.roupa.querySelector('.rCorpo'), scrollAntes = manterScroll && corpoAntes ? corpoAntes.scrollTop : 0;   // o innerHTML abaixo recria a lista do zero; sem guardar e devolver o scroll, cada clique voltava pro topo
        const bt = [-1].concat(lista.map((_, i) => i).filter(mostra)).map((i) => '<button type="button" class="pxBtn' + (i === idx ? ' on' : '') + '" data-r="' + i + '">' + esc(T(nomeDe(i))) + '</button>').join('');
        const sw = (n) => '<p class="rSec">' + esc(rot[n]) + ' <small>(' + esc(dica[n]) + ')</small></p><div class="rCores">' + PAL.map((h) => '<button type="button" class="rCor' + (cores[n].toLowerCase() === h ? ' on' : '') + '" data-c="' + n + '" data-v="' + h + '" style="background:' + h + '" aria-label="' + h + '"></button>').join('') + '</div>';
        const corpo = aba === 'roupa' ? '<div class="rGrade">' + bt + '</div>' : sw(0) + sw(1) + sw(2) + sw(3);
        UI.roupa.innerHTML = '<p class="rTit">' + esc(T('Guarda-roupa')) + '</p><div class="rAbas"><button type="button" class="pxBtn' + (aba === 'roupa' ? ' on' : '') + '" data-aba="roupa">' + esc(T('Roupa')) + '</button><button type="button" class="pxBtn' + (aba === 'cores' ? ' on' : '') + '" data-aba="cores">' + esc(T('Cores')) + '</button></div><div class="rCorpo">' + corpo + '</div><div class="rFim"><button type="button" class="pxBtn pxPrim" data-fim="1">' + esc(T('Pronto')) + '</button></div>';
        const corpoDepois = UI.roupa.querySelector('.rCorpo'); if (corpoDepois) corpoDepois.scrollTop = scrollAntes;
      };
      UI.roupa.hidden = false; render(false);
      UI.roupa.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return; somClique();
        if (b.dataset.aba) { aba = b.dataset.aba; render(false); return; }          // troca de aba: conteúdo é outro, volta pro topo mesmo
        if (b.dataset.fim) { UI.roupa.hidden = true; UI.roupa.onclick = null; S.camEspecial = null; S.modo = 'cena'; fim(); return; }
        if (b.dataset.r != null) { idx = Number(b.dataset.r); cores = c4((idx < 0 ? PIJAMA[S.fem ? 'F' : 'M'] : lista[idx]).c); }
        else if (b.dataset.c != null) cores[Number(b.dataset.c)] = b.dataset.v;
        aplicar(); render(true);                                                   // escolheu roupa/cor na mesma aba: mantém o scroll onde estava
      };
      aplicar(); S.jog.yawAlvo = -Math.PI / 2;
    });
  }

  // ----- computador, navegador e o site LoggedOn
  // CARREIRA (app do computador): os números de cada tipo de jogo (o save da cidade: carreira) e o campeonato de várzea
  //   (a tabela, a artilharia e os prêmios vêm do varzea.js, que é baixado na hora se ainda não veio).
  let VZ_DADOS = null;
  let SB_DADOS = null;
  function carregarVarzea() {
    if (typeof Fases === 'undefined') return Promise.resolve(VZ_DADOS);
    const sb = SB_DADOS ? Promise.resolve() : Fases.carregar('serieb').then((m) => { SB_DADOS = (m && m.dados) || null; }, () => null);
    const vz = VZ_DADOS ? Promise.resolve() : Fases.carregar('varzea').then((m) => { VZ_DADOS = (m && m.dados) || null; }, () => null);
    return Promise.all([sb, vz]).then(() => VZ_DADOS);
  }
  function telaCarreira(aba) {
    let c = null; try { c = API.historia.ler('cidade') || {}; } catch (e) { c = {}; }
    const K = (c.carreira || {})[aba] || {}, n = (k) => K[k] | 0;
    const ABAS = [['sintetico', 'Sintético'], ['futsal', 'Futsal'], ['varzea', 'Várzea']].concat(c.pro && c.pro.clube ? [['serieb', 'Profissional']] : []);   // (7.3.0) Brasileirão A ou B: a aba é a carreira profissional
    const abas = '<div class="crAbas">' + ABAS.map(([k, t]) => '<button type="button" class="crAba' + (k === aba ? ' on' : '') + '" data-a="abaCr" data-v="' + k + '">' + esc(T(t)) + '</button>').join('') + '</div>';
    const num = (v, t) => '<div class="crNum"><b>' + esc(String(v)) + '</b><span>' + esc(T(t)) + '</span></div>';
    const j = n('j'), media = j ? (Math.round(K.nota / j * 10) / 10).toFixed(1) : '—';
    let corpo = j ? '<div class="crNums">' + num(j, 'Jogos') + num(n('v') + ' / ' + n('e') + ' / ' + n('d'), 'Vitórias / empates / derrotas') + (souGoleiro() ? num(n('df'), 'Defesas') + num(n('sg'), 'Jogos sem sofrer gol') + num(n('gs'), 'Gols sofridos') + num(n('pd') + ' / ' + n('pc'), 'Pênaltis defendidos') : num(n('g'), 'Gols') + num(n('a'), 'Assistências')
      + num(n('noAlvo') + ' / ' + n('chutes'), 'Chutes no gol / chutes')) + num(n('passesOk') + (n('passes') ? ' / ' + n('passes') : ''), 'Passes certos') + (souGoleiro() ? num(n('sn'), 'Saídas nos pés') + num(n('g') + n('a'), 'Gols e assistências') : num(n('dribles'), 'Dribles certos') + num(n('desarmes'), 'Desarmes'))
      + num(media, 'Nota média') + num(j ? (+K.melhor || 0).toFixed(1) : '—', 'Melhor nota') + num(n('bons'), 'Jogos bons (nota 8+)') + '</div>'
      : '<p class="crVazio">' + esc(T('Nenhum jogo aqui ainda.')) + '</p>';
    if (aba === 'varzea') corpo += cardVarzea(c, K);
    if (aba === 'serieb') corpo = SB_DADOS ? SB_DADOS.carreiraHtml(c, nomeJog, esc) : '<p class="crVazio">' + esc(T('Carregando...')) + '</p>';
    return '<div class="crTopo">' + esc(T('Carreira')) + '<small>' + esc(nomeJog()) + '</small></div>' + abas + '<div class="crCorpo">' + corpo
      + '<div class="loBtns"><button type="button" class="loBtn sec" data-a="desktop">' + esc(T('Voltar')) + '</button></div></div>';
  }
  function cardVarzea(c, K) {
    const V = c.varzea || {}, D = VZ_DADOS;
    let h = '';
    if ((K.titulos | 0) || (K.premios && K.premios.length)) {
      const NOME_P = { melhor: 'Melhor jogador', art: 'Artilheiro', ass: 'Líder de assistências', gol: 'Melhor goleiro' };
      h += '<div class="crCard"><h4>' + esc(T('Conquistas')) + '</h4>' + (K.titulos ? '<p>' + esc(Tf('Campeão da várzea: {0}x', K.titulos)) + '</p>' : '') + (K.premios || []).map((p) => '<p>' + esc(T(NOME_P[p] || p)) + '</p>').join('') + '</div>';
    }
    if (!V.jogos) return h + '<p class="crVazio">' + esc(T('Você ainda não joga em nenhum time de várzea.')) + '</p>';
    if (!D) return h + '<p class="crVazio">' + esc(T('Carregando...')) + '</p>';
    const tab = D.classificacao(V), T10 = D.TIMES_VZ;
    h += '<div class="crCard"><h4>' + esc(T('Campeonato de Várzea')) + ' · ' + esc(V.etapa === 'fim' ? T('encerrado') : T('em andamento')) + '</h4><table class="crTab"><tr><th>#</th><th>' + esc(T('Time')) + '</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>' + esc(T('SG')) + '</th></tr>'
      + tab.map((x, i) => '<tr' + (x.i === D.NOSSO_I ? ' class="nos"' : '') + '><td>' + (i + 1) + '</td><td><img src="' + D.urlArte(T10[x.i].k) + '" alt="">' + esc(T10[x.i].nome) + '</td><td>' + x.p + '</td><td>' + x.j + '</td><td>' + x.v + '</td><td>' + x.e + '</td><td>' + x.d + '</td><td>' + (x.gp - x.gc) + '</td></tr>').join('') + '</table></div>';
    const est = Object.values(V.est || {}), nomeE = (s) => (s.n === '__voce' ? nomeJog() : s.n) + ' (' + T10[s.t].sigla + ')';
    const top = (k, t, f) => { const l = est.filter((s) => s[k] > 0).sort((a, b) => b[k] - a[k] || a.j - b.j).slice(0, 5); return '<div class="crCard"><h4>' + esc(T(t)) + '</h4>' + (l.length ? l.map((s, i) => '<p>' + (i + 1) + '. ' + esc(nomeE(s)) + ' · ' + esc(f(s)) + '</p>').join('') : '<p class="crVazio">—</p>') + '</div>'; };
    const golei = top('sg', 'Goleiros', (s) => Tf('{0} jogos sem sofrer gol', s.sg) + ' · ' + Tf('{0} defesas', s.df | 0)); h += (souGoleiro() ? golei : '') + top('g', 'Artilharia', (s) => Tf('{0} gols', s.g)) + top('a', 'Assistências', (s) => Tf('{0} assistências', s.a)) + (souGoleiro() ? '' : golei);   // (8.14.0)
    if (V.premios && V.campeao != null) h += '<div class="crCard"><h4>' + esc(Tf('Campeão: {0}', T10[V.campeao].nome)) + '</h4>' + [['melhor', 'Melhor jogador'], ['art', 'Artilheiro'], ['ass', 'Líder de assistências'], ['gol', 'Melhor goleiro']].map(([k, t]) => V.premios[k] ? '<p>' + esc(T(t)) + ': ' + esc(nomeE(V.premios[k])) + '</p>' : '').join('') + '</div>';
    return h;
  }
  // (8.1.2) o contrato de agora (o save da cidade): { nome, base } ou null. O nome vem do serieb.js, já baixado (o preCarregarCidade cuida)
  function contratoAtual() {
    let P = null; try { P = (API.historia.ler('cidade') || {}).pro; } catch (e) { P = null; } if (!P || !P.clube) return null;
    let nome = ''; try { nome = SB_DADOS && SB_DADOS.nomeClube ? SB_DADOS.nomeClube(P.clube) : ''; } catch (e) { nome = ''; }
    return { nome, base: P.contrato ? (P.contrato.base | 0) + (P.contrato.extra | 0) : 0 };
  }
  // contratado por um clube: o emprego é o clube, venha o save de onde vier (o de antes ficava guardado e ele continuava com dois empregos)
  function acertarEmprego() {
    let c = null; try { c = API.historia.ler('cidade') || {}; } catch (e) { c = {}; } const P = c.pro, D = S.dados;
    if (!P || !P.clube || P.etapa === 'semClube' || D.emprego === 'clube') return;
    if (D.emprego && !c.exEmprego) { try { API.historia.gravar('cidade', Object.assign({}, c, { exEmprego: { k: D.emprego, dia: c.dia || 1 } })); } catch (e) { console.warn('[Fase 2] ex-emprego:', e); } }   // a despedida do trabalho (vidaB.js)
    D.emprego = 'clube';
  }
  function abrirPc() {
    return new Promise((fim) => {
      const el = UI.pc, D = S.dados; el.hidden = false; S.modo = 'pc';
      let etapa = 'desktop', sel = null, msg = '', fechou = false, abaCr = 'sintetico';
      const hora = () => {                                               // a hora do mundo do jogo (a mesma do relógio do quarto e da cidade), não a do aparelho
        const c = S.relogio || API.historia.ler('cidade') || {}, h = typeof c.hora === 'number' ? c.hora : 8.5, m = Math.floor((h * 60 + 0.001) / 10) * 10;
        return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      };
      const sair = (r) => { if (fechou) return; fechou = true; el.hidden = true; el.onclick = null; fim(r); };
      const vagaPorId = (id) => VAGAS.find((v) => v.id === id), fora = barrados(), abertas = VAGAS.filter((v) => !fora.includes(v.id)).length;   // (9.6.0) quem demitiu ele não contrata de novo
      const cardVaga = (v, botao) => fora.includes(v.id) ? '<button type="button" disabled class="loCard loVaga"><span class="loIco" style="opacity:.45">' + icoVaga(v.id) + '</span><span><h4 style="opacity:.6">' + esc(tv(v.titulo)) + '</h4><p>' + esc(T(v.emp)) + '</p><small><b style="color:#8a2b20">' + esc(T(XV('Não contrata mais você', 'Won’t hire you again', 'Ya no te contrata', 'Non ti assume più', 'Ne t’embauche plus'))) + '</b></small></span></button>' : '<button type="button" class="loCard loVaga" data-a="vaga" data-v="' + v.id + '"><span class="loIco">' + icoVaga(v.id) + '</span><span><h4>' + esc(tv(v.titulo)) + '</h4><p>' + esc(Tf('{0} respondeu à sua candidatura', T(v.emp))) + '</p><b class="loPaga">' + esc(v.paga()) + '</b><small>' + esc(T(v.hora)) + '</small></span></button>';
const corpoVaga = (v, btns) => '<div class="loDuas"><div><div class="loCab"><span class="loIco">' + icoVaga(v.id) + '</span><div><h4>' + esc(tv(v.titulo)) + '</h4><p><b>' + esc(T(v.emp)) + '</b></p></div></div><p>' + esc(tv(v.desc, ...(v.descV ? v.descV() : []))) + '</p></div><div><div class="loPag"><small>' + esc(T(XV('Quanto você recebe', 'What you get paid', 'Cuánto recibes', 'Quanto guadagni', 'Ce que tu gagnes'))) + '</small><b class="loPaga">' + esc(v.paga()) + '</b><p>' + esc(v.regra()) + '</p></div><small>' + esc(T(v.hora)) + '</small>' + (btns || '') + '</div></div>';   // (8.1.2) o anúncio em duas colunas: o trabalho · o pagamento, o horário e os botões
      const janela = (url, corpo) => '<div class="pcJanela"><div class="pcAbas"><div class="pcAba">' + esc(url === 'buscador.net' ? T('Nova aba') : 'LoggedOn') + '</div></div><div class="pcUrl"><div>' + esc(url) + '</div></div><div class="pcPag">' + corpo + '</div></div>';
      const topoLo = (sino) => '<div class="loTopo"><span class="loLogo">Logged<i>On</i></span><span class="loBusca">' + esc(T('Buscar vagas, empresas e pessoas')) + '</span>' + (sino ? '<button type="button" class="loSino pulsa" data-a="sino" aria-label="' + esc(T('Notificações')) + '">' + icoPc('sino', 20) + (abertas ? '<b>' + abertas + '</b>' : '') + '</button>' : '<span class="loSino">' + icoPc('sino', 20) + '</span>') + '</div>';
      const render = () => {
        let tela = '';
        if (etapa === 'desktop') {
          tela = '<div class="pcIcones"><button type="button" class="pcIcone" data-a="carreira"><span>' + icoPc('bola', 34) + '</span>' + esc(T('Carreira')) + '</button><button type="button" class="pcIcone" data-a="nav"><span>' + icoPc('globo', 34) + '</span>' + esc(T('Navegador')) + '</button><button type="button" class="pcIcone" data-a="outro"><span>' + icoPc('pasta', 34) + '</span>' + esc(T('Arquivos')) + '</button><button type="button" class="pcIcone" data-a="outro"><span>' + icoPc('controle', 34) + '</span>' + esc(T('Jogos')) + '</button></div><p class="pcMsg" style="position:absolute;left:108px;right:14px;bottom:10px;color:#ffd98a;text-shadow:0 1px 0 rgba(0,0,0,.6)">' + esc(msg) + '</p>';
        } else if (etapa === 'carreira') {
          tela = '<div class="pcJanela"><div class="pcPag">' + telaCarreira(abaCr) + '</div></div>';
        } else if (etapa === 'busca') {
          tela = janela('buscador.net', '<div class="pcBusca"><h3>Buscador</h3><div class="pcCampo">' + esc(T('Pesquisar na internet...')) + '</div><div class="pcFavs"><button type="button" class="pcFav" data-a="lo">LoggedOn</button><button type="button" class="pcFav" data-a="outro">' + esc(T('Notícias')) + '</button><button type="button" class="pcFav" data-a="outro">' + esc(T('Vídeos')) + '</button><button type="button" class="pcFav" data-a="outro">' + esc(T('Futebol')) + '</button></div><p class="pcMsg">' + esc(msg) + '</p></div>');
        } else if (etapa === 'carrega') {
          tela = janela('loggedon.com', '<div class="pcCarrega">' + esc(T('Carregando...')) + '</div>');
        } else if (etapa === 'lo') {
          tela = janela('loggedon.com/inicio', topoLo(true) + '<div class="loCorpo"><div class="loCard"><h4>' + esc(Tf('Olá, {0}!', nomeJog())) + '</h4><p>' + esc(fora.length ? Tf(XV('Você está procurando emprego de novo. Vagas abertas para você: {0}.', 'You’re job hunting again. Openings for you: {0}.', 'Estás buscando empleo de nuevo. Vacantes para ti: {0}.', 'Stai cercando di nuovo lavoro. Posti aperti per te: {0}.', 'Tu cherches de nouveau un emploi. Offres ouvertes pour toi : {0}.'), abertas) : T('Você tem 3 notificações novas: empresas responderam às suas candidaturas.')) + '</p><div class="loBtns"><button type="button" class="loBtn" data-a="sino">' + esc(T('Ver notificações')) + '</button></div></div><div class="loCard"><p><b>' + esc(T('Suas candidaturas')) + '</b></p><p>' + esc(fora.length ? VAGAS.filter((v) => !fora.includes(v.id)).map((v) => T(v.emp)).join(' · ') || T(XV('Nenhuma vaga na cidade agora.', 'No openings in town right now.', 'Ninguna vacante en el pueblo ahora.', 'Nessun posto in paese al momento.', 'Aucune offre en ville pour l’instant.')) : T('3 enviadas · 3 respostas')) + '</p></div></div>');
        } else if (etapa === 'notifs') {
          tela = janela('loggedon.com/notificacoes', topoLo(false) + '<div class="loCorpo larga"><p style="margin:0"><b>' + esc(T('Notificações')) + '</b> · ' + esc(abertas ? T('escolha UMA vaga para aceitar') : T(XV('Nenhuma vaga na cidade agora.', 'No openings in town right now.', 'Ninguna vacante en el pueblo ahora.', 'Nessun posto in paese al momento.', 'Aucune offre en ville pour l’instant.'))) + '</p>' + '<div class="loVagas">' + VAGAS.map((v) => cardVaga(v)).join('') + '</div><div class="loBtns"><button type="button" class="loBtn sec" data-a="inicio">' + esc(T('Voltar')) + '</button></div></div>');
        } else if (etapa === 'vaga') {
          const v = vagaPorId(sel);
          tela = janela('loggedon.com/vagas/' + v.id, topoLo(false) + '<div class="loCorpo larga"><div class="loCard">' + corpoVaga(v, '<div class="loBtns"><button type="button" class="loBtn" data-a="aceitar">' + esc(T('Aceitar esta vaga')) + '</button><button type="button" class="loBtn sec" data-a="notifs">' + esc(T('Voltar')) + '</button></div>') + '</div></div>');
        } else if (etapa === 'conf') {
          const v = vagaPorId(sel);
          tela = janela('loggedon.com/vagas/' + v.id, topoLo(false) + '<div class="loCorpo"><div class="loCard"><h4>' + esc(T('Aceitar esta vaga?')) + '</h4><p>' + esc(tv(v.titulo)) + '</p><b class="loPaga">' + esc(v.paga()) + '</b><p><small>' + esc(T('Você só pode aceitar uma vaga.')) + '</small></p><div class="loBtns"><button type="button" class="loBtn" data-a="sim">' + esc(T('Sim, aceitar')) + '</button><button type="button" class="loBtn sec" data-a="vaga" data-v="' + v.id + '">' + esc(T('Voltar')) + '</button></div></div></div>');
        } else {
          const BF = '<div class="loBtns"><button type="button" class="loBtn" data-a="fim">' + esc(T('Fechar o computador')) + '</button></div>', v = vagaPorId(D.emprego), CL = v ? null : contratoAtual();   // (8.1.2) o emprego de agora: a vaga aceita ou o clube (com quanto ele recebe por jogo)
          tela = janela('loggedon.com/aceito', topoLo(false) + '<div class="loCorpo larga"><div class="loCard">' + (v
            ? '<h4>' + esc(T('Vaga aceita!')) + ' <small>' + esc(T('A empresa vai entrar em contato com você.')) + '</small></h4>' + corpoVaga(v, BF)
            : '<span class="loIco">' + icoVaga('clube') + '</span><h4>' + esc(tv(XV('Jogador de futebol profissional|Jogadora de futebol profissional', 'Professional footballer', 'Futbolista profesional', 'Calciatore professionista|Calciatrice professionista', 'Footballeur professionnel|Footballeuse professionnelle'))) + '</h4><p><b>' + esc(CL && CL.nome ? CL.nome : T('Clube do Brasileirão B')) + '</b></p>' + (CL && CL.base ? '<div class="loPag"><small>' + esc(T(XV('Quanto você recebe', 'What you get paid', 'Cuánto recibes', 'Quanto guadagni', 'Ce que tu gagnes'))) + '</small><b class="loPaga">' + esc(tv(XV('{0} fakes por jogo', '{0} fakes per game', '{0} fakes por partido', '{0} fakes a partita', '{0} fakes par match'), CL.base)) + '</b></div>' : '') + '<p>' + esc(T(XV('O futebol é o seu emprego agora: nada de outro trabalho enquanto durar o contrato.', 'Football is your job now: no other work while the contract lasts.', 'El fútbol es tu trabajo ahora: nada de otro empleo mientras dure el contrato.', 'Il calcio è il tuo lavoro adesso: nessun altro impiego finché dura il contratto.', 'Le football est ton métier maintenant : pas d’autre travail pendant le contrat.'))) + '</p>')
            + (v ? '' : BF) + '</div></div>');
        }
        el.innerHTML = '<div class="pcMonitor"><div class="pcTela">' + tela + '<button type="button" class="pcSair" data-a="sair">' + esc(T('Sair do computador')) + '</button></div><div class="pcBarra"><span>' + esc(T('Computador')) + '</span><span class="pcHora">' + hora() + '</span></div></div>';
      };
      el.onclick = async (e) => {
        const b = e.target.closest('[data-a]'); if (!b || fechou) return; somClique();
        const a = b.dataset.a;
        if (a === 'sair') return sair(null);
        if (a === 'fim') return sair(D.emprego);
        if (a === 'outro') { msg = D.emprego ? T('Agora não... tenho muita coisa pra fazer hoje.') : T('Agora não... eu preciso ver as candidaturas.'); render(); return; }
        if (a === 'nav') { etapa = 'busca'; msg = ''; render(); return; }
        if (a === 'carreira') { etapa = 'carreira'; msg = ''; render(); carregarVarzea().then(() => { if (!fechou && etapa === 'carreira') render(); }); return; }
        if (a === 'abaCr') { abaCr = b.dataset.v; render(); if (abaCr === 'serieb') Fases.carregar('posicaoTime').then(() => { if (!fechou && etapa === 'carreira' && abaCr === 'serieb') render(); }, () => {}); return; }
        if (a === 'gerTime') {                                           // (8.1.4, pedido do Herick) GERENCIAR TIME: pedir outra vaga na formação (o técnico responde no dia seguinte)
          const PT = await Fases.carregar('posicaoTime'), ler = () => API.historia.ler('cidade') || {}, c0 = ler(), D0 = SB_DADOS && SB_DADOS.posicao && SB_DADOS.posicao.estado(c0, PT); if (!D0 || fechou) return;
          await PT.janela(D0, SB_DADOS.posicao.cores(c0), (i) => { const c = ler(), D = SB_DADOS.posicao.estado(c, PT); if (!PT.pedir(c.pro, D, i, c.dia | 0)) return null; API.historia.gravar('cidade', c); return SB_DADOS.posicao.estado(c, PT); });
          return;
        }
        if (a === 'desktop') { etapa = 'desktop'; render(); return; }
        if (a === 'lo') { etapa = 'carrega'; render(); await esperar(1100); if (D.emprego === 'clube') try { await carregarVarzea(); } catch (er) { /* sem o nome do clube */ } if (fechou) return; etapa = D.emprego ? 'feito' : 'lo'; render(); return; }
        if (a === 'sino' || a === 'notifs') { etapa = D.emprego ? 'feito' : 'notifs'; render(); return; }
        if (a === 'inicio') { etapa = 'lo'; render(); return; }
        if (a === 'vaga') { sel = b.dataset.v; etapa = 'vaga'; render(); return; }
        if (a === 'aceitar') { etapa = 'conf'; render(); return; }
        if (a === 'sim') { D.emprego = sel; D.tranquilo += PONTOS_TRANQUILO; etapa = 'feito'; render(); mariposa('historia'); return; }   // escolher o emprego
      };
      render();
    });
  }
  // (9.6.0, pedido do Herick) os empregos de onde ele foi demitido por faltas (faltas.js, salvo na cidade): fechados para sempre
  const barrados = () => { try { const c = API.historia.ler('cidade') || {}; return (c.faltas && c.faltas.barrados) || []; } catch (e) { return []; } };
  async function usarPc() {
    const J = S.jog, tinha = !!S.dados.emprego, jaTeve = !!S.dados.jaTeve;
    await andar(J, [[2.4, -1.5]], 1.8); J.yawAlvo = Math.PI / 2; J.pose = 'sentado'; J.digita = true; J.assento = 0.46; await esperar(500);
    const r = await abrirPc();
    J.digita = false; S.modo = 'cena'; await esperar(300);
    J.pose = 'pe'; await andar(J, [[2.4, -1.15]], 1.8);
    if (r && !tinha && jaTeve) { gravar(S.dados.ponto || 'fim'); missao(''); await dizer(['jog', T(XV('Emprego novo. Desta vez eu não falto.', 'New job. This time I won’t skip it.', 'Empleo nuevo. Esta vez no falto.', 'Lavoro nuovo. Questa volta non manco.', 'Nouvel emploi. Cette fois, je ne manque pas.'))]); return; }   // (9.6.0) o segundo emprego, depois da demissão: não é o começo da história de novo
    if (r && !tinha) {
      // (8.16.0, defeito visto pelo Herick: "aparece uma tela única de mais 2 de tranquilo") o ganho entra na mesma pilha de avisos do resto do jogo. O primeiro emprego vale
      //   dados.tranquilo (que o Espectros lê daqui); se o jeito dele já tinha um valor guardado, esse contador não conta mais e o ganho vai direto para lá
      const t0 = Espectros.valor('tranquilo'); gravar('emprego'); const t1 = Espectros.valor('tranquilo');
      if (t1 !== t0) Efeitos.traco('tranquilo', t1 - t0); else Espectros.mover('tranquilo', PONTOS_TRANQUILO, 'escolheu um emprego');
      await esperar(500); somRonco(); await esperar(2700);
      missao(T('Missão: troque de roupa e saia do quarto.'));
      await dizer(['jog', T('Nossa... que fome!')], ['jog', T('Talvez eu devesse dar uma volta pela cidadezinha e ver o que encontro por aí.')]);
    }
  }

  // ----- banheiro
  async function irBanheiro() {
    const J = S.jog; await andar(J, [[Q.pBanheiro.spot[0], Q.pBanheiro.spot[1]]], 2.0); J.yawAlvo = 0; somPorta(false);
    await trocarLugar('banheiro', -1.55, B.porta.z, 0); S.modo = 'cena';
  }
  async function voltarDoBanheiro() {
    const J = S.jog; await andar(J, [[-1.78, B.porta.z]], 2.0); J.yawAlvo = Math.PI; somPorta(false);
    await trocarLugar('quarto', 3.15, Q.pBanheiro.z, Math.PI);
  }
  async function usarVaso() {
    const J = S.jog;
    await andar(J, [[B.vaso.sent[0], -1.35], [B.vaso.sent[0], B.vaso.sent[1]]], 1.7); J.yawAlvo = -Math.PI / 2; J.pose = 'sentado'; J.digita = false; J.assento = 0.42;
    await esperar(2600); J.pose = 'pe'; await andar(J, [[B.vaso.spot[0], B.vaso.spot[1]]], 1.7); somAgua(2.4, true); J.yawAlvo = Math.PI / 2; await esperar(2400);
  }
  async function usarPia() {
    const J = S.jog;
    await andar(J, [[B.pia.x, -1.4]], 1.8); J.yawAlvo = Math.PI / 2; await esperar(200); J.pose = 'lava'; somAgua(2.6, false); await esperar(2700);
    J.pose = 'pe'; await andar(J, [[B.pia.spot[0], B.pia.spot[1]]], 1.8);
  }
  // ----- o banho (estilo The Sims): corte seco, o personagem só de pele, de costas para a câmera, com a tarja pixelada no meio
  const texTarja = (pele) => drawTexture(6, 6, (g, w, h) => {          // mosaico de pixels grandes em tons de pele e cinza, trocado a cada instante (a "tremida" da tarja)
    const n = hexN(pele);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const f = 0.72 + Math.random() * 0.5, cinza = Math.random() < 0.28 ? 0.55 : 0, v = (c) => Math.max(0, Math.min(255, Math.round(c * f * (1 - cinza) + 140 * cinza)));
      g.fillStyle = 'rgb(' + v((n >> 16) & 255) + ',' + v((n >> 8) & 255) + ',' + v(n & 255) + ')'; g.fillRect(x, y, 1, 1);
    }
  });
  function tarja(A, ligar) {
    if (A.tarja) { if (A.tarja.parent) A.tarja.parent.remove(A.tarja); A.tarja.material.dispose(); A.tarja = null; }
    for (const t of (S.tarjaTex || [])) t.dispose();
    S.tarjaTex = null; if (!ligar) return;
    const ts = S.tarjaTex = [texTarja(A.opt.pele), texTarja(A.opt.pele), texTarja(A.opt.pele)];
    // 2D de verdade: um quadrado (Sprite) que fica SEMPRE virado para a câmera, desenhado por cima de tudo, como a tarja do The Sims
    const mt = new THREE.Sprite(new THREE.SpriteMaterial({ map: ts[0], depthTest: false, depthWrite: false }));
    mt.scale.set(0.52, 0.52, 1); mt.position.set(0, 0.8, 0); mt.renderOrder = 30; A.m.corpo.add(mt); A.tarja = mt; S.tarjaK = 0;
  }
  function aguaTick(dt) {                                        // gotas caindo do chuveiro e vapor subindo
    const W = S.agua; if (!W) return;
    if (W.on) {
      W.acc += dt * 90; while (W.acc >= 1) { W.acc -= 1; const d = new THREE.Mesh(W.geoGota, W.matGota); d.position.set(1.45 + Math.random() * 0.65, 1.92, -1.55 + Math.random() * 0.5); d.userData.v = 3.2 + Math.random() * 1.2; d.userData.vx = 0; W.g.add(d); W.gotas.push(d); }
      W.vac += dt * 5; if (W.vac >= 1 && W.vapor.length < 16) { W.vac = 0; const p = new THREE.Mesh(W.geoVapor, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false })); p.position.set(1.35 + Math.random() * 0.8, 0.5 + Math.random() * 0.4, -1.2 - Math.random() * 0.9); p.userData.t = 0; W.g.add(p); W.vapor.push(p); }
    }
    for (let i = W.gotas.length - 1; i >= 0; i--) { const d = W.gotas[i]; d.position.y -= d.userData.v * dt; d.position.x += d.userData.vx * dt; if (d.position.y < 0.12) { W.g.remove(d); W.gotas.splice(i, 1); } }
    for (let i = W.vapor.length - 1; i >= 0; i--) { const p = W.vapor[i]; p.userData.t += dt; p.position.y += 0.32 * dt; p.scale.setScalar(1 + p.userData.t * 0.9); p.material.opacity = Math.max(0, 0.22 * (1 - p.userData.t / 1.8)); if (p.userData.t > 1.8) { W.g.remove(p); p.material.dispose(); W.vapor.splice(i, 1); } }
    if (S.jog.tarja && S.tarjaTex) { S.tarjaK += dt; if (S.tarjaK > 0.11) { S.tarjaK = 0; S.jog.tarja.material.map = S.tarjaTex[Math.floor(Math.random() * S.tarjaTex.length)]; S.jog.tarja.material.needsUpdate = true; } }
  }
  async function usarChuveiro() {
    const J = S.jog; olhar(J, 1.9, -1.6); await esperar(250);
    const antes = J.roupaAtual ? { R: J.roupaAtual.R, c: J.roupaAtual.c.slice() } : { R: PIJAMA[S.fem ? 'F' : 'M'], c: PIJAMA[S.fem ? 'F' : 'M'].c.slice() };
    const W = S.agua = { on: false, g: S.banh.g, gotas: [], vapor: [], acc: 0, vac: 0, geoGota: new THREE.BoxGeometry(0.03, 0.22, 0.03), geoVapor: new THREE.BoxGeometry(0.26, 0.26, 0.26), matGota: new THREE.MeshBasicMaterial({ color: 0xa8dcff, transparent: true, opacity: 0.9 }) };
    try {
      somClique(); await preto(true, 280);                       // corte rápido (igual ao de levantar da cama)
      const pele = (J.base || J.opt).pele;
      vestirRoupa(J, NU, [pele, pele, pele, pele]); tarja(J, true);
      J.rota = null; J.x = 1.8; J.z = -1.58; J.yaw = J.yawAlvo = Math.PI / 2; J.pose = 'banho'; J.seguir = true; J.ySnap = true;
      S.camEspecial = [1.45, 2.3, 3.3, 1.8, 1.0, -1.6]; S.camSnap = true; S.banh.vidro.opacity = 0.1;
      W.on = true; await esperar(160); await preto(false, 280);
      somAgua(4.6, false); await esperar(4700);
      W.on = false; await preto(true, 280);
      tarja(J, false); vestirRoupa(J, antes.R, antes.c);
      J.pose = 'pe'; J.x = B.chuveiro.spot[0]; J.z = B.chuveiro.spot[1]; J.yaw = J.yawAlvo = Math.PI / 2; J.ySnap = true;
      S.camEspecial = null; S.camSnap = true; S.banh.vidro.opacity = 0.28;
      for (const d of W.gotas.splice(0)) W.g.remove(d); for (const p of W.vapor.splice(0)) { W.g.remove(p); p.material.dispose(); }
      await esperar(160); await preto(false, 280);
      try { const c = API.historia.ler('cidade'); if (c && c.precisaBanho) API.historia.gravar('cidade', Object.assign({}, c, { precisaBanho: false })); } catch (e) { console.warn('[Fase 2] banho:', e); }
      await dizer(['jog', T('Ahh, agora sim! Banho tomado.')]);
    } finally {
      W.on = false; if (S.banh.vidro) S.banh.vidro.opacity = 0.28; if (J.tarja) tarja(J, false);
      if (J.roupaAtual && J.roupaAtual.R === NU) vestirRoupa(J, antes.R, antes.c);
      for (const d of W.gotas.splice(0)) W.g.remove(d); for (const p of W.vapor.splice(0)) { W.g.remove(p); p.material.dispose(); }
      W.geoGota.dispose(); W.geoVapor.dispose(); W.matGota.dispose(); S.agua = null;
    }
  }

  // ----- sair do quarto / voltar
  async function sairQuarto() {
    const D = S.dados, J = S.jog;
    await andar(J, [[Q.pSaida.spot[0], Q.pSaida.spot[1]]], 2.0); J.yawAlvo = Math.PI;
    if (!D.emprego && barrados().length < VAGAS.length) { await dizer(['jog', T('Antes de sair, eu preciso ver as candidaturas no computador.')]); return; }
    if (!D.roupa || D.roupa.id < 0) { await dizer(['jog', T('Eu não vou sair de pijama... Preciso me trocar.')]); return; }
    gravar('escada');
    const comer = precisaMissaoComer();                               // só no 1º dia (e enquanto ele ainda não comeu)
    missao(comer ? T('Missão: encontre um lugar para comer.') : '');
    somPorta(false);
    await preto(true, 600); S.noTerreo = false; mudarLugar('escada', -OUT + 0.55, -MID, 0, 5.6);
    S.esc.portas.minha.abrir(1.35); S.camSnap = true; await esperar(200); await preto(false, 700);
    await andar(J, [[-4.1, -MID]], 1.6); S.esc.portas.minha.abrir(0); somPorta(true); await esperar(250);
    if (comer) { aviso(T('Procure um lugar para comer. Cuidado com os degraus!')); setTimeout(() => aviso(''), 3500); }
  }
  // CARREGADOR ESCONDIDO: enquanto ele está no quarto e na escada, os arquivos da cidade baixam e ficam prontos aos poucos (um por
  //   vez, com folga entre eles, quando o celular está livre). Na porta da rua a cidade já não espera download nem leitura de arquivo.
  function preCarregarCidade() {
    const fila = ['cidade', 'interiores', 'falas', 'mercado', 'pizzaria', 'restaurante', 'bar', 'esportiva', 'academia', 'cinema', 'barbearia', 'varzea', 'serieb', 'pesca', 'treino', 'pagode', 'namoro', 'fimdesemana', 'julia'];
    const depois = (f) => setTimeout(() => (window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 1500 }) : f()), 350);
    const proximo = () => { if (!S || !fila.length) return; const id = fila.shift(); Fases.carregar(id).catch(() => null).then(() => depois(proximo)); };
    setTimeout(proximo, 1500);
  }
  // A missão "encontre um lugar para comer" é só do PRIMEIRO dia, e só enquanto ele não comeu.
  function precisaMissaoComer() {
    let c = null; try { c = API.historia.ler('cidade'); } catch (e) { c = null; }
    if (!c) return true;
    return (c.dia || 1) <= 1 && !c.comeuDia;
  }
  async function voltarAoQuarto() {
    const J = S.jog; await andar(J, [[-OUT + 0.6, -MID]], 1.7); S.esc.portas.minha.abrir(1.35); somPorta(false); await esperar(250);
    await trocarLugar('quarto', Q.pSaida.spot[0] + 0.2, Q.pSaida.spot[1], 0); S.esc.portas.minha.abrir(0);
  }

  // ----- o vizinho que fuma
  // (7.6.23) O SEU ALCIMAR (vizinho.js). No 1º dia ele fica na escada, como sempre (menos se o jogador mandou ele fumar lá dentro), com as
  //   mesmas 4 opções. Depois do 1º dia, só nos horários dele (o primeiro cigarro da manhã e, em alguns dias, o último da noite) e com a
  //   conversa de verdade (vizinho.js: lembra do 1º dia, os papos, os corações, o convite dos 60...). O nome aparece depois que ele se apresenta.
  const lerCid = () => API.historia.ler('cidade') || null;
  function primeiroDia() { const c = lerCid(); return !c || (c.dia || 1) <= 1; }
  function nomeViz() { if (S && S.nomeVizinho) return S.nomeVizinho; const c = lerCid(); return c && c.alcimar && c.alcimar.oi ? T('Seu Alcimar') : T('Vizinho'); }
  function vizinhoNaEscada() {
    if (primeiroDia() || !S.vzMod || !S.vzMod.naEscada) return !S.dados.vizinho.mandouFumarFora;
    const R = S.relogio || lerCid() || {}, h = typeof R.hora === 'number' ? R.hora : 8;
    return S.vzMod.naEscada(R.dia || 1, h);
  }
  function tickViz(dt) {                                                 // ele sai para fumar e volta para casa na hora dele (sem aparecer do nada na frente do jogador)
    const V = S.viz; if (!V || V.conversando || S.modo !== 'livre') return;
    S.tViz = (S.tViz || 0) - dt; if (S.tViz > 0) return; S.tViz = 0.5;
    const quer = vizinhoNaEscada(); if (quer === !V.sumiu) return;
    const J = S.jog, naEsc = S.lugar === 'escada';
    if (naEsc && J && Math.hypot(J.x - 3.95, J.z - 4.45) < 4.5) return;
    V.sumiu = !quer; V.oculto = !naEsc || V.sumiu; if (V.blob) V.blob.visible = !V.oculto;
    if (quer) { V.x = 3.95; V.z = 4.45; V.y = 2.8; V.yaw = V.yawAlvo = Math.PI * 0.75; V.pose = 'fuma'; }
  }
  // o "io" da conversa do vizinho.js no prédio (sem a cidade: lê e grava o save da cidade)
  async function ioViz() {
    let CD = null; try { CD = await Fases.carregar('cidade'); } catch (e) { CD = null; }
    const c0 = lerCid() || {}, AL = c0.alcimar || { oi: 0, papo: {} }, VM = S.vzMod;
    const fem = () => PERSONAGEM.genero === 'F', fx = (q) => { if (q.indexOf('|') >= 0) { const p = q.split('|'); q = fem() ? (p[1] || p[0]) : p[0]; } return q; };
    const tt = (k) => fx(T(k)).split('{0}').join(nomeJog());
    const R = () => S.relogio || lerCid() || {}, dia = () => R().dia || 1;
    const gravarC = (f) => { try { const c = lerCid() || {}; f(c); API.historia.gravar('cidade', c); } catch (e) { console.warn('[Fase 2] vizinho:', e); } };
    const papoN = () => { const c = lerCid() || {}, P = (c.papoDia || {}).vizinho; return P && P.dia === dia() ? P.n : 0; };
    return {
      fala: (q, t) => fala(q === 'alcimar' ? 'viz' : q, t), escolha: (q, o) => Escolha.mostrar(q, o), tt, T2: (k, v) => fx(T(k)).split('{0}').join(v),
      AL: () => AL, salvar: () => gravarC((c) => { c.alcimar = AL; }), amz: () => amizadeF2('vizinho').v, somar: (n) => somarAmizadeF2('vizinho', n, CD),
      papo: () => { if (papoN() >= 2) return; gravarC((c) => { const P = c.papoDia || (c.papoDia = {}); P.vizinho = { dia: dia(), n: papoN() + 1 }; }); somarAmizadeF2('vizinho', 2, CD); },
      recusa: async () => { if (papoN() < 2) return false; await fala('viz', T(VM.CHEGA)); return true; },
      grossa: async (l, r) => { await fala('jog', l); somarAmizadeF2('vizinho', -5, CD); try { if (CD && CD.encontro && CD.encontro.arrogancia) CD.encontro.arrogancia(); else Espectros.mover('tranquilo', -2.5, 'foi grosso com o vizinho'); } catch (e) { /* nada */ } if (r) await fala('viz', r); },
      abertura: () => aberturaAmizadeF2('vizinho', 'viz'), dia, hora: () => (typeof R().hora === 'number' ? R().hora : 8), fem,
      dia1: () => VM.dia1De({ vizinho: S.dados.vizinho }, amizadeF2('vizinho').v), comeuValdemar: () => { const c = lerCid() || {}; return !!(c.seuVal && c.seuVal.oi); },
      jogador: () => { const c = lerCid() || {}; let prob = false; try { prob = Espectros.valor('tranquilo') <= -25; } catch (e) { /* nada */ } return { ressaca: c.ressacaDia === c.dia, problema: prob, pro: !!(c.pro && c.pro.clube && c.pro.contrato), namoro: null }; },
      contratado: () => { const c = lerCid() || {}; return !!(c.pro && c.pro.clube && c.pro.contrato); }, empresarioAtual: () => null,
      contratarAgente: () => gravarC((c) => { if (c.pro) c.pro.emp = { id: 6, desde: dia(), pagas: 0, prox: dia() }; }),
      missao: (t) => missao(t), nomeado: () => { S.nomeVizinho = T('Seu Alcimar'); },
    };
  }
  const PUFF_GEO = new THREE.BoxGeometry(0.12, 0.12, 0.12);
  function criarVizinho() {
    const V = criar(S.palco, { pele: '#c9926b', cabelo: '#9a9a9a', estilo: ci('Ralo'), rosto: 0, labio: 3, corBarba: '#9a9a9a', barba: bi('Por fazer'), camisa: '#d9d4c4', listra: '#d9d4c4', gola: '#d9d4c4', calcao: 0x4a5568,
      meia: '#d8c39a', sola: '#5b4630', manga: 0, meiao: 0, cabecao: 1.22, escala: 1.0 });
    V.x = 3.95; V.z = 4.45; V.y = 2.8; V.ySnap = true; V.yaw = V.yawAlvo = Math.PI * 0.75; V.pose = 'fuma'; V.fase = 0.2; V.oculto = true; V.assento = 0.46;
    fazCigarro(V); S.viz = V;
  }
  function soltarFumaca() {
    const V = S.viz, p = new THREE.Mesh(PUFF_GEO, new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.55, depthWrite: false }));
    p.position.set(V.x + Math.cos(V.yaw) * 0.28, V.y + 1.62, V.z - Math.sin(V.yaw) * 0.28); p.userData.t = 0; S.palco.add(p); S.fumaca.push(p);
  }
  function fumacaTick(dt) {
    for (let i = S.fumaca.length - 1; i >= 0; i--) {
      const p = S.fumaca[i]; p.userData.t += dt; const k = p.userData.t / 2.4;
      p.position.y += dt * 0.32; p.position.x += dt * 0.05; p.scale.setScalar(1 + k * 2.6); p.material.opacity = 0.55 * (1 - k);
      if (k >= 1) { S.palco.remove(p); p.material.dispose(); S.fumaca.splice(i, 1); }
    }
  }
  const animPorta = (porta, de, ate, ms) => new Promise((ok) => { const t0 = performance.now(); const f = (n) => { const k = pulando() ? 1 : Math.min(1, (n - t0) / ms); porta.abrir(de + (ate - de) * k); if (k < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
  async function conversarViz() {
    const J = S.jog, V = S.viz, vz = S.dados.vizinho;
    const dx = J.x - V.x, dz = J.z - V.z, d = Math.hypot(dx, dz) || 1;
    if (d > 1.35) await andar(J, [[V.x + dx / d * 1.2, V.z + dz / d * 1.2]], 2.0);
    olhar(J, V.x, V.z); olhar(V, J.x, J.z); V.pose = 'pe'; await esperar(250);
    if (!primeiroDia() && S.vzMod && S.vzMod.conversaEscada) {           // (7.6.23) depois do 1º dia: a conversa de verdade (vizinho.js), que lembra do 1º dia
      V.conversando = true;
      try { await S.vzMod.conversaEscada(await ioViz()); } catch (e) { console.warn('[Fase 2] vizinho:', e); }
      finally { V.conversando = false; Dialogo.esconder(); V.pose = 'fuma'; gravar('escada'); }
      return;
    }
    if (await aberturaAmizadeF2('vizinho', 'viz') === 'corte') { Dialogo.esconder(); V.pose = 'fuma'; return; }   // -80: ele nem conversa mais
    for (;;) {
      Dialogo.esconder();
      const r = await Escolha.mostrar(T('O que você vai fazer?'), [T('Pedir um cigarro'), T('Pedir para ir fumar em outro lugar'), T('Perguntar sobre um lugar para comer'), T('Reclamar da fumaça dele'), T('Deixar para lá')]);
      if (r === 4) break;
      if (r === 3) {                                                     // a grosseria: −5 com o vizinho e +0,25 em Arrogante e Problemático
        vz.grosso = true; mariposa('alguem');                                                // (7.6.23) ele lembra disso depois (vizinho.js)
        await dizer(['jog', T('Que fedor, hein, tio. Vai fumar na sua casa.')], ['viz', PERSONAGEM.genero === 'F' ? T('Ô menina abusada! Respeita os mais velhos!') : T('Ô moleque abusado! Respeita os mais velhos!')]);
        let CD = null; try { CD = await Fases.carregar('cidade'); } catch (e) { /* sem cidade */ }
        somarAmizadeF2('vizinho', -5, CD, 'Vizinho');
        try { if (CD && CD.encontro && CD.encontro.arrogancia) CD.encontro.arrogancia(); else if (typeof Espectros !== 'undefined') { /* (7.1.14) grosseria não é ganância: só Problemático */ Espectros.mover('tranquilo', -2.5, 'foi grosso com o vizinho'); } } catch (e) { console.warn('[Fase 2] espectros:', e); }
        gravar('escada'); await esperar(100); continue;
      }
      if (r === 0) {
        vz.pediuCigarro = true; mariposa('alguem');                       // (8.16.0) o vizinho lembra disso quando vocês se conhecem (vizinho.js)
        await dizer(['jog', T('Moço, você me dá um cigarro?')], ['viz', Tj('Cigarro?! Você é de menor, nem devia pensar nisso!')],
          ['viz', Tj('Eu mesmo odeio esse vício... ele vicia demais. Lembre-se disso quando for mais velho.')]);
      } else if (r === 1) {
        vz.mandouFumarFora = true; mariposa('alguem');
        await dizer(['jog', T('Moço, dá para fumar em outro lugar? A fumaça fica subindo pela escada...')], ['viz', T('Tsc... eu não posso nem fumar em paz nesse prédio?!')],
          ['viz', T('Que saco! Dá licença, vou fumar lá dentro!')]);
        const P = S.esc.portas.vizinho;
        await andar(V, [[4.3, MID]], 1.7); V.yawAlvo = 0; await esperar(150);
        somPorta(false); await animPorta(P, 0, 1.35, 450);
        await andar(V, [[4.95, MID]], 1.4); V.oculto = true; V.sumiu = true; if (V.blob) V.blob.visible = false;
        await animPorta(P, 1.35, 0, 350); somPorta(true); await esperar(500);
        olhar(J, 4.6, MID); await dizer(['jog', T('Eita... ele ficou bravo.')]);
        gravar('escada');
        return;
      } else if (r === 2) {
        vz.perguntouComer = vz.sabeValdemar = true;
        await dizer(['jog', T('Moço, você sabe onde tem um lugar para comer por aqui?')], ['viz', T('Hm? Ah, vai na lanchonete do seu Valdemar, é pertinho daqui.')],
          ['viz', T('O podrão de lá é divino!')], ['jog', T('Podrão? Vou lá conferir. Valeu!')]);
        missao(T('Missão: vá até a lanchonete do seu Valdemar.'));
        gravar('escada');
      }
      if (r !== 2) await esperar(100);
    }
    Dialogo.esconder(); if (!V.sumiu) V.pose = 'fuma';
  }

  // ------------------------------------------------------------------ O ENCONTRO NO QUARTO (a Lúcia veio para a sua casa: cidade.js manda { encontroCasa })
  //   Os dois sentados de lado na beira da cama, com um copo na mão; a mesma conversa do restaurante (cidade.js: encontro.roteiro);
  //   "Passar": eles bebendo; corte: ela fazendo embaixadinha no quarto e você rindo; corte: a casa dela (de volta na cidade).
  function criarPessoaF2(ap, roupa) {
    const r = modeloPessoa({ ap, fem: true, roupa: roupa[0], cores: roupa[1] }), m = r.m, o = r.opt;
    S.palco.add(m.raiz);
    const A = { m, opt: o, x: 0, y: 0, z: 0, yaw: 0, yawAlvo: 0, rota: null, rotaRes: null, vel: 1.6, fase: 0, fala: false, pose: 'pe', assento: 0.46, oculto: false, extra: 0, seguir: true };
    const blob = new THREE.Mesh(new THREE.CircleGeometry(0.3, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    blob.rotation.x = -Math.PI / 2; S.palco.add(blob); A.blob = blob;
    S.elenco.push(A); return A;
  }
  function fazCopo(A) {                                          // copo de suco na mão (no antebraço, como o cigarro do vizinho)
    const L = new Lote(); L.caixa(0.085, 0.12, 0.085, 0xf0a040, 0, 0, 0); L.caixa(0.09, 0.02, 0.09, 0xf2f2ee, 0, 0.065, 0);
    const mesh = L.malha(MAT_CORES); mesh.position.set(0.07, -0.29, 0.0); A.m.bracoD.cotovelo.add(mesh); A.copo = mesh;
  }
  function tirarCopo(A) { if (A.copo) { if (A.copo.parent) A.copo.parent.remove(A.copo); A.copo.geometry.dispose(); A.copo = null; } }
  // sentado na cama com o copo: de vez em quando um gole (A.goles = mais vezes)
  function poseBebeSentado(A, t, dt) {
    poseSentado(A, t, dt, false);
    const m = A.m, per = A.goles ? 0.55 : 0.18, ciclo = (t * per + (A.fase || 0)) % 1, k = ciclo > 0.6 && ciclo < 0.85 ? 1 : 0;
    A.kf = lerp(A.kf || 0, k, Math.min(1, dt * 5));
    const ombro = lerp(0.75, 1.4, A.kf), cot = lerp(0.85, 0.95, A.kf);
    m.bracoD.rotation.z = ombro; m.bracoD.rotation.x = 0.4 * A.kf; usarCotovelo(m.bracoD, 0, cot);
    if (A.copo) A.copo.rotation.z = -(ombro + cot) - 0.35 * A.kf;              // o copo fica de pé (e inclina no gole)
    if (m.cabecaLigada) usarCabeca(m, 0.08 * A.kf);
  }
  // embaixadinha: a bola sobe e desce na frente dela, uma perna de cada vez; a perna de apoio dobra um pouco, os braços abrem para
  //   equilibrar (o do lado do chute sobe um tico) e a cabeça acompanha a bola
  function poseEmbaixadinha(A, t, dt) {
    const m = A.m, r = m.raiz, P = 0.72, u = (t % P) / P, chute = Math.pow(Math.max(0, Math.cos(u * Math.PI * 2)), 6), lado = Math.floor(t / P) % 2;
    usarCotovelo(m.bracoE, 0, 0.3); usarCotovelo(m.bracoD, 0, 0.3); r.rotation.z = 0; r.rotation.x = 0; m.corpo.rotation.z = -0.06 - chute * 0.04; r.position.y = A.y - chute * 0.015;
    m.pernaE.rotation.z = lado ? 0.75 * chute : 0.04; m.pernaD.rotation.z = lado ? 0.04 : 0.75 * chute;
    usarJoelhos(m, lado ? -0.5 * chute : -0.12, lado ? -0.12 : -0.5 * chute);
    m.bracoE.rotation.z = 0.22 + (lado ? 0 : chute * 0.12); m.bracoD.rotation.z = 0.22 + (lado ? chute * 0.12 : 0);
    m.bracoE.rotation.x = 0.42 + (lado ? chute * 0.1 : 0); m.bracoD.rotation.x = -0.42 - (lado ? 0 : chute * 0.1);
    let yb = 0.55;
    const B = A.bolaEmb; if (B) {
      const fx = Math.cos(A.yaw), fz = -Math.sin(A.yaw), sx = -fz, sz = fx, off = (lado ? 1 : -1) * 0.12;
      yb = 0.3 + Math.sin(u * Math.PI) * 0.62;
      B.position.set(A.x + fx * 0.36 + sx * off, yb, A.z + fz * 0.36 + sz * off); B.rotation.x += dt * 7;
    }
    A.cabEmb = lerp(A.cabEmb == null ? -0.3 : A.cabEmb, clamp(-0.38 + (yb - 0.3) * 0.32, -0.38, -0.18), Math.min(1, dt * 8));
    usarCabeca(m, A.cabEmb);
  }
  // vendo a embaixadinha e rindo. A.riso (0..1) vai atrás de A.risoAlvo. Sem riso: parado, a cabeça acompanhando a bola. Rindo: só os
  //   ombros e o rosto (os ombros sobem e descem um pouquinho a cada "ha", a cabeça vai um tico para trás e balança); o corpo e os
  //   braços ficam soltos. Falando, as mãos acompanham a fala de leve.
  function poseOlhaRindo(A, t, dt) {
    posePe(A, t, dt, false);
    const m = A.m, r = m.raiz, e = Math.min(1, dt * 10), B = S.lucia && S.lucia.bolaEmb;
    A.riso = lerp(A.riso || 0, A.risoAlvo || 0, Math.min(1, dt * 3.5)); const k = A.riso;
    const ha = Math.pow(Math.max(0, Math.sin(t * 10.5)), 1.5) * k;                     // cada "ha": um tranco curto dos ombros
    m.pernaE.rotation.z = m.pernaD.rotation.z = 0;
    const gz = A.fala ? 0.22 + Math.sin(t * 4.2) * 0.1 : 0, gd = A.fala ? 0.3 + Math.sin(t * 4.2 + 1.4) * 0.12 : 0;
    A.gE = lerp(A.gE || 0, gz, e); A.gD = lerp(A.gD || 0, gd, e);
    m.bracoE.rotation.z = 0.05 + A.gE + ha * 0.05; m.bracoD.rotation.z = 0.05 + A.gD + ha * 0.05;
    m.bracoE.rotation.x = 0.06 + ha * 0.07; m.bracoD.rotation.x = -(0.06 + ha * 0.07);              // os ombros "abrindo" no tranco
    if (A.fala) usarCotovelo(m.bracoD, 0, 0.35 + Math.sin(t * 4.2 + 0.6) * 0.15);
    r.position.y = A.y + ha * 0.014; m.corpo.rotation.z = k * 0.025;
    let cab = 0;                                                                         // olhando a bola (sobe e desce com ela)
    if (B) { const d = Math.hypot(B.position.x - A.x, B.position.z - A.z) || 1; cab = clamp(Math.atan2(B.position.y - 1.62, d) * 0.55, -0.3, 0.1); }
    A.cabV = lerp(A.cabV == null ? cab : A.cabV, cab, Math.min(1, dt * 6));
    usarCabeca(m, (A.cabV * (1 - k * 0.8) + k * (0.13 + ha * 0.07)) || -0.0001);
    m.cabeca.rotation.y = Math.sin(t * 5.25) * 0.05 * k;                               // um balancinho de lado no riso
  }
  function poseCelular(A, t, dt) {                               // olhando o celular na mão
    posePe(A, t, dt, false);
    const m = A.m; m.bracoD.rotation.z = 1.2; m.bracoD.rotation.x = 0.35; usarCotovelo(m.bracoD, 0, 1.15);
    if (m.cabecaLigada) usarCabeca(m, -0.3);
  }
  async function falaLucia(texto) {
    const A = S.lucia; if (A) A.fala = true;
    await Dialogo.mostrar([texto], { nome: T('Lúcia Alves'), voz: 0, manter: true });
    if (A) A.fala = false;
  }
  // a mariposa (jogo.js): o que acabou de acontecer muda alguma coisa na história
  function mariposa(tipo, nome) { try { return typeof Mariposa !== 'undefined' ? Mariposa.mostrar(tipo, nome) : Promise.resolve(); } catch (e) { return Promise.resolve(); } }
  // a amizade fica no save da cidade (cidade.js: Amizade, de -100 a 100, todo mundo começa em 0; -80 ou menos é o corte)
  function migrarAmizadeF2(c) {                                          // saves da escala antiga (0 a 100, quem não tinha coração começava em 50)
    if (c.amizadeEscala === 2) return c;
    const am = Object.assign({}, c.amizade || {});
    for (const id in am) if (id !== 'lucia') am[id] = Math.max(-100, Math.min(100, am[id] - (id === 'cadu' ? 10 : 50)));
    return Object.assign({}, c, { amizade: am, amizadeEscala: 2 });
  }
  function amizadeF2(id) {
    const c = migrarAmizadeF2(API.historia.ler('cidade') || {}), v = c.amizade[id] != null ? c.amizade[id] : 0;
    return { v, corte: !!(c.amizadeCorte && c.amizadeCorte[id]) || v <= -80 };
  }
  function somarAmizadeF2(id, n, CD) {
    try {
      const c = migrarAmizadeF2(API.historia.ler('cidade') || {}), am = Object.assign({}, c.amizade), corte = Object.assign({}, c.amizadeCorte || {});
      const v0 = am[id] != null ? am[id] : 0;
      let v = Math.max(-100, Math.min(100, Math.round(v0 + n)));
      if (corte[id] && v > v0) v = v0;                                   // depois do corte não sobe mais
      if (v <= -80) corte[id] = true;
      am[id] = v; const lib = Object.assign({}, c.mariLib || {});
      if (!lib[id]) lib[id] = [[20, 'contato'], [30, 'joga'], [30, 'cena30'], [50, 'sair'], [60, 'cena60'], [100, 'agente'], [100, 'namorar'], [100, 'cena100']].filter((q) => v0 >= q[0]).map((q) => q[1]);   // (8.16.0) o que já estava liberado antes desta conversa: o que ela liberar é avisado depois, na cidade (cidade.js, novosLiberados)
      API.historia.gravar('cidade', Object.assign({}, c, { amizade: am, amizadeCorte: corte, mariLib: lib }));
      if (v !== v0 && CD && CD.encontro) (CD.encontro.coracaoDe ? CD.encontro.coracaoDe(id, v - v0) : CD.encontro.coracao(v - v0));
      if (v !== v0 && CD && CD.encontro && CD.encontro.virada) CD.encontro.virada(id, v0, v, v <= -80 && v0 > -80);   // (8.16.0) a mariposa só quando a pessoa muda de verdade (cidade.js, viradaAmizade)
    } catch (e) { console.warn('[Fase 2] amizade:', e); }
  }
  // a fala de amizade (falas.js) quando começa uma conversa: 'corte' | 'neg' | 'amigo' | null
  let FALAS_F2 = null;
  async function aberturaAmizadeF2(id, quem) {
    const a = amizadeF2(id), est = a.corte ? 'corte' : a.v < 0 ? 'neg' : a.v >= 50 ? 'amigo' : null;
    if (!est) return null;
    if (!FALAS_F2) { try { FALAS_F2 = await Fases.carregar('falas'); } catch (e) { console.warn('[Fase 2] falas.js:', e); } }
    const k = FALAS_F2 && FALAS_F2.fala ? FALAS_F2.fala(id, est, PERSONAGEM.genero === 'F') : null;
    if (k) await dizer([quem, Tgf(k, nomeJog())]);
    return est;
  }
  async function encontroNoQuarto(E) {
    let CD = null; try { CD = await Fases.carregar('cidade'); } catch (e) { console.warn('[Fase 2] cidade.js:', e); }
    const J = S.jog, cb = Q.cama, bx = cb.x1 - 0.12;
    S.escuro = false; mudarLugar('quarto', bx, -1.6, 0.35, 0); missao('');
    const L = criarPessoaF2(E.ap, E.roupa); S.lucia = L;
    J.seguir = true; J.pose = poseBebeSentado; J.assento = 0.53; J.x = bx; J.z = -1.56; J.yaw = J.yawAlvo = 0.35; J.fase = 0.1;   // (6.6.17) 0,82 m entre os dois (antes 0,6: os ombros e os braços entravam um no outro)
    L.pose = poseBebeSentado; L.assento = 0.53; L.x = bx; L.z = -2.38; L.yaw = L.yawAlvo = -0.35; L.fase = 0.55;
    fazCopo(J); fazCopo(L);
    S.camEspecial = [-0.1, 1.5, -0.5, bx, 0.85, -2.05]; S.camSnap = true;          // de frente para os dois, na altura deles
    await preto(false, 900); await esperar(400);
    let R = { demissao: false };
    if (CD && CD.encontro) {
      R = await CD.encontro.roteiro({ nome: nomeJog(), fala: (q, t) => (q === 'lucia' ? falaLucia(t) : fala(q, t)), escolha: (t, o) => Escolha.mostrar(t, o),
        somar: async (n) => somarAmizadeF2('lucia', n, CD), trabalha: !!E.trabalha, emprego: E.emprego || null, final: 'passar', local: 'casa' });
    }
    Dialogo.esconder();
    // bebendo (alguns goles)
    J.goles = L.goles = true; await esperar(3200);
    // corte: a embaixadinha
    await preto(true, 700);
    tirarCopo(J); tirarCopo(L); J.goles = L.goles = false;
    const bq = S.quarto.bola, bs = S.quarto.bolaSombra; if (bq) bq.visible = false; if (bs) bs.visible = false;
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), new THREE.MeshLambertMaterial({ map: texBolaF() })); S.quarto.g.add(bola);
    L.pose = poseEmbaixadinha; L.x = 0.6; L.z = 0.55; L.yaw = L.yawAlvo = -Math.PI * 0.75; L.bolaEmb = bola;   // virada para a câmera e para você
    J.pose = poseOlhaRindo; J.riso = 0; J.risoAlvo = 0; J.cabV = null; J.x = -1.25; J.z = 1.35; J.yaw = J.yawAlvo = Math.atan2(-(L.z - J.z), L.x - J.x);
    S.camEspecial = [0.8, 1.65, 3.6, -0.3, 0.92, 0.9]; S.camSnap = true;                // (um pouco mais alto: as cabeças não cortam em cima)
    await preto(false, 700); await esperar(2300);                                      // primeiro ele só olha
    J.risoAlvo = 1; await esperar(1500);                                               // depois ri (os ombros e o rosto)
    const daEscola = (() => { try { const h1 = API.historia.ler('fase1') || {}; return !!(h1.lucia || h1.mariposa); } catch (e) { return false; } })();   // "ainda" só se ele a conhecia da escola
    J.risoAlvo = 0.5;                                                                  // e fala, ainda rindo um pouco
    await fala('jog', daEscola ? T('Hahahaha! Você ainda manda bem!') : T('Hahahaha! Você manda muito bem!')); Dialogo.esconder(); J.risoAlvo = 0.15; await esperar(900);
    await preto(true, 900);
    L.bolaEmb = null; S.quarto.g.remove(bola); bola.geometry.dispose(); bola.material.map.dispose(); bola.material.dispose();
    if (bq) bq.visible = true; if (bs) bs.visible = true;
    J.pose = 'pe'; for (const A of [J, L]) { usarCabeca(A.m, 0); A.m.cabeca.rotation.y = 0; }
    if (S.relogio) { S.relogio.hora = Math.max(S.relogio.hora, 21.8); salvarRelogio(); }
    gravar('fim');
    S.argsCidade = { origem: 'fase2', encontroFim: { demissao: !!R.demissao } };
    S.paraCidade = true; S.fimDaFase = true;
    if (S.fimRes) S.fimRes();
  }
  // ---- A CARTA DA PENEIRA (serieb.js): sentado na beira da cama com a carta na mão ("vamos lá, vamos ver isso..."); namorando, a Lúcia
  //   do lado ("vai dar certo, amor"). A folha com as 3 propostas (carta.mostrar), a reação ao time escolhido e, se ele trabalha no café
  //   dela, a conversa de deixar o trabalho. Os dois de pé, mãos dadas, o beijo no corte para o preto. "Uma nova jornada começa agora."
  function fazCarta(A) {                                          // a carta (envelope aberto) presa na mão direita, como o copo
    const L = new Lote(); L.caixa(0.012, 0.2, 0.15, 0xf4f0e4, 0, 0, 0); L.caixa(0.014, 0.05, 0.15, 0xd8cfb8, 0.002, 0.07, 0); L.caixa(0.016, 0.03, 0.03, 0xc8352b, 0.003, 0.02, 0);
    const mesh = L.malha(MAT_CORES); mesh.position.set(0.08, -0.31, 0.02); A.m.bracoD.cotovelo.add(mesh); A.carta = mesh;
  }
  function tirarCarta(A) { if (A.carta) { if (A.carta.parent) A.carta.parent.remove(A.carta); A.carta.geometry.dispose(); A.carta = null; } }
  function poseCarta(A, t, dt) {                                   // sentado, lendo a carta que segura na frente do peito
    poseSentado(A, t, dt, false);
    const m = A.m; m.bracoD.rotation.z = 1.05; m.bracoD.rotation.x = -0.15; usarCotovelo(m.bracoD, 0, 1.05);
    m.bracoE.rotation.z = 0.6; m.bracoE.rotation.x = 0.1; usarCotovelo(m.bracoE, 0, 0.5);
    if (A.carta) A.carta.rotation.z = -1.45;
    if (m.cabecaLigada) usarCabeca(m, -0.22);
  }
  function poseMaosDadas(A, t, dt) {                               // de pé, de frente um para o outro, segurando as mãos no meio
    posePe(A, t, dt, false);
    const m = A.m, k = A.alcance || 0.58; m.bracoE.rotation.z = m.bracoD.rotation.z = k; m.bracoE.rotation.x = m.bracoD.rotation.x = 0; usarCotovelo(m.bracoE, 0, 0.2); usarCotovelo(m.bracoD, 0, 0.2);
    m.corpo.rotation.z = -0.06;
    if (m.cabecaLigada) usarCabeca(m, 0.05);
  }
  function coracaoNaTela() {
    const el = document.createElement('div'); el.textContent = '❤';
    el.style.cssText = 'position:fixed;z-index:30;left:50%;top:38%;transform:translate(-50%,-50%) scale(.4);font-size:64px;color:#e8405a;opacity:0;transition:transform 1.1s ease, opacity 1.1s ease;pointer-events:none;text-shadow:0 3px 0 #000';
    (document.getElementById('raizJogo') || document.body).appendChild(el);
    requestAnimationFrame(() => { el.style.opacity = '1'; el.style.transform = 'translate(-50%,-80%) scale(1)'; });
    setTimeout(() => { el.style.opacity = '0'; }, 1300); setTimeout(() => el.remove(), 2600);
  }
  // (8.1.2, pedido do Herick) A CARTA É REATIVA A QUEM NAMORA COM ELE (E.par: { id, nome, fem, ap, roupa }, montado pelo parAtual da cidade):
  //   cada um com o próprio rosto, a própria roupa e as próprias falas [antes de abrir, depois de assinar, "vou sair do trabalho" (só para quem
  //   trabalha no mesmo lugar que ele)]. Sem namorar ninguém, a cena é dele sozinho: o envelope por baixo da porta, a leitura na beira da
  //   cama e, depois de assinar, as mensagens de quem é mais amigo dele.
  const PAR_CARTA = {
    lucia: { lugar: 'cafeteria', antes: 'Vai dar certo, amor. Eu confio.', depois: 'Eu sabia! Estou muito orgulhosa de você.', sai: 'Nem pense em recusar isso por causa de mim. É o seu sonho! Vai dar tudo certo no meu trabalho.' },
    julia: { antes: XV('Abre logo! Eu tô com o coração a mil, parece final de campeonato.', 'Open it already! My heart’s racing like it’s a final.', '¡Ábrela ya! Tengo el corazón a mil, parece una final.', 'Aprila subito! Ho il cuore a mille, sembra una finale.', 'Ouvre vite ! J’ai le cœur à cent à l’heure, on dirait une finale.'),
      depois: XV('Profissional! Agora é treino sério: amanhã cedo a gente corre junto. E eu vou na frente.', 'A pro! Now it’s serious training: tomorrow morning we run together. And I’ll be ahead.', '¡Profesional! Ahora es entrenamiento en serio: mañana temprano corremos juntos. Y yo voy adelante.|¡Profesional! Ahora es entrenamiento en serio: mañana temprano corremos juntas. Y yo voy adelante.', 'Professionista! Adesso ci si allena sul serio: domattina corriamo insieme. E io sto davanti.', 'Pro ! Maintenant, c’est du sérieux : demain matin on court ensemble. Et je serai devant.') },
    joao: { antes: XV('E atenção, torcida: lá vem ela, a carta! Abre, abre, que eu não aguento.', 'Attention, fans: here it comes, the letter! Open it, open it, I can’t take it.', '¡Atención, hinchada: ahí viene, la carta! Ábrela, ábrela, que no aguanto.', 'Attenzione, tifosi: eccola, la lettera! Aprila, aprila, che non resisto.', 'Attention, supporters : la voilà, la lettre ! Ouvre, ouvre, je n’en peux plus.'),
      depois: XV('É GOL! É do meu amor! Eu vi você aprender a chutar, e agora é jogador profissional. Eu vou chorar, narra você.|É GOL! É do meu amor! Eu vi você aprender a chutar, e agora é jogadora profissional. Eu vou chorar, narra você.', 'GOAL! By my love! I watched you grow on the pitch, and now you’re a professional. I’m going to cry, you do the commentary.', '¡GOL! ¡De mi amor! Te vi crecer en la cancha, y ahora eres profesional. Voy a llorar, narra tú.', 'GOL! Del mio amore! Ti ho visto crescere in campo, e adesso sei un professionista. Mi viene da piangere, fai tu la telecronaca.|GOL! Del mio amore! Ti ho vista crescere in campo, e adesso sei una professionista. Mi viene da piangere, fai tu la telecronaca.', 'BUT ! De mon amour ! Je t’ai vu grandir sur le terrain, et te voilà pro. Je vais pleurer, commente à ma place.|BUT ! De mon amour ! Je t’ai vue grandir sur le terrain, et te voilà pro. Je vais pleurer, commente à ma place.') },
    carla: { lugar: 'pizzaria', antes: XV('Abre. Pior que segunda-feira na pizzaria não pode ser.', 'Open it. It can’t be worse than a Monday at the pizzeria.', 'Ábrela. Peor que un lunes en la pizzería no puede ser.', 'Aprila. Peggio di un lunedì in pizzeria non può essere.', 'Ouvre. Ça ne peut pas être pire qu’un lundi à la pizzeria.'),
      depois: XV('Tá. Eu tô chorando, mas é a cebola. Não tem cebola? Então é orgulho mesmo.', 'Fine. I’m crying, but it’s the onions. No onions? Then it’s pride.', 'Bueno. Estoy llorando, pero es la cebolla. ¿No hay cebolla? Entonces es orgullo.', 'Va bene. Sto piangendo, ma è la cipolla. Non c’è cipolla? Allora è orgoglio.', 'Bon. Je pleure, mais c’est l’oignon. Il n’y a pas d’oignon ? Alors c’est de la fierté.'),
      sai: XV('Pizza a gente entrega de qualquer jeito. Um contrato desses não bate na porta duas vezes. Vai, que do forno cuido eu.', 'Pizzas get delivered one way or another. A contract like this doesn’t knock twice. Go, I’ll look after the oven.', 'Las pizzas se entregan de cualquier modo. Un contrato así no llama dos veces. Ve, que del horno me encargo yo.', 'Le pizze si consegnano in ogni caso. Un contratto così non bussa due volte. Vai, al forno ci penso io.', 'Les pizzas, on les livrera de toute façon. Un contrat pareil ne frappe pas deux fois. Vas-y, je m’occupe du four.') },
    rosa: { lugar: 'mercado', antes: XV('Ai, eu já sonhei com essa carta! Quer dizer, na novela era um testamento, mas vai, abre!', 'Oh, I dreamed about this letter! Well, in the soap opera it was a will, but go on, open it!', '¡Ay, ya soñé con esta carta! Bueno, en la novela era un testamento, ¡pero ábrela!', 'Oh, questa lettera l’ho sognata! Cioè, nella telenovela era un testamento, ma dai, aprila!', 'Oh, j’ai rêvé de cette lettre ! Enfin, dans le feuilleton c’était un testament, mais vas-y, ouvre !'),
      depois: XV('Eu avisei a cidade inteira que você ia conseguir! Ai, me segura, que eu tô chorando mais que no último capítulo.', 'I told the whole town you’d make it! Oh, hold me, I’m crying more than in the final episode.', '¡Le dije a todo el pueblo que lo ibas a lograr! Ay, sostenme, que lloro más que en el último capítulo.', 'L’avevo detto a tutto il paese che ce l’avresti fatta! Oh, tienimi, piango più che all’ultima puntata.', 'J’avais dit à toute la ville que tu y arriverais ! Oh, tiens-moi, je pleure plus qu’au dernier épisode.'),
      sai: XV('Do mercado você pode sair sossegado: do caixa cuido eu. E pode deixar que eu conto pra freguesia, uma por uma.|Do mercado você pode sair sossegada: do caixa cuido eu. E pode deixar que eu conto pra freguesia, uma por uma.', 'You can leave the market in peace: I’ll take care of the register. And I’ll tell the customers myself, one by one.', 'Del mercado puedes irte en paz: de la caja me encargo yo. Y a los clientes se lo cuento yo, uno por uno.', 'Dal mercato puoi andartene in pace: alla cassa ci penso io. E ai clienti lo racconto io, uno per uno.', 'Tu peux quitter le marché l’esprit tranquille : la caisse, je m’en occupe. Et je le raconterai aux clients, un par un.') },
    cadu: { lugar: 'mercado', antes: XV('Eu fiz uma tabela com os prós e os contras de cada clube. Mas primeiro... abre.', 'I made a chart with the pros and cons of every club. But first... open it.', 'Hice una tabla con los pros y los contras de cada club. Pero primero... ábrela.', 'Ho fatto una tabella con i pro e i contro di ogni squadra. Ma prima... aprila.', 'J’ai fait un tableau avec les pour et les contre de chaque club. Mais d’abord... ouvre.'),
      depois: XV('Eu anotei a data. É para a gente lembrar desse dia todo ano.', 'I wrote down the date. So we can remember this day every year.', 'Anoté la fecha. Para que recordemos este día todos los años.', 'Mi sono segnato la data. Così ricorderemo questo giorno ogni anno.', 'J’ai noté la date. Pour qu’on se souvienne de ce jour chaque année.'),
      sai: XV('Eu já refiz a escala do mercado sem você. Fiz ontem, na verdade. Eu tinha certeza que ia dar certo.', 'I already redid the market schedule without you. Yesterday, actually. I was sure it would work out.', 'Ya rehíce los turnos del mercado sin ti. Ayer, en realidad. Estaba seguro de que saldría bien.', 'Ho già rifatto i turni del mercato senza di te. Ieri, in realtà. Ero sicuro che sarebbe andata bene.', 'J’ai déjà refait le planning du marché sans toi. Hier, en fait. J’étais sûr que ça marcherait.') },
    violeta: { lugar: 'estudioVioleta', antes: XV('Se der ruim, eu tenho sorvete. Se der certo, eu tenho sorvete também. Abre.', 'If it’s bad, I’ve got ice cream. If it’s good, I’ve got ice cream too. Open it.', 'Si sale mal, tengo helado. Si sale bien, también tengo helado. Ábrela.', 'Se va male, ho il gelato. Se va bene, ho il gelato lo stesso. Aprila.', 'Si c’est mauvais, j’ai de la glace. Si c’est bon, j’ai de la glace aussi. Ouvre.'),
      depois: XV('Guarda o envelope. Eu vou emoldurar com moldura preta e chorar escondido.', 'Keep the envelope. I’ll put it in a black frame and cry in secret.', 'Guarda el sobre. Lo voy a enmarcar en negro y a llorar a escondidas.', 'Tieni la busta. La metto in una cornice nera e piango di nascosto.', 'Garde l’enveloppe. Je l’encadre en noir et je pleure en cachette.'),
      sai: XV('Vai. O estúdio fica, o desenho fica, eu fico. E tem ônibus. Meu pai sabe a tabela de cor.', 'Go. The studio stays, the drawings stay, I stay. And there’s a bus. My dad knows the timetable by heart.', 'Ve. El estudio se queda, los dibujos se quedan, yo me quedo. Y hay bus. Mi papá se sabe los horarios.', 'Vai. Lo studio resta, i disegni restano, io resto. E c’è l’autobus. Mio padre sa gli orari a memoria.', 'Vas-y. Le studio reste, les dessins restent, moi aussi. Et il y a un bus. Mon père connaît les horaires par cœur.') },
    indigo: { lugar: 'lojaIndigo', antes: XV('Respire. Papel nenhum decide quem você é. Ele só decide o endereço.', 'Breathe. No paper decides who you are. It only decides the address.', 'Respira. Ningún papel decide quién eres. Solo decide la dirección.', 'Respira. Nessun foglio decide chi sei. Decide solo l’indirizzo.', 'Respire. Aucun papier ne décide de qui tu es. Il décide juste de l’adresse.'),
      depois: XV('Parabéns. Agora com licença, eu vou precisar do meu próprio lenço.', 'Congratulations. Now excuse me, I’ll need my own handkerchief.', 'Felicidades. Con permiso, voy a necesitar mi propio pañuelo.', 'Congratulazioni. Ora scusami, mi servirà il mio fazzoletto.', 'Félicitations. Excuse-moi, je vais avoir besoin de mon propre mouchoir.'),
      sai: XV('Vá. Eu tenho agulha, tenho trem e tenho paciência. Só não aceite uniforme mal cortado.', 'Go. I have a needle, a train and patience. Just don’t accept a badly cut uniform.', 'Ve. Tengo aguja, tren y paciencia. Solo no aceptes un uniforme mal cortado.', 'Vai. Ho ago, treno e pazienza. Solo, non accettare una divisa tagliata male.', 'Vas-y. J’ai une aiguille, un train et de la patience. Mais n’accepte pas un maillot mal coupé.') },
    breno: { lugar: 'casaBreno', antes: XV('Seja o que for, você não muda de tamanho por causa de um papel. Vai. Abre.', 'Whatever it says, a piece of paper doesn’t change your worth. Go on. Open it.', 'Diga lo que diga, un papel no cambia lo que vales. Dale. Ábrela.', 'Qualunque cosa dica, un foglio non cambia quanto vali. Dai. Aprila.', 'Quoi que ça dise, un papier ne change pas ta valeur. Vas-y. Ouvre.'),
      depois: XV('Cara... olha isso. Eu estou com o olho suado. É suor. Parabéns!', 'Man... look at that. My eyes are sweating. It’s sweat. Congrats!', 'Mira eso... Me sudan los ojos. Es sudor. ¡Felicidades!', 'Guarda qua... Mi sudano gli occhi. È sudore. Complimenti!', 'Regarde ça... J’ai les yeux qui transpirent. C’est de la sueur. Félicitations !'),
      sai: XV('Vai. Sério. Eu já segurei gente que queria ir e já fui segurado. Não presta. A Morena faz esse trajeto em três horas.', 'Go. Really. I’ve held on to people who wanted to leave, and I’ve been held. It’s no good. Morena makes that trip in three hours.', 'Ve. En serio. Ya retuve a gente que quería irse y me retuvieron. No sirve. Morena hace ese viaje en tres horas.', 'Vai. Sul serio. Ho trattenuto chi voleva andare e sono stato trattenuto. Non funziona. Morena fa quel tragitto in tre ore.', 'Vas-y. Sérieux. J’ai déjà retenu quelqu’un qui voulait partir. Ça ne marche pas. Morena fait ce trajet en trois heures.') },
  };
  const TX_CARTA = {
    porta: XV('Passaram um envelope por baixo da porta...', 'Someone slid an envelope under the door...', 'Pasaron un sobre por debajo de la puerta...', 'Hanno infilato una busta sotto la porta...', 'On a glissé une enveloppe sous la porte...'),
    peneira: XV('É da peneira. Olha a minha mão, tá tremendo.', 'It’s from the tryout. Look at my hand, it’s shaking.', 'Es de la prueba. Mira mi mano, está temblando.', 'È del provino. Guarda la mia mano, trema.', 'Ça vient de la détection. Regarde ma main, elle tremble.'),
    sozinho: XV('Tá. Somos só eu e essa carta. Um... dois... três.', 'Okay. It’s just me and this letter. One... two... three.', 'Bueno. Somos solo yo y esta carta. Uno... dos... tres.', 'Va bene. Siamo solo io e questa lettera. Uno... due... tre.', 'Bon. Il n’y a que moi et cette lettre. Un... deux... trois.'),
    silencio: XV('Este quarto nunca ficou tão quieto. Eu precisava contar isso para alguém.', 'This room has never been this quiet. I need to tell someone.', 'Este cuarto nunca estuvo tan callado. Necesito contárselo a alguien.', 'Questa stanza non è mai stata così silenziosa. Devo dirlo a qualcuno.', 'Cette chambre n’a jamais été aussi silencieuse. Il faut que je le dise à quelqu’un.'),
    fimMsg: XV('Sozinho no quarto, mas não sozinho nessa.|Sozinha no quarto, mas não sozinha nessa.', 'Alone in this room, but not alone in this.', 'Solo en el cuarto, pero no solo en esto.|Sola en el cuarto, pero no sola en esto.', 'Solo nella stanza, ma non solo in questa storia.|Sola nella stanza, ma non sola in questa storia.', 'Seul dans la chambre, mais pas seul dans l’aventure.|Seule dans la chambre, mais pas seule dans l’aventure.'),
    cl1: XV('Aqui é do {0}. A sua assinatura chegou. Bem-vindo!|Aqui é do {0}. A sua assinatura chegou. Bem-vinda!', 'This is {0}. We’ve received your signed contract. Welcome!', 'Te escribimos de {0}. Llegó tu firma. ¡Te damos la bienvenida!', 'Qui {0}. La tua firma è arrivata. Ti diamo il benvenuto!', 'Ici {0}. Ta signature est bien arrivée. Bienvenue !'), clE: XV('Obrigado! Ainda não caiu a ficha.|Obrigada! Ainda não caiu a ficha.', 'Thank you! It hasn’t sunk in yet.', '¡Gracias! Todavía no lo creo.', 'Grazie! Non ci credo ancora.', 'Merci ! Je n’y crois pas encore.'), cl2: XV('Descansa hoje. O primeiro jogo já está marcado.', 'Rest today. The first match is already set.', 'Descansa hoy. El primer partido ya tiene fecha.', 'Oggi riposa. La prima partita è già fissata.', 'Repose-toi aujourd’hui. Le premier match est déjà fixé.'),   // (9.11.0)
    eu: XV('Chegou! Assinei com o {0}. Ainda não caiu a ficha.', 'It came! I signed with {0}. It hasn’t sunk in yet.', '¡Llegó! Firmé con {0}. Todavía no lo creo.', 'È arrivata! Ho firmato con il {0}. Non ci credo ancora.', 'Elle est arrivée ! J’ai signé avec {0}. Je ne réalise pas encore.'),
    saio: XV('Mas isso significa que eu vou ter que sair do trabalho. Eu não queria te deixar na mão.', 'But that means I’ll have to leave the job. I didn’t want to let you down.', 'Pero eso significa que voy a tener que dejar el trabajo. No quería fallarte.', 'Ma questo significa che dovrò lasciare il lavoro. Non volevo lasciarti nei guai.', 'Mais ça veut dire que je vais devoir quitter le travail. Je ne voulais pas te laisser tomber.'),
  };
  // as mensagens de quem é mais amigo (a cena sozinho): [o nome no celular, 1ª, 2ª ({0} = o clube)]
  const MSG_CARTA = {
    lucia: ['Lúcia', XV('Saiu a carta? Me conta, eu queimei dois cafés de nervoso!', 'Did the letter come? Tell me, I burned two coffees from nerves!', '¿Llegó la carta? ¡Cuéntame, quemé dos cafés de los nervios!', 'È arrivata la lettera? Dimmi, ho bruciato due caffè per l’ansia!', 'La lettre est arrivée ? Raconte, j’ai brûlé deux cafés de stress !'), XV('{0}! Eu sabia! Tem bolo te esperando.', '{0}! I knew it! There’s cake waiting for you.', '¡{0}! ¡Lo sabía! Te espera un pastel.', '{0}! Lo sapevo! C’è una torta che ti aspetta.', '{0} ! Je le savais ! Un gâteau t’attend.')],
    joao: ['João', XV('E aí? E aí? E aí? Fala logo!', 'So? So? So? Tell me already!', '¿Y? ¿Y? ¿Y? ¡Habla ya!', 'Allora? Allora? Allora? Parla!', 'Alors ? Alors ? Alors ? Parle !'), XV('{0}! É PROFISSIONAL! Eu já narrei isso pra rua inteira.', '{0}! A PRO! I already announced it to the whole street.', '¡{0}! ¡PROFESIONAL! Ya se lo narré a toda la calle.', '{0}! PROFESSIONISTA! L’ho già annunciato a tutta la strada.', '{0} ! PRO ! Je l’ai déjà annoncé à toute la rue.')],
    julia: ['Júlia', XV('Chegou? Se não chegou, corre 5 km que passa.', 'Did it come? If not, run 5 km, it helps.', '¿Llegó? Si no llegó, corre 5 km y se te pasa.', 'È arrivata? Se no, corri 5 km e passa.', 'Elle est arrivée ? Sinon, cours 5 km, ça passe.'), XV('{0}! Agora é treino de gente grande. Parabéns!', '{0}! Now it’s grown-up training. Congratulations!', '¡{0}! Ahora es entrenamiento de verdad. ¡Felicidades!', '{0}! Adesso ci si allena sul serio. Complimenti!', '{0} ! Maintenant, on passe aux choses sérieuses. Bravo !')],
    carla: ['Carla', XV('Abriu a carta ou tá olhando pra ela?', 'Did you open the letter or are you staring at it?', '¿Abriste la carta o la estás mirando?', 'Hai aperto la lettera o la stai fissando?', 'Tu as ouvert la lettre ou tu la regardes ?'), XV('{0}. Tá bom. Tô sorrindo, não espalha.', '{0}. All right. I’m smiling, don’t spread it.', '{0}. Está bien. Estoy sonriendo, no lo cuentes.', '{0}. Va bene. Sto sorridendo, non dirlo in giro.', '{0}. D’accord. Je souris, ne le répète pas.')],
    rosa: ['Rosa', XV('O carteiro passou aí que eu vi! E aí, o que dizia?', 'The mail carrier went by, I saw! So, what did it say?', '¡El cartero pasó por ahí, lo vi! ¿Y, qué decía?', 'Il postino è passato, l’ho visto! Allora, che diceva?', 'Le facteur est passé, je l’ai vu ! Alors, ça disait quoi ?'), XV('{0}! Tô chorando no caixa! A fila que espere!', '{0}! I’m crying at the register! The line can wait!', '¡{0}! ¡Estoy llorando en la caja! ¡Que espere la fila!', '{0}! Sto piangendo alla cassa! La fila aspetti!', '{0} ! Je pleure à la caisse ! La file attendra !')],
    cadu: ['Cadu', XV('Desculpa perguntar, mas... chegou a carta?', 'Sorry to ask, but... did the letter come?', 'Perdona que pregunte, pero... ¿llegó la carta?', 'Scusa se chiedo, ma... è arrivata la lettera?', 'Désolé de demander, mais... la lettre est arrivée ?'), XV('{0}. Anotei no caderno, com a data de hoje. Parabéns de verdade.', '{0}. I wrote it in my notebook, with today’s date. Truly, congratulations.', '{0}. Lo anoté en el cuaderno, con la fecha de hoy. Felicidades de verdad.', '{0}. L’ho scritto sul quaderno, con la data di oggi. Complimenti davvero.', '{0}. Je l’ai noté dans mon carnet, à la date d’aujourd’hui. Sincèrement, bravo.')],
    violeta: ['Violeta', XV('E a carta? Eu desenhei onze envelopes de nervoso. Fala!', 'What about the letter? I drew eleven envelopes from nerves. Tell me!', '¿Y la carta? Dibujé once sobres de los nervios. ¡Cuenta!', 'E la lettera? Ho disegnato undici buste per il nervoso. Dimmi!', 'Et la lettre ? J’ai dessiné onze enveloppes de nervosité. Parle !'), XV('{0}! Eu gritei e o Osvaldo caiu da cadeira. Orgulho enorme!', '{0}! I screamed and Osvaldo fell off his chair. So proud!', '¡{0}! Grité y Osvaldo se cayó de la silla. ¡Qué orgullo!', '{0}! Ho urlato e Osvaldo è caduto dalla sedia. Che orgoglio!', '{0} ! J’ai crié et Osvaldo est tombé de sa chaise. Trop fière !')],
    indigo: ['Índigo', XV('Perdoe a curiosidade. A carta chegou? Já passei a mesma camisa quatro vezes.', 'Forgive my curiosity. Has the letter come? I’ve ironed the same shirt four times.', 'Perdona la curiosidad. ¿Llegó la carta? Ya planché la misma camisa cuatro veces.', 'Perdona la curiosità. È arrivata la lettera? Ho stirato la stessa camicia quattro volte.', 'Pardonne ma curiosité. La lettre est arrivée ? J’ai repassé quatre fois la même chemise.'), XV('{0}. As cores são boas. Você vai ficar bem nelas. Parabéns, de verdade.', '{0}. Good colors. They’ll suit you. Congratulations, truly.', '{0}. Buenos colores. Te van a quedar bien. Felicidades, de verdad.', '{0}. Bei colori. Ti staranno bene. Congratulazioni, davvero.', '{0}. Belles couleurs. Elles t’iront bien. Félicitations, vraiment.')],
    breno: ['Breno', XV('E a carta? Eu não consigo nem olhar o gráfico hoje. Saiu?', 'What about the letter? I can’t even look at the charts today. Is it out?', '¿Y la carta? Hoy ni puedo mirar el gráfico. ¿Salió?', 'E la lettera? Oggi non riesco nemmeno a guardare i grafici. È arrivata?', 'Et la lettre ? Je n’arrive même pas à regarder les graphiques. Elle est là ?'), XV('{0}! TÁ MALUCO! Quer dizer: parabéns, estou muito feliz por você. TÁ MALUCO!', '{0}! NO WAY! I mean: congrats, I’m very happy for you. NO WAY!', '¡{0}! ¡QUÉ LOCURA! Digo: felicidades, estoy muy feliz por ti. ¡QUÉ LOCURA!', '{0}! PAZZESCO! Cioè: complimenti, sono felicissimo per te. PAZZESCO!', '{0} ! C’EST FOU ! Enfin : félicitations, je suis très heureux pour toi. C’EST FOU !')],
    toninho: ['Toninho', XV('E aí, chefe, chegou o papel?', 'Hey boss, did the paper come?', '¿Qué tal, jefe, llegó el papel?|¿Qué tal, jefa, llegó el papel?', 'Allora, capo, è arrivata la carta?', 'Alors, chef, le papier est arrivé ?'), XV('{0}! Jogador meu não entra em campo de cabelo feio. Passa aqui, chefe.', '{0}! No player of mine steps on the pitch with bad hair. Come by, boss.', '¡{0}! Ningún jugador mío entra a la cancha mal peinado. Pasa por aquí, jefe.|¡{0}! Ninguna jugadora mía entra a la cancha mal peinada. Pasa por aquí, jefa.', '{0}! Nessuno dei miei entra in campo con i capelli brutti. Passa di qua, capo.', '{0} ! Aucun de mes joueurs n’entre sur le terrain mal coiffé. Passe me voir, chef.')],
    damiao: ['Seu Damião', XV('O carteiro me disse que passou aí. Abre com calma.', 'The mail carrier told me he stopped there. Open it calmly.', 'El cartero me dijo que pasó por ahí. Ábrela con calma.', 'Il postino mi ha detto che è passato. Aprila con calma.', 'Le facteur m’a dit qu’il était passé. Ouvre-la calmement.'), XV('{0}. Quinze anos de várzea e eu ainda me arrepio. Vai lá e não esquece da gente.', '{0}. Fifteen years of amateur football and I still get goosebumps. Go, and don’t forget us.', '{0}. Quince años de barrio y todavía se me eriza la piel. Ve, y no te olvides de nosotros.', '{0}. Quindici anni di campetti e mi viene ancora la pelle d’oca. Vai, e non dimenticarti di noi.', '{0}. Quinze ans de foot de quartier et j’en ai encore des frissons. Vas-y, et ne nous oublie pas.')],
  };
  async function falaPar(P, texto) {
    const A = S.lucia; if (A) A.fala = true;
    await Dialogo.mostrar([texto], { nome: P.nome, voz: P.fem ? 0 : 3, manter: true });
    if (A) A.fala = false; Dialogo.esconder();
  }
  async function cartaPeneira(E) {
    let SB = null; try { SB = await Fases.carregar('serieb'); } catch (e) { console.warn('[Fase 2] serieb.js:', e); }
    const c0 = API.historia.ler('cidade') || {}, ofertas = (c0.pro && c0.pro.ofertas) || [], P = E.par && E.par.ap ? E.par : null, FP = P ? PAR_CARTA[P.id] || PAR_CARTA.lucia : null;
    const J = S.jog, bx = Q.cama.x1 - 0.12;
    S.escuro = false; missao('');
    let L = null;
    if (P) {                                                             // com quem ele namora, sentados na beira da cama
      mudarLugar('quarto', bx, -1.6, 0.35, 0);
      J.seguir = true; J.pose = poseCarta; J.assento = 0.53; J.x = bx; J.z = -1.5; J.yaw = J.yawAlvo = 0.3; fazCarta(J);
      L = criarPessoaF2(P.ap, P.roupa); S.lucia = L; L.pose = poseSentado; L.assento = 0.53; L.x = bx; L.z = -2.45; L.yaw = L.yawAlvo = -0.3;
      S.camEspecial = [0.9, 1.6, -0.05, bx + 0.1, 0.95, -1.98]; S.camSnap = true;
      await preto(false, 900); await esperar(500);
      await dizer(['jog', T('Vamos lá, vamos ver isso...')]);
      await falaPar(P, tv(FP.antes));
    } else {                                                             // sozinho: o envelope por baixo da porta
      const px = Q.pSaida.spot[0], pz = Q.pSaida.spot[1];
      mudarLugar('quarto', px + 2.0, pz - 1.0, Math.PI * 1.1, 0); J.seguir = true;
      const G = new Lote(); G.caixa(0.15, 0.012, 0.22, 0xf4f0e4, 0, 0, 0); G.caixa(0.03, 0.014, 0.03, 0xc8352b, 0, 0.002, 0);
      const env = G.malha(MAT_CORES); env.position.set(px - 0.3, 0.012, pz); S.quarto.g.add(env);
      S.camEspecial = [px + 3.0, 2.15, pz + 2.5, px + 0.75, 0.35, pz - 0.1]; S.camSnap = true;
      await preto(false, 900); await esperar(500);
      const ini = performance.now(); await new Promise((ok) => { const f = (n) => { const k = Math.min(1, (n - ini) / 700); env.position.x = px - 0.3 + 0.45 * k; if (k < 1 && S) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });   // o envelope desliza para dentro
      await dizer(['jog', T(TX_CARTA.porta)]);
      await andar(J, [[px + 0.62, pz]], 1.6); J.yawAlvo = Math.PI; await esperar(500);
      S.quarto.g.remove(env); env.geometry.dispose(); fazCarta(J); await esperar(300);
      await dizer(['jog', T(TX_CARTA.peneira)]);
      await preto(true, 450);
      J.rota = null; J.pose = poseCarta; J.assento = 0.53; J.x = bx; J.z = -1.5; J.yaw = J.yawAlvo = 0.3;
      S.camEspecial = [0.9, 1.6, 0.2, bx + 0.1, 0.95, -1.5]; S.camSnap = true;
      await preto(false, 600); await esperar(500);
      await dizer(['jog', T(TX_CARTA.sozinho)]);
    }
    if (!SB || !ofertas.length) { await dizer(['jog', T('Hmm... a carta veio sem as propostas.')]); tirarCarta(J); return; }
    const i = await SB.carta.mostrar(ofertas, nomeJog()), o = ofertas[i] || ofertas[0];
    const antigo = S.dados.emprego;
    // grava o contrato no save da cidade (clube, temporada, luvas) e troca o emprego pelo clube; o emprego de antes fica para a despedida (vidaB.js)
    try { const c = API.historia.ler('cidade') || {}; SB.aceitarOferta(c, ofertas.indexOf(o)); if (antigo && antigo !== 'clube' && !c.exEmprego) c.exEmprego = { k: antigo, dia: c.dia || 1 }; API.historia.gravar('cidade', c); } catch (e) { console.warn('[Fase 2] contrato:', e); }
    S.dados.emprego = 'clube'; gravar('fim'); mariposa('historia');   // assinar com o clube
    await dizer(['jog', SB.fraseOferta(o)]);
    if (L) {
      if (FP.lugar && FP.lugar === antigo) {                             // trabalha com ela (ou com ele): a conversa é sobre deixar o trabalho
        await dizer(['jog', T(TX_CARTA.saio)]);
        await falaPar(P, tv(FP.sai));
        await dizer(['jog', Tg('Obrigado, amor. De verdade.')]);
      } else {
        await falaPar(P, tv(FP.depois));
        await dizer(['jog', Tg('Obrigado por estar sempre do meu lado.')]);
      }
      // de pé, de frente, mãos dadas; o beijo fica no corte para o preto
      await preto(true, 500);
      tirarCarta(J);
      J.pose = poseMaosDadas; J.x = 0.15; J.z = 0.55; L.pose = poseMaosDadas; L.x = 0.15; L.z = -0.25;
      J.yaw = J.yawAlvo = Math.PI / 2; L.yaw = L.yawAlvo = -Math.PI / 2;
      S.camEspecial = [3.3, 1.45, 0.15, 0.15, 1.0, 0.15]; S.camSnap = true;
      await preto(false, 600); await esperar(1300);
      coracaoNaTela(); await preto(true, 1200); await esperar(500);
      J.pose = 'pe'; J.x = -1.0; J.z = 0.6; J.yaw = J.yawAlvo = 0;
      S.palco.remove(L.m.raiz); if (L.blob) S.palco.remove(L.blob); S.elenco = S.elenco.filter((x) => x !== L); S.lucia = null;
      S.camEspecial = null; S.camSnap = true;
      await preto(false, 700);
    } else {                                                             // sozinho: o silêncio do quarto e o celular (quem tem mais corações com ele)
      await dizer(['jog', T(TX_CARTA.silencio)]);
      const am = c0.amizade || {}, id = Object.keys(MSG_CARTA).filter((k) => (am[k] | 0) >= 10).sort((a, b) => am[b] - am[a])[0] || (c0.modoCarreira ? 'damiao' : 'joao'), MC = MSG_CARTA[id];
      let clubeN = ''; try { clubeN = SB.dados && SB.dados.nomeClube ? SB.dados.nomeClube(o.k) : ''; } catch (e) { clubeN = ''; }
      const clubeMsg = ((c0.modoCarreira || {}).comeco | 0) >= 1 && !Object.keys(MSG_CARTA).some((k) => (am[k] | 0) >= 10);   // (9.11.0) a carreira que começa na peneira: ninguém da cidadezinha o conhece ainda, quem escreve é o clube
      try { await celularMensagens(clubeMsg ? clubeN || MC[0] : MC[0], clubeMsg ? [[false, tv(TX_CARTA.cl1, clubeN)], [true, tv(TX_CARTA.clE)], [false, tv(TX_CARTA.cl2)]] : [[false, tv(MC[1])], [true, tv(TX_CARTA.eu, clubeN)], [false, tv(MC[2], clubeN)]]); } catch (e) { console.warn('[Fase 2] mensagens da carta:', e); const el = document.getElementById('f2Celular'); if (el) el.remove(); }
      if (!clubeMsg) await dizer(['jog', tv(TX_CARTA.fimMsg)]);
      await preto(true, 450); tirarCarta(J); J.pose = 'pe'; J.x = -1.0; J.z = 0.6; J.yaw = J.yawAlvo = 0; S.camEspecial = null; S.camSnap = true; await preto(false, 600);
    }
    await dizer(['jog', T('Uma nova jornada vai começar agora.')]);
    try {
      const c = API.historia.ler('cidade') || {}, T0 = c.pro && c.pro.temporada, v = T0 && T0.vagas.find((x) => x.comp === 'liga' || x.comp === 'est');
      if (v) { const DS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo']; missao(Tf('Missão: o primeiro jogo é na {0} (dia {1}) às {2}. O ônibus do clube passa no ponto da avenida 1h30 antes.', T(DS[diaSem(v.dia)]), v.dia, String(Math.floor(v.h)).padStart(2, '0') + ':' + String(Math.round((v.h % 1) * 60)).padStart(2, '0'))); }
    } catch (e) { /* nada */ }
  }
  // ---- acordou depois do encontro (cidade.js: { acordar: 'encontro', demissao: 'mercado' | 'pizzaria' | null })
  const CONTATO_EMPREGO = { mercado: 'Mercadinho Bom Preço', pizzaria: 'Mário (Pizzaria)' };
  // as mensagens do celular: aparecem uma a uma (tocar na tela adianta todas). Nunca prende o jogo: se o relógio da página travar
  //   ou algo der errado, o botão Fechar aparece mesmo assim, e sem ninguém fechar o celular some sozinho um tempo depois.
  function celularMensagens(contato, msgs) {
    return new Promise((ok) => {
      const el = document.createElement('div'); el.id = 'f2Celular';
      el.style.cssText = 'position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(0,0,0,.35);';
      const cel = document.createElement('div');
      cel.style.cssText = 'width:min(250px,70vw);height:min(330px,calc(92 * var(--avh, 1vh)));background:#1c1c1f;border:4px solid #3a3a3e;border-radius:18px;padding:10px 8px;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;font-family:var(--font-body);box-shadow:0 6px 0 rgba(0,0,0,.4);';
      const topo = document.createElement('div'); topo.textContent = T(contato);
      topo.style.cssText = 'flex:0 0 auto;font:700 13px/1.2 var(--font-display);color:#fff0c8;text-align:center;padding:4px 0 6px;border-bottom:2px solid #3a3a3e;';
      const lista = document.createElement('div'); lista.style.cssText = 'flex:1 1 0;min-height:0;display:flex;flex-direction:column;gap:6px;overflow-y:auto;overscroll-behavior:contain;padding-top:4px;';
      const ok_ = document.createElement('button'); ok_.type = 'button'; ok_.className = 'pxBtn pxPrim'; ok_.textContent = T('Fechar'); ok_.style.cssText = 'flex:0 0 auto;align-self:center;height:34px;min-height:0;padding:0 18px;font-size:13px;visibility:hidden;';
      cel.append(topo, lista, ok_); el.appendChild(cel); ($('raizJogo') || document.body).appendChild(el);
      let i = 0, feito = false, tProx = 0, tVig = 0, tFim = 0;
      const fechar = () => { if (feito) return; feito = true; clearTimeout(tProx); clearTimeout(tVig); clearTimeout(tFim); el.remove(); ok(); };
      const bolha = (eu, txt) => {
        const b = document.createElement('div'); b.textContent = txt;
        b.style.cssText = 'flex:0 0 auto;max-width:82%;padding:6px 8px;font:600 12px/1.3 var(--font-body);border-radius:10px;' + (eu ? 'align-self:flex-end;background:#3fa34d;color:#fff;' : 'align-self:flex-start;background:#f2f2ee;color:#1c1c1f;');
        lista.appendChild(b); lista.scrollTop = lista.scrollHeight;
      };
      const terminar = () => {                                             // todas na tela: o Fechar aparece; sem ninguém tocar, fecha sozinho
        while (i < msgs.length) { const [eu, txt] = msgs[i++]; bolha(eu, txt); }
        ok_.style.visibility = 'visible'; lista.scrollTop = lista.scrollHeight;
        clearTimeout(tFim); tFim = setTimeout(fechar, 15000);
      };
      const prox = () => {
        if (feito) return;
        if (!S || !S.ativo) { fechar(); return; }
        if (i >= msgs.length) { terminar(); return; }
        try { const [eu, txt] = msgs[i++]; bolha(eu, txt); try { somClique(); } catch (e) { /* sem som */ } } catch (e) { console.error('[Fase 2] celular:', e); terminar(); return; }
        tProx = setTimeout(prox, 1400);
      };
      ok_.onclick = (ev) => { ev.stopPropagation(); fechar(); };
      el.addEventListener('click', () => { if (feito) return; if (ok_.style.visibility === 'visible') fechar(); else { clearTimeout(tProx); terminar(); } });
      tProx = setTimeout(prox, 500);
      tVig = setTimeout(() => { if (!feito && ok_.style.visibility !== 'visible') terminar(); }, 600 + msgs.length * 1400 + 3000);   // vigia: o Fechar sempre aparece
    });
  }
  async function acordarDoEncontro(demissao) {
    const J = S.jog;
    mudarLugar('quarto', 0, 0, 0, 0); aparecerNaCama(); missao('');
    await preto(false, 900); await esperar(600);
    await dizer(['jog', T('Que noite boa ontem...')]);
    J.seguir = true; J.pose = 'pe'; J.x = -1.9; J.z = -1.3; J.yaw = J.yawAlvo = 0; J.ySnap = true; await esperar(300);
    if (demissao) {
      J.pose = poseCelular; J.yaw = J.yawAlvo = -Math.PI / 2; await esperar(700);
      // a pizzaria: o Mário tinha liberado o domingo para o encontro, e no dia seguinte vem o pedido de demissão
      const msgs = demissao === 'pizzaria'
        ? [[false, T('Te liberei do serviço e você ainda pede demissão logo em seguida? É cuspir no prato que comeu mesmo...')], [true, T('Me desculpa, seu Mário... Mas eu precisava ajudar quem eu gosto.')], [false, T('Hunf... Boa sorte lá.')]]
        : [[false, T('Poxa, tem certeza?')], [true, T('Tenho sim')], [false, T('É uma pena ouvir isso, mas tudo bem! Sucesso no novo trabalho')]];
      try { await celularMensagens(CONTATO_EMPREGO[demissao] || T('Trabalho'), msgs); } catch (e) { console.error(e); const el = document.getElementById('f2Celular'); if (el) el.remove(); }
      J.pose = 'pe';
      await dizer(['jog', T('Hoje começa o trabalho novo na cafeteria!')]);
    }
  }
  // ----- (4.9.5) dormir: a hora do dia mora na cidade (historia.cidade.hora); dormir leva para as 6h do dia seguinte
  // (6.1.0) NOITE DE TRABALHO (quem trabalha na pizzaria, de quinta a domingo): acorda às 9h; dormir até as 2h é dormir bem; às 4h ele
  //   apaga de sono (aqui) ou vai sozinho para casa (na cidade). Numa noite normal: dormir até as 22h é dormir bem; às 2h apaga.
  //   Dormiu MAL (nível do Sono > 0): reclama ao acordar e perde 5 de Saudável (Sono.registrar; vale toda noite, soma dia após dia).
  //   O dia vira à MEIA-NOITE: quem dorme antes dela acorda no dia seguinte; quem dorme de madrugada acorda no MESMO dia (só adiantam as
  //   horas). A noite pertence ao dia em que começou (quinta 1h = noite de quinta: noiteDeTrabalho/horaAcordar recebem esse dia).
  const diaSem = (dia) => ((((dia || 1) - 1) % 7) + 7) % 7;
  // (7.6.0) a regra da noite vem da cidade (historia.cidade.noiteTrab = regraNoite: mercado e pizzaria, com a hora de acordar a tempo
  //   dos compromissos da manhã); sem ela (save antigo), a pizzaria de quinta a domingo como antes
  const cacheNoite = { dia: null, R: null, t: 0 };
  function noiteDeTrabalho(dia) {
    const agora = performance.now(); if (cacheNoite.dia === dia && agora - cacheNoite.t < 3000) return cacheNoite.R;
    let R = null;
    try { const c = API.historia.ler('cidade') || {}; if (c.noiteTrab && c.noiteTrab.dia === dia) R = c.noiteTrab; } catch (e) { /* sem save */ }
    if (!R && S && S.dados && S.dados.emprego === 'pizzaria' && [3, 4, 5, 6].includes(diaSem(dia))) R = { dia, dormir: 2, apagar: 4, acorda: 9 };
    cacheNoite.dia = dia; cacheNoite.R = R; cacheNoite.t = agora; return R;
  }
  const horaAcordar = (dia) => { const R = noiteDeTrabalho(dia); return R ? R.acorda : H_ACORDA; };
  const horaApagar = (dia) => { const R = noiteDeTrabalho(dia); return R ? R.apagar : 2; };
  function nivelDoSono(h, dia) {
    if (h >= horaAcordar(dia) && h < 20) return 0;                       // cochilo de dia: não conta como noite mal dormida
    const R = noiteDeTrabalho(dia);
    if (R) { const t = h < 12 ? h + 24 : h, dm = R.dormir + 24, ap = R.apagar + 24; return t < dm ? 0 : t < dm + 1 ? 1 : t < ap ? 2 : 3; }
    return typeof Sono !== 'undefined' ? Sono.nivelPelaHora(h) : (h >= 20 && h < 22 ? 0 : h >= 22 ? 1 : h < 2 ? 2 : 3);
  }
  function registrarSono(nivel, motivo) { try { if (typeof Sono !== 'undefined') Sono.registrar(nivel, motivo); } catch (e) { console.warn('[Fase 2] sono:', e); } }
  const diaDaNoite = (dia, h) => (dia || 1) - (h < 12 ? 1 : 0);
  async function dormir() {
    salvarRelogio();
    const J = S.jog, c = (API.historia.ler('cidade') || {}), h = typeof c.hora === 'number' ? c.hora : 8.5, dia = c.dia || 1, nd = diaDaNoite(dia, h);
    const cochilo = h < 12 ? h >= horaAcordar(nd) : h < 20;               // já amanheceu e ainda não é noite: cochilo (pula o resto do dia)
    const amanha = cochilo || h >= 12, acorda = amanha ? horaAcordar(dia) : horaAcordar(nd), diaAc = amanha ? dia + 1 : dia;
    await andar(J, [[-1.95, -1.5]], 1.9); olhar(J, Q.cama.cx, -1.5); await esperar(250);
    // (8.0.39, pedido do Herick) no Brasileirão B (morando na cidadezinha), a cama também oferece um anúncio para acordar direto no dia do jogo
    let pulo = null;
    try { if (c.pro && c.pro.etapa === 'contratado' && c.pro.puloB) { if (!SB_DADOS) { const m = await Fases.carregar('serieb'); SB_DADOS = (m && m.dados) || null; } pulo = SB_DADOS && SB_DADOS.puloB ? SB_DADOS.puloB.info(c) : null; } } catch (e) { console.warn('[Fase 2] pulo para o jogo:', e); pulo = null; }
    if (pulo) {
      const quando = typeof Calendario !== 'undefined' ? Calendario.comAno(c, pulo.dia) : String(pulo.dia);
      const r = await Escolha.mostrar(Tf('Próximo jogo: {0}, contra o {1}. Dias pulados: {2}.', quando, pulo.adv, pulo.n),
        [T('Dormir normalmente'), T('Anúncio de 30 s: acordar no dia do jogo (comeu e dormiu bem)'), T('Anúncio de 1 min: também treinou (sobe só a confiança do técnico)')], { centro: true });   // três opções: cabem na tela do celular sem rolar
      Dialogo.esconder();
      if (r === 1 || r === 2) { await pularParaJogo(pulo, r === 1); return; }
      if (r !== 0) return;
    }
    if (cochilo) {                                                     // (5.4.3) dá para dormir a qualquer hora (pula o resto do dia)
      const txt = Tf('Ainda não é hora de dormir. Dormir mesmo assim e acordar amanhã às {0}h?', acorda);
      const r = await Escolha.mostrar(txt, [T('Dormir'), T('Agora não')], { centro: true });
      Dialogo.esconder(); if (r !== 0) return;
    }
    await preto(true, 900); const sujo = dormiuSujo();
    const nivel = nivelDoSono(h, nd), horas = diaAc > dia ? 24 - h + acorda : acorda - h;
    registrarSono(nivel, nivel ? 'dormiu tarde' : 'dormiu bem');
    const novo = Object.assign({}, c, { hora: acorda, dia: diaAc, avisouDormir: false, sono: { horas: Math.round(horas * 10) / 10, ok: nivel === 0, dia: diaAc } });   // sono.dia = o dia em que acordou (a missão "dormir cedo" do clube)
    if (S.relogio) { S.relogio.hora = novo.hora; S.relogio.dia = novo.dia; }
    try { API.historia.gravar('cidade', novo); } catch (e) { console.warn('[Fase 2] hora do sono:', e); }
    gravar('fim');
    aparecerNaCama(); await esperar(1600); await preto(false, 1400); await esperar(900);
    J.seguir = true; J.pose = 'pe'; J.x = -1.95; J.z = -1.5; J.yaw = J.yawAlvo = 0; J.ySnap = true; await esperar(200);
    await dizer(['jog', T('Bom dia! Hora de começar o dia.')]);
    if (nivel > 0 || sujo) mariposa('corpo');                                  // dormiu tarde ou sem banho: pesa no dia
    if (nivel > 0) await dizer(['jog', T('Dormi pouco... acho que não vou render como deveria hoje.')]);   // (6.1.0) só reclama se dormiu mal
    if (sujo) await dizer(['jog', T('Dormi fedendo, estou me sentindo meio mal.')]);
    if (typeof Sono !== 'undefined' && Sono.deveAvisarSaude()) await dizer(['jog', T('Eu estou com hábitos não saudáveis, isso com certeza vai me prejudicar nos jogos....')]);
  }

  // (8.0.39, pedido do Herick) O ANÚNCIO DA CAMA: pula para o dia do próximo jogo do Brasileirão B (a conta fica no serieb.js: dados.puloB).
  //   Sem anúncio disponível, nada muda. curto = 30 s (comeu e dormiu cedo); senão 1 min (também treinou: só a confiança do técnico).
  async function pularParaJogo(pulo, curto) {
    const J = S.jog, seg = curto ? 30 : 60; let ok = false;
    try { ok = await Anuncios.filme(seg, { nome: 'pular-para-o-jogo-b-' + seg, tit: T('Ir para o dia do jogo'), txt: T('Assista até o fim para pular para o dia da partida.'), fim: T('Pronto! Indo para o dia do jogo.') }); } catch (e) { console.warn('[Fase 2] anúncio:', e); }
    if (!ok) { await dizer(['jog', T('Nenhum anúncio disponível agora. Vou tentar de novo daqui a pouco.')]); return; }
    await preto(true, 900);
    const novo = Object.assign({}, API.historia.ler('cidade') || {}); let R = null;
    try { R = SB_DADOS.puloB.fazer(novo, !curto); } catch (e) { console.warn('[Fase 2] pulo para o jogo:', e); }
    if (!R) { await preto(false, 600); return; }
    registrarSono(0, 'dormiu bem');
    if (S.relogio) { S.relogio.hora = novo.hora; S.relogio.dia = novo.dia; }
    try { API.historia.gravar('cidade', novo); } catch (e) { console.warn('[Fase 2] pulo para o jogo:', e); }
    gravar('fim');
    aparecerNaCama(); await esperar(1600); await preto(false, 1400); await esperar(900);
    J.seguir = true; J.pose = 'pe'; J.x = -1.95; J.z = -1.5; J.yaw = J.yawAlvo = 0; J.ySnap = true; await esperar(200);
    await dizer(['jog', Tf('Bom dia! Hoje é dia de jogo contra o {0}.', R.adv)]);
    await dizer(['jog', Tf(curto ? 'Dias pulados: {0}, comendo bem e dormindo cedo, sem treino. Confiança do técnico: {1}.' : 'Dias pulados: {0}, com treino, comida saudável e sono em dia. Confiança do técnico: {1}.', R.pulados, R.conf)]);
  }

  // ----- a porta da rua
  async function sairDoPredio() {
    const J = S.jog; S.fimDaFase = true; missao(''); aviso('');
    await andar(J, [[-MID, -OUT + 1.0]], 1.8); J.yawAlvo = Math.PI / 2; await esperar(300);
    somPorta(false); S.esc.portas.rua.alvo = 1; await esperar(620);           // (9.6.0) as duas folhas abrem para a calçada, e só então ele passa
    await andar(J, [[-MID, -OUT - 0.75]], 1.5);
    salvarRelogio();                                              // a hora que passou aqui dentro vai junto para a cidade
    gravar('fim');
    await preto(true, 1400);
    // (cidade.js) lá fora é a CIDADEZINHA (arquivo separado). Se ela não carregar, fica o "Continua..." de antes.
    let ok = false; try { ok = !!(await Fases.carregar('cidade')); } catch (e) { console.warn('[Fase 2] cidade.js não carregou:', e); }
    if (ok) S.paraCidade = true; else await legenda(T('Continua...'), 3600);
    if (S.fimRes) S.fimRes();
  }

  // ----- a bola do quarto masculino: física simples (a gente encosta andando e ela sai rolando; não gruda no pé)
  const BOLA_R = 0.17;
  function bolaTick(dt) {
    const B = S.bolaQ, J = S.jog; if (!B || !J) return;
    if (B.jx == null) { B.jx = J.x; B.jz = J.z; }
    const cl = (v) => Math.max(-3, Math.min(3, v)), pvx = cl((J.x - B.jx) / Math.max(dt, 1e-3)), pvz = cl((J.z - B.jz) / Math.max(dt, 1e-3)); B.jx = J.x; B.jz = J.z;
    if (S.lugar !== 'quarto') return;
    // empurrão: o jogador é um círculo de 0,27 m; só empurra se estiver indo na direção da bola
    const dx = B.x - J.x, dz = B.z - J.z, d = Math.hypot(dx, dz), lim = BOLA_R + 0.27;
    if (d < lim && d > 1e-4 && !J.oculto && J.pose !== 'deitado') {
      const nx = dx / d, nz = dz / d, vn = pvx * nx + pvz * nz;
      if (vn > 0.15) { const v = Math.min(5.5, vn * 1.5 + 0.6); const at = B.vx * nx + B.vz * nz; if (v > at) { B.vx += (v - at) * nx; B.vz += (v - at) * nz; } }
      B.x = J.x + nx * lim; B.z = J.z + nz * lim;
    }
    const sp = Math.hypot(B.vx, B.vz);
    if (sp > 0.01) {
      const k = Math.max(0, 1 - (0.7 + 1.1 / Math.max(sp, 0.6)) * dt);              // atrito: rola um pouco e para
      B.vx *= k; B.vz *= k;
      B.x += B.vx * dt; B.z += B.vz * dt;
      // paredes do quarto (a frente é aberta, mas a bola não sai)
      const xm = Q.W / 2 - 0.12 - BOLA_R, zm0 = -Q.D / 2 + 0.05 + BOLA_R, zm1 = Q.D / 2 - 0.2 - BOLA_R;
      if (B.x < -xm) { B.x = -xm; B.vx = Math.abs(B.vx) * 0.55; } else if (B.x > xm) { B.x = xm; B.vx = -Math.abs(B.vx) * 0.55; }
      if (B.z < zm0) { B.z = zm0; B.vz = Math.abs(B.vz) * 0.55; } else if (B.z > zm1) { B.z = zm1; B.vz = -Math.abs(B.vz) * 0.55; }
      // móveis (cama, guarda-roupa, mesa, computador): a bola bate e volta
      for (const r of Q_RETS) {
        const x0 = r[0] - BOLA_R, x1 = r[1] + BOLA_R, z0 = r[2] - BOLA_R, z1 = r[3] + BOLA_R;
        if (B.x > x0 && B.x < x1 && B.z > z0 && B.z < z1) {
          const pe = B.x - x0, pd = x1 - B.x, pt = B.z - z0, pf = z1 - B.z, m = Math.min(pe, pd, pt, pf);
          if (m === pe) { B.x = x0; B.vx = -Math.abs(B.vx) * 0.5; } else if (m === pd) { B.x = x1; B.vx = Math.abs(B.vx) * 0.5; } else if (m === pt) { B.z = z0; B.vz = -Math.abs(B.vz) * 0.5; } else { B.z = z1; B.vz = Math.abs(B.vz) * 0.5; }
        }
      }
      // gira rolando: eixo = cima x direção do movimento
      const ds = Math.hypot(B.vx, B.vz) * dt; if (ds > 1e-5) { B.eixo.set(B.vz, 0, -B.vx).normalize(); B.q.setFromAxisAngle(B.eixo, ds / BOLA_R); B.mesh.quaternion.premultiply(B.q); }
    } else { B.vx = B.vz = 0; }
    B.mesh.position.set(B.x, BOLA_R, B.z); if (B.sombra) B.sombra.position.set(B.x, 0.02, B.z);
  }

  // ------------------------------------------------------------------ o quadro
  // ----- O RELÓGIO NO CONDOMÍNIO: a hora mora na cidade (historia.cidade.hora). Aqui ela anda enquanto o personagem está LIVRE
  //   (andando pelo quarto, escada...). Cenas como banho, vaso, pia, guarda-roupa, computador e conversas não contam. Grava a hora de
  //   volta ao sair do prédio (e de 20 em 20 s). Passou das 2h acordado aqui dentro: apaga de sono e acorda às 6h na cama.
  const H_POR_S_F2 = 24 / 1200, H_ACORDA = 6;
  function relogioTick(dt) {
    const R = S.relogio, ant = R.hora; R.hora += dt * H_POR_S_F2; if (R.hora >= 24) { R.hora -= 24; R.dia = (R.dia || 1) + 1; salvarRelogio(); }   // meia-noite: vira o dia
    R.salvarT = (R.salvarT || 0) + dt; if (R.salvarT > 20) { R.salvarT = 0; salvarRelogio(); }
    const hAp = horaApagar(diaDaNoite(R.dia, R.hora));                                     // (6.1.0) noite de trabalho: 4h
    if (ant < hAp && R.hora >= hAp && !S.apagando) { S.apagando = true; S.modo = 'cena'; UI.ctl.hidden = true; aviso(''); apagarDeSono().finally(() => { if (S) { S.apagando = false; if (S.ativo && S.modo === 'cena') liberar(); } }); }
    mostrarRelogio();
  }
  // o HUD do prédio: a fome (a coxa) e o fedor (até o banho) com os ícones da cidade (cidade.js, icones), e o horário
  let icoCD = null, icoPedido = false, icoLido = { t: -1e9, c: null };
  function mostrarRelogio() {
    if (!S.relogio) return;
    if (!UI.relogio) {
      const el = document.createElement('div'); el.id = 'f2Relogio';
      el.style.cssText = 'position:fixed;z-index:9;right:max(10px,env(safe-area-inset-right,0px));top:calc(8px + env(safe-area-inset-top,0px));display:flex;gap:6px;align-items:center;pointer-events:none;';
      const quad = 'width:34px;height:34px;box-sizing:border-box;display:grid;place-items:center;background:rgba(42,18,6,.86);border:3px solid #f0a020;';
      el.innerHTML = '<div class="f2Fome" style="' + quad + 'display:none;"></div><div class="f2Fedor" style="' + quad + 'background:rgba(38,96,34,.92);border-color:#8fe06a;display:none;"></div>'
        + '<b class="f2Hora" style="height:34px;box-sizing:border-box;display:flex;align-items:center;padding:0 10px;background:rgba(42,18,6,.86);border:3px solid #7fb4e0;color:#fff0c8;font:700 14px/1 var(--font-display);font-variant-numeric:tabular-nums;"></b>';
      ($('raizJogo') || document.body).appendChild(el); UI.relogio = el;
    }
    const m = Math.floor((S.relogio.hora * 60 + 0.001) / 10) * 10, t = String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const H = UI.relogio.querySelector('.f2Hora'); if (H.textContent !== t) H.textContent = t;
    if (!icoCD && !icoPedido && typeof Fases !== 'undefined') { icoPedido = true; Fases.carregar('cidade').then((m2) => { icoCD = m2 && m2.icones ? m2.icones : null; }, () => {}); }
    const agora = performance.now(); if (agora - icoLido.t > 1500) { icoLido.t = agora; try { icoLido.c = API.historia.ler('cidade') || null; } catch (e) { icoLido.c = null; } }
    const c = icoLido.c, Fo = UI.relogio.querySelector('.f2Fome'), Fe = UI.relogio.querySelector('.f2Fedor');
    if (icoCD && c) {
      const n = Math.round(icoCD.comida(Object.assign({}, c, { dia: S.relogio.dia })) * 8) / 8; if (Fo.dataset.n !== String(n)) { Fo.dataset.n = String(n); Fo.replaceChildren(icoCD.coxa(n)); }
      const fd = c.precisaBanho ? '1' : ''; if (Fe.dataset.k !== fd) { Fe.dataset.k = fd; Fe.style.display = fd ? 'grid' : 'none'; if (fd && !Fe.firstChild) Fe.appendChild(icoCD.fedor()); }
      Fo.style.display = 'grid';
    } else { Fo.style.display = 'none'; Fe.style.display = 'none'; Fe.dataset.k = ''; }
    UI.relogio.hidden = false;
  }
  function salvarRelogio() {
    if (!S || !S.relogio) return;
    try { const c = API.historia.ler('cidade') || {}; API.historia.gravar('cidade', Object.assign({}, c, { hora: S.relogio.hora, dia: S.relogio.dia })); } catch (e) { console.warn('[Fase 2] hora:', e); }
  }
  // dormiu sem tomar banho depois do futebol: -5 de saúde (uma vez por noite; ele continua precisando do banho)
  function dormiuSujo() {
    try {
      const c = API.historia.ler('cidade'); if (!c || !c.precisaBanho) return false;
      if (typeof Espectros !== 'undefined' && Espectros.mover) Espectros.mover('saudavel', -5, 'dormiu sem tomar banho');
      return true;
    } catch (e) { console.warn('[Fase 2] sujo:', e); return false; }
  }
  async function apagarDeSono() {
    const nd = diaDaNoite(S.relogio.dia, S.relogio.hora), sujo = dormiuSujo(), nt = noiteDeTrabalho(nd), acorda = horaAcordar(nd);
    mariposa('corpo');                                                   // não dormir: a noite em claro pesa no dia seguinte
    await dizer(['jog', nt ? Tf('Nossa, já são {0}h da manhã... não aguento mais de sono.', nt.apagar) : T('Nossa, já são 2h da manhã... não aguento mais de sono.')]);
    await preto(true, 900);
    registrarSono(3, nt ? 'acordado até as ' + nt.apagar + 'h' : 'acordado até as 2h');   // (6.1.0) apagar de sono também é noite mal dormida
    mudarLugar('quarto', 0, 0, 0, 0); if (S.relogio.hora >= 12) S.relogio.dia = (S.relogio.dia || 1) + 1; S.relogio.hora = acorda;   // de madrugada: o dia já virou à meia-noite
    try { const c = API.historia.ler('cidade') || {}; API.historia.gravar('cidade', Object.assign({}, c, { hora: acorda, dia: S.relogio.dia, avisouDormir: false, sono: { horas: acorda - (nt ? nt.apagar : 2), ok: false, dia: S.relogio.dia } })); } catch (e) { console.warn(e); }
    aparecerNaCama(); await esperar(1200); await preto(false, 1200); await esperar(600);
    const J = S.jog; J.seguir = true; J.pose = 'pe'; J.x = -1.95; J.z = -1.5; J.yaw = J.yawAlvo = 0; J.ySnap = true;
    await dizer(['jog', T('Dormi pouco... acho que não vou render como deveria hoje.')]);
    if (sujo) await dizer(['jog', T('Dormi fedendo, estou me sentindo meio mal.')]);
    if (typeof Sono !== 'undefined' && Sono.deveAvisarSaude()) await dizer(['jog', T('Eu estou com hábitos não saudáveis, isso com certeza vai me prejudicar nos jogos....')]);
  }
  function gancho(rdt) {
    if (!S || !S.ativo) return;
    const dt = Math.min(0.05, rdt || 0.016);
    esconderBola();
    // "Pular cena": enquanto pula, a cena roda 25 passos por quadro (andar, portas, fumaça...) até o fim, com corte seco de câmera
    const nPassos = typeof Cena !== 'undefined' ? Cena.passos() : 1;
    if (nPassos > 1) S.travaPulo = 0.5; else if (S.travaPulo > 0) S.travaPulo = Math.max(0, S.travaPulo - dt);   // parado durante o pulo e 0,5 s depois
    for (let i = 0; i < nPassos; i++) {
      S.t += dt;
      if (S.modo === 'livre') { if (S.travaPulo > 0) { S.jog.livreAndando = false; S.jog.correndo = false; } else mover(dt); }
      else if (S.jog && (S.jog.livreAndando || (S.jog.correndo && !(S.jog.rota && S.jog.rota.length)))) { S.jog.livreAndando = false; S.jog.correndo = false; }   // cena/gatilho tirou o controle: a corrida do controle livre não fica presa
      for (const A of S.elenco) tickAtor(A, S.t, dt);
      tickViz(dt); if (S.esc && S.esc.portas.rua) S.esc.portas.rua.tick(dt);   // (9.6.0) o portão da rua abre e fecha
      if (S.viz && !S.viz.oculto) { const p = !!S.viz.puxando; if (S.viz._p && !p) soltarFumaca(); S.viz._p = p; }
      fumacaTick(dt); if (S.agua) aguaTick(dt); bolaTick(dt); if (S.bicho && S.lugar === 'quarto') S.bicho.tick(dt);
      if (S.relogio && S.modo === 'livre' && !S.camEspecial && nPassos === 1) relogioTick(dt);   // o tempo anda no prédio (menos no banho, banheiro, guarda-roupa, computador...)
    }
    if (nPassos > 1) S.camSnap = true;
    if (typeof Efeitos !== 'undefined') Efeitos.marcar(S.modo === 'cena');   // (8.16.0) a pilha de avisos espera a cena
    if (typeof Cena !== 'undefined') Cena.marcar(S.modo === 'cena');
    const cast = new Map(S.elenco.map((a) => [a.m, a]));
    for (const a of ATLETAS) { const A = cast.get(a); a.raiz.visible = A ? !A.oculto : false; }
    if (S.lugar === 'escada') for (const p of S.esc.pecas) p.visible = p.userData.yMin <= S.cam.py - 1.0;
    // câmera (corte seco quando muda o setor da escada; suave dentro do setor)
    const v = camAlvo(), id = S.camEspecial ? 'esp' : S.lugar + (S.lugar === 'escada' ? v[6] : '');
    if (S.lugar === 'escada' && id !== S.camId) S.camSnap = true; S.camId = id;
    const C = S.cam, k = S.camSnap ? 1 : 1 - Math.exp(-dt * (S.camEspecial ? 3.2 : 2.6)); S.camSnap = false;
    const nomes = ['px', 'py', 'pz', 'tx', 'ty', 'tz']; for (let i = 0; i < 6; i++) C[nomes[i]] += (v[i] - C[nomes[i]]) * k;
    const ox = OX + OFFS[S.lugar];
    camera.position.set(ox + C.px, C.py, C.pz); camera.lookAt(ox + C.tx, C.ty, C.tz);
    // seta e dica
    const a = S.modo === 'livre' ? alvoAtual() : null;
    for (const o of [S.quarto, S.banh, S.esc]) o.seta.visible = false;
    const seta = S.lugar === 'quarto' ? S.quarto.seta : S.lugar === 'banheiro' ? S.banh.seta : S.esc.seta;
    if (a) { seta.visible = true; seta.position.set(a.x, a.alt + (S.lugar === 'escada' ? S.jog.y : 0) + Math.sin(S.t * 4) * 0.07, a.z); seta.rotation.y = S.t * 2; }
    if (S.modo === 'livre') {
      const txt = a ? a.txt : ''; if (UI.dica.textContent !== txt) UI.dica.textContent = txt;
      UI.btn.disabled = !a; const bt = T('Interagir'); if (UI.btn.textContent !== bt) UI.btn.textContent = bt;
    }
  }
  function descartarGrupo(g) {
    if (!g) return; scene.remove(g);
    g.traverse((o) => {
      if (o.geometry && o.geometry !== SHADOW_GEO && o.geometry !== PUFF_GEO) o.geometry.dispose();
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) if (m && m !== MAT_CORES && m !== SHADOW_MAT) { if (m.map) m.map.dispose(); m.dispose(); }
    });
  }
  function limpar(f1p) {
    if (!S) return;
    S.ativo = false; GANCHO_RENDER = null; camera.clearViewOffset(); if (camera.fov !== 52) { camera.fov = 52; camera.updateProjectionMatrix(); }
    for (const A of S.elenco) descartarAtor(A);
    for (const p of (S.fumaca || [])) p.material.dispose();
    if (S.bicho) { S.bicho.sair(); S.bicho = null; } descartarGrupo(S.palco); if (S.quarto) descartarGrupo(S.quarto.g); if (S.banh) descartarGrupo(S.banh.g); if (S.esc) descartarGrupo(S.esc.g);
    restaurarMundo();
    document.body.classList.remove('f2Ativo');
    if (UI.relogio) { UI.relogio.remove(); UI.relogio = null; }
    UI.missao.hidden = true; UI.ctl.hidden = true; UI.pc.hidden = true; UI.roupa.hidden = true; UI.aviso.hidden = true; UI.toast.hidden = true; UI.leg.classList.remove('on'); UI.num.classList.remove('on');
    Dialogo.esconder(); Musica.parar();
    if (f1p) { f1p.hidden = false; f1p.classList.remove('claro'); }
    UI.preto.hidden = true; UI.preto.classList.add('claro');
    S = null;
  }

  // (8.6.0, pedido do Herick) o bicho adotado na cidadezinha mora aqui: caminha e pote no canto da frente, vida própria e carinho (adocao.js: noQuarto)
  function bichoNoQuarto() {
    const c = lerCid(); if (!c || !(c.bichos || []).length) return; const s = S;
    Fases.carregar('adocao').then((m) => (m && m.noQuarto && S === s ? m.noQuarto({ grupo: s.quarto.g, livre: (x, z) => { const l = s.lugar; s.lugar = 'quarto'; try { return livre(x, z, s.jog); } finally { s.lugar = l; } }, lim: { x0: -Q.W / 2, x1: Q.W / 2, z0: -Q.D / 2, z1: 2.5 }, jog: s.jog, modo: () => (S === s ? s.modo : ''), hora: () => { const r = s.relogio; return r && r.hora != null ? r.hora : c.hora || 12; }, dados: c, cama: { x: -1.3, z: 1.95, lado: 1 }, esperar,
      gravar: (d) => { const v = lerCid() || {}; API.historia.gravar('cidade', Object.assign({}, v, { bichos: d.bichos })); }, toast: (tx) => { const q = document.createElement('div'); q.textContent = tx; toast(q.innerHTML, 2600); } }) : null)).then((b) => { if (!b) return; if (S !== s || !s.ativo) b.sair(); else s.bicho = b; }).catch((e) => console.warn('[Fase 2] bicho no quarto:', e));
  }

  // ------------------------------------------------------------------ roteiro
  async function anos(a0, a1) {
    UI.leg.classList.remove('on'); UI.num.textContent = String(a0); UI.num.classList.add('on'); await esperar(1500);
    const dur = 3600, ini = performance.now();
    await new Promise((fim) => { const passo = (n) => { const k = pulando() ? 1 : Math.min(1, (n - ini) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; UI.num.textContent = String(Math.round(a0 + (a1 - a0) * e)); if (k < 1) requestAnimationFrame(passo); else fim(); }; requestAnimationFrame(passo); });
    await esperar(1300); UI.num.classList.remove('on'); await esperar(300);
  }
  function aparecerNaCama() {
    const J = S.jog; J.seguir = false; J.pose = 'deitado'; J.x = Q.cama.cx; J.z = -0.95; J.y = 0.52; J.yaw = J.yawAlvo = -Math.PI / 2; J.rota = null;
  }
  async function iniciar(ctx) {
    API = ctx.api; montarUI();
    try { const cF = API.historia.ler('cidade') || {}, antes = cF.fem; await MundoGenero.daHistoria(cF); if (cF.fem !== antes && Object.keys(cF).length > 1) API.historia.gravar('cidade', cF); } catch (e) { console.warn('[Fase 2] futebol feminino:', e); }   // (8.23.0) a carta, o computador e as notícias falam dos times do futebol dela
    const retomar = ctx.args && ctx.args.retomar, volta = !!(ctx.args && ctx.args.volta);          // volta: o jogador entrou no prédio de novo, vindo da cidade
    const acordar = !!(ctx.args && ctx.args.acordar), acordarTipo = ctx.args && ctx.args.acordar;
    const encCasa = ctx.args && ctx.args.encontroCasa;
    const carta = ctx.args && ctx.args.cartaPeneira ? ctx.args : null;   // (serieb.js) a carta com as propostas depois da peneira      // (cidade.js) a Lúcia veio para o encontro no quarto        // madrugada() na cidade (ficou acordado até as 2h): não para na entrada, acorda direto na cama
    const dados = dadosPadrao(), svF2 = ctx.historia && ctx.historia.fase2;
    if (((retomar && retomar !== 'inicio') || volta) && svF2) Object.assign(dados, JSON.parse(JSON.stringify(svF2)));
    dados.ano = new Date().getFullYear() - ANOS_ATRAS + ANOS_FRENTE;
    S = { ativo: true, volta, modo: 'cena', lugar: 'quarto', elenco: [], t: 0, k: 1, dados, fem: PERSONAGEM.genero === 'F', escuro: false, face: { x: 0, z: -1 }, fumaca: [], camSnap: true, mapa: null,
      cam: { px: Q_CAM[0], py: Q_CAM[1], pz: Q_CAM[2], tx: Q_CAM[3], ty: Q_CAM[4], tz: Q_CAM[5] }, altura: () => 0 };
    { const cd = API.historia.ler('cidade'); S.relogio = cd && typeof cd.hora === 'number' ? { hora: cd.hora, dia: cd.dia || 1 } : null; }
    const f1p = document.getElementById('f1Preto');
    let paraCidade = false;
    document.body.classList.add('f2Ativo');
    try {
      UI.preto.hidden = false; UI.preto.style.transitionDuration = '0s'; UI.preto.classList.remove('claro'); UI.leg.classList.remove('on'); UI.num.classList.remove('on');
      await esperar(40); if (f1p) f1p.hidden = true;
      prepararMundo();
      S.palco = new THREE.Group(); scene.add(S.palco);
      S.quarto = montarQuarto(S.fem); S.banh = montarBanheiro(); S.esc = montarEscada(); bichoNoQuarto();
      S.quarto.g.visible = S.banh.g.visible = S.esc.g.visible = false;
      if (S.quarto.bola) S.bolaQ = { mesh: S.quarto.bola, sombra: S.quarto.bolaSombra, x: 0.9, z: 1.6, vx: 0, vz: 0, jx: null, jz: null, eixo: new THREE.Vector3(), q: new THREE.Quaternion() };
      GANCHO_RENDER = gancho;
      // o personagem (com 16 anos: sem barba) e a roupa
      const ap = aparenciaJogador(), pij = PIJAMA[S.fem ? 'F' : 'M'];
      acertarEmprego();                                                  // (8.1.2) com clube, o emprego é o clube
      S.jog = criar(S.palco, Object.assign({}, ap, roupaOpts(pij, pij.c, ap.pele)));
      const rs = dados.roupa, lista = ROUPAS[S.fem ? 'F' : 'M'];
      vestirRoupa(S.jog, rs && rs.id >= 0 && lista[rs.id] ? lista[rs.id] : pij, rs ? rs.cores : pij.c);
      try { S.vzMod = await Fases.carregar('vizinho'); } catch (e) { S.vzMod = null; console.warn('[Fase 2] vizinho.js:', e); }   // (7.6.23) a rotina e a conversa do Seu Alcimar
      criarVizinho(); S.viz.sumiu = !vizinhoNaEscada();
      brilho(1);
      const fim = new Promise((r) => { S.fimRes = r; });
      const ponto = retomar && svF2 ? retomar : 'inicio';
      preCarregarCidade();                                             // já começa a preparar a cidade, aos poucos, enquanto ele está aqui

      if (volta && carta) {
        dados.luz = true; S.noTerreo = false; Musica.tocar('jazz');
        try { await cartaPeneira(carta); } catch (e) { console.error('[Fase 2] carta:', e); Dialogo.esconder(); }
        liberar();
      } else if (volta && encCasa) {
        dados.luz = true; S.noTerreo = false; Musica.tocar('jazz');
        try { await encontroNoQuarto(encCasa); } catch (e) { console.error(e); S.paraCidade = true; S.fimDaFase = true; if (S.fimRes) S.fimRes(); }
      } else if (volta && acordarTipo === 'encontro') {
        dados.luz = true; S.noTerreo = false; Musica.tocar('jazz');
        try { await acordarDoEncontro(ctx.args.demissao || null); } catch (e) { console.error(e); }   // um erro aqui não pode deixar o jogo preso na cena
        liberar();
      } else if (volta && acordar) {
        // passou das 2h da madrugada na rua: antes ele "chegava" na entrada do prédio e um novo dia começava ali mesmo
        // (o jogador ficava largado do lado de fora). Agora o corte vai direto para a cama do próprio quarto, como um apagão.
        dados.luz = true; S.noTerreo = false; Musica.tocar('jazz');
        mudarLugar('quarto', 0, 0, 0, 0); aparecerNaCama(); missao('');
        await preto(false, 900); await esperar(500);
        const sujo = dormiuSujo();
        await dizer(['jog', T('Nem lembro de ter chegado em casa... apaguei de cansaço.')]);
        await dizer(['jog', T('Dormi pouco... acho que não vou render como deveria hoje.')]);          // (6.1.0) ficou acordado até as 2h (4h na noite de trabalho): dormiu mal
        if (sujo) await dizer(['jog', T('Dormi fedendo, estou me sentindo meio mal.')]);
        if (typeof Sono !== 'undefined' && Sono.deveAvisarSaude()) await dizer(['jog', T('Eu estou com hábitos não saudáveis, isso com certeza vai me prejudicar nos jogos....')]);
        S.jog.seguir = true; S.jog.pose = 'pe'; S.jog.x = -1.9; S.jog.z = -1.3; S.jog.yaw = S.jog.yawAlvo = 0; S.jog.ySnap = true;
        liberar();
      } else if (volta) {
        dados.luz = true; S.noTerreo = true; Musica.tocar('jazz');
        mudarLugar('escada', -MID, -OUT + 1.1, -Math.PI / 2, 0); { const R = S.esc.portas.rua; R.k = 0.98; R.alvo = 1; R.tick(1); R.alvo = 0; } await preto(false, 900); liberar();   // (9.6.0) o portão fecha atrás dele
      } else if (ponto === 'inicio') {
        Musica.tocar('jazz');
        const nome = nomeJog();
        await Dialogo.mostrar([T('Mas... isso não é tudo.'), Tj('Eu não cheguei onde eu estou só por causa dessa partida...'), T('Na verdade, ela foi só o começo...')], { nome, voz: vozJog() });
        gravar('inicio');
        await toast('<b>' + esc(T('Jogo salvo')) + '</b>' + esc(Tf('Fase 2 · {0}', T(NOME_PONTO.inicio))), 2200);
        const ano0 = new Date().getFullYear();
        await anos(ano0 - ANOS_ATRAS, ano0 - ANOS_ATRAS + ANOS_FRENTE);
        await Dialogo.mostrar([Tjf('Quando eu tinha {0} anos, eu já precisava ser independente...', IDADE)], { nome, voz: vozJog() });
        Dialogo.esconder(); Musica.parar();
        S.escuro = true; mudarLugar('quarto', 0, 0, 0, 0); aparecerNaCama();
        missao('');
        await preto(false, 1500); await esperar(1500);
        await dizer(['jog', T('Hmm... está tudo escuro...')]);
        await preto(true, 450); S.jog.seguir = true; S.jog.pose = 'pe'; S.jog.x = -1.9; S.jog.z = -1.3; S.jog.yaw = S.jog.yawAlvo = 0; S.jog.ySnap = true; await esperar(150); await preto(false, 450);
        await dizer(['jog', T('Preciso acender a luz.')]);
        missao(T('Missão: acenda a luz.'));
        liberar(); aviso(T('Use o direcional para andar e o botão Interagir.')); setTimeout(() => aviso(''), 4500);
      } else if (ponto === 'emprego') {
        dados.luz = true; mudarLugar('quarto', 2.4, -1.15, Math.PI); Musica.tocar('jazz');
        missao(T('Missão: troque de roupa e saia do quarto.')); await preto(false, 900); liberar();
      } else if (ponto === 'fim' && await Fases.carregar('cidade').then(() => true, () => false)) {
        S.paraCidade = true; S.fimRes();                               // (cidade.js) o save da porta da rua abre a cidadezinha
      } else {
        dados.luz = true; S.noTerreo = false; mudarLugar('escada', -4.1, -MID, 0, 5.6); Musica.tocar('jazz');
        missao(!precisaMissaoComer() ? '' : dados.vizinho.sabeValdemar ? T('Missão: vá até a lanchonete do seu Valdemar.') : T('Missão: encontre um lugar para comer.')); await preto(false, 900); liberar();
      }
      await fim;
      paraCidade = S.paraCidade ? (S.argsCidade || { origem: 'fase2' }) : false;
    } finally {
      limpar(f1p);
    }
    // (cidade.js) a Fase 2 terminou na porta da rua: a cidadezinha começa já no preto (ela mesma cobre a tela antes de qualquer espera)
    if (paraCidade) { const rc = await Fases.executar('cidade', paraCidade); if (!rc.ok) console.warn('[Cidade] não rodou:', rc); }
  }

  window.FutebolJS.registrarFase({ id: 'fase2', nome: 'Fase 2', nucleoMinimo: '4.6.0', iniciar, modeloJogador, modeloPessoa, _estado: () => S, _fns: { abrirGuardaRoupa, dormir, abrirPc }, _roupas: { ROUPAS, PIJAMA, PAL, vestirModelo, c4, amostraRoupa, estampar } });   // (_estado/_fns: para testes)
})();
