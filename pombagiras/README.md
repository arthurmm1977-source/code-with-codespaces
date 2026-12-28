# Polly Manzo Pombagiras

Aplicativo em português, preto e dourado, que calcula a Pombagira de frente, a de costas e as seis que acompanham uma pessoa, pelo nome de batismo e pela data de nascimento.

## Usar

Não precisa instalar nada. Sirva a pasta e abra no navegador:

```
cd pombagiras
python3 -m http.server 8000
```

Hospedado em um endereço `https`, pode ser instalado no celular ("Adicionar à tela inicial") e funciona sem internet.

## Onde mexer

| Arquivo | O que tem |
|---|---|
| `dados.js` | Todos os textos: histórias, sinais, fundamentos, orações, recados, amuletos, signos e luas |
| `calculo.js` | Numerologia, signo, lua e as tabelas de afinidade (`POR_NUMERO`, `POR_SIGNO`, `POR_LUA`, `PESOS`) |
| `arte.js` | Ilustrações, símbolos, lua e desenho do amuleto |
| `app.js` e `estilo.css` | Telas e aparência |
| `sw.js` | Uso sem internet. Aumente `VERSAO` a cada publicação |

## Como o mapa é calculado

Cada pessoa recebe pontos de afinidade com doze Pombagiras, somando 100: número do nome de batismo (26), número da alma, só as vogais (14), número do destino, pela data (26), signo (18) e fase da lua no nascimento (16). As seis maiores aparecem no mapa. A primeira é a de frente e a segunda, a de costas.

Sol e Lua são calculados pela posição real no céu, ao meio-dia de Brasília. Se o astro mudou de signo naquele dia, o app avisa.

As tabelas de afinidade foram criadas para este app. Não vêm de uma tradição ou casa específica.

## Testes

```
node --test testes/calculo.test.js
```

Fontes embutidas: Bodoni Moda e Instrument Sans, licença SIL OFL 1.1.
