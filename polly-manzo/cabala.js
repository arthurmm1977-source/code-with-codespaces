/* Motor de numerologia cabalística (tabela brasileira, valores de 1 a 8).
   Funciona no navegador (global Cabala) e no Node (require). */
const Cabala = (() => {
  const TABELA = { 1: 'AIJQY', 2: 'BKR', 3: 'CGLS', 4: 'DMT', 5: 'EHN', 6: 'UVWX', 7: 'OZ', 8: 'FP' };
  const VALOR = {};
  for (const [n, letras] of Object.entries(TABELA)) for (const l of letras) VALOR[l] = +n;
  const VOGAIS = 'AEIOUY';

  // Acentos alteram o peso da letra: agudo +2, til +3, circunflexo +7, crase e trema dobram.
  const ACENTO = {
    '\u0301': v => v + 2, '\u0303': v => v + 3, '\u0302': v => v + 7,
    '\u0300': v => v * 2, '\u0308': v => v * 2,
  };

  /* Harmonia entre Destino e Expressão. Para usar a tabela de outra escola, mude só aqui.
     ideal = mesma tríade (1-5-7, 2-4-8, 3-6-9); boa = favorável; o resto é tensão. */
  const HARMONIA = {
    1: { ideal: [1, 5, 7], boa: [2, 3, 9] },
    2: { ideal: [2, 4, 8], boa: [1, 3, 6, 9] },
    3: { ideal: [3, 6, 9], boa: [1, 2, 5] },
    4: { ideal: [2, 4, 8], boa: [6, 7] },
    5: { ideal: [1, 5, 7], boa: [3, 9] },
    6: { ideal: [3, 6, 9], boa: [2, 4, 8] },
    7: { ideal: [1, 5, 7], boa: [4] },
    8: { ideal: [2, 4, 8], boa: [6] },
    9: { ideal: [3, 6, 9], boa: [1, 2, 5] },
  };

  const somaDigitos = n => String(n).split('').reduce((a, d) => a + +d, 0);
  const digito = n => { while (n > 9) n = somaDigitos(n); return n; };
  const reduzir = n => { while (n > 9 && n !== 11 && n !== 22) n = somaDigitos(n); return n; };

  const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function letras(nome) {
    const saida = [];
    for (const ch of nome.normalize('NFC')) {
      const [base, ...marcas] = ch.toUpperCase().normalize('NFD');
      if (!(base in VALOR)) continue;
      let v = VALOR[base];
      if (base === 'C' && marcas.includes('\u0327')) v = 6;
      for (const m of marcas) if (ACENTO[m]) v = ACENTO[m](v);
      saida.push({ ch, base, valor: v, vogal: VOGAIS.includes(base) });
    }
    return saida;
  }

  const soma = ls => ls.reduce((a, l) => a + l.valor, 0);

  function triangulo(nome) {
    let linha = letras(nome).map(l => digito(l.valor));
    const linhas = [];
    while (linha.length) {
      linhas.push(linha);
      linha = linha.slice(1).map((n, i) => digito(n + linha[i]));
    }
    return linhas;
  }

  // Sequências: três ou mais números iguais lado a lado em qualquer linha do triângulo.
  function sequencias(linhas) {
    const saida = [];
    linhas.forEach((l, y) => {
      for (let i = 0; i < l.length;) {
        let j = i;
        while (l[j + 1] === l[i]) j++;
        if (j - i >= 2) saida.push({ n: l[i], linha: y, de: i, ate: j });
        i = j + 1;
      }
    });
    return saida;
  }

  const harmonia = (destino, expressao) => {
    const h = HARMONIA[digito(destino)], e = digito(expressao);
    return h.ideal.includes(e) ? 'ideal' : h.boa.includes(e) ? 'boa' : 'tensa';
  };

  function lerData(txt) {
    const m = /^\s*(\d{1,2})\D(\d{1,2})\D(\d{4})\s*$/.exec(txt);
    if (!m) return null;
    const [d, mes, a] = m.slice(1).map(Number);
    const dt = new Date(a, mes - 1, d);
    if (dt.getFullYear() !== a || dt.getMonth() !== mes - 1 || dt.getDate() !== d) return null;
    return { d, m: mes, a };
  }

  const destinoDe = ({ d, m, a }) => somaDigitos(d) + somaDigitos(m) + somaDigitos(a);

  function lerNome(nome) {
    const ls = letras(nome), linhas = triangulo(nome);
    const total = soma(ls), vog = soma(ls.filter(l => l.vogal)), con = soma(ls.filter(l => !l.vogal));
    return {
      nome, letras: ls, linhas, seqs: sequencias(linhas),
      total, expressao: reduzir(total),
      somaVogais: vog, motivacao: reduzir(vog),
      somaConsoantes: con, impressao: reduzir(con),
    };
  }

  function mapa(nome, data, anoAtual) {
    const n = lerNome(nome), sd = destinoDe(data), destino = reduzir(sd);
    const conta = Array(10).fill(0);
    n.letras.forEach(l => conta[digito(l.valor)]++);
    const oito = [1, 2, 3, 4, 5, 6, 7, 8];
    const dividas = [...new Set([data.d, sd, n.total, n.somaVogais])].filter(x => [13, 14, 16, 19].includes(x));
    return {
      ...n, data, somaDestino: sd, destino,
      missao: reduzir(destino + n.expressao),
      psiquico: reduzir(data.d),
      anoPessoal: digito(somaDigitos(data.d) + somaDigitos(data.m) + somaDigitos(anoAtual)),
      harmonia: harmonia(destino, n.expressao),
      conta,
      licoes: oito.filter(x => !conta[x]),
      tendencias: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => conta[x] > 3),
      dividas,
    };
  }

  /* ---------- Correção da assinatura ---------- */
  const PARTICULAS = ['de', 'da', 'do', 'das', 'dos', 'e', 'di', 'del', 'della', 'von', 'van'];
  const SUFIXOS = ['filho', 'filha', 'neto', 'neta', 'junior', 'sobrinho', 'segundo'];

  const vogal = c => !!c && 'aeiouy'.includes(c);
  const caixa = (modelo, s) => modelo === modelo.toUpperCase() && modelo !== modelo.toLowerCase()
    ? s[0].toUpperCase() + s.slice(1) : s;

  // Pequenas mudanças que mantêm o nome reconhecível e, em geral, a mesma pronúncia.
  function grafias(p, extra) {
    const saida = [], cs = [...p.normalize('NFC')], b = cs.map(c => semAcento(c).toLowerCase());
    const troca = (i, qtd, novo, custo, nota) =>
      saida.push({ txt: cs.slice(0, i).join('') + novo + cs.slice(i + qtd).join(''), custo, nota });
    cs.forEach((c, i) => {
      const l = b[i], ant = b[i - 1], prox = b[i + 1], fim = i === cs.length - 1;
      const acentuada = c.toLowerCase() !== l, cedilha = 'çÇ'.includes(c);
      if (acentuada && !cedilha) troca(i, 1, semAcento(c), .6, `${c} sem acento`);
      if (cedilha) return;
      const intervocal = vogal(ant) && vogal(prox);
      if (((intervocal && i > 1 && 'lntfmpzdbg'.includes(l)) || (fim && 'lnt'.includes(l) && vogal(ant)))) troca(i, 1, c + l, 1, `${l} dobrado`);
      if (l === prox && 'lntfmpz'.includes(l)) troca(i, 2, c, .8, `um só ${l}`);
      if (l === 'i') troca(i, 1, caixa(c, 'y'), i ? 1 : 1.3, `${c.toLowerCase()} vira y`);
      if (l === 'y') troca(i, 1, caixa(c, 'i'), 1, 'y vira i');
      if (l === 'c' && prox && 'aourlt'.includes(prox)) troca(i, 1, caixa(c, 'k'), 1.3, 'c vira k');
      if (l === 'k' && prox && 'aourl'.includes(prox)) troca(i, 1, caixa(c, 'c'), 1.2, 'k vira c');
      if (l === 't' && vogal(prox) && ant !== 't') troca(i, 1, c + 'h', 1.1, 't vira th');
      if (l === 't' && prox === 'h') troca(i, 2, c, .8, 'th vira t');
      if ((l === 'a' || (extra && 'eo'.includes(l))) && fim && cs.length > 2) troca(i, 1, semAcento(c) + 'h', l === 'a' ? 1.2 : 3, 'h no final');
      if (!i && 'rd'.includes(l) && vogal(prox)) troca(i, 1, c + 'h', 1.6, `${c} vira ${c}h`);
      if (l === 's' && fim && vogal(ant)) troca(i, 1, 'z', 1.1, 's final vira z');
      if (l === 'z' && fim && vogal(ant)) troca(i, 1, 's', 1.1, 'z final vira s');
      if (l === 'h' && fim) troca(i, 1, '', .8, 'sem h no final');
      if (l === 'h' && !i && vogal(prox)) troca(i, 2, cs[1].toUpperCase(), 1.1, 'sem h inicial');
      if (l === 'v') troca(i, 1, caixa(c, 'w'), 1.4, 'v vira w');
      if (l === 'w') troca(i, 1, caixa(c, 'v'), 1.3, 'w vira v');
      if (l === 'f' && vogal(prox) && ant !== 'f') troca(i, 1, caixa(c, 'ph'), 1.7, 'f vira ph');
      if (l === 'p' && prox === 'h') troca(i, 2, caixa(c, 'f'), 1.2, 'ph vira f');
      if (l === 's' && intervocal) troca(i, 1, 'z', 1, 's vira z');
      if (l === 'z' && intervocal) troca(i, 1, 's', 1, 'z vira s');
    });
    return saida;
  }

  // Separa o nome em blocos: [de] + sobrenome + [Filho]
  function blocos(nome) {
    const saida = []; let part = '';
    for (const p of nome.trim().split(/\s+/)) {
      const l = semAcento(p).toLowerCase();
      if (PARTICULAS.includes(l) && saida.length) { part = part ? part + ' ' + p : p; continue; }
      if (SUFIXOS.includes(l) && saida.length > 1) { saida[saida.length - 1].suf = p; continue; }
      saida.push({ part, nome: p, suf: '' }); part = '';
    }
    return saida;
  }

  function estruturas(nome, { abreviar, omitir }) {
    const bs = blocos(nome);
    let lista = [{ toks: [], custo: 0, notas: [] }];
    bs.forEach((b, i) => {
      const meio = i > 0 && i < bs.length - 1, fixo = t => ({ t, fixo: true });
      const corpo = [{ t: b.nome }, ...(b.suf ? [fixo(b.suf)] : [])];
      const ops = [{ toks: [...(b.part ? [fixo(b.part)] : []), ...corpo], custo: 0 }];
      if (b.part && omitir) ops.push({ toks: corpo, custo: .4, nota: `sem “${b.part}”` });
      if (meio && abreviar) ops.push({ toks: [fixo(semAcento(b.nome[0]).toUpperCase() + '.')], custo: 1, nota: `${b.nome} abreviado` });
      if (meio && omitir) ops.push({ toks: [], custo: 1.3, nota: `sem ${b.nome}` });
      lista = lista.flatMap(e => ops.map(o => ({
        toks: [...e.toks, ...o.toks], custo: e.custo + o.custo, notas: o.nota ? [...e.notas, o.nota] : e.notas,
      }))).sort((x, y) => x.custo - y.custo).slice(0, 48);
    });
    return lista;
  }

  function corrigir(nome, destino, opcoes = {}) {
    const op = { letras: true, abreviar: true, omitir: true, alvo: 0, quantos: 6, ...opcoes };
    const original = nome.trim().replace(/\s+/g, ' '), base = lerNome(original);
    const cache = new Map(), vistos = new Map();
    const peso = t => { if (!cache.has(t)) cache.set(t, soma(letras(t))); return cache.get(t); };
    const vars = new Map();
    let extra = false;
    const varia = t => { if (!vars.has(t)) vars.set(t, grafias(t, extra)); return vars.get(t); };

    const avaliar = (toks, custo, notas, est) => {
      const exp = reduzir(toks.reduce((a, t) => a + peso(t.t), 0));
      if (op.alvo && exp !== op.alvo) return;
      const h = harmonia(destino, exp);
      if (h === 'tensa') return;
      const txt = toks.map(t => t.t).join(' ');
      if (txt === original) return;
      const v = vistos.get(txt);
      if (v) { if (custo < v.custo) Object.assign(v, { custo, notas, est, pontos: v.pontos - v.custo + custo }); return; }
      const seqs = sequencias(triangulo(txt)).length;
      vistos.set(txt, { nome: txt, expressao: exp, harmonia: h, seqs, custo, notas, est, pontos: custo + (h === 'boa' ? 1.2 : 0) + seqs * 4 });
    };

    // Aplica até `max` mudanças de grafia, sempre da esquerda para a direita.
    const mudar = (e, est, toks, custo, notas, de, falta) => {
      for (let i = de; i < toks.length; i++) {
        if (toks[i].fixo) continue;
        for (const g of varia(toks[i].t)) {
          if (/([a-z])\1\1/i.test(g.txt) || g.txt === e.toks[i].t) continue;
          const t = toks.map((x, k) => k === i ? { t: g.txt } : x);
          const c = custo + g.custo + (toks[i].t !== e.toks[i].t ? .8 : 0);
          const n = [...notas, `${e.toks[i].t}: ${g.nota}`];
          avaliar(t, c, n, est);
          if (falta > 1) mudar(e, est, t, c, n, i, falta - 1);
        }
      }
    };
    // Só vale o que melhora: triângulo mais limpo, ou expressão que sai da tensão sem piorar o triângulo.
    const tensa = harmonia(destino, base.expressao) === 'tensa';
    const vale = c => c.seqs === 0 || c.seqs < base.seqs.length + (tensa ? 1 : 0);
    const ests = estruturas(original, op);
    ests.forEach((e, est) => avaliar(e.toks, e.custo, e.notas, est));
    for (const max of op.letras ? [2, 3] : []) {
      if (max === 3 && [...vistos.values()].some(vale)) break;
      if (max === 3) { extra = true; vars.clear(); }
      ests.slice(0, max === 3 ? 6 : 48).forEach((e, est) => mudar(e, est, e.toks, e.custo, e.notas, 0, max));
    }

    const lista = [...vistos.values()].filter(vale)
      .sort((x, y) => x.pontos - y.pontos || x.nome.localeCompare(y.nome));
    const porEst = {}, escolhidos = [];
    // Primeiro as de triângulo limpo; variedade de formatos antes de repetir o mesmo.
    for (const [teto, max] of [[2, 0], [99, 0], [2, 99], [99, 99]]) for (const c of lista) {
      if (escolhidos.length >= op.quantos) break;
      if (c.seqs > max) continue;
      if (escolhidos.includes(c) || (porEst[c.est] || 0) >= teto) continue;
      porEst[c.est] = (porEst[c.est] || 0) + 1; escolhidos.push(c);
    }
    return escolhidos.sort((x, y) => x.seqs - y.seqs || x.pontos - y.pontos);
  }

  return { TABELA, HARMONIA, digito, reduzir, letras, triangulo, sequencias, harmonia, lerData, lerNome, mapa, corrigir, blocos };
})();
if (typeof module !== 'undefined') module.exports = Cabala;
