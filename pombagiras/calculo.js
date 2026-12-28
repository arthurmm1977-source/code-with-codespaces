/* Cálculo do mapa. Funciona no navegador (window.Calculo) e no Node (testes). */
(function (raiz) {
  'use strict';

  const DIA = 86400000;
  const rad = g => g * Math.PI / 180;
  const volta = g => ((g % 360) + 360) % 360;

  /* ---------- Céu ---------- */

  const seculos = ms => (ms / DIA + 2440587.5 - 2451545) / 36525;

  // Longitude eclíptica do Sol, em graus (Meeus, baixa precisão: ~0,01°).
  function longitudeSol(ms) {
    const T = seculos(ms), M = rad(357.52911 + 35999.05029 * T);
    return volta(280.46646 + 36000.76983 * T + (1.914602 - 0.004817 * T) * Math.sin(M)
      + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M) - 0.00569);
  }

  // Longitude eclíptica da Lua, em graus (Meeus, termos principais: ~0,2°).
  function longitudeLua(ms) {
    const T = seculos(ms), s = g => Math.sin(rad(g));
    const D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T;
    const N = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T;
    return volta(218.3164477 + 481267.88123421 * T
      + 6.288774 * s(N) + 1.274027 * s(2 * D - N) + 0.658314 * s(2 * D) + 0.213618 * s(2 * N)
      - 0.185116 * s(M) - 0.114332 * s(2 * F) + 0.058793 * s(2 * D - 2 * N)
      + 0.057066 * s(2 * D - M - N) + 0.053322 * s(2 * D + N) + 0.045758 * s(2 * D - M)
      - 0.040923 * s(M - N) - 0.03472 * s(D) - 0.030383 * s(M + N));
  }

  const elongacao = ms => volta(longitudeLua(ms) - longitudeSol(ms));

  const FASES = [
    { id: 'nova', nome: 'Lua Nova' },
    { id: 'crescente', nome: 'Lua Crescente' },
    { id: 'quarto-crescente', nome: 'Quarto Crescente' },
    { id: 'gibosa-crescente', nome: 'Lua Gibosa Crescente' },
    { id: 'cheia', nome: 'Lua Cheia' },
    { id: 'gibosa-minguante', nome: 'Lua Gibosa Minguante' },
    { id: 'quarto-minguante', nome: 'Quarto Minguante' },
    { id: 'minguante', nome: 'Lua Minguante' },
  ];

  function faseDaLua(ms) {
    const angulo = elongacao(ms);
    return {
      ...FASES[Math.floor(volta(angulo + 22.5) / 45)],
      angulo,
      luz: Math.round(50 * (1 - Math.cos(rad(angulo)))),
    };
  }

  const ZODIACO = ['aries', 'touro', 'gemeos', 'cancer', 'leao', 'virgem',
    'libra', 'escorpiao', 'sagitario', 'capricornio', 'aquario', 'peixes'];
  const signoEm = longitude => ZODIACO[Math.floor(volta(longitude) / 30)];

  // Sem a hora do nascimento, usamos o meio-dia de Brasília (15h UTC).
  const meioDia = d => Date.UTC(d.ano, d.mes - 1, d.dia, 15);

  function ceu(data) {
    const t = meioDia(data), ini = t - DIA / 2, fim = t + DIA / 2;
    const outro = (f, atual) => [signoEm(f(ini)), signoEm(f(fim))].find(s => s !== atual) || null;
    const signo = signoEm(longitudeSol(t)), luaEm = signoEm(longitudeLua(t));
    return {
      signo, signoVizinho: outro(longitudeSol, signo),   // nasceu no dia da virada
      luaEm, luaVizinha: outro(longitudeLua, luaEm),
      fase: faseDaLua(t),
    };
  }

  function proximaLua(idFase, hoje) {
    for (let i = 0; i < 40; i++) {
      const d = new Date(Date.UTC(hoje.ano, hoje.mes - 1, hoje.dia + i));
      const data = { dia: d.getUTCDate(), mes: d.getUTCMonth() + 1, ano: d.getUTCFullYear() };
      if (faseDaLua(meioDia(data)).id === idFase) return data;
    }
    return null;
  }

  /* ---------- Numerologia ---------- */

  const letras = nome => nome.normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '');
  const valor = l => (l.charCodeAt(0) - 65) % 9 + 1;           // tabela pitagórica: A=1 … I=9, J=1 …
  const reduzir = n => n > 0 ? (n - 1) % 9 + 1 : 0;
  const soma = t => [...t].reduce((s, l) => s + valor(l), 0);

  function numeros(nome, { dia, mes, ano }) {
    const l = letras(nome);
    return {
      nome: reduzir(soma(l)),
      alma: reduzir(soma(l.replace(/[^AEIOU]/g, ''))) || 9,
      destino: reduzir([...`${dia}${mes}${ano}`].reduce((s, n) => s + +n, 0)),
    };
  }

  // Traço do amuleto: os números das letras do nome, sem repetir em seguida.
  const sigilo = nome => [...letras(nome)].map(valor).filter((v, i, a) => v !== a[i - 1]);

  /* ---------- Afinidades ---------- */

  const POR_NUMERO = {
    1: ['encruzilhadas', 'quiteria', 'padilha', 'farrapo'],
    2: ['praia', 'dama', 'almas', 'mulambo'],
    3: ['saias', 'cigana', 'dama', 'padilha'],
    4: ['mulambo', 'quiteria', 'figueira', 'caveira'],
    5: ['cigana', 'farrapo', 'saias', 'encruzilhadas'],
    6: ['padilha', 'dama', 'praia', 'saias'],
    7: ['almas', 'caveira', 'figueira', 'cigana'],
    8: ['figueira', 'quiteria', 'encruzilhadas', 'praia'],
    9: ['caveira', 'farrapo', 'mulambo', 'almas'],
  };
  const PESO_NUMERO = [1, 0.75, 0.5, 0.3];

  // Na ordem do zodíaco, a regente de cada signo.
  const POR_SIGNO = ['quiteria', 'padilha', 'saias', 'praia', 'encruzilhadas', 'mulambo',
    'dama', 'caveira', 'cigana', 'figueira', 'farrapo', 'almas'];

  const ASPECTO = [1, 0.2, 0.25, 0.2, 0.4, 0.2, 0.35, 0.2, 0.4, 0.2, 0.25, 0.2];

  const POR_LUA = {
    'nova': ['figueira', 'almas', 'caveira'],
    'crescente': ['saias', 'cigana', 'quiteria'],
    'quarto-crescente': ['farrapo', 'quiteria', 'encruzilhadas'],
    'gibosa-crescente': ['padilha', 'praia', 'saias'],
    'cheia': ['dama', 'cigana', 'padilha'],
    'gibosa-minguante': ['encruzilhadas', 'dama', 'praia'],
    'quarto-minguante': ['mulambo', 'caveira', 'farrapo'],
    'minguante': ['almas', 'mulambo', 'figueira'],
  };
  const PESO_LUA = [1, 0.75, 0.5];

  // Quanto cada parte pesa. Soma 100: nome de batismo 40, data de nascimento 60.
  const PESOS = { nome: 26, alma: 14, destino: 26, signo: 18, lua: 16 };

  function mapa(nome, data) {
    const num = numeros(nome, data), c = ceu(data);
    const pontos = Object.fromEntries(POR_SIGNO.map(id => [id, 0]));
    for (const k of ['nome', 'alma', 'destino'])
      POR_NUMERO[num[k]].forEach((id, i) => { pontos[id] += PESOS[k] * PESO_NUMERO[i]; });
    const s = ZODIACO.indexOf(c.signo);
    // Todas recebem algo do signo; mais a regente, depois o mesmo elemento e o signo oposto.
    ASPECTO.forEach((peso, passo) => { pontos[POR_SIGNO[(s + passo) % 12]] += PESOS.signo * peso; });
    POR_LUA[c.fase.id].forEach((id, i) => { pontos[id] += PESOS.lua * PESO_LUA[i]; });

    // Empate: decide a soma inteira das letras do nome, para o resultado ser sempre o mesmo.
    const giro = soma(letras(nome)) % 12;
    const ordem = id => (POR_SIGNO.indexOf(id) + giro) % 12;
    const lista = Object.entries(pontos).map(([id, forca]) => ({ id, forca }))
      .sort((a, b) => b.forca - a.forca || ordem(a.id) - ordem(b.id))
      .map(x => ({ id: x.id, forca: Math.round(x.forca) }));
    return { numeros: num, ceu: c, seis: lista.slice(0, 6), frente: lista[0].id, costas: lista[1].id };
  }

  function validar(nome, d, hoje) {
    const erros = {};
    if (nome.trim().split(/\s+/).filter(p => letras(p).length).length < 2)
      erros.nome = 'Escreva o nome de batismo completo, com o sobrenome.';
    const t = new Date(Date.UTC(d.ano, d.mes - 1, d.dia));
    const existe = d.ano >= 1900 && t.getUTCDate() === d.dia && t.getUTCMonth() + 1 === d.mes;
    if (!existe) erros.data = 'Confira a data: dia, mês e ano com quatro números, a partir de 1900.';
    else if (t.getTime() > Date.UTC(hoje.ano, hoje.mes - 1, hoje.dia)) erros.data = 'Essa data ainda não chegou.';
    return erros;
  }

  const Calculo = {
    longitudeSol, longitudeLua, elongacao, faseDaLua, ceu, proximaLua, meioDia,
    numeros, sigilo, mapa, validar, FASES, ZODIACO, PESOS, POR_SIGNO,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Calculo;
  else raiz.Calculo = Calculo;
})(typeof window !== 'undefined' ? window : globalThis);
