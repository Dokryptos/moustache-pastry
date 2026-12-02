import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * Affiche un gâteau en 3D, découpé en parts.
 *  - survol de la scène  → les parts s'écartent
 *  - clic / tap sur une part → elle sort, pivote et montre sa coupe (étiquettes des couches)
 *  - glisser → rotation
 *  - setHighlight(i) → met une couche en avant (les autres deviennent transparentes)
 */
export class CakeViewer {
  constructor(container, { onSelect } = {}) {
    this.container = container;
    this.onSelect = onSelect;
    this.touch = matchMedia('(hover: none)').matches;

    // --- DOM
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'cake-canvas';
    this.overlay = document.createElement('div');
    this.overlay.className = 'cake-labels';
    this.overlay.innerHTML = '<svg class="cake-labels__lines"></svg>';
    this.svg = this.overlay.querySelector('svg');
    container.append(this.canvas, this.overlay);

    // --- Three
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.95;

    this.scene = new THREE.Scene();
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.35;

    const key = new THREE.DirectionalLight('#fff0dd', 2.2);
    key.position.set(3, 6, 4);
    const rim = new THREE.DirectionalLight('#ffd9c2', 0.8);
    rim.position.set(-4, 3, -3);
    this.scene.add(key, rim, new THREE.HemisphereLight('#fff6ea', '#3b2419', 0.35));

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    this.root = new THREE.Group();
    this.scene.add(this.root);

    // Ombre douce sous le gâteau
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(10,4,2,0.55)');
    grad.addColorStop(1, 'rgba(10,4,2,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
    );
    this.scene.add(this.shadow);

    // --- État
    this.slices = [];
    this.meshes = [];
    this.mats = [];
    this.selected = -1;
    this.hoverSlice = -1;
    this.hoverStage = this.touch;
    this.highlight = -1;
    this.rot = 0.6;
    this.rotTarget = 0.6;
    this.selectedAt = 0;
    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2(9, 9);

    this.#bindEvents();
    this.ro = new ResizeObserver(() => this.#resize());
    this.ro.observe(container);
    this.renderer.setAnimationLoop(() => this.#tick());
  }

  // ---------------------------------------------------------------- produit
  setProduct(p) {
    this.#clear();
    this.product = p;
    this.selected = -1;
    this.highlight = -1;
    this.H = p.layers.reduce((s, l) => s + l.h, 0);

    this.mats = p.layers.map(
      (l) =>
        new THREE.MeshPhysicalMaterial({
          color: l.color,
          roughness: l.gloss ? 0.2 : 0.85,
          clearcoat: l.gloss ? 1 : 0,
          clearcoatRoughness: 0.12,
          transparent: true,
        })
    );
    this.toppingMat = p.topping
      ? new THREE.MeshPhysicalMaterial({
          color: p.topping.color,
          roughness: p.topping.gloss ? 0.25 : 0.7,
          clearcoat: p.topping.gloss ? 1 : 0,
        })
      : null;

    p.shape === 'bar' ? this.#buildBar(p) : this.#buildRound(p);

    // Entrée : les parts arrivent de loin et s'assemblent
    const now = this.clock.getElapsedTime();
    this.slices.forEach((s, i) => {
      s.group.position.copy(s.base).addScaledVector(s.dirN, 3).add(new THREE.Vector3(0, 1.4, 0));
      s.group.rotation.y = (Math.random() - 0.5) * 1.2;
      s.startAt = now + i * 0.045;
    });

    this.shadow.scale.set(p.shape === 'bar' ? 5.2 : 4.6, 1, p.shape === 'bar' ? 2.6 : 4.6);
    this.#buildLabels();
    this.#resize();
    this.onSelect?.(-1);
  }

  #buildRound(p) {
    const N = p.slices;
    const R = 1.6;
    const step = (Math.PI * 2) / N;
    const half = step / 2;
    const rc = (2 * R * Math.sin(half)) / (3 * half); // centroïde d'un secteur

    for (let i = 0; i < N; i++) {
      const a0 = i * step;
      const mid = a0 + half;
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(R * Math.cos(a0), R * Math.sin(a0));
      shape.absarc(0, 0, R, a0, a0 + step, false);
      shape.lineTo(0, 0);

      // plan XY de la forme → plan XZ après rotation (y devient -z)
      const dir = new THREE.Vector3(Math.cos(mid), 0, -Math.sin(mid));
      const base = dir.clone().multiplyScalar(rc);
      const group = new THREE.Group();

      let y = 0;
      p.layers.forEach((l, j) => {
        const geo = new THREE.ExtrudeGeometry(shape, { depth: l.h, bevelEnabled: false, curveSegments: 24 });
        geo.rotateX(-Math.PI / 2);
        geo.translate(-base.x, y, -base.z);
        this.#addMesh(group, geo, this.mats[j], i, j);
        y += l.h;
      });

      if (p.topping) {
        const t = p.topping;
        for (let k = 0; k < t.count; k++) {
          const ang = mid + (k - (t.count - 1) / 2) * step * 0.3;
          const pos = new THREE.Vector3(Math.cos(ang) * R * 0.72, this.H + t.size * 0.4, -Math.sin(ang) * R * 0.72).sub(base);
          this.#addTopping(group, pos, t.size, i);
        }
      }

      this.root.add(group);
      this.slices.push({ group, base, dir, dirN: dir, mid });
    }
  }

  #buildBar(p) {
    const N = p.slices;
    const L = 3.4;
    const D = 1.25;
    const w = L / N;

    for (let i = 0; i < N; i++) {
      const cx = -L / 2 + w * (i + 0.5);
      const base = new THREE.Vector3(cx, 0, 0);
      const group = new THREE.Group();
      let y = 0;
      p.layers.forEach((l, j) => {
        const geo = new THREE.BoxGeometry(w, l.h, D);
        geo.translate(0, y + l.h / 2, 0);
        this.#addMesh(group, geo, this.mats[j], i, j);
        y += l.h;
      });
      if (p.topping) {
        for (let k = 0; k < p.topping.count; k++) {
          const z = (k - (p.topping.count - 1) / 2) * 0.35;
          this.#addTopping(group, new THREE.Vector3(0, this.H + p.topping.size * 0.4, z), p.topping.size, i);
        }
      }
      this.root.add(group);
      this.slices.push({ group, base, dir: new THREE.Vector3(cx, 0, 0), dirN: new THREE.Vector3(Math.sign(cx) || 1, 0, 0) });
    }
  }

