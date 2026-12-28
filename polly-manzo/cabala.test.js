// Rodar: node --test polly-manzo/
const test = require('node:test'), eq = require('node:assert').deepStrictEqual, ok = require('node:assert').ok;
const C = require('./cabala.js');
const v = s => C.letras(s).map(l => l.valor);

test('tabela de letras', () => {
  eq(v('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), [1,2,3,4,5,8,3,5,1,1,2,3,4,5,7,8,1,2,3,4,6,6,6,6,1,7]);
});
test('acentos e cedilha', () => {
  eq(v('ÁÃÂÀÜÇÊÉçé'), [3, 4, 8, 2, 12, 6, 12, 7, 6, 7]);
  eq(v('A\u0301'.normalize('NFD')), [3]);
});
test('ignora espaço, hífen, ponto e apóstrofo', () => eq(v("A-b. d'"), [1, 2, 4]));
test('redução preserva 11 e 22', () => {
  eq([9, 10, 11, 22, 29, 38, 39, 44, 33].map(C.reduzir), [9, 1, 11, 22, 11, 11, 3, 8, 6]);
});
test('data', () => {
  eq(C.lerData('29/02/2000'), { d: 29, m: 2, a: 2000 });
  eq([C.lerData('29/02/2001'), C.lerData('31/04/1990'), C.lerData('1/1/90'), C.lerData('')], [null, null, null, null]);
});
test('mapa conferido à mão', () => {
  // ANA SILVA: 1 5 1 | 3 1 3 6 1 = 21 → 3; vogais 1+1+1+1=4; consoantes 5+3+3+6=17 → 8
  // 15/08/1990: 1+5+0+8+1+9+9+0 = 33 → 6
  const m = C.mapa('Ana Silva', C.lerData('15/08/1990'), 2026);
  eq([m.total, m.expressao, m.motivacao, m.impressao, m.somaDestino, m.destino, m.missao, m.psiquico],
     [21, 3, 4, 8, 33, 6, 9, 6]);
  eq(m.anoPessoal, 6); // 6 + 8 + 10 = 24 → 6
  eq(m.harmonia, 'ideal');
  eq(m.licoes, [2, 4, 7, 8]);
  eq(m.tendencias, [1]);
});
test('triângulo e sequências', () => {
  eq(C.triangulo('Ana'), [[1, 5, 1], [6, 6], [3]]);
  eq(C.sequencias([[1, 1, 1, 1, 2, 3, 3, 3], [5, 5]]), [{ n: 1, linha: 0, de: 0, ate: 3 }, { n: 3, linha: 0, de: 5, ate: 7 }]);
});
test('harmonia é simétrica', () => {
  for (let a = 1; a < 10; a++) for (let b = 1; b < 10; b++) eq(C.harmonia(a, b), C.harmonia(b, a));
  eq(C.harmonia(11, 22), 'ideal');
});
test('blocos', () => eq(C.blocos('João da Silva Filho'),
  [{ part: '', nome: 'João', suf: '' }, { part: 'da', nome: 'Silva', suf: 'Filho' }]));

const nomes = ['Maria Aparecida da Silva Santos', 'João Pedro de Oliveira Filho', 'Francisca Conceição Araújo',
  'Luiz Inácio Barbosa', 'Ana Lima', 'Thaís Vitória Gonçalves dos Reis Albuquerque', 'Kauã Souza'];
test('toda sugestão é favorável, coerente e não piora o triângulo', () => {
  for (const n of nomes) for (let d = 1; d < 10; d++) {
    const base = C.lerNome(n), r = C.corrigir(n, d);
    ok(r.length > 0, `${n} / destino ${d} sem sugestão`);
    for (const s of r) {
      const l = C.lerNome(s.nome);
      eq([l.expressao, l.seqs.length], [s.expressao, s.seqs]);
      ok(C.harmonia(d, l.expressao) !== 'tensa');
      ok(s.seqs === 0 || s.seqs < base.seqs.length || (C.harmonia(d, base.expressao) === 'tensa' && s.seqs === base.seqs.length));
      ok(s.nome !== n && s.nome.split(' ').length >= 2 && s.notas.length);
    }
  }
});
test('respeita as permissões e o alvo', () => {
  const n = 'Maria Aparecida da Silva Santos';
  for (const s of C.corrigir(n, 3, { letras: false })) ok(s.nome.split(' ').every(t => /^[A-Z]\.$/.test(t) || n.includes(t)));
  for (const s of C.corrigir(n, 3, { abreviar: false, omitir: false })) eq(s.nome.split(' ').length, 5);
  for (const s of C.corrigir(n, 3, { alvo: 6 })) eq(s.expressao, 6);
});
