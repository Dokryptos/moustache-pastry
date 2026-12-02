import gsap from 'gsap';
import { poles } from '../data/products.js';

// Coupe stylisée (bandes de couleur) du produit phare de chaque pôle
const strata = (p) =>
  [...p.layers].reverse()
    .map((l) => `<span style="flex-grow:${l.h};background:${l.color}"></span>`)
    .join('');

export function mountHome(app) {
  app.innerHTML = `
    <section class="home">
      <p class="eyebrow">Catalogue professionnel · 2027</p>
      <div class="poles">
        ${poles.map((pole) => `
          <a class="pole" href="#/${pole.slug}" style="--accent:${pole.accent}">
            <span class="pole__index mono">${pole.index}</span>
            <div class="pole__strata">${strata(pole.products[0])}</div>
            <h2 class="pole__name">${pole.name}</h2>
            <span class="rule"></span>
            <p class="pole__tag">${pole.tagline}</p>
            <ul class="pole__list mono">${pole.products.map((p) => `<li>${p.name}</li>`).join('')}</ul>
            <span class="pole__cta mono">Explorer <i>→</i></span>
          </a>`).join('')}
      </div>
      <footer class="home__foot mono">
        ${poles.map((p) => `<span>${p.name}</span>`).join('')}
      </footer>
    </section>`;

  const tl = gsap.timeline();
  tl.from('.home .eyebrow', { y: 12, opacity: 0, duration: 0.6, ease: 'power3.out' })
    .from('.pole', { y: 60, opacity: 0, duration: 1, stagger: 0.12, ease: 'expo.out' }, '-=0.3')
    .from('.pole__strata span', { scaleX: 0, duration: 0.9, stagger: 0.03, ease: 'expo.out' }, '-=0.8')
    .from('.home__foot', { opacity: 0, duration: 0.6 }, '-=0.4');

  return () => tl.kill();
}