  #addMesh(group, geo, mat, slice, layer) {
    const m = new THREE.Mesh(geo, mat);
    m.userData = { slice, layer };
    group.add(m);
    this.meshes.push(m);
  }

  #addTopping(group, pos, size, slice) {
    const geo = new THREE.SphereGeometry(size, 20, 14);
    geo.scale(1, 0.8, 1);
    geo.translate(pos.x, pos.y, pos.z);
    this.#addMesh(group, geo, this.toppingMat, slice, -1);
  }

  #clear() {
    this.root.traverse((o) => o.geometry?.dispose());
    this.root.clear();
    this.mats.forEach((m) => m.dispose());
    this.toppingMat?.dispose();
    this.slices = [];
    this.meshes = [];
  }

  // ---------------------------------------------------------------- sélection
  select(i) {
    const p = this.product;
    if (!p || i === this.selected || i < 0 || i >= this.slices.length) i = -1;
    this.selected = i;
    this.selectedAt = this.clock.getElapsedTime();
    if (i >= 0) {
      // fait tourner le gâteau pour amener la part face caméra
      let t = p.shape === 'bar' ? 0 : -Math.atan2(this.slices[i].dir.x, this.slices[i].dir.z);
      while (t - this.rotTarget > Math.PI) t -= Math.PI * 2;
      while (t - this.rotTarget < -Math.PI) t += Math.PI * 2;
      this.rotTarget = t;
    }
    this.overlay.classList.remove('is-visible');
    this.onSelect?.(i);
  }

  setHighlight(j) {
    this.highlight = j;
    this.labels?.forEach((el, k) => el.classList.toggle('is-active', k === j));
  }

  // ---------------------------------------------------------------- boucle
  #tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const now = this.clock.getElapsedTime();
    const k = 1 - Math.exp(-dt * 7);
    const sel = this.selected;
    const bar = this.product?.shape === 'bar';

    if (!this.dragging && sel < 0 && !(this.hoverStage && !this.touch)) this.rotTarget += dt * 0.22;
    this.rot += (this.rotTarget - this.rot) * (1 - Math.exp(-dt * 5));
    this.root.rotation.y = this.rot;

    const tmp = new THREE.Vector3();
    this.slices.forEach((s, i) => {
      if (now < s.startAt) return;
      const isSel = sel === i;
      let rotY = 0;
      if (bar) {
        const spread = sel >= 0 ? 0.3 : this.hoverStage ? 0.22 : 0;
        tmp.copy(s.base).addScaledVector(s.dir, spread);
        if (isSel) { tmp.set(s.base.x * 0.25, 0.3, 1.7); rotY = -0.95; }
        else if (sel >= 0) tmp.z -= 0.3;
      } else {
        const e = isSel ? 1.45 : sel >= 0 ? 0.32 : this.hoverStage ? 0.26 : 0;
        tmp.copy(s.base).addScaledVector(s.dir, e);
        if (isSel) { tmp.y += 0.3; rotY = -(Math.PI / 2 - Math.PI / this.slices.length) * 0.9; } // face coupée vers la caméra
      }
      if (sel < 0 && this.hoverSlice === i && !this.touch) tmp.y += 0.14;

      s.group.position.lerp(tmp, k);
      s.group.rotation.y += (rotY - s.group.rotation.y) * k;
    });

    this.mats.forEach((m, j) => {
      const target = this.highlight < 0 || this.highlight === j ? 1 : 0.14;
      m.opacity += (target - m.opacity) * k;
      m.depthWrite = m.opacity > 0.9;
    });

    this.renderer.render(this.scene, this.camera);
    this.#updateLabels(now);
  }

  // ---------------------------------------------------------------- étiquettes de coupe
  #buildLabels() {
    this.overlay.querySelectorAll('.cake-label').forEach((el) => el.remove());
    this.svg.innerHTML = '';
    let y = 0;
    this.layerMid = this.product.layers.map((l) => { const m = y + l.h / 2; y += l.h; return m; });
    this.labels = this.product.layers.map((l) => {
      const el = document.createElement('div');
      el.className = 'cake-label';
      el.innerHTML = `<span>${l.name}</span>`;
      this.overlay.append(el);
      return el;
    });
    this.lines = this.product.layers.map(() => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      this.svg.append(line);
      return line;
    });
  }

  #updateLabels(now) {
    const sel = this.selected;
    if (sel < 0 || now - this.selectedAt < 0.55) return;
    this.overlay.classList.add('is-visible');

    const { clientWidth: W, clientHeight: Hh } = this.container;
    const group = this.slices[sel].group;
    const v = new THREE.Vector3();
    const pts = this.layerMid.map((y, j) => {
      v.set(0, y, 0);
      group.localToWorld(v).project(this.camera);
      return { j, ax: (v.x * 0.5 + 0.5) * W, ay: (-v.y * 0.5 + 0.5) * Hh };
    });

    const right = pts[0].ax < W * 0.62;
    const lx = right ? Math.min(pts[0].ax + 140, W - 170) : Math.max(pts[0].ax - 140, 170);
    // de haut en bas à l'écran, avec espacement minimal
    const sorted = [...pts].sort((a, b) => a.ay - b.ay);
    const gap = 26;
    sorted.forEach((p, n) => { p.ly = n === 0 ? p.ay : Math.max(p.ay, sorted[n - 1].ly + gap); });
    const shift = (sorted[sorted.length - 1].ly - sorted[sorted.length - 1].ay) / 2;
    sorted.forEach((p) => (p.ly -= shift));

    pts.forEach((p) => {
      const el = this.labels[p.j];
      el.style.transform = `translate(${lx}px, ${p.ly}px) translate(${right ? '0' : '-100%'}, -50%)`;
      el.classList.toggle('is-left', !right);
      this.lines[p.j].setAttribute('points', `${p.ax},${p.ay} ${(p.ax + lx) / 2},${p.ly} ${lx + (right ? -8 : 8)},${p.ly}`);
    });
  }

  // ---------------------------------------------------------------- événements
  #bindEvents() {
    const c = this.canvas;
    const pick = (e) => {
      const r = c.getBoundingClientRect();
      this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.raycaster.setFromCamera(this.ndc, this.camera);
      const hit = this.raycaster.intersectObjects(this.meshes, false)[0];
      return hit ? hit.object.userData.slice : -1;
    };

    this.handlers = {
      enter: () => (this.hoverStage = true),
      leave: () => { this.hoverStage = this.touch; this.hoverSlice = -1; this.dragging = false; },
      down: (e) => { this.dragging = true; this.dragMoved = false; this.lastX = e.clientX; c.setPointerCapture(e.pointerId); },
      move: (e) => {
        if (this.dragging) {
          const dx = e.clientX - this.lastX;
          if (Math.abs(dx) > 1) this.dragMoved = this.dragMoved || Math.abs(dx) > 3;
          this.rotTarget += dx * 0.008;
          this.lastX = e.clientX;
        }
        this.hoverSlice = pick(e);
        c.style.cursor = this.dragging && this.dragMoved ? 'grabbing' : this.hoverSlice >= 0 ? 'pointer' : 'grab';
      },
      up: (e) => {
        if (this.dragging && !this.dragMoved) this.select(pick(e));
        this.dragging = false;
      },
    };
    c.addEventListener('pointerenter', this.handlers.enter);
    c.addEventListener('pointerleave', this.handlers.leave);
    c.addEventListener('pointerdown', this.handlers.down);
    c.addEventListener('pointermove', this.handlers.move);
    c.addEventListener('pointerup', this.handlers.up);
  }

  #resize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const aspect = w / h;
    this.camera.aspect = aspect;
    const tan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const halfW = this.product?.shape === 'bar' ? 2.9 : 3.0;
    const d = Math.max(7, halfW / (tan * aspect));
    const lookY = (this.H || 0.8) * 0.45;
    this.camera.position.set(0, lookY + d * 0.42, d);
    this.camera.lookAt(0, lookY, 0);
    this.camera.updateProjectionMatrix();
  }

  destroy() {
    this.renderer.setAnimationLoop(null);
    this.ro.disconnect();
    this.#clear();
    this.pmrem.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.container.innerHTML = '';
  }
}
