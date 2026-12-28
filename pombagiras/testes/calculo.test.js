const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../calculo.js');
const D = require('../dados.js');

const utc = (...a) => Date.UTC(a[0], a[1] - 1, ...a.slice(2));
const perto = (a, b, tol) => Math.abs(((a - b + 540) % 360) - 180) <= tol;

test('lua confere com eclipses conhecidos', () => {
  assert.ok(perto(C.elongacao(utc(1999, 8, 11, 11, 8)), 0, 1), 'nova 11/08/1999');
  assert.ok(perto(C.elongacao(utc(2000, 1, 21, 4, 40)), 180, 1), 'cheia 21/01/2000');
  assert.ok(perto(C.elongacao(utc(2017, 8, 21, 18, 30)), 0, 1), 'nova 21/08/2017');
  assert.equal(C.faseDaLua(utc(2000, 1, 21, 4, 40)).id, 'cheia');
});

test('sol no equinócio e no solstício', () => {
  assert.ok(perto(C.longitudeSol(utc(2000, 3, 20, 7, 35)), 0, 0.05));
  assert.ok(perto(C.longitudeSol(utc(2024, 6, 20, 20, 51)), 90, 0.05));
});

test('signos', () => {
  const s = (d, m, a) => C.ceu({ dia: d, mes: m, ano: a }).signo;
  assert.equal(s(10, 6, 1977), 'gemeos');
  assert.equal(s(25, 12, 1990), 'capricornio');
  assert.equal(s(1, 1, 2000), 'capricornio');
  assert.equal(s(5, 3, 1985), 'peixes');
  assert.equal(s(1, 4, 1985), 'aries');
});

test('numerologia ignora acento, caixa e pontuação', () => {
  assert.deepEqual(C.numeros('João Conceição', { dia: 1, mes: 1, ano: 2000 }),
    C.numeros("  JOAO  conceicao ", { dia: 1, mes: 1, ano: 2000 }));
  // ANA = 1+5+1 = 7; vogais 1+1 = 2; 29/11/1983 = 34 = 7
  assert.deepEqual(C.numeros('Ana', { dia: 29, mes: 11, ano: 1983 }), { nome: 7, alma: 2, destino: 7 });
});

test('validação de nome e data', () => {
  const hoje = { dia: 28, mes: 12, ano: 2026 };
  assert.ok(C.validar('Ana', { dia: 1, mes: 1, ano: 1990 }, hoje).nome);
  assert.ok(C.validar('Ana Lima', { dia: 31, mes: 2, ano: 1990 }, hoje).data);
  assert.ok(C.validar('Ana Lima', { dia: 29, mes: 2, ano: 1900 }, hoje).data);
  assert.ok(C.validar('Ana Lima', { dia: 29, mes: 12, ano: 2026 }, hoje).data);
  assert.ok(C.validar('Ana Lima', { dia: NaN, mes: 1, ano: 1990 }, hoje).data);
  assert.deepEqual(C.validar('Ana Lima', { dia: 29, mes: 2, ano: 2000 }, hoje), {});
});

test('mapa: 6 diferentes, em ordem, frente e costas são as duas primeiras, e sempre igual', () => {
  const a = C.mapa('Maria Aparecida de Souza', { dia: 10, mes: 6, ano: 1977 });
  assert.equal(new Set(a.seis.map(x => x.id)).size, 6);
  assert.equal(a.frente, a.seis[0].id);
  assert.equal(a.costas, a.seis[1].id);
  assert.deepEqual(a, C.mapa('maria aparecida de souza', { dia: 10, mes: 6, ano: 1977 }));
});

test('as doze saem de forma equilibrada', () => {
  const p = ['Ana', 'Maria', 'Juliana', 'Patrícia', 'Fernanda', 'Camila', 'Rosângela', 'Luciana', 'Beatriz', 'José', 'Carlos', 'Paulo', 'Aline', 'Vanessa', 'Débora'];
  const s = ['Silva', 'Souza', 'Oliveira', 'Pereira', 'Lima', 'Ferreira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Araújo'];
  const n = {}, total = 12000; let min6 = 100;
  let r = 7; const rnd = k => (r = (r * 48271) % 2147483647) % k;
  for (let i = 0; i < total; i++) {
    const nome = `${p[rnd(15)]} ${s[rnd(11)]} ${s[rnd(11)]}`;
    const m = C.mapa(nome, { dia: 1 + rnd(28), mes: 1 + rnd(12), ano: 1940 + rnd(70) });
    n[m.frente] = (n[m.frente] || 0) + 1;
    min6 = Math.min(min6, m.seis[5].forca);
  }
  console.log(Object.fromEntries(Object.entries(n).map(([k, v]) => [k, (100 * v / total).toFixed(1) + '%'])), 'menor 6ª:', min6);
  for (const e of D.POMBAGIRAS) assert.ok(n[e.id] / total > 0.045 && n[e.id] / total < 0.14, e.id + ' ' + n[e.id]);
  assert.ok(min6 >= 4);
});

test('conteúdo completo das doze', () => {
  const textos = ['nome', 'titulo', 'resumo', 'jeito', 'forca', 'sombra', 'adormece', 'desperta', 'cores', 'flores', 'dia', 'saudacao', 'naogosta', 'costas'];
  assert.equal(D.POMBAGIRAS.length, 12);
  for (const e of D.POMBAGIRAS) {
    for (const k of textos) assert.ok(e[k]?.length > 2, `${e.id}.${k}`);
    assert.equal(e.historia.length, 3, e.id); assert.equal(e.sinais.length, 4, e.id);
    assert.equal(e.pede.length, 4, e.id); assert.equal(e.recados.length, 7, e.id);
    assert.ok(e.oracao.length >= 5, e.id);
    for (const k of ['fita', 'flor', 'objeto', 'guarda']) assert.ok(e.amuleto[k], `${e.id}.amuleto.${k}`);
  }
  assert.equal(Object.keys(D.SIGNOS).length, 12);
  for (const f of C.FASES) assert.ok(D.LUAS[f.id], f.id);
  for (const p of D.PEDIDOS) assert.ok(C.FASES.some(f => f.id === p.lua), p.id);
});

test('amuleto muda com a pessoa e com o pedido', () => {
  const n = { dia: 10, mes: 6, ano: 1977 };
  const a = C.sigilo('Maria Aparecida de Souza'), b = C.sigilo('Carlos Pereira Lima');
  assert.notDeepEqual(a, b);
  for (let i = 1; i < a.length; i++) assert.notEqual(a[i], a[i - 1]);
  assert.ok(C.mapa('Carlos Pereira Lima', n));
});

test('próxima lua cai na fase pedida', () => {
  for (const f of C.FASES) {
    const t = C.proximaLua(f.id, { dia: 28, mes: 12, ano: 2026 });
    assert.equal(C.faseDaLua(C.meioDia(t)).id, f.id);
  }
});
