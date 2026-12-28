/* Telas do aplicativo. O nome e a data ficam só neste aparelho (localStorage). */
{
  const { POMBAGIRAS, SIGNOS, LUAS, PEDIDOS } = Dados;
  const $ = s => document.querySelector(s);
  const tela = $('#tela'), menu = $('#menu');
  const por = id => POMBAGIRAS.find(e => e.id === id);
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const minuscula = t => t[0].toLowerCase() + t.slice(1);
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  const guarda = {
    ler(k) { try { return JSON.parse(localStorage.getItem('pollymanzo.2.' + k)); } catch { return null; } },
    por(k, v) { try { localStorage.setItem('pollymanzo.2.' + k, JSON.stringify(v)); } catch { /* sem armazenamento: segue na memória */ } },
    tirar(k) { try { localStorage.removeItem('pollymanzo.2.' + k); } catch { /* idem */ } },
  };

  // Esquece o que a primeira versão guardou: todo mundo recomeça do zero.
  try { for (const k of ['pessoa', 'rascunho', 'pedido']) localStorage.removeItem('pollymanzo.' + k); } catch { /* sem armazenamento */ }

  const hoje = () => { const d = new Date(); return { dia: d.getDate(), mes: d.getMonth() + 1, ano: d.getFullYear() }; };
  const porExtenso = d => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.UTC(d.ano, d.mes - 1, d.dia));

  let pessoa = null, mapa = null, passoMensagem = 0;
  let rascunho = guarda.ler('rascunho') || {};
  let pedido = guarda.ler('pedido') || { id: 'caminhos', texto: '' };

  function abrirMapa(p) {
    pessoa = p; mapa = p && Calculo.mapa(p.nome, p.data); passoMensagem = 0;
  }
  const salva = guarda.ler('pessoa');
  if (salva && salva.nome && salva.data && !Object.keys(Calculo.validar(salva.nome, salva.data, hoje())).length) abrirMapa(salva);

  const primeiro = () => { const n = pessoa.nome.trim().split(/\s+/)[0].toLowerCase(); return n[0].toUpperCase() + n.slice(1); };

  let some;
  function avisar(t) { $('#aviso').textContent = t; clearTimeout(some); some = setTimeout(() => { $('#aviso').textContent = ''; }, 3600); }
  async function copiar(t) {
    try { await navigator.clipboard.writeText(t); avisar('Copiado. É só colar na conversa.'); }
    catch { avisar('Não deu para copiar aqui. Segure o dedo no texto para selecionar.'); }
  }

  /* ---------- Pedaços ---------- */

  const quadro = (id, classe = '') => `<div class="quadro ${classe}">${Arte.figura(id, `Silhueta de ${por(id).nome} contra a lua cheia`)}</div>`;
  const pontos = l => `<ul class="pontos">${l.map(t => `<li>${t}</li>`).join('')}</ul>`;
  const icone = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const TOCAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4 20 12 7 20Z"/></svg>';
  const PARAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6H18V18H6Z"/></svg>';

  const MENU = [
    ['mapa', 'Meu mapa', 'M12 3v18M3 12h18M6 6l12 12M18 6 6 18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'],
    ['frente', 'Pombagira', 'M4 18 3 8l5 4 4-8 4 8 5-4-1 10ZM4 21h16'],
    ['lua', 'Lua e signo', 'M19 15A8 8 0 1 1 10 4 7 7 0 0 0 19 15ZM17 4v4M15 6h4'],
    ['mensagem', 'Mensagem', 'M4 5h16v11H11l-5 4v-4H4ZM8 9h8M8 12h5'],
    ['amuleto', 'Amuleto', 'M7 2l5 5 5-5M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 11l3 3-3 3-3-3Z'],
  ];

  const luaDo = c => `Você nasceu na ${c.fase.nome}`.replace('na Quarto', 'no Quarto');

  /* ---------- Telas ---------- */

  function telaEntrada() {
    const r = rascunho;
    return `<div class="entrada">${quadro('encruzilhadas', 'principal')}
      <div><h1>Quem caminha à sua frente?</h1>
      <p>O seu nome de batismo e a sua data de nascimento mostram a Pombagira de frente, a que guarda as costas e as seis que acompanham você.</p>
      <form id="form" novalidate>
        <div><label for="nome">Nome de batismo completo</label>
          <input id="nome" autocomplete="name" autocapitalize="words" value="${esc(r.nome || '')}" aria-describedby="dica-nome erro-nome">
          <p class="dica" id="dica-nome">Como está na certidão de nascimento, sem apelido nem nome de casamento.</p>
          <p class="erro" id="erro-nome"></p></div>
        <fieldset><legend>Data de nascimento</legend>
          <div class="data">
            <input id="dia" inputmode="numeric" maxlength="2" placeholder="Dia" aria-label="Dia" value="${esc(r.dia || '')}" aria-describedby="erro-data">
            <select id="mes" aria-label="Mês" aria-describedby="erro-data"><option value="">Mês</option>${MESES.map((m, i) => `<option value="${i + 1}"${+r.mes === i + 1 ? ' selected' : ''}>${m}</option>`).join('')}</select>
            <input id="ano" inputmode="numeric" maxlength="4" placeholder="Ano" aria-label="Ano, com quatro números" value="${esc(r.ano || '')}" aria-describedby="erro-data">
          </div><p class="erro" id="erro-data"></p></fieldset>
        <button class="botao">Ver o meu mapa</button>
        <p class="dica" style="margin:0">Seu nome e sua data ficam guardados só neste aparelho.</p>
      </form></div></div>`;
  }

  function listaSeis() {
    return `<ol class="barras">${mapa.seis.map((x, i) => `<li><a href="#${x.id}">${Arte.simbolo(x.id)}<span>${por(x.id).nome}${i < 2 ? `<small>${i ? 'costas' : 'frente'}</small>` : ''}</span><strong>${x.forca}%</strong><i style="--v:${x.forca}%"></i></a></li>`).join('')}</ol>`;
  }

  function telaMapa() {
    const f = por(mapa.frente), c = por(mapa.costas), { ceu, numeros } = mapa, s = SIGNOS[ceu.signo];
    return `<div class="abertura">${quadro(f.id, 'principal')}
      <div><h1>${esc(primeiro())}, quem caminha à sua frente é ${f.nome}.</h1><p class="sub">${f.titulo}</p>
      <p>${f.resumo}</p><p>${f.jeito}</p></div></div>
    <section class="cartao par"><dl><dt>Força</dt><dd>${f.forca}</dd><dt>Sombra</dt><dd>${f.sombra}</dd><dt>Recado</dt><dd class="fala">“${f.recados[0]}”</dd></dl></section>
    <div class="botoes"><a class="botao" href="#frente">Conhecer ${f.nome}</a></div>
    <section><h2>As 6 Pombagiras que acompanham você</h2>${listaSeis()}</section>
    <section><h2>A que guarda as suas costas</h2><div class="cartao lado">${quadro(c.id)}<div><h3>${c.nome}</h3><p class="sub">${c.titulo}</p></div></div>
      <p style="margin-top:18px">${c.costas}</p><div class="botoes"><a class="botao fino" href="#${c.id}">Ver a história dela</a></div></section>
    <section><h2>A sua lua e o seu signo</h2><div class="cartao lado">${Arte.lua(ceu.fase.angulo)}<div><h3>${ceu.fase.nome}</h3><p>Sol em ${s.nome} e Lua em ${SIGNOS[ceu.luaEm].nome}.</p><p style="margin-top:8px"><a href="#lua">Ver o que isso diz</a></p></div></div></section>
    <section><details><summary>Como o seu mapa foi calculado</summary>
      <ul class="conta"><li><span>Número do nome de batismo (peso ${Calculo.PESOS.nome})</span><span>${numeros.nome}</span></li>
      <li><span>Número da alma, só as vogais (peso ${Calculo.PESOS.alma})</span><span>${numeros.alma}</span></li>
      <li><span>Número do destino, a data inteira (peso ${Calculo.PESOS.destino})</span><span>${numeros.destino}</span></li>
      <li><span>Signo (peso ${Calculo.PESOS.signo})</span><span>${s.nome}</span></li>
      <li><span>Lua do nascimento (peso ${Calculo.PESOS.lua})</span><span>${ceu.fase.nome}</span></li></ul>
      <p class="nota" style="margin:0 0 16px">Cada número, signo e lua tem afinidade com algumas das doze Pombagiras deste app. A porcentagem é a soma dessas afinidades. É uma leitura simbólica: quem confirma a sua Pombagira é o jogo e a casa de axé.</p></details></section>
    <div class="botoes"><button class="botao fino" data-acao="novo">Fazer outro mapa</button></div>`;
  }

  function telaPombagira(id) {
    const e = por(id), minha = id === mapa.frente, fund = [['Cores', e.cores], ['Flores', e.flores], ['Dia', e.dia], ['Força', e.forca]];
    const papel = minha ? 'Caminha à sua frente' : id === mapa.costas ? 'Guarda as suas costas' : mapa.seis.some(x => x.id === id) ? 'Acompanha você' : '';
    return `<div class="abertura">${quadro(id, 'principal')}<div><h1>${e.nome}</h1><p class="sub">${e.titulo}</p><p>${e.resumo}</p>${papel ? `<p><b>${papel}.</b></p>` : ''}</div></div>
    <section><h2>A história dela</h2>${e.historia.map(p => `<p>${p}</p>`).join('')}</section>
    <section><h2>${papel ? 'Os sinais dela em você' : 'Os sinais dela em uma pessoa'}</h2>${pontos(e.sinais)}</section>
    <section><div class="cartao"><h2>Quando ela adormece</h2><p>${e.adormece}</p></div><div class="cartao"><h2>Quando ela desperta</h2><p>${e.desperta}</p></div></section>
    <section><h2>Os fundamentos dela</h2><dl class="fund">${fund.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}<div class="toda"><dt>Saudação</dt><dd>${e.saudacao}</dd></div></dl>
      <p class="nota">Cores, flores, dias e saudações mudam de casa para casa. Se você é de terreiro, siga a orientação da sua.</p></section>
    <section><h2>O que ela pede</h2>${pontos(e.pede)}<p style="margin-top:18px"><b>Ela não gosta:</b> ${minuscula(e.naogosta)}</p></section>
    <section class="cartao" id="reza"><h2>A oração dela</h2>
      <div class="tocador"><button class="tocar" data-acao="ouvir" aria-label="Ouvir a oração">${TOCAR}</button><div><strong>Oração de ${e.nome}</strong><progress max="${e.oracao.length}" value="0" aria-label="Andamento da oração"></progress></div></div>
      <div class="oracao">${e.oracao.map(l => `<p>${l}</p>`).join('')}</div></section>
    <section><h2>Recados dela para guardar</h2><ul class="recados">${e.recados.map(r => `<li>${r}</li>`).join('')}</ul></section>
    <div class="botoes">${minha ? `<a class="botao" href="#amuleto">Pedir um amuleto a ${e.nome}</a>` : '<a class="botao" href="#frente">Voltar para a sua de frente</a>'}</div>
    <section><h2>Conheça as outras</h2><div class="fila" tabindex="0" role="group" aria-label="Outras Pombagiras">${POMBAGIRAS.filter(o => o.id !== id).map(o => `<a href="#${o.id}"><div class="quadro">${Arte.figura(o.id)}</div><strong>${o.nome}</strong>${o.titulo}</a>`).join('')}</div></section>`;
  }

  function telaLua() {
    const { ceu } = mapa, s = SIGNOS[ceu.signo], l = SIGNOS[ceu.luaEm], agora = Calculo.faseDaLua(Date.now());
    const virada = (outro, astro) => outro ? `<p class="nota">No dia em que você nasceu, ${astro} passou de um signo para outro. Dependendo da hora, pode ser ${SIGNOS[outro].nome}.</p>` : '';
    const rege = por(Calculo.POR_SIGNO[Calculo.ZODIACO.indexOf(ceu.signo)]);
    return `<div class="grande">${Arte.lua(ceu.fase.angulo)}<h1>${luaDo(ceu)}</h1><p style="margin-top:16px">${LUAS[ceu.fase.id]}</p><p class="nota">Em ${pessoa.data.dia} de ${MESES[pessoa.data.mes - 1]} de ${pessoa.data.ano}, a lua estava ${ceu.fase.luz}% iluminada. O desenho mostra a lua como se vê do Brasil.</p></div>
    <section><h2>O seu signo</h2><div class="cartao"><div class="lado">${Arte.signo(ceu.signo)}<div><h3>${s.nome}</h3><p class="sub">Elemento ${s.elemento}</p></div></div><p style="margin-top:16px">${s.texto}</p><p>Neste mapa, ${s.nome} tem afinidade com <a href="#${rege.id}">${rege.nome}</a>.</p>${virada(ceu.signoVizinho, 'o Sol')}</div></section>
    <section><h2>A sua lua no céu</h2><div class="cartao"><div class="lado">${Arte.signo(ceu.luaEm)}<div><h3>Lua em ${l.nome}</h3></div></div><p style="margin-top:16px">Quem tem a Lua em ${l.nome} ${l.lua}</p>${virada(ceu.luaVizinha, 'a Lua')}</div></section>
    <section><h2>A lua de hoje</h2><div class="cartao lado">${Arte.lua(agora.angulo)}<div><h3>${agora.nome}</h3><p>${agora.luz}% iluminada.</p></div></div></section>`;
  }

  function mensagemAtual() {
    const f = por(mapa.frente), h = hoje();
    const dia = Math.floor(Date.UTC(h.ano, h.mes - 1, h.dia) / 86400000);
    return f.recados[(dia + mapa.numeros.nome + passoMensagem) % f.recados.length];
  }
  function telaMensagem() {
    const f = por(mapa.frente), c = por(mapa.costas), h = hoje();
    return `<div class="mensagem">${Arte.simbolo(f.id)}<h1 class="fala">${esc(primeiro())}, ${minuscula(mensagemAtual())}</h1><p class="de">${f.nome}, ${passoMensagem ? 'outro recado' : porExtenso(h)}</p></div>
    <div class="botoes"><button class="botao" data-acao="outra">Receber outra mensagem</button><button class="botao fino" data-acao="copiar">Copiar mensagem</button></div>
    <section><h2>E pelas suas costas</h2><div class="cartao"><p class="fala">“${c.recados[(h.dia + mapa.numeros.destino) % 7]}”</p><p style="margin-top:12px">${c.nome}</p></div></section>`;
  }

  const fraseDoPedido = p => pedido.texto.trim() || p.frase;
  function desenhoAmuleto() {
    const f = por(mapa.frente), p = PEDIDOS.find(x => x.id === pedido.id);
    return Arte.amuleto({ id: f.id, sigilo: Calculo.sigilo(pessoa.nome), destino: mapa.numeros.destino, angulo: mapa.ceu.fase.angulo, fita: f.amuleto.fita, palavra: p.palavra, primeiroNome: esc(primeiro()) });
  }
  function receita() {
    const f = por(mapa.frente), a = f.amuleto, p = PEDIDOS.find(x => x.id === pedido.id), n = mapa.numeros.destino;
    const fase = Calculo.FASES.find(x => x.id === p.lua), h = hoje(), quando = Calculo.proximaLua(p.lua, h);
    const eHoje = quando.dia === h.dia && quando.mes === h.mes;
    const na = (/^Quarto/.test(fase.nome) ? 'no ' : 'na ') + fase.nome;
    const palavras = `${f.saudacao} Eu, ${pessoa.nome.trim()}, peço a tua força neste amuleto. ${fraseDoPedido(p)}`;
    return `<div id="desenho">${desenhoAmuleto()}</div>
    <p class="nota" style="text-align:center">O traço liga os números das letras do seu nome de batismo. ${n === 1 ? 'A conta cheia é' : `As ${n} contas cheias são`} o número do seu destino, e a lua no alto é a do seu nascimento.</p>
    <div class="botoes"><button class="botao" data-acao="salvar">Salvar a imagem do amuleto</button></div>
    <section><h2>O que vai dentro</h2>${pontos([`um quadrado de pano preto`, `fita ${a.fita}, para amarrar`, a.flor, a.objeto, p.erva, `${p.pedra}, se você tiver`, 'um papel com o seu nome de batismo'])}</section>
    <section><h2>Como fazer</h2><ol class="passos">
      <li>Faça ${na}. ${eHoje ? '<b>É hoje.</b>' : `A próxima começa em <b>${porExtenso(quando)}</b>.`} Se puder escolher o dia, prefira ${e_dia(f.dia)}.</li>
      <li>No papel, escreva o seu nome de batismo, o seu pedido, e copie o traço do desenho por cima.</li>
      <li>Ponha o papel no pano e, sobre ele, as outras coisas, uma de cada vez, sem pressa.</li>
      <li>Feche com a fita e dê ${n === 1 ? '<b>1 nó</b>' : `<b>${n} nós</b>`}, o número do seu destino. ${n === 1 ? 'Ao apertar' : 'A cada nó'}, diga: “${p.palavra}”.</li>
      <li>Segure entre as mãos e diga as palavras de consagração.</li>
      <li>Guarde ${a.guarda}.</li></ol></section>
    <section><h2>Palavras de consagração</h2><div class="cartao"><p class="fala" id="palavras">${esc(palavras)}</p></div>
      <p class="nota">Este amuleto trabalha por quem pede. Ele não prende nem dobra a vontade de ninguém. Se acender vela, deixe em lugar seguro e longe do pano. Não é para comer nem beber.</p></section>`;
  }
  const e_dia = d => 'a ' + d.replace(' e ', ' ou a ');

  function telaAmuleto() {
    const f = por(mapa.frente);
    return `<h1 style="margin-top:12px">O amuleto que ${f.nome} faz para você</h1><p style="margin-top:14px">Diga o que você pede. A erva, a pedra, a lua e a palavra mudam com o pedido. O traço, os nós e a fita vêm do seu mapa.</p>
    <section style="margin-top:26px"><h2 id="t-pedido">O que você pede</h2><div class="pedidos" role="radiogroup" aria-labelledby="t-pedido">${PEDIDOS.map(p => `<label><input type="radio" name="pedido" value="${p.id}"${p.id === pedido.id ? ' checked' : ''}>${p.nome}</label>`).join('')}</div>
      <div class="campo"><label for="texto-pedido">Com as suas palavras, se quiser</label><input id="texto-pedido" maxlength="140" value="${esc(pedido.texto)}" placeholder="Que o meu trabalho novo dê certo."></div></section>
    <div id="receita">${receita()}</div>`;
  }

  /* ---------- Oração em voz alta ---------- */

  let vozClaude = null, parar = null;
  if (window.claude?.use) claude.use('tts').then(t => { vozClaude = t; }, () => {});

  function ouvir(botao) {
    if (parar) { parar(); return; }
    const caixa = $('#reza'), linhas = [...caixa.querySelectorAll('.oracao p')], textos = linhas.map(l => l.textContent);
    const barra = caixa.querySelector('progress');
    let vivo = true;
    const marcar = i => { if (!vivo) return; linhas.forEach((l, k) => l.classList.toggle('agora', k === i)); barra.value = i; };
    const fim = erro => {
      if (!vivo) return; vivo = false; parar = null;
      caixa.classList.remove('lendo'); linhas.forEach(l => l.classList.remove('agora'));
      botao.innerHTML = TOCAR; botao.setAttribute('aria-label', 'Ouvir a oração'); barra.value = erro === undefined ? barra.max : 0;
      if (erro) avisar(erro);
    };
    caixa.classList.add('lendo'); botao.innerHTML = PARAR; botao.setAttribute('aria-label', 'Parar a oração'); marcar(0);

    if (vozClaude) {
      const t = vozClaude;
      const solta = t.onLine(({ id }) => marcar(+id));
      const limpar = () => { if (typeof solta === 'function') solta(); };
      parar = () => { fim(''); limpar(); t.stop().catch(() => {}); };
      t.speak(textos.map((text, i) => ({ text, id: String(i) })), { language: 'pt-BR', rate: 0.9 }).then(() => fim(), e => fim(e?.code === 'stopped' ? '' : 'A voz não respondeu. Tente de novo daqui a pouco.')).then(limpar);
      return;
    }
    const s = window.speechSynthesis;
    if (!s) { fim('Este aparelho não tem leitura em voz alta.'); return; }
    s.cancel();
    const voz = s.getVoices().filter(v => /^pt/i.test(v.lang)).sort((a, b) => /BR/i.test(b.lang) - /BR/i.test(a.lang))[0];
    parar = () => { fim(''); s.cancel(); };
    let comecou = false;
    textos.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'pt-BR'; u.rate = 0.85; if (voz) u.voice = voz;
      u.onstart = () => { comecou = true; marcar(i); };
      if (i === textos.length - 1) u.onend = () => fim();
      u.onerror = () => fim('Não consegui ler em voz alta neste aparelho.');
      s.speak(u);
    });
    setTimeout(() => { if (vivo && !comecou) { s.cancel(); fim('Não encontrei uma voz em português neste aparelho.'); } }, 5000);
  }

  /* ---------- Salvar o amuleto como imagem ---------- */

  async function salvarAmuleto(botao) {
    botao.disabled = true;
    try {
      const svg = desenhoAmuleto().replace('<defs>', `<style>${window.FONTES || ''}</style><defs>`).replace('<svg ', '<svg width="1080" height="1404" ');
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1404 });
      c.getContext('2d').drawImage(img, 0, 0, 1080, 1404);
      const blob = await new Promise((ok, ruim) => c.toBlob(b => b ? ok(b) : ruim(new Error('imagem vazia')), 'image/png'));
      const filename = `amuleto-${pedido.id}.png`;
      if (window.claude?.use) {
        const d = await claude.use('downloads');
        if (!d) { avisar('Aqui não dá para salvar. Faça uma captura de tela do amuleto.'); return; }
        await d.save({ filename, data: blob });
      } else {
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: filename });
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      }
      avisar('Imagem do amuleto salva.');
    } catch { avisar('A imagem não foi salva. Você pode fazer uma captura de tela.'); }
    finally { botao.disabled = false; }
  }

  /* ---------- Navegação ---------- */

  function zerar() {
    abrirMapa(null); rascunho = {}; pedido = { id: 'caminhos', texto: '' };
    for (const k of ['pessoa', 'rascunho', 'pedido']) guarda.tirar(k);
    ir('mapa');
  }
  $('#zerar').addEventListener('click', zerar);

  function mostrar(focar) {
    if (parar) parar();
    const rota = location.hash.slice(1);
    menu.hidden = $('#zerar').hidden = !mapa;
    if (!mapa) tela.innerHTML = telaEntrada();
    else {
      const telas = { frente: () => telaPombagira(mapa.frente), lua: telaLua, mensagem: telaMensagem, amuleto: telaAmuleto };
      tela.innerHTML = por(rota) ? telaPombagira(rota) : (telas[rota] || telaMapa)();
      const atual = por(rota) ? 'frente' : telas[rota] ? rota : 'mapa';
      menu.innerHTML = MENU.map(([id, nome, d]) => `<a href="#${id}"${id === atual ? ' aria-current="page"' : ''}>${icone(d)}${nome}</a>`).join('');
    }
    if (focar) { scrollTo(0, 0); tela.focus({ preventScroll: true }); }
  }

  const ir = rota => { if (location.hash === '#' + rota) mostrar(true); else location.hash = rota; };

  addEventListener('hashchange', () => mostrar(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden && parar) parar(); });

  tela.addEventListener('input', ev => {
    const t = ev.target;
    if (t.closest('#form')) {
      rascunho = { nome: $('#nome').value, dia: $('#dia').value, mes: $('#mes').value, ano: $('#ano').value };
      guarda.por('rascunho', rascunho);
    } else if (t.name === 'pedido' || t.id === 'texto-pedido') {
      pedido = { id: $('[name=pedido]:checked').value, texto: $('#texto-pedido').value };
      guarda.por('pedido', pedido);
      $('#receita').innerHTML = receita();
    }
  });

  tela.addEventListener('submit', ev => {
    ev.preventDefault();
    const inteiro = s => /^\d+$/.test(s.trim()) ? +s : NaN;
    const nome = $('#nome').value, data = { dia: inteiro($('#dia').value), mes: inteiro($('#mes').value), ano: inteiro($('#ano').value) };
    const erros = Calculo.validar(nome, data, hoje());
    $('#erro-nome').textContent = erros.nome || ''; $('#erro-data').textContent = erros.data || '';
    $('#nome').setAttribute('aria-invalid', !!erros.nome);
    for (const id of ['dia', 'mes', 'ano']) $('#' + id).setAttribute('aria-invalid', !!erros.data);
    if (erros.nome) { $('#nome').focus(); return; }
    if (erros.data) { $('#dia').focus(); return; }
    abrirMapa({ nome: nome.trim().replace(/\s+/g, ' '), data });
    pedido = { id: 'caminhos', texto: '' };
    guarda.por('pessoa', pessoa); guarda.tirar('rascunho'); guarda.tirar('pedido'); rascunho = {};
    ir('mapa');
  });

  tela.addEventListener('click', ev => {
    const b = ev.target.closest('[data-acao]'); if (!b) return;
    const a = b.dataset.acao;
    if (a === 'novo') zerar();
    if (a === 'ouvir') ouvir(b);
    if (a === 'outra') { passoMensagem++; mostrar(false); $('[data-acao=outra]').focus({ preventScroll: true }); scrollTo(0, 0); }
    if (a === 'copiar') copiar(`“${mensagemAtual()}”\n${por(mapa.frente).nome}`);
    if (a === 'salvar') salvarAmuleto(b);
  });

  mostrar(false);

  // Instalável e disponível sem internet quando hospedado em um endereço próprio.
  if ('serviceWorker' in navigator && !window.claude && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
