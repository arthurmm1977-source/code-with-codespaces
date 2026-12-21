const VIDEOS = [
  ['4RP_k56Qjrw', 'Aprenda a salvar vidas! Primeiros socorros — Especialidade — Parte 1'],
  ['RelVADLhOYo', 'Aprenda nós e amarras de uma vez por todas!'],
  ['09ty-fRI9mk', 'Como ler mapa e bússola! Cartografia — Especialidade'],
  ['ZFY3oDPIG_A', 'Como fazer fogueira! + receita pão à caçador'],
  ['53Cpzs1ha0g', 'Como usar um machado: Lenhador + canto do lenhador'],
  ['_KdvG4cNuRc', 'Ferramentas de corte — Especialidade'],
];

const SHORTS = [
  ['zrrO4uTo-mY', 'Tipos de fogueiras!'],
  ['12sfNFPPej8', 'Usando um machado!'],
  ['XhB18vk6kEM', 'Lembram do canto do lenhador?'],
  ['jKptLhNNU9s', 'Aprenda a carregar pessoas!'],
  ['Ldj74K3zEbQ', 'Aprenda a fazer tipoia!'],
  ['mIkB9ng1NOQ', 'Curativos simples!'],
  ['smjZHDfOyZg', 'Nó que pode salvar sua vida: o laís de guia'],
  ['MaLIqCpqvbY', 'Qual o seu nível de cortisol?'],
  ['UWSyUAvWlcY', 'Como acender uma fogueira'],
  ['WGj5E9wLAmE', 'Canto do lenhador!'],
  ['qGaahOl3FgQ', 'Lenha!'],
  ['TMMC_vkz3ac', 'O uniforme do escoteiro — parte 2'],
  ['NWqKXhII8bo', 'Veja como é o uniforme do escoteiro'],
  ['QZmfUgyVrGs', 'Sabe fazer uma espiriteira?'],
  ['5x9OwwP-wDY', 'Tem medo de facão?'],
  ['SwVTextRpJU', 'Serra: você sabe usar?'],
];

function card(id, title, short) {
  const fig = document.createElement('figure');
  fig.className = short ? 'short' : 'video';
  const btn = document.createElement('button');
  btn.className = 'frame';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Assistir: ' + title);
  btn.style.backgroundImage = `url(img/thumbs/${id}.jpg)`;
  btn.innerHTML = '<span class="play"></span>';
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    f.title = title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    btn.replaceWith(f);
    f.parentElement.classList.add('playing');
  });
  const wrap = document.createElement('div');
  wrap.className = 'frame-wrap';
  wrap.append(btn);
  const cap = document.createElement('figcaption');
  cap.textContent = title;
  fig.append(wrap, cap);
  return fig;
}

document.getElementById('videos-grid')?.append(...VIDEOS.map(([i, t]) => card(i, t, false)));
document.getElementById('shorts-grid')?.append(...SHORTS.map(([i, t]) => card(i, t, true)));
