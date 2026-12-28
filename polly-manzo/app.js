{
  const $ = id => document.getElementById(id), T = Textos, C = Cabala;
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
  const ess = n => T.essencia[n], sef = n => T.sefira[C.digito(n)];
  const juntar = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
  let M = null, lista = [], sel = null, alvo = 0;

  /* anel com as 22 letras: acendem conforme o valor das letras digitadas */
  const HEB = [...'אבגדהוזחטיכלמנסעפצקרשת'];
  $('anel').innerHTML = HEB.map((h, i) => {
    const a = i / 22 * 360;
    return `<text transform="rotate(${a}) translate(0 -232)">${h}</text>`;
  }).join('');

  /* sussurros espalhados pelo fundo, em posições fixas */
  document.querySelectorAll('.sussurro').forEach((s, k) => {
    for (let i = 0; i < 9; i++) {
      const e = el('span', T.sussurros[(k * 7 + i) % T.sussurros.length]);
      const col = i % 3;
      e.style.cssText = `left:${2 + col * 33 + (i * 37 + k * 11) % 14}%;top:${4 + i * 10.5}%;font-size:${18 + (i * 29 + k * 17) % 38}px;animation-delay:-${(i * 5 + k * 3) % 14}s`;
      s.append(e);
    }
  });
  $('tl').textContent = Object.entries(C.TABELA).map(([n, l]) => `${n} = ${[...l].join(' ')}`).join('; ');

  function pesar() {
    const nome = $('nome').value, ls = C.letras(nome), box = $('pesos'); let nova = false;
    box.textContent = '';
    for (const ch of nome.normalize('NFC')) {
      const [l] = C.letras(ch);
      if (l) { const i = el('i'); i.append(el('b', l.valor), ch.toUpperCase()); if (!box.lastChild || nova) box.append(el('span')); nova = false; box.lastChild.append(i); }
      else if (ch === ' ') nova = true;
    }
    const total = ls.reduce((a, l) => a + l.valor, 0), acesos = new Set(ls.map(l => l.valor));
    $('soma').textContent = total || '';
    [...$('anel').children].forEach((t, i) => t.classList.toggle('on', acesos.has(i + 1)));
  }

  function mascara(e) {
    const inp = $('nasc');
    if (e?.inputType?.startsWith('delete')) return;
    if (/^\d{4}-\d\d-\d\d$/.test(inp.value)) { inp.value = inp.value.split('-').reverse().join('/'); return; }
    if (/^\d{1,2}\/\d{1,2}\/\d{0,4}$/.test(inp.value)) return;
    const d = inp.value.replace(/\D/g, '').slice(0, 8);
    inp.value = d.length >= 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length >= 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  }

  function validar() {
    const nome = $('nome').value.trim().replace(/\s+/g, ' '), data = C.lerData($('nasc').value), hoje = new Date();
    let a = '', b = '';
    if (!nome) a = 'Escreva o nome completo de batismo.';
    else if (/[^\p{Script=Latin}\p{M}\s'’.\-]/u.test(nome)) a = 'Use só letras no nome.';
    else if (nome.split(' ').filter(p => C.letras(p).length > 1).length < 2) a = 'Escreva também o sobrenome: a conta precisa do nome inteiro.';
    if (!data) b = 'Escreva uma data que exista, no formato dia/mês/ano.';
    else if (new Date(data.a, data.m - 1, data.d) > hoje) b = 'Essa data ainda não chegou.';
    else if (data.a < 1850) b = 'Confira o ano de nascimento.';
    $('e1').textContent = a; $('e2').textContent = b;
    $('nome').setAttribute('aria-invalid', !!a); $('nasc').setAttribute('aria-invalid', !!b);
    if (a || b) { $(a ? 'nome' : 'nasc').focus(); return null; }
    return { nome, data };
  }

  function veredito() {
    const { destino: d, expressao: e, harmonia: h, seqs } = M, q = seqs.length;
    $('vd').textContent = d; $('ve').textContent = e;
    $('vds').textContent = sef(d)[0]; $('ves').textContent = sef(e)[0];
    // os dois crescentes do símbolo se afastam quando há tensão
    const g = h === 'tensa' ? 40 : h === 'boa' ? 12 : 0;
    $('c1').style.transform = `translate(${-g}px,${g / 3}px)`; $('c2').style.transform = `translate(${g}px,${-g / 3}px)`;
    $('c3').setAttribute('r', h === 'tensa' ? 34 : h === 'boa' ? 54 : 64);
    $('vt').textContent = h === 'tensa' ? 'O nome puxa para um lado e o destino para outro'
      : q ? 'O número combina, mas o triângulo tem bloqueios' : 'O nome já caminha com o destino';
    const bl = q ? ` O triângulo do nome tem ${q === 1 ? 'uma sequência' : q + ' sequências'} de bloqueio.` : ' O triângulo do nome está limpo.';
    $('vp').textContent = `O destino ${d} pede ${ess(d)[1]}. A expressão ${e} é feita para ${ess(e)[1]}.` + bl;
    $('intro').textContent = h === 'tensa' || q
      ? `Para o destino ${d}, a assinatura deve somar um destes números: ${juntar(favoraveis().map(String))}. Estas versões ficam o mais perto possível do seu nome. Toque em uma para comparar.`
      : 'Seu nome de batismo já é favorável e não precisa de correção. Se quiser uma assinatura mais curta ou diferente, estas também combinam com o seu destino.';
  }
  const favoraveis = () => { const h = C.HARMONIA[C.digito(M.destino)]; return [...h.ideal, ...h.boa].flatMap(n => n === 2 ? [2, 11] : n === 4 ? [4, 22] : [n]).sort((a, b) => a - b); };

  function alvos() {
    const f = $('alvos'); f.textContent = '';
    const lg = el('legend', 'Que força você quer atrair', 'suave'); lg.style.marginBottom = '8px'; f.append(lg);
    [0, ...favoraveis()].forEach(n => {
      const l = el('label'), r = el('input');
      r.type = 'radio'; r.name = 'alvo'; r.id = 'alvo' + n; r.checked = n === alvo;
      r.onchange = () => { alvo = n; sugerir(); salvar(); };
      l.append(r, n ? `${n} ${ess(n)[0]}` : 'Qualquer favorável'); f.append(l);
    });
  }

  // marca as letras novas em relação ao nome original (maior subsequência comum)
  function diferenca(novo, orig) {
    const a = [...orig.normalize('NFC')], b = [...novo.normalize('NFC')], t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const f = document.createDocumentFragment();
    for (let i = 0, j = 0; j < b.length;) {
      if (i < a.length && a[i] === b[j]) { f.append(b[j]); i++; j++; }
      else if (i < a.length && t[i + 1][j] >= t[i][j + 1]) i++;
      else { f.append(b[j] === ' ' || b[j] === '.' ? b[j] : el('mark', b[j])); j++; }
    }
    return f;
  }

  async function copiar(txt, onde) {
    try { await navigator.clipboard.writeText(txt); onde('Copiado'); } catch { onde('Não consegui copiar. Selecione o texto e copie à mão.'); }
  }

  function sugerir(manter) {
    lista = C.corrigir(M.nome, M.destino, { letras: $('oletras').checked, abreviar: $('oabrev').checked, omitir: $('oomit').checked, alvo });
    const u = $('lista'); u.textContent = '';
    lista.forEach(s => {
      const li = el('li'), meio = el('div'), b = el('button', null, 'esc'), cp = el('button', 'Copiar', 'lk');
      b.type = cp.type = 'button'; b.append(diferenca(s.nome, M.nome)); b.setAttribute('aria-label', s.nome);
      b.onclick = () => { $('lab').value = ''; escolher(s.nome); salvar(); };
      cp.onclick = () => copiar(s.nome, t => { cp.textContent = t.length > 9 ? 'Não copiou' : t; setTimeout(() => cp.textContent = 'Copiar', 1800); });
      const tri = s.seqs ? `${s.seqs} ${s.seqs === 1 ? 'sequência' : 'sequências'} no triângulo` : 'triângulo limpo';
      meio.append(b, el('small', `${ess(s.expressao)[0]}, ${s.harmonia === 'ideal' ? 'harmonia plena' : 'favorável'}, ${tri}`), el('small', s.notas.join('; ')));
      li.dataset.nome = s.nome; li.append(el('div', s.expressao, 'num'), meio, cp); u.append(li);
    });
    $('vazio').hidden = !!lista.length;
    $('vazio').textContent = 'Nenhuma versão próxima do seu nome atende a essas escolhas. Libere mais mudanças, troque a força desejada ou teste uma versão sua abaixo.';
    if (!manter) $('lab').value = '';
    escolher(manter || lista[0]?.nome || null);
  }

  function escolher(nome) {
    sel = nome;
    document.querySelectorAll('#lista li').forEach(li => { const on = li.dataset.nome === nome; li.classList.toggle('sel', on); li.querySelector('.esc').setAttribute('aria-pressed', on); });
    const l = nome && C.letras(nome).length ? C.lerNome(nome) : null;
    if ($('lab').value.trim() && l) {
      const h = C.harmonia(M.destino, l.expressao), q = l.seqs.length;
      $('labr').textContent = `Soma ${l.total}, expressão ${l.expressao}: ${h === 'tensa' ? `em tensão com o destino ${M.destino}` : h === 'ideal' ? 'harmonia plena com o destino' : 'favorável ao destino'}, ${q ? q + (q === 1 ? ' sequência' : ' sequências') + ' de bloqueio' : 'triângulo limpo'}.`;
    } else $('labr').textContent = '';
    desenhar('ta', 't1', 's1', M);
    desenhar('tb', 't2', 's2', l);
  }

  function desenhar(tit, tri, seq, l) {
    const t = $(tri), s = $(seq); t.textContent = s.textContent = '';
    if (!l) { $(tit).textContent = 'Escolha ou escreva uma assinatura'; return; }
    $(tit).textContent = l.nome;
    const n = l.linhas[0].length;
    t.style.setProperty('--c', Math.max(14, Math.min(26, Math.floor((t.clientWidth || 320) / n))) + 'px');
    l.linhas.forEach((ln, y) => {
      const d = el('div');
      ln.forEach((v, x) => d.append(el('span', v, l.seqs.some(q => q.linha === y && x >= q.de && x <= q.ate) ? 'q' : '')));
      t.append(d);
    });
    if (!l.seqs.length) s.append(el('li', 'Triângulo limpo: nenhuma sequência de bloqueio.'));
    [...new Set(l.seqs.map(q => q.n))].sort().forEach(k => { const li = el('li'); li.append(el('b', String(k).repeat(3)), T.sequencia[k]); s.append(li); });
  }

  function mapa() {
    const u = $('nums'); u.textContent = '';
    const somas = { destino: M.somaDestino, expressao: M.total, motivacao: M.somaVogais, impressao: M.somaConsoantes };
    for (const [k, [t, pre]] of Object.entries(T.papel)) {
      const n = M[k], d = el('div'), g = el('div', n, 'g'), tx = el('div');
      const hb = el('small', sef(n)[0]); hb.lang = 'he'; g.append(hb);
      tx.append(el('h3', k === 'anoPessoal' ? `${t} de ${new Date().getFullYear()}` : t),
        el('p', `${ess(n)[0]}. ${pre} ${ess(n)[1]}.`),
        el('p', `Sefirá ${sef(n)[1]}${somas[k] > 9 && somas[k] !== n ? `, soma ${somas[k]}` : ''}`, 'suave'));
      d.append(g, tx); u.append(d);
    }
    const b = $('bar'), max = Math.max(...M.conta); b.textContent = '';
    for (let n = 1; n < 10; n++) {
      if (n === 9 && !M.conta[9]) continue;
      const d = el('div', null, M.conta[n] ? '' : 'zero'), w = el('span'), i = el('i');
      i.style.width = M.conta[n] / max * 100 + '%'; w.append(i);
      d.append(el('b', n), w, el('span', `${M.conta[n]} ${M.conta[n] === 1 ? 'letra' : 'letras'}`)); b.append(d);
    }
    const c = $('carm'); c.textContent = '';
    const bloco = (t, l, f, nada) => { const d = el('div'); d.append(el('h3', t)); (l.length ? l.map(f) : [nada]).forEach(x => d.append(el('p', x))); c.append(d); };
    bloco('Lições cármicas', M.licoes, n => `${n}: ${T.licao[n]}.`, 'Nenhum número falta no nome.');
    bloco('Tendências ocultas', M.tendencias, n => `${n}: ${T.tendencia[n]}.`, 'Nenhum número aparece em excesso.');
    bloco('Dívidas cármicas', M.dividas, n => `${n}: ${T.divida[n]}.`, 'Nenhuma aparece no dia, no destino, na expressão ou na motivação.');
  }

  function leitura() {
    const linhas = [`Mapa cabalístico de ${M.nome}`, `Nascimento: ${$('nasc').value}`, ''];
    for (const [k, [t]] of Object.entries(T.papel)) linhas.push(`${t}: ${M[k]} (${ess(M[k])[0]})`);
    linhas.push('', $('vt').textContent + '. ' + $('vp').textContent, '',
      `Lições cármicas: ${M.licoes.join(', ') || 'nenhuma'}`, `Tendências ocultas: ${M.tendencias.join(', ') || 'nenhuma'}`, `Dívidas cármicas: ${M.dividas.join(', ') || 'nenhuma'}`);
    if (sel) { const l = C.lerNome(sel); linhas.push('', `Assinatura escolhida: ${sel} (expressão ${l.expressao}, ${ess(l.expressao)[0]})`); }
    return linhas.join('\n');
  }

  function revelar(rolar, manter) {
    const v = validar(); if (!v) return;
    M = C.mapa(v.nome, v.data, new Date().getFullYear());
    if (alvo && !favoraveis().includes(alvo)) alvo = 0;
    $('res').hidden = false; $('cok').textContent = '';
    veredito(); alvos(); mapa(); sugerir(manter);
    if (rolar) { $('veredito').focus({ preventScroll: true }); $('veredito').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  }

  const estado = () => ({ nome: $('nome').value, nasc: $('nasc').value, aberto: !!M, alvo, sel, lab: $('lab').value, ops: ['oletras', 'oabrev', 'oomit'].map(i => $(i).checked) });
  const salvar = () => window.claude?.hot?.snapshot?.(estado);

  $('nome').oninput = () => { $('e1').textContent = ''; pesar(); salvar(); };
  $('nasc').oninput = e => { $('e2').textContent = ''; mascara(e); salvar(); };
  $('f').onsubmit = e => { e.preventDefault(); alvo = 0; revelar(true); salvar(); };
  $('ex').onclick = () => { $('nome').value = 'João Pedro de Oliveira Filho'; $('nasc').value = '17/04/1985'; alvo = 0; pesar(); revelar(true); salvar(); };
  $('ops').onchange = () => { sugerir(); salvar(); };
  $('lab').oninput = () => { escolher($('lab').value.trim() || lista[0]?.nome || null); salvar(); };
  $('copia').onclick = () => copiar(leitura(), t => $('cok').textContent = t);
  $('nova').onclick = () => {
    $('f').reset(); M = null; sel = null; alvo = 0; $('res').hidden = true; $('ops').querySelectorAll('input').forEach(i => i.checked = true);
    pesar(); scrollTo(0, 0); $('nome').focus(); salvar();
  };
  let larg = innerWidth;
  addEventListener('resize', () => { if (M && innerWidth !== larg) { larg = innerWidth; escolher(sel); } });

  const iniciar = d => {
    if (d?.nome || d?.nasc) {
      $('nome').value = d.nome || ''; $('nasc').value = d.nasc || ''; alvo = d.alvo || 0;
      ['oletras', 'oabrev', 'oomit'].forEach((i, k) => $(i).checked = d.ops?.[k] ?? true);
      if (d.aberto) { $('lab').value = d.lab || ''; revelar(false, d.sel); }
    }
    pesar();
  };
  if (window.claude?.hot?.ready) window.claude.hot.ready(iniciar); else iniciar(window.claude?.hot?.data);
}
