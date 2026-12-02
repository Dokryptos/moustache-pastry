import gsap from 'gsap';
import { CakeViewer } from '../three/CakeViewer.js';

export function mountPole(app, pole, productSlug) {
  app.innerHTML = `
    <section class="pv" style="--accent:${pole.accent}">
      <aside class="pv__info">
        <p class="eyebrow">Pôle ${pole.index} · ${pole.name}</p>
        <div class="pv__head">
          <h1 class="pv__name"></h1>
          <span class="rule"></span>
          <p class="pv__tagline"></p>
          <p class="pv__format mono"></p>
        </div>
        <div class="pv__compo">
          <p class="pv__compo-title mono"><span>Composition</span><span class="pv__state"></span></p>
          <ol class="pv__layers"></ol>
        </div>
      </aside>

      <div class="pv__stage">
        <div class="pv__canvas"></div>
        <p class="pv__hint mono"></p>
        <button class="pv__back mono" hidden>← Replacer la part</button>
      </div>

      <nav class="pv__products">
        <button class="pv__arrow" data-dir="-1" aria-label="Produit précédent">←</button>
        <div class="pv__list">
          ${pole.products.map((p, i) => `
            <button class="pv__item" data-i="${i}">
              <span class="mono">${String(i + 1).padStart(2, '0')}</span>
              <span class="pv__item-name">${p.name}</span>
            </button>`).join('')}
        </div>
        <button class="pv__arrow" data-dir="1" aria-label="Produit suivant">→</button>
      </nav>
    </section>`;

  const $ = (s) => app.querySelector(s);
  const hint = $('.pv__hint');
  const back = $('.pv__back');
  const state = $('.pv__state');
  const touch = matchMedia('(hover: none)').matches;
  const idleHint = touch
    ? 'Touchez une part pour voir la coupe · Glissez pour tourner'
    : 'Survolez pour découper · Cliquez une part · Glissez pour tourner · ← → produits';

  let current = -1;
  const viewer = new CakeViewer($('.pv__canvas'), {
    onSelect: (i) => {
      const n = pole.products[current]?.slices;
      back.hidden = i < 0;
      hint.textContent = i < 0 ? idleHint : `Part ${i + 1} / ${n} · Échap pour replacer`;
      state.textContent = i < 0 ? '' : 'Vue en coupe';
    },
  });

  function show(i, animate = true) {
    i = (i + pole.products.length) % pole.products.length;
    if (i === current) return;
    current = i;
    const p = pole.products[i];
    history.replaceState(null, '', `#/${pole.slug}/${p.slug}`);

    const fill = () => {
      $('.pv__name').textContent = p.name;
      $('.pv__tagline').textContent = p.tagline;
      $('.pv__format').textContent = p.format;
      // Couches affichées de haut en bas (data = bas → haut)
      $('.pv__layers').innerHTML = p.layers
        .map((l, j) => ({ l, j }))
        .reverse()
        .map(({ l, j }, n) => `
          <li data-layer="${j}">
            <span class="pv__sw" style="background:${l.color}"></span>
            <span class="pv__ln">${l.name}</span>
            <span class="pv__ld mono">${l.detail}</span>
          </li>`).join('');
      app.querySelectorAll('.pv__item').forEach((b, k) => b.classList.toggle('is-active', k === i));
    };

    viewer.setProduct(p);
    if (!animate) return fill();
    gsap.timeline()
      .to(['.pv__head', '.pv__compo'], { opacity: 0, y: -10, duration: 0.2, stagger: 0.05 })
      .add(fill)
      .to(['.pv__head', '.pv__compo'], { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' });
  }

  // --- interactions
  app.querySelectorAll('.pv__item').forEach((b) => b.addEventListener('click', () => show(+b.dataset.i)));
  app.querySelectorAll('.pv__arrow').forEach((b) => b.addEventListener('click', () => show(current + +b.dataset.dir)));
  back.addEventListener('click', () => viewer.select(-1));

  const layers = $('.pv__layers');
  layers.addEventListener('pointerover', (e) => {
    const li = e.target.closest('li');
    if (li) viewer.setHighlight(+li.dataset.layer);
  });
  layers.addEventListener('pointerleave', () => viewer.setHighlight(-1));

  const onKey = (e) => {
    if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'Escape') viewer.select(-1);
    else if (/^[1-9]$/.test(e.key)) viewer.select(+e.key - 1); // touches 1-9 : sélection directe d'une part
  };
  addEventListener('keydown', onKey);

  const start = Math.max(0, pole.products.findIndex((p) => p.slug === productSlug));
  show(start, false);
  gsap.from(['.pv__info > *', '.pv__products'], { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out' });

  return {
    show: (slug) => show(Math.max(0, pole.products.findIndex((p) => p.slug === slug))),
    destroy: () => { removeEventListener('keydown', onKey); viewer.destroy(); },
  };
}
