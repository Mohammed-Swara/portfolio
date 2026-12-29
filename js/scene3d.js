/**
 * MOHAMMED SWARA — KINETIC 3D SPHERE, ORBITAL RINGS & THEME-AWARE PARTICLES
 * =========================================================================
 * - Dark Mode: Deep volcanic-obsidian faceted 3D sphere with glowing vermilion
 *   inner core, counter-rotating rings & orange/titanium particles (100% white-text readable).
 * - Bright Mode: Soft alabaster-and-ink faceted 3D sphere with sharp black & orange
 *   particles and architectural black/vermilion orbital rings (100% black-text readable).
 * - Code-ready for optional custom .glb background models via `js/config.js`.
 */

(function () {
  "use strict";

  class AmbientBackground3D {
    constructor(containerId) {
      this.container = document.getElementById(containerId);
      this.cfg = (window.PORTFOLIO_CONFIG && window.PORTFOLIO_CONFIG.background3D) || {};
      if (!this.container || this.cfg.enabled === false) return;

      this.theme = document.documentElement.getAttribute("data-theme") || "dark";
      this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      this.scrollY = window.scrollY || 0;
      this.lastScrollY = this.scrollY;
      this.scrollBoost = 0;
      this.section = "hero";
      this.startTime = performance.now();
      this.mixer = null;

      if (window.THREE && this.hasWebGL()) {
        this.initThree();
      } else {
        this.initCanvasFallback();
      }

      this.bindEvents();
      this.animate();
    }

    hasWebGL() {
      try {
        const c = document.createElement("canvas");
        return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
      } catch (e) {
        return false;
      }
    }

    createCircleSprite() {
      const THREE = window.THREE;
      const size = 64;
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d");
      const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.55, "rgba(255,255,255,0.92)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.fill();
      return new THREE.CanvasTexture(c);
    }

    initThree() {
      const THREE = window.THREE;
      const w = window.innerWidth;
      const h = window.innerHeight;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
      this.camera.position.set(0, 0, 5.8);

      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      this.container.innerHTML = "";
      this.container.appendChild(this.renderer.domElement);

      // Carefully calibrated studio lights so dark mode stays obsidian-rich & bright mode stays airy
      this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      this.scene.add(this.ambientLight);

      this.keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
      this.keyLight.position.set(3, 4, 4);
      this.scene.add(this.keyLight);

      this.rimLight = new THREE.DirectionalLight(0xff5530, 1.65);
      this.rimLight.position.set(-4, -1.5, -2);
      this.scene.add(this.rimLight);

      // Master Rig (Sphere + Gimbal Rings)
      this.rig = new THREE.Group();
      this.rig.position.set(1.65, 0.05, 0);
      this.scene.add(this.rig);

      // 1. Breathing Faceted 3D Sphere Core
      this.sphereGeo = new THREE.IcosahedronGeometry(1.12, 3);
      const pos = this.sphereGeo.attributes.position;
      this.basePos = new Float32Array(pos.array.length);
      this.basePos.set(pos.array);

      this.sphereMat = new THREE.MeshStandardMaterial({
        color: 0x0d0d13,
        roughness: 0.42,
        metalness: 0.45,
        flatShading: true,
        transparent: true,
        opacity: 0.92
      });
      this.sphereMesh = new THREE.Mesh(this.sphereGeo, this.sphereMat);
      this.rig.add(this.sphereMesh);

      // 2. Crisp Facet Edge Wireframe Shell around the Sphere
      this.wireMat = new THREE.MeshBasicMaterial({
        color: 0xff5530,
        wireframe: true,
        transparent: true,
        opacity: 0.16
      });
      this.wireMesh = new THREE.Mesh(this.sphereGeo, this.wireMat);
      this.wireMesh.scale.setScalar(1.004);
      this.rig.add(this.wireMesh);

      // 3. Inner Geodesic Energy Core
      const innerGeo = new THREE.IcosahedronGeometry(0.66, 1);
      this.innerMat = new THREE.MeshBasicMaterial({
        color: 0xff5530,
        wireframe: true,
        transparent: true,
        opacity: 0.34
      });
      this.innerMesh = new THREE.Mesh(innerGeo, this.innerMat);
      this.rig.add(this.innerMesh);

      // 4. Three Counter-Rotating Precision Orbital Rings
      this.rings = [
        { r: 1.54, tube: 0.007, rx: 0.58, ry: 0.22 },
        { r: 1.82, tube: 0.0055, rx: -0.78, ry: 0.82 },
        { r: 2.12, tube: 0.0045, rx: 1.12, ry: -0.42 }
      ].map((spec) => {
        const g = new THREE.TorusGeometry(spec.r, spec.tube, 12, 128);
        const m = new THREE.MeshBasicMaterial({ color: 0xff5530, transparent: true, opacity: 0.45 });
        const mesh = new THREE.Mesh(g, m);
        mesh.rotation.set(spec.rx, spec.ry, 0);
        this.rig.add(mesh);
        return mesh;
      });

      // 5. Two-Tone 3D Particles: Orbital Shell + Ambient Spatial Field
      this.particleCount = 920;
      this.particleGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(this.particleCount * 3);
      const pCol = new Float32Array(this.particleCount * 3);

      for (let i = 0; i < this.particleCount; i++) {
        if (i < 520) {
          // Fibonacci orbital cloud around the 3D sphere
          const y = 1 - (i / 519) * 2;
          const rad = Math.sqrt(1 - y * y);
          const theta = ((Math.sqrt(5) - 1) / 2) * i * Math.PI * 2;
          const shellR = 1.42 + (i % 7) * 0.17;
          pPos[i * 3] = Math.cos(theta) * rad * shellR;
          pPos[i * 3 + 1] = y * shellR;
          pPos[i * 3 + 2] = Math.sin(theta) * rad * shellR;
        } else {
          // Wide spatial stardust across the viewport
          pPos[i * 3] = (Math.sin(i * 12.9898) * 0.5) * 15;
          pPos[i * 3 + 1] = (Math.cos(i * 78.233) * 0.5) * 10;
          pPos[i * 3 + 2] = (Math.sin(i * 43.123) * 0.5) * 7 - 1.5;
        }
        pCol[i * 3] = 1;
        pCol[i * 3 + 1] = 0.33;
        pCol[i * 3 + 2] = 0.19;
      }

      this.particleGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
      this.particleGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));

      this.particleMat = new THREE.PointsMaterial({
        size: 0.045,
        map: this.createCircleSprite(),
        alphaTest: 0.04,
        vertexColors: true,
        transparent: true,
        opacity: 0.78
      });

      this.orbitalParticles = new THREE.Points(this.particleGeo, this.particleMat);
      this.rig.add(this.orbitalParticles);

      // Optional code-configured custom .glb model
      if (this.cfg.customModelUrl && THREE.GLTFLoader) {
        this.loadCustomModel(this.cfg.customModelUrl);
      }

      this.applyTheme(this.theme);
    }

    loadCustomModel(url) {
      const THREE = window.THREE;
      const loader = new THREE.GLTFLoader();
      if (THREE.DRACOLoader && this.cfg.dracoDecoderPath) {
        const draco = new THREE.DRACOLoader();
        draco.setDecoderPath(this.cfg.dracoDecoderPath);
        loader.setDRACOLoader(draco);
      }
      loader.load(url, (gltf) => {
        const model = gltf.scene || gltf.scenes[0];
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const scale = (this.cfg.customModelScale || 2.1) / (Math.max(size.x, size.y, size.z) || 1);
        model.position.sub(center.multiplyScalar(scale));
        model.scale.setScalar(scale);

        this.sphereMesh.visible = false;
        this.wireMesh.visible = false;
        this.rig.add(model);

        if (gltf.animations && gltf.animations.length) {
          this.mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((c) => this.mixer.clipAction(c).play());
        }
      });
    }

    applyTheme(theme) {
      this.theme = theme;
      if (this.isFallback || !this.sphereMat) return;

      const THREE = window.THREE;
      const colorsAttr = this.particleGeo.attributes.color;
      const orange = new THREE.Color(theme === "light" ? 0xe63e17 : 0xff5530);
      const secondary = new THREE.Color(theme === "light" ? 0x111115 : 0x82807a);

      for (let i = 0; i < this.particleCount; i++) {
        // 42% crisp vibrant orange dots, 58% jet-black (in bright mode) or warm titanium (in dark mode)
        const c = i % 5 < 2 ? orange : secondary;
        colorsAttr.setXYZ(i, c.r, c.g, c.b);
      }
      colorsAttr.needsUpdate = true;

      if (theme === "light") {
        // Bright Mode: Soft Alabaster 3D Sphere + Crisp Black & Vermilion Wireframe/Rings/Dots
        this.sphereMat.color.setHex(0xf1eee7);
        this.sphereMat.roughness = 0.65;
        this.sphereMat.metalness = 0.08;
        this.sphereMat.opacity = 0.88;

        this.wireMat.color.setHex(0x141418);
        this.wireMat.opacity = 0.14;

        this.innerMat.color.setHex(0xe63e17);
        this.innerMat.opacity = 0.34;

        this.ambientLight.intensity = 1.15;
        this.keyLight.color.setHex(0xffffff);
        this.keyLight.intensity = 0.7;
        this.rimLight.color.setHex(0xe63e17);
        this.rimLight.intensity = 0.9;

        this.rings[0].material.color.setHex(0xe63e17);
        this.rings[0].material.opacity = 0.62;
        this.rings[1].material.color.setHex(0x111115);
        this.rings[1].material.opacity = 0.42;
        this.rings[2].material.color.setHex(0x111115);
        this.rings[2].material.opacity = 0.22;

        this.particleMat.size = 0.052;
        this.particleMat.opacity = 0.85;
      } else {
        // Dark Mode: Deep Volcanic Obsidian Sphere + Soft Subtle Orange Rim (No harsh bright glare)
        this.sphereMat.color.setHex(0x0d0d13);
        this.sphereMat.roughness = 0.62;
        this.sphereMat.metalness = 0.35;
        this.sphereMat.opacity = 0.88;

        this.wireMat.color.setHex(0xff5530);
        this.wireMat.opacity = 0.11;

        this.innerMat.color.setHex(0xff5530);
        this.innerMat.opacity = 0.26;

        this.ambientLight.intensity = 0.42;
        this.keyLight.color.setHex(0x2c2f40);
        this.keyLight.intensity = 0.55;
        this.rimLight.color.setHex(0xff5530);
        this.rimLight.intensity = 0.85;

        this.rings[0].material.color.setHex(0xff5530);
        this.rings[0].material.opacity = 0.45;
        this.rings[1].material.color.setHex(0x7c7a74);
        this.rings[1].material.opacity = 0.26;
        this.rings[2].material.color.setHex(0xff5530);
        this.rings[2].material.opacity = 0.18;

        this.particleMat.size = 0.046;
        this.particleMat.opacity = 0.78;
      }
    }

    initCanvasFallback() {
      this.isFallback = true;
      this.canvas = document.createElement("canvas");
      this.ctx = this.canvas.getContext("2d");
      this.resizeFallback();
      this.container.innerHTML = "";
      this.container.appendChild(this.canvas);

      this.fbPoints = [];
      for (let i = 0; i < 160; i++) {
        const y = 1 - (i / 159) * 2;
        const r = Math.sqrt(1 - y * y);
        const t = ((Math.sqrt(5) - 1) / 2) * i * Math.PI * 2;
        this.fbPoints.push({ x: Math.cos(t) * r, y, z: Math.sin(t) * r });
      }
    }

    resizeFallback() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = window.innerWidth * dpr;
      this.canvas.height = window.innerHeight * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    setSection(sec) {
      this.section = sec;
    }

    bindEvents() {
      window.addEventListener("resize", () => {
        if (this.isFallback) {
          this.resizeFallback();
          return;
        }
        if (!this.camera || !this.renderer) return;
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });

      window.addEventListener("mousemove", (e) => {
        this.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        this.mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
      }, { passive: true });

      window.addEventListener("scroll", () => {
        this.scrollY = window.scrollY;
        const delta = Math.abs(this.scrollY - this.lastScrollY);
        this.lastScrollY = this.scrollY;
        this.scrollBoost = Math.min(this.scrollBoost + delta * 0.0012, 0.9);
      }, { passive: true });
    }

    animate() {
      requestAnimationFrame(() => this.animate());
      const t = (performance.now() - this.startTime) / 1000;

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.05;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.05;
      this.scrollBoost *= 0.94;

      if (this.isFallback) {
        const ctx = this.ctx;
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        const cx = w * 0.68 + this.mouse.x * 28;
        const cy = h * 0.5 + this.mouse.y * 20;
        const scale = Math.min(w, h) * 0.25;
        const ay = t * 0.3, ax = t * 0.18;
        const isLight = this.theme === "light";

        this.fbPoints.forEach((p, idx) => {
          const x1 = p.x * Math.cos(ay) - p.z * Math.sin(ay);
          const z1 = p.z * Math.cos(ay) + p.x * Math.sin(ay);
          const y2 = p.y * Math.cos(ax) - z1 * Math.sin(ax);
          const z2 = z1 * Math.cos(ax) + p.y * Math.sin(ax);
          const fov = 3 / (3 + z2);
          ctx.fillStyle = idx % 3 === 0 ? "#ff5530" : (isLight ? "#111114" : "#82807a");
          ctx.beginPath();
          ctx.arc(cx + x1 * scale * fov, cy + y2 * scale * fov, Math.max(1.3, fov * 2.2), 0, Math.PI * 2);
          ctx.fill();
        });
        return;
      }

      if (!this.renderer || !this.rig) return;

      // Choreographed 3D rig positions per section (stays thoughtfully placed in negative space)
      const targets = {
        top:        { x: 1.65, y: 0.08, z: 5.7 },
        about:      { x: -1.85, y: 0.15, z: 6.2 },
        work:       { x: 1.85, y: -0.1, z: 6.5 },
        experience: { x: 2.15, y: 0.05, z: 6.4 },
        contact:    { x: 1.4,  y: 0.1,  z: 5.9 }
      };
      const kf = targets[this.section] || targets.top;
      const mobile = window.innerWidth < 860;
      const tx = (mobile ? 0.55 : kf.x) + this.mouse.x * 0.25;
      const ty = kf.y + this.mouse.y * 0.2;

      this.rig.position.x += (tx - this.rig.position.x) * 0.04;
      this.rig.position.y += (ty - this.rig.position.y) * 0.04;
      this.camera.position.z += (kf.z - this.camera.position.z) * 0.04;

      // Organic harmonic wave breathing across the 3D sphere facets
      if (this.sphereMesh && this.sphereMesh.visible) {
        const pos = this.sphereGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const ix = i * 3;
          const bx = this.basePos[ix];
          const by = this.basePos[ix + 1];
          const bz = this.basePos[ix + 2];
          const wave =
            1 +
            0.075 *
              Math.sin(bx * 2.5 + t * 1.55) *
              Math.cos(by * 2.5 + t * 1.25) *
              Math.sin(bz * 2.5 + t * 1.05);
          pos.array[ix] = bx * wave;
          pos.array[ix + 1] = by * wave;
          pos.array[ix + 2] = bz * wave;
        }
        pos.needsUpdate = true;
        this.sphereGeo.computeVertexNormals();
      }

      // Smooth continuous rotation + scroll-velocity inertial surge
      this.rig.rotation.y += 0.0038 + this.scrollBoost * 0.025;
      this.rig.rotation.x = Math.sin(t * 0.32) * 0.18 - this.mouse.y * 0.22;

      this.innerMesh.rotation.y = -t * 0.45;
      this.innerMesh.rotation.x = t * 0.28;

      this.rings[0].rotation.z = t * 0.3 + this.scrollBoost * 0.5;
      this.rings[1].rotation.x = -0.78 + Math.sin(t * 0.45) * 0.32;
      this.rings[1].rotation.z = -t * 0.36;
      this.rings[2].rotation.y = -0.42 + t * 0.22;

      this.orbitalParticles.rotation.y = -t * 0.08;

      if (this.mixer) this.mixer.update(0.016);
      this.renderer.render(this.scene, this.camera);
    }
  }

  window.AmbientBackground3D = AmbientBackground3D;
})();
