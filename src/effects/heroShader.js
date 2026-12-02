import * as THREE from 'three';

// Fond "blob" liquide en shader, réagit à la souris.
// Les couleurs viennent des tokens CSS (--c-accent, --c-accent-2, --c-bg).
export function initHeroShader(canvas) {
  if (!canvas) return;
  const css = getComputedStyle(document.documentElement);
  const col = (v) => new THREE.Color(css.getPropertyValue(v).trim());

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2() },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uC1: { value: col('--c-accent') },
    uC2: { value: col('--c-accent-2') },
    uBg: { value: col('--c-bg') },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `void main(){ gl_Position = vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform vec2 uRes; uniform vec2 uMouse;
      uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uBg;
      // bruit simple
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.; a*=.5; } return v; }
      void main(){
        vec2 uv = gl_FragCoord.xy / uRes; vec2 p = uv; p.x *= uRes.x/uRes.y;
        float t = uTime*.08;
        vec2 m = uMouse; m.x *= uRes.x/uRes.y;
        float d = length(p - m);
        float n = fbm(p*2.2 + vec2(t, -t) + fbm(p*3. - t)*1.5 - d*.6);
        vec3 c = mix(uBg, uC1, smoothstep(.35, .8, n));
        c = mix(c, uC2, smoothstep(.6, .95, n) * .7);
        c *= 1. - .55*length(uv-.5); // vignette
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
  };
  resize(); addEventListener('resize', resize);

  const target = new THREE.Vector2(0.5, 0.5);
  addEventListener('pointermove', (e) => target.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight));

  // Ne calcule que quand le hero est visible (économie batterie)
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    uniforms.uTime.value = clock.getElapsedTime();
    uniforms.uMouse.value.lerp(target, 0.05);
    renderer.render(scene, camera);
  });
}
