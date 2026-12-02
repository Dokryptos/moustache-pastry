import gsap from 'gsap';

const finePointer = matchMedia('(hover: hover)').matches;

export function initCursor() {
  const cursor = document.querySelector('.cursor');
  if (!cursor || !finePointer) return;
  const x = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3' });
  const y = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); });
  document.querySelectorAll('a, button, .card').forEach((el) => {
    el.addEventListener('pointerenter', () => cursor.classList.add('is-hover'));
    el.addEventListener('pointerleave', () => cursor.classList.remove('is-hover'));
  });
}

// Boutons/liens attirés par le curseur
export function initMagnetic(strength = 0.35) {
  if (!finePointer) return;
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength, duration: 0.4 });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, .4)' }));
  });
}

// Cartes qui s'inclinent en 3D
export function initTilt(max = 10) {
  if (!finePointer) return;
  document.querySelectorAll('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, { rotateY: px * max, rotateX: -py * max, transformPerspective: 800, duration: 0.5 });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8 }));
  });
}
