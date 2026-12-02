import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initSmoothScroll } from './effects/smoothScroll.js';
import { initCursor, initMagnetic, initTilt } from './effects/pointer.js';
import { splitChars, splitWords } from './effects/split.js';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

initSmoothScroll();
initCursor();
initMagnetic();
initTilt();
import('./effects/heroShader.js').then((m) => m.initHeroShader(document.querySelector('.hero__canvas')));

// --- Loader 0 → 100 puis révélation du hero
const loader = document.querySelector('.loader');
const count = { v: 0 };
const titleChars = splitChars(document.querySelector('.hero__title'));

gsap.timeline()
  .to(count, { v: 100, duration: reduced ? 0.1 : 1.4, ease: 'power2.inOut',
    onUpdate: () => (loader.querySelector('.loader__count').textContent = Math.round(count.v)) })
  .to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' })
  .from(titleChars, { yPercent: 110, rotate: 8, duration: 1, ease: 'expo.out', stagger: 0.03 }, '-=0.4')
  .from('.hero .reveal', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, '-=0.7');

// --- Éléments .reveal hors hero : fade-up à l'entrée dans l'écran
gsap.utils.toArray('.reveal').filter((el) => !el.closest('.hero')).forEach((el) => {
  gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 85%' } });
});

// --- Titres .split (hors hero) : lettres qui montent au scroll
document.querySelectorAll('.split').forEach((el) => {
  if (el.closest('.hero')) return;
  gsap.from(splitChars(el), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.025,
    scrollTrigger: { trigger: el, start: 'top 80%' } });
});

// --- Texte qui s'illumine mot par mot
document.querySelectorAll('.scrub-words').forEach((el) => {
  gsap.to(splitWords(el), { opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 40%', scrub: true } });
});

// --- Marquee infini, accéléré par la vitesse de scroll
const marquee = gsap.to('.marquee__track', { xPercent: -50, duration: 18, ease: 'none', repeat: -1 });
ScrollTrigger.create({
  onUpdate: (self) => {
    const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
    gsap.to(marquee, { timeScale: v || 1, duration: 0.3, overwrite: true });
    gsap.to(marquee, { timeScale: 1, duration: 1, delay: 0.3 });
  },
});

// --- Section horizontale épinglée
const track = document.querySelector('.work__track');
gsap.to(track, {
  x: () => -(track.scrollWidth - innerWidth),
  ease: 'none',
  scrollTrigger: { trigger: '.work', pin: '.work__pin', scrub: 1, end: () => '+=' + track.scrollWidth, invalidateOnRefresh: true },
});

// --- Compteurs
document.querySelectorAll('.counter').forEach((el) => {
  const o = { v: 0 };
  gsap.to(o, { v: +el.dataset.to, duration: 2, ease: 'power2.out',
    onUpdate: () => (el.textContent = Math.round(o.v)),
    scrollTrigger: { trigger: el, start: 'top 85%' } });
});
