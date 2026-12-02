import './styles/main.css';
import gsap from 'gsap';
import { poles } from './data/products.js';
import { mountHome } from './views/home.js';
import { mountPole } from './views/pole.js';

const app = document.getElementById('app');
const nav = document.querySelector('.poles-nav');
nav.innerHTML = poles.map((p) => `<a href="#/${p.slug}" data-pole="${p.slug}">${p.name}</a>`).join('');

let view = null; // { pole, api }

function parse() {
  const [poleSlug, productSlug] = location.hash.replace(/^#\/?/, '').split('/');
  return { pole: poles.find((p) => p.slug === poleSlug) || null, productSlug };
}

function route(first = false) {
  const { pole, productSlug } = parse();

  // Même pôle : on change juste de produit, sans recharger la 3D
  if (view && pole && view.pole === pole) return view.api.show?.(productSlug);

  const swap = () => {
    if (view) typeof view.api === 'function' ? view.api() : view.api.destroy();
    app.innerHTML = '';
    scrollTo(0, 0);
    view = { pole, api: pole ? mountPole(app, pole, productSlug) : mountHome(app) };
    document.body.dataset.view = pole ? 'pole' : 'home';
    nav.querySelectorAll('a').forEach((a) => a.classList.toggle('is-active', a.dataset.pole === pole?.slug));
    gsap.to(app, { opacity: 1, duration: 0.35 });
  };

  if (first) return swap();
  gsap.to(app, { opacity: 0, duration: 0.25, onComplete: swap });
}

addEventListener('hashchange', () => route());
route(true);
