/* Ilustrações em SVG: silhueta de cada Pombagira contra a lua, símbolos e luas. */
(function (raiz) {
  'use strict';

  let conta = 0;
  const OURO = '#e9bd5c', CLARO = '#fbe6ab', FUNDO = '#c98a22', PRETO = '#050403';
  const n = v => +v.toFixed(1);
  const repetir = (q, f) => Array.from({ length: q }, (_, i) => f(i)).join('');
  // Sorteio fixo, para o desenho ser sempre igual.
  const sorte = semente => { let r = semente; return () => (r = (r * 48271) % 2147483647) / 2147483647; };

  /* ---------- Peças ---------- */

  const rosa = (x, y, r = 7, cor = OURO) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(r / 7 * 10) / 10})">
    <circle r="7" fill="${PRETO}" stroke="${cor}"/><path d="M-6 1C-3 6 4 6 6 0M-4-4C-6 1 0 4 4 1M4-4C1-7-5-5-3-1-2 2 3 2 2-1 1-3-1-2-1-1" fill="none" stroke="${cor}"/></g>`;
  const folha = (x, y, a, r = 9) => `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" d="M0 0C${n(r * .3)}-${n(r * .5)} ${n(r * .8)}-${n(r * .4)} ${r} 0 ${n(r * .8)} ${n(r * .4)} ${n(r * .3)} ${n(r * .5)} 0 0Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width=".9"/>`;
  const vela = (x, y, h) => `<g><circle cx="${x}" cy="${n(y - h - 6)}" r="13" fill="${OURO}" opacity=".16"/>
    <rect x="${x - 3.5}" y="${y - h}" width="7" height="${h}" rx="1.5" fill="#2a1b08" stroke="${FUNDO}" stroke-width=".8"/>
    <path d="M${x} ${y - h - 13}C${x + 5} ${y - h - 6} ${x + 3} ${y - h - 1} ${x} ${y - h - 1}S${x - 5} ${y - h - 6} ${x} ${y - h - 13}Z" fill="${CLARO}"/></g>`;
  const flor5 = (x, y, r = 5) => `<g transform="translate(${n(x)} ${n(y)})" fill="${CLARO}">${repetir(5, i => `<ellipse rx="${n(r * .38)}" ry="${n(r * .62)}" cy="${n(-r * .62)}" transform="rotate(${i * 72})"/>`)}<circle r="${n(r * .24)}" fill="${FUNDO}"/></g>`;

  /* ---------- Cenários ---------- */

  const CENAS = {
    trono: () => `<path d="M84 372V128C84 84 112 70 126 78 132 50 168 50 174 78 188 70 216 84 216 128V372Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width="1.4"/>
      <path d="M94 366V130C94 98 114 86 128 92 136 66 164 66 172 92 186 86 206 98 206 130V366" fill="none" stroke="${FUNDO}" stroke-width=".8" opacity=".7"/>
      ${rosa(150, 58, 8)}${rosa(86, 118, 7)}${rosa(214, 118, 7)}`,
    fitas: () => repetir(7, i => { const x = 22 + i * 43, d = i % 2 ? 16 : -16; return `<path d="M${x} 0C${x + d} 40 ${x - d} 70 ${x + d / 2} ${n(108 + (i * 37) % 60)}" fill="none" stroke="${i % 2 ? OURO : FUNDO}" stroke-width="3" opacity=".75"/>`; }),
    casebre: () => `<path d="M0 372V236L34 206 70 236V214L98 192 124 214V372ZM182 372V222L214 196 244 222V240L272 214 300 238V372Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width=".9" opacity=".95"/>
      <path d="M22 262h16v20H22ZM252 262h16v20h-16ZM84 244h12v18H84ZM204 250h14v18h-14Z" fill="${OURO}" opacity=".8"/>`,
    portao: () => `${repetir(13, i => { const x = 18 + i * 22, t = 176 - Math.round(46 * Math.sin(Math.PI * i / 12)); return `<path d="M${x} 372V${t}" stroke="${PRETO}" stroke-width="4"/><path d="M${x + 1.6} 372V${t}" stroke="${FUNDO}" stroke-width=".8"/><path d="M${x} ${t - 13}l5 9-5 7-5-7Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width=".8"/>`; })}
      <path d="M8 206C80 158 220 158 292 206M8 330H292" fill="none" stroke="${PRETO}" stroke-width="4"/><path d="M8 204C80 156 220 156 292 204M8 328H292" fill="none" stroke="${FUNDO}" stroke-width=".8"/>
      ${rosa(30, 300, 8)}${rosa(52, 326, 6)}${rosa(268, 292, 8)}${rosa(246, 322, 6)}${folha(40, 312, 200)}${folha(258, 306, -20)}`,
    fogueira: () => `<path d="M-10 372 52 226 114 372Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width="1.1"/><path d="M52 226 38 372M52 226 68 372M46 212 52 226 60 210" fill="none" stroke="${FUNDO}" stroke-width=".9"/><path d="M52 262 40 372H64Z" fill="${OURO}" opacity=".55"/>
      <circle cx="254" cy="330" r="46" fill="${OURO}" opacity=".16"/><path d="M254 284C276 316 282 340 270 366H238C224 344 244 330 240 308 250 314 256 304 254 284Z" fill="${FUNDO}"/><path d="M255 318C266 336 268 350 262 366H246C240 350 252 342 255 318Z" fill="${CLARO}"/><path d="M230 372 280 360M228 360 278 372" stroke="#3a240a" stroke-width="6"/>`,
    encruza: () => `<path d="M150 300 10 400H-60L150 300-60 340V322L150 300 360 322V340L150 300 360 400H290L150 300 200 400H100Z" fill="${FUNDO}" opacity=".5"/>
      ${repetir(7, i => { const a = Math.PI * (i + .5) / 7; return `<path d="M150 150L${n(150 - 190 * Math.cos(a))} ${n(150 - 190 * Math.sin(a))}" stroke="${OURO}" stroke-width="1" opacity=".45"/>`; })}`,
    estandarte: () => `<path d="M46 372V60M254 372V60" stroke="${PRETO}" stroke-width="6"/><path d="M47.5 372V60M255.5 372V60" stroke="${FUNDO}" stroke-width="1"/><path d="M46 40l7 14-7 12-7-12ZM254 40l7 14-7 12-7-12Z" fill="${OURO}"/>
      <path d="M49 76C78 66 92 90 116 78V150C92 162 78 138 49 148ZM251 76C222 66 208 90 184 78V150C208 162 222 138 251 148Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width="1.1"/>`,
    jasmim: () => { const r = sorte(11); return `<path d="M0 0H300V26C250 50 214 22 180 36 130 52 92 20 60 40 34 54 14 40 0 52Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width=".9"/>
      ${repetir(8, i => { const x = 14 + i * 39, h = 60 + r() * 110 * (Math.abs(i - 3.5) / 3.5); return `<path d="M${x} 24C${x + 9} ${n(h * .5)} ${x - 9} ${n(h * .7)} ${x} ${n(h)}" fill="none" stroke="${FUNDO}"/>` + repetir(4, k => folha(x, h * (k + 1) / 4.4, k % 2 ? 150 : 30, 8)) + flor5(x, h + 4, 8); })}
      ${repetir(9, i => flor5(10 + i * 35, 350 - (i % 3) * 13, 9))}`; },
    capela: () => `<path d="M0 372V244H58V206L88 176 118 206V372ZM182 372V206L212 176 242 206V244H300V372Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width=".9"/><path d="M88 176V154M80 162H96M212 176V154M204 162H220" stroke="${OURO}" stroke-width="2"/>
      <path d="M80 250V232A8 8 0 0 1 96 232V250ZM204 250V232A8 8 0 0 1 220 232V250Z" fill="${OURO}" opacity=".85"/>${[14, 38, 262, 286].map((x, i) => vela(x, 372, 26 + (i % 2) * 14)).join('')}`,
    praia: () => `<path d="M-10 262H310V400H-10Z" fill="#0b0804"/><path d="M96 262H204L176 372H124Z" fill="${OURO}" opacity=".35"/>
      ${repetir(7, i => { const y = 266 + i * 16; return `<path d="M-10 ${y}${repetir(9, k => `q18 ${k % 2 ? 7 : -7} 36 0`)}" fill="none" stroke="${i % 2 ? FUNDO : OURO}" stroke-width="${n(.7 + i * .16)}" opacity=".8"/>`; })}`,
    rua: () => `<path d="M0 372V170H62V212H96V372ZM204 372V200H238V154H300V372Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width=".9"/>
      ${[[12, 190], [36, 190], [12, 224], [36, 258], [250, 176], [274, 210], [250, 244], [274, 176]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="18" fill="${OURO}" opacity=".7"/>`).join('')}
      <path d="M78 372V120M222 372V120" stroke="${PRETO}" stroke-width="5"/><path d="M80 372V120M224 372V120" stroke="${FUNDO}" stroke-width=".9"/>${[78, 222].map(x => `<circle cx="${x}" cy="106" r="26" fill="${OURO}" opacity=".2"/><path d="M${x - 9} 120 ${x - 7} 98H${x + 7}L${x + 9} 120Z" fill="${CLARO}" stroke="${FUNDO}"/>`).join('')}`,
    figueira: () => { const r = sorte(29); return `<path d="M-10 0H310V70C280 96 262 66 238 92 226 110 236 150 250 200 262 250 262 320 300 372H196C214 330 214 250 206 200 200 150 208 118 190 96 160 78 128 92 100 84 60 72 30 112-10 86Z" fill="${PRETO}" stroke="${FUNDO}" stroke-width="1.1"/>
      <path d="M222 366C236 320 236 240 226 190 220 150 226 120 216 98M246 366C250 330 246 290 242 260" fill="none" stroke="${FUNDO}" stroke-width=".8" opacity=".8"/>${repetir(34, () => folha(r() * 300, 8 + r() * 88, r() * 360, 12))}`; },
  };

  /* ---------- Cabeças, saias e mãos ---------- */

  const cabeloLongo = `<path d="M150 94C126 94 124 120 126 140 126 164 114 176 118 200 130 196 134 180 134 160H166C166 180 170 196 182 200 186 176 174 164 174 140 176 120 174 94 150 94Z"/>`;
  const cabeloCheio = `<path d="M150 88C120 86 114 108 116 126 104 140 108 160 116 168 112 184 122 192 132 184L138 158H162L168 184C178 192 188 184 184 168 192 160 196 140 184 126 186 108 180 86 150 88Z"/>`;
  const coque = `<path d="M150 98C132 98 130 114 133 128H167C170 114 168 98 150 98Z"/><circle cx="150" cy="93" r="10"/>`;
  const manto = `<path d="M150 86C120 86 118 116 118 142 114 200 100 270 88 330L122 300 138 170H162L178 300 212 330C200 270 186 200 182 142 182 116 180 86 150 86Z"/>`;

  const CABECAS = {
    coroa: cabeloLongo + `</g><path d="M130 104 126 78 138 90 150 70 162 90 174 78 170 104C158 99 142 99 130 104Z" fill="${OURO}" stroke="${CLARO}" stroke-width=".8"/><circle cx="150" cy="70" r="3" fill="${CLARO}"/><circle cx="126" cy="77" r="2.3" fill="${CLARO}"/><circle cx="174" cy="77" r="2.3" fill="${CLARO}"/><g>`,
    coroaAlta: cabeloCheio + `</g><path d="M128 104C120 86 122 66 122 60L134 76 138 50 150 68 162 50 166 76 178 60C178 66 180 86 172 104 158 98 142 98 128 104Z" fill="${OURO}" stroke="${CLARO}" stroke-width=".8"/>${repetir(7, i => { const a = Math.PI * (i + 1) / 8; return `<path d="M${n(150 - 36 * Math.cos(a))} ${n(84 - 36 * Math.sin(a))}L${n(150 - 47 * Math.cos(a))} ${n(84 - 47 * Math.sin(a))}" stroke="${CLARO}" stroke-width="1.6"/>`; })}<g>`,
    flor: cabeloCheio + `</g>${rosa(170, 104, 9, CLARO)}<g>`,
    lenco: `<path d="M150 92C128 90 126 114 131 128L128 150C116 160 112 176 108 186 122 184 134 172 138 154H162L169 128C174 114 172 90 150 92Z"/></g><path d="M130 112C140 102 160 102 170 112" fill="none" stroke="${OURO}" stroke-width="3"/>${repetir(5, i => `<circle cx="${132 + i * 9}" cy="${n(114 - 5 * Math.sin(Math.PI * i / 4))}" r="1.8" fill="${CLARO}"/>`)}<g>`,
    veu: manto + `</g><path d="M150 87C122 87 120 116 120 142 116 200 102 266 91 322M150 87C178 87 180 116 180 142 184 200 198 266 209 322" fill="none" stroke="${OURO}" stroke-width="1.1" stroke-dasharray="1 3" stroke-linecap="round"/>${rosa(136, 97, 6, CLARO)}${rosa(150, 91, 7, CLARO)}${rosa(164, 97, 6, CLARO)}<g>`,
    capuz: manto,
    chapeu: cabeloLongo + `</g><path d="M104 106C122 98 132 98 134 98L137 76C142 70 158 70 163 76L166 98C168 98 178 98 196 106 178 114 122 114 104 106Z" fill="${PRETO}" stroke="${OURO}" stroke-width="1.2"/><path d="M134 97C144 101 156 101 166 97" fill="none" stroke="${OURO}" stroke-width="3"/><g>`,
    elmo: cabeloLongo + `</g><path d="M131 112C128 92 138 84 150 84S172 92 169 112C158 104 142 104 131 112Z" fill="${FUNDO}" stroke="${CLARO}"/><path d="M150 84C150 66 170 58 186 70 172 70 162 78 156 86Z" fill="${OURO}"/><g>`,
    coque: coque + `</g>${repetir(5, i => flor5(134 + i * 8, 104 - 6 * Math.sin(Math.PI * i / 4), 5))}<g>`,
    conchas: cabeloLongo + `</g>${repetir(7, i => `<circle cx="${n(150 - 19 * Math.cos(Math.PI * i / 6))}" cy="${n(112 - 15 * Math.sin(Math.PI * i / 6))}" r="${i === 3 ? 4 : 2.6}" fill="${CLARO}" stroke="${FUNDO}" stroke-width=".700"/>`)}<g>`,
    turbante: `<path d="M150 82C124 80 122 104 130 120H170C178 104 176 80 150 82Z"/></g><path d="M128 112C136 90 160 84 172 96M130 118C142 100 164 98 172 110M150 82C160 72 170 76 164 86" fill="none" stroke="${OURO}" stroke-width="1.3"/><g>`,
  };

  const contornoSaia = 'M135 214C124 250 92 316 64 366 84 378 98 368 112 374 128 380 138 370 150 376 162 370 172 380 188 374 202 368 216 378 236 366 208 316 176 250 165 214Z';
  const pregas = `<path d="M141 218C132 262 112 324 92 368M146 218C142 270 134 326 126 374M150 218V374M154 218C158 270 166 326 174 374M159 218C168 262 188 324 208 368" fill="none" stroke="${FUNDO}" stroke-width=".900" opacity=".8"/>`;
  const barra = `<path d="M71 353C90 364 102 355 114 361 129 367 139 357 150 363 161 357 171 367 186 361 198 355 210 364 229 353" fill="none" stroke="${OURO}" stroke-width="1.6"/>`;

  const SAIAS = {
    ampla: () => pregas + barra,
    sete: id => `<g clip-path="url(#${id}s)">${repetir(7, i => { const y = 232 + i * 21, w = 22 + i * 13; return `<path d="M${150 - w - 12} ${y}${repetir(6, k => `q${n((w + 12) / 6)} ${k % 2 ? 4 : 11} ${n((w + 12) / 3)} 0`)}" fill="none" stroke="${[CLARO, OURO, FUNDO][i % 3]}" stroke-width="${i % 2 ? 2 : 4.5}"/>`; })}</g>` + pregas,
    remendos: () => `${pregas}<g fill="#1d1306" stroke="${OURO}" stroke-dasharray="3 2"><path d="M112 300l22-6 5 22-24 5ZM164 268l16-4 6 18-18 4ZM176 324l22 2-2 20-22-3ZM134 336l14 2-1 15-15-2Z"/></g>`,
    ondas: () => `${pregas}<path d="M84 336q11-10 22 0t22 0 22 0 22 0 22 0 22 0M94 318q10-9 20 0t20 0 20 0 20 0 20 0M106 300q9-8 18 0t18 0 18 0 18 0 16 0" fill="none" stroke="${OURO}" stroke-width="1.5"/>`,
    flores: () => `${pregas}${barra}${[[108, 330], [132, 346], [168, 346], [194, 330], [124, 306], [176, 308], [150, 322]].map(([x, y]) => flor5(x, y, 6)).join('')}`,
    losangos: () => `${pregas}${barra}${repetir(5, i => `<path d="M${94 + i * 28} 326l7 11-7 11-7-11Z" fill="none" stroke="${OURO}"/>`)}`,
  };

  const MAOS = {   // a mão direita fica em (214, 142)
    rosa: `<path d="M214 150C213 136 215 126 214 116" stroke="${OURO}" fill="none" stroke-width="1.6"/>${folha(214, 130, -30, 10)}${rosa(214, 108, 9, CLARO)}`,
    taca: `<path d="M204 108H226C226 122 220 128 215 128S204 122 204 108ZM215 128V143M208 144H222" fill="${FUNDO}" stroke="${CLARO}" stroke-width="1.4"/>`,
    espada: `<path d="M214 146 226 34 231 46 220 147Z" fill="${CLARO}" stroke="${FUNDO}" stroke-width=".800"/><path d="M203 143 232 147" stroke="${OURO}" stroke-width="4"/><path d="M216 148 214 160" stroke="${OURO}" stroke-width="4"/>`,
    cartas: `${[-32, -10, 12, 34].map(a => `<rect x="206" y="104" width="17" height="28" rx="2" transform="rotate(${a} 214 144)" fill="${PRETO}" stroke="${OURO}" stroke-width="1.2"/><path d="M214.5 112l4 6-4 6-4-6Z" transform="rotate(${a} 214 144)" fill="${CLARO}"/>`).join('')}`,
    tridente: `<path d="M214 330V84M200 92C200 112 228 112 228 92M200 94V78M228 94V78M214 96V70" fill="none" stroke="${OURO}" stroke-width="2.6" stroke-linecap="round"/><path d="M200 70l4 10h-8ZM228 70l4 10h-8ZM214 60l4.5 12h-9Z" fill="${CLARO}"/>`,
    vassoura: `<path d="M214 320V76" stroke="${OURO}" stroke-width="2.6"/><path d="M206 316H222L232 364H196Z" fill="#2a1b08" stroke="${OURO}"/><path d="M210 322 204 362M214 322V362M218 322 224 362" stroke="${FUNDO}"/>`,
    vela: `<circle cx="214" cy="106" r="24" fill="${OURO}" opacity=".25"/>${vela(214, 146, 26)}`,
    flor: `<path d="M214 150C212 134 220 124 214 112" stroke="${OURO}" fill="none" stroke-width="1.4"/>${folha(215, 132, 20, 10)}${flor5(214, 104, 15)}`,
    lamparina: `<circle cx="214" cy="120" r="30" fill="${OURO}" opacity=".25"/><path d="M206 110H222L226 138H202ZM208 110C208 96 220 96 220 110" fill="${PRETO}" stroke="${OURO}" stroke-width="1.5"/><path d="M214 116C220 126 218 134 214 134S208 126 214 116Z" fill="${CLARO}"/>`,
    leque: `${repetir(9, i => `<path d="M214 146 ${n(214 - 36 * Math.cos(Math.PI * (i + .6) / 9.2))} ${n(146 - 36 * Math.sin(Math.PI * (i + .6) / 9.2))}" stroke="${OURO}" stroke-width="1.2"/>`)}<path d="M179 138A36 36 0 0 1 249 138" fill="none" stroke="${CLARO}" stroke-width="4"/>`,
    ramo: `<path d="M214 156C210 134 222 112 212 88" stroke="${OURO}" fill="none" stroke-width="1.6"/>${repetir(7, i => folha(214 + (i % 2) * 3, 146 - i * 9, i % 2 ? -25 : 205, 14))}`,
    garrafa: `<path d="M209 146V118C209 112 212 110 212 104V94H217V104C217 110 220 112 220 118V146Z" fill="${PRETO}" stroke="${OURO}" stroke-width="1.4"/><path d="M209 124H220V136H209Z" fill="${OURO}"/>`,
  };

  const FIGURAS = {
    padilha: ['trono', 'coroa', 'ampla', 'taca'],
    saias: ['fitas', 'flor', 'sete', 'leque'],
    mulambo: ['casebre', 'lenco', 'remendos', 'vassoura'],
    caveira: ['portao', 'veu', 'ampla', 'rosa'],
    cigana: ['fogueira', 'lenco', 'losangos', 'cartas'],
    encruzilhadas: ['encruza', 'coroaAlta', 'losangos', 'tridente'],
    quiteria: ['estandarte', 'elmo', 'ampla', 'espada'],
    dama: ['jasmim', 'coque', 'flores', 'flor'],
    almas: ['capela', 'capuz', 'ampla', 'vela'],
    praia: ['praia', 'conchas', 'ondas', 'lamparina'],
    farrapo: ['rua', 'chapeu', 'remendos', 'garrafa'],
    figueira: ['figueira', 'turbante', 'flores', 'ramo'],
  };

  function figura(id, rotulo = '') {
    const [cena, cabeca, saia, mao] = FIGURAS[id], u = 'f' + (++conta), r = sorte(id.length * 97 + id.charCodeAt(1));
    // Antes do </g> fica a silhueta; depois, o enfeite dourado da cabeça.
    const corte = CABECAS[cabeca].indexOf('</g>'), enfeite = corte < 0 ? '' : CABECAS[cabeca].slice(corte + 4).replace(/<g>$/, '');
    return `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMin slice" ${rotulo ? `role="img" aria-label="${rotulo}"` : 'aria-hidden="true"'}>
    <defs><radialGradient id="${u}m" cx=".42" cy=".36" r=".7"><stop stop-color="#fff3c9"/><stop offset=".5" stop-color="#efc05a"/><stop offset="1" stop-color="#a7690f"/></radialGradient>
    <radialGradient id="${u}h"><stop stop-color="#e9b040" stop-opacity=".5"/><stop offset="1" stop-color="#e9b040" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}v" x2="0" y2="1"><stop stop-color="#1c1206"/><stop offset="1" stop-color="#070503"/></linearGradient>
    <clipPath id="${u}s"><path d="${contornoSaia}"/></clipPath></defs>
    <rect width="300" height="400" fill="#070503"/>
    ${repetir(38, () => `<circle cx="${n(r() * 300)}" cy="${n(r() * 230)}" r="${n(.4 + r() * .9)}" fill="${CLARO}" opacity="${n(.3 + r() * .6)}"/>`)}
    <circle cx="150" cy="150" r="190" fill="url(#${u}h)"/><circle cx="150" cy="150" r="104" fill="url(#${u}m)"/>
    <g fill="#a7690f" opacity=".22"><circle cx="100" cy="112" r="17"/><circle cx="198" cy="182" r="22"/><circle cx="118" cy="196" r="12"/><circle cx="186" cy="92" r="9"/><circle cx="84" cy="160" r="8"/></g>
    ${CENAS[cena]()}
    <ellipse cx="150" cy="378" rx="190" ry="34" fill="url(#${u}h)"/>
    <g fill="${PRETO}" stroke="${OURO}" stroke-width="1.1" stroke-linejoin="round">
      ${cabeca === 'veu' || cabeca === 'capuz' ? '' : `<g>${CABECAS[cabeca].split('</g>')[0]}</g>`}
      <path d="${contornoSaia}" fill="url(#${u}v)"/></g>
    ${SAIAS[saia](u)}
    <g fill="${PRETO}" stroke="${OURO}" stroke-width="1.1" stroke-linejoin="round">
      ${cabeca === 'veu' || cabeca === 'capuz' ? `<g>${CABECAS[cabeca].split('</g>')[0]}</g>` : ''}
      <path d="M143 134V146C134 150 124 150 121 158 118 170 130 186 134 200 136 208 134 212 133 217H167C166 212 164 208 166 200 170 186 182 170 179 158 176 150 166 150 157 146V134Z"/>
      <path d="M123 153C108 164 96 182 92 194 90 200 94 204 100 204 112 206 124 212 135 216L138 208C128 202 116 198 108 193 114 184 122 176 128 170Z"/>
      <path d="M177 153C188 162 196 174 200 180 206 172 208 158 210 148L218 149C218 166 214 186 205 196 200 200 194 196 190 191 184 184 178 178 172 171Z"/>
      <path d="M150 100C138 100 136 112 137 122 138 132 144 140 150 140S162 132 163 122C164 112 162 100 150 100Z"/></g>
    <g fill="none" stroke="${OURO}"><path d="M138 151C143 162 157 162 162 151" stroke-width="1.6"/><path d="M134 153C140 172 160 172 166 153" stroke-width=".900"/><path d="M134 213C144 218 156 218 166 213" stroke-width="3.2"/></g>
    <g fill="${CLARO}"><circle cx="150" cy="169" r="2.6"/><circle cx="135.5" cy="131" r="2.2"/><circle cx="164.5" cy="131" r="2.2"/></g>
    ${enfeite ? `<g class="halo">${enfeite}</g>${enfeite}` : ''}
    <g class="halo">${MAOS[mao]}</g>${MAOS[mao]}<ellipse cx="214" cy="147" rx="5" ry="5.5" fill="${PRETO}" stroke="${OURO}"/>
    </svg>`;
  }

  /* ---------- Símbolos (48 × 48, traço) ---------- */

  const SIMBOLOS = {
    padilha: '<path d="M8 36 6 15 16 24 24 9 32 24 42 15 40 36ZM8 41H40"/>',
    saias: '<path d="M20 8H28L42 38C36 42 32 37 28 40 25 42 23 42 20 40 16 37 12 42 6 38ZM16 18H32M13 25H35M10 32H38"/>',
    mulambo: '<path d="M24 4V26M17 26H31L36 43H12ZM20 27 18 43M24 27V43M28 27 30 43"/>',
    caveira: '<path d="M24 6C12 6 8 15 8 22 8 28 11 30 14 32V39H34V32C37 30 40 28 40 22 40 15 36 6 24 6ZM20 39V34M24 39V34M28 39V34M24 26 22 30H26Z"/><circle cx="17" cy="22" r="4"/><circle cx="31" cy="22" r="4"/>',
    cigana: '<path d="M12 14 26 8 38 34 24 41ZM10 20 6 34 20 42M25 18 29 25 24 32 20 24Z"/>',
    encruzilhadas: '<path d="M24 44V8M10 14C10 30 38 30 38 14M10 14V9M38 14V9M16 38H32"/>',
    quiteria: '<path d="M24 4 28 10V32H20V10ZM12 32H36M24 32V44M20 44H28"/>',
    dama: '<path d="M24 24C18 16 20 8 24 4 28 8 30 16 24 24ZM24 24C32 18 40 20 43 24 39 28 32 30 24 24ZM24 24C30 32 28 40 24 44 20 40 18 32 24 24ZM24 24C16 30 8 28 5 24 9 20 16 18 24 24Z"/><circle cx="24" cy="24" r="3"/>',
    almas: '<path d="M24 5C30 13 29 19 24 19S18 13 24 5ZM19 22H29V42H19ZM12 43H36M10 12 13 15M38 12 35 15"/>',
    praia: '<path d="M24 40C10 34 6 22 10 12 18 6 30 6 38 12 42 22 38 34 24 40ZM24 40V8M24 40 14 11M24 40 34 11M18 41H30"/>',
    farrapo: '<path d="M8 10H40V38H8ZM13 15H35V33H13Z" stroke-dasharray="4 3"/><path d="M18 20 30 28M30 20 18 28"/>',
    figueira: '<path d="M24 44V14M24 30C14 32 8 26 8 18 15 18 20 20 24 26 28 20 33 18 40 18 40 26 34 32 24 30ZM24 20C18 16 18 9 24 4 30 9 30 16 24 20Z"/>',
  };
  const simbolo = id => `<svg class="simbolo" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMBOLOS[id]}</svg>`;

  /* ---------- Lua como se vê do Brasil (no Sul, a crescente ilumina pela esquerda) ---------- */

  function lua(angulo) {
    const u = 'l' + (++conta), R = 46, cresce = angulo < 180;
    const x = Math.cos(angulo * Math.PI / 180) * R;            // semieixo do terminador
    const lado = cresce ? 0 : 1;                               // 0: metade esquerda iluminada
    const bojo = cresce ? (x > 0 ? 1 : 0) : (x > 0 ? 0 : 1);
    return `<svg class="lua" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${u}" cx=".4" cy=".35" r=".75"><stop stop-color="#fff5d2"/><stop offset=".6" stop-color="#ecbd58"/><stop offset="1" stop-color="#a96d14"/></radialGradient>
      <clipPath id="${u}c"><path d="M50 4A46 46 0 0 ${lado} 50 96A${n(Math.abs(x))} 46 0 0 ${bojo} 50 4Z"/></clipPath></defs>
      <circle cx="50" cy="50" r="46" fill="#120c04" stroke="#5c3f12"/>
      <g clip-path="url(#${u}c)"><circle cx="50" cy="50" r="46" fill="url(#${u})"/><g fill="#9a6313" opacity=".3"><circle cx="34" cy="32" r="9"/><circle cx="62" cy="60" r="12"/><circle cx="38" cy="68" r="6"/><circle cx="66" cy="28" r="5"/><circle cx="22" cy="52" r="5"/></g></g></svg>`;
  }

  /* ---------- Signos ---------- */

  const GLIFOS = {
    aries: 'M24 42V18C24 6 8 4 8 15 8 20 12 22 15 20M24 18C24 6 40 4 40 15 40 20 36 22 33 20',
    touro: 'M8 6C12 20 36 20 40 6M24 18A12 12 0 1 0 24.1 18',
    gemeos: 'M8 7C18 12 30 12 40 7M8 41C18 36 30 36 40 41M17 11V37M31 11V37',
    cancer: 'M42 14C32 6 14 8 9 17M9 17A5.5 5.5 0 1 0 14 12.500M6 34C16 42 34 40 39 31M39 31A5.5 5.5 0 1 0 34 35.5',
    leao: 'M17 30A6 6 0 1 0 17.1 30M18 30C12 18 14 6 25 6 36 6 36 17 31 26 27 34 28 42 34 42 38 42 40 40 40 37',
    virgem: 'M7 9C11 9 11 13 11 16V38M11 16C12 8 20 8 20 16V38M20 16C21 8 29 8 29 16V34C29 40 33 43 38 43M29 20C36 12 42 18 40 25 38 33 32 38 25 42',
    libra: 'M7 41H41M7 32H19C13 28 12 20 15 15 19 8 29 8 33 15 36 20 35 28 29 32H41',
    escorpiao: 'M6 9C10 9 10 13 10 16V36M10 16C11 8 19 8 19 16V36M19 16C20 8 28 8 28 16V34C28 41 34 42 40 38M40 38 34 35M40 38 38 44',
    sagitario: 'M8 40 40 8M24 8H40V24M13 21 27 35',
    capricornio: 'M6 10C12 10 13 16 13 22V34M13 20C14 10 24 8 25 18V34C25 42 20 44 16 42M25 30C27 22 40 22 40 31 40 40 28 40 25 30',
    aquario: 'M6 20 14 13 20 20 28 13 34 20 42 13M6 34 14 27 20 34 28 27 34 34 42 27',
    peixes: 'M12 6C20 16 20 32 12 42M36 6C28 16 28 32 36 42M9 24H39',
  };
  const signo = id => `<svg class="simbolo" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${GLIFOS[id]}"/></svg>`;

  /* ---------- Amuleto: traço do nome, contas do destino, símbolo da Pombagira ---------- */

  const CONTAS = [-62, -33, -4, 25, 53, 129, 166, 203, 240];   // em graus; desviam da lua (no alto) e da placa (embaixo)

  function amuleto({ id, sigilo, destino, angulo, fita, palavra, primeiroNome }) {
    const u = 'a' + (++conta), C = 200, R = 104;
    const ponto = v => { const a = (v - 1) / 9 * 2 * Math.PI - Math.PI / 2; return [n(C + R * Math.cos(a)), n(236 + R * Math.sin(a))]; };
    const p = sigilo.map(ponto);
    const cores = { vermelha: '#8d1420', preta: '#17120c', dourada: '#c98a22', branca: '#e8e0cf', azul: '#6d95a8', verde: '#1f4430', retalhos: '#7d5a24', sete: '#a3262f' };
    const chave = Object.keys(cores).find(k => fita.includes(k)) || 'dourada', cor = cores[chave];
    const crescente = lua(angulo).replace('<svg class="lua" viewBox="0 0 100 100" aria-hidden="true">', '<svg x="176" y="54" width="48" height="48" viewBox="0 0 100 100">');
    return `<svg class="amuleto" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" role="img" aria-label="Desenho do amuleto de ${primeiroNome}">
    <defs><linearGradient id="${u}g" x2="1" y2="1"><stop stop-color="#fdeab4"/><stop offset=".45" stop-color="#e0ab45"/><stop offset="1" stop-color="#9a620f"/></linearGradient>
    <radialGradient id="${u}h"><stop stop-color="#e0a83e" stop-opacity=".42"/><stop offset="1" stop-color="#e0a83e" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}d"><stop stop-color="#2b1c08"/><stop offset="1" stop-color="#080503"/></radialGradient>
    <path id="${u}t" d="M200 98A138 138 0 1 1 199.9 98"/></defs>
    <rect width="400" height="520" fill="#000"/><circle cx="200" cy="236" r="198" fill="url(#${u}h)"/>
    <path d="M200 60C196 30 150 26 120 0M200 60C204 30 250 26 280 0" fill="none" stroke="${cor}" stroke-width="7"/><path d="M200 60C196 30 150 26 120 0M200 60C204 30 250 26 280 0" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/>
    <path d="M182 380C176 420 190 440 172 486L186 478 194 492C206 440 196 420 200 380ZM202 380C200 420 214 446 206 500L218 488 232 496C236 446 220 420 220 380Z" fill="${cor}" stroke="${chave === 'preta' ? '#c98a22' : 'none'}"/>
    <circle cx="200" cy="236" r="156" fill="url(#${u}d)" stroke="url(#${u}g)" stroke-width="9"/>
    <circle cx="200" cy="236" r="122" fill="none" stroke="url(#${u}g)" stroke-width="1.5"/>
    ${repetir(9, i => { const [x, y] = ponto(i + 1), a = CONTAS[i] * Math.PI / 180, X = n(200 + 138 * Math.cos(a)), Y = n(236 + 138 * Math.sin(a)); return `<circle cx="${X}" cy="${Y}" r="${i < destino ? 7.5 : 4}" fill="${i < destino ? `url(#${u}g)` : 'none'}" stroke="#c98a22"/><circle cx="${x}" cy="${y}" r="2.5" fill="#c98a22"/>`; })}
    <polyline points="${p.map(q => q.join()).join(' ')}" fill="none" stroke="url(#${u}g)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>
    <circle cx="${p[0][0]}" cy="${p[0][1]}" r="6" fill="#080503" stroke="#fdeab4" stroke-width="2"/><circle cx="${p[p.length - 1][0]}" cy="${p[p.length - 1][1]}" r="5" fill="#fdeab4"/>
    <circle cx="200" cy="236" r="45" fill="#080503" stroke="url(#${u}g)" stroke-width="3"/>
    <svg x="168" y="204" width="64" height="64" viewBox="0 0 48 48" fill="none" stroke="#f4cf7c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SIMBOLOS[id]}</svg>
    ${crescente}
    <rect x="${200 - Math.max(58, palavra.length * 7.5 + 18)}" y="366" width="${2 * Math.max(58, palavra.length * 7.5 + 18)}" height="40" rx="20" fill="#0a0703" stroke="url(#${u}g)" stroke-width="2.5"/>
    <text x="200" y="393" text-anchor="middle" font-family="'Bodoni Moda',Didot,Georgia,serif" font-size="22" font-style="italic" fill="#fbe6ab">${palavra}</text></svg>`;
  }

  raiz.Arte = { figura, simbolo, lua, signo, amuleto };
})(window);
