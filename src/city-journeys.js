import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const clamp = (v) => Math.max(0, Math.min(1, v));

export async function createCityJourneys(sections, options = {}) {
  const small = matchMedia("(max-width:760px)").matches;
  const renderer = new THREE.WebGLRenderer({
    antialias: !small,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.2 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(small ? 58 : 48, 1, 0.15, 150);
  const sky = new THREE.Color(0xe1d9bc),
    sunset = new THREE.Color(0x645943);
  scene.background = sky.clone();
  scene.fog = new THREE.Fog(0xe1d9bc, 45, 115);
  const ambient = new THREE.HemisphereLight(0xffedcc, 0x405d56, 2.0);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xffe2ad, 2.6);
  sun.position.set(-25, 35, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -32,
    right: 32,
    top: 35,
    bottom: -35,
    near: 1,
    far: 100,
  });
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0001;
  scene.add(sun);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let source;
  try {
    source = await loader.loadAsync("models/hba-neighborhood.glb");
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }
  if (options.isCurrent && !options.isCurrent()) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw new Error("Cancelled scene");
  }
  source.scene.updateMatrixWorld(true);
  const buckets = new Map();
  source.scene.traverse((o) => {
    if (!o.isMesh) return;
    const original = o.geometry.index
      ? o.geometry.toNonIndexed()
      : o.geometry.clone();
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const ranges = original.groups.length
      ? original.groups
      : [
          {
            start: 0,
            count: original.attributes.position.count,
            materialIndex: 0,
          },
        ];
    for (const range of ranges) {
      const mat = mats[range.materialIndex] || mats[0];
      mat.roughness = Math.max(mat.roughness, 0.45);
      mat.transparent = false;
      mat.opacity = 1;
      mat.depthWrite = true;
      mat.depthTest = true;
      mat.side = THREE.DoubleSide;
      const geometry = new THREE.BufferGeometry();
      for (const name of ["position", "normal", "uv"]) {
        const attr = original.attributes[name];
        const size = name === "uv" ? 2 : 3;
        const values = new Float32Array(range.count * size);
        if (attr) {
          for (let i = 0; i < range.count; i++) {
            const index = range.start + i;
            values[i * size] = attr.getX(index);
            values[i * size + 1] = attr.getY(index);
            if (size === 3) values[i * size + 2] = attr.getZ(index);
          }
        }
        geometry.setAttribute(
          name,
          new THREE.BufferAttribute(values, size),
        );
      }
      if (!original.attributes.normal) geometry.computeVertexNormals();
      geometry.applyMatrix4(o.matrixWorld);
      const key = [
        mat.color.getHexString(),
        mat.roughness,
        mat.metalness,
        mat.map?.source.uuid || "flat",
      ].join("/");
      if (!buckets.has(key)) buckets.set(key, { mat, geos: [] });
      buckets.get(key).geos.push(geometry);
    }
    original.dispose();
  });
  const town = new THREE.Group();
  scene.add(town);
  for (const { mat, geos } of buckets.values()) {
    const geometry = mergeGeometries(geos, false);
    if (geometry) {
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      town.add(mesh);
    }
    for (const geo of geos) geo.dispose();
  }
  // Small, readable original studio signs, generated locally without font downloads.
  function sign(text, bg, color, x, y, z, rotation, width = 4) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = color;
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 66, 470);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, width / 4),
      new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }),
    );
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotation;
    town.add(mesh);
    return texture;
  }
  const signTextures = [
    sign("KAHVECİ KABUK", "#213e33", "#f7d7a1", -4.85, 2.45, 10, Math.PI / 2),
    sign("BÖCEK BÜFE", "#e26b24", "#fff0c9", 4.85, 2.45, -10, -Math.PI / 2),
    sign("FITI FITI", "#1c2721", "#f4c86b", -4.85, 2.45, -17, Math.PI / 2),
    sign("not a studio", "#171d18", "#fff0c9", 4.85, 2.45, 17, -Math.PI / 2),
  ];
  const windows = [];
  town.traverse((o) => {
    if (o.isMesh && o.material?.name === "Night window") {
      o.material.emissive = new THREE.Color(0xe89642);
      windows.push(o.material);
    }
  });
  const route = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.9, 2.25, 25),
    new THREE.Vector3(0.7, 2.1, 14),
    new THREE.Vector3(0.4, 2.0, 5.5),
    new THREE.Vector3(1.7, 2.15, 0.4),
    new THREE.Vector3(7, 2.2, -0.4),
    new THREE.Vector3(10, 3.5, -0.3),
  ]);
  const backdrop = document.createElement("div");
  backdrop.className = "site-world-backdrop";
  backdrop.setAttribute("aria-hidden", "true");
  backdrop.append(canvas);
  document.body.prepend(backdrop);
  let active = null,
    frame = 0,
    measureFrame = 0,
    last = 0,
    current = 0,
    target = 0,
    mode = "intro",
    dead = false,
    failed = false,
    renders = 0,
    covered = false;
  const targetCamera = new THREE.Vector3(),
    look = new THREE.Vector3(),
    smoothLook = new THREE.Vector3(),
    sunsetColor = new THREE.Color();
  const showroom = document.querySelector(".experience");
  const showroomStage = showroom?.querySelector(".scene-sticky");
  function size() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = innerWidth <= 760 ? 58 : 48;
    camera.updateProjectionMatrix();
  }
  function measure() {
    measureFrame = 0;
    if (dead || failed) return;
    const top = (el) => el.getBoundingClientRect().top + scrollY;
    const intro = sections.find((s) => s.dataset.city === "intro"),
      ride = sections.find((s) => s.dataset.city === "ride");
    const introEnd = intro
      ? top(intro) + intro.offsetHeight - innerHeight
      : Infinity;
    const rideStart = showroom
      ? top(showroom) + showroom.offsetHeight - innerHeight * 0.5
      : introEnd;
    const rideEnd = ride
      ? top(ride) + ride.offsetHeight - innerHeight
      : Infinity;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - innerHeight,
    );
    let next = "intro",
      nextProgress = 0;
    if (!intro) {
      nextProgress = clamp(scrollY / maxScroll);
    } else if (scrollY < introEnd) {
      nextProgress = clamp(scrollY / Math.max(1, introEnd));
    } else if (scrollY < rideEnd) {
      next = scrollY < rideStart ? "intro" : "ride";
      nextProgress =
        scrollY < rideStart
          ? 1
          : clamp((scrollY - rideStart) / Math.max(1, rideEnd - rideStart));
    } else {
      next = "outro";
      nextProgress = clamp(
        (scrollY - rideEnd) / Math.max(1, maxScroll - rideEnd),
      );
    }
    if (next !== mode) {
      mode = next;
      current = nextProgress;
    }
    target = nextProgress;
    active = null;
    for (const section of sections) {
      const r = section.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) active = section;
    }
    let blend = 0;
    if (showroom) {
      const r = showroom.getBoundingClientRect();
      blend =
        clamp((innerHeight - r.top) / (innerHeight * 0.7)) *
        clamp(r.bottom / (innerHeight * 0.7));
    }
    if (showroomStage) showroomStage.style.opacity = String(blend);
    covered = blend > 0.995;
    if (covered) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame && !document.hidden)
      frame = requestAnimationFrame(render);
    backdrop.dataset.phase = mode;
    backdrop.dataset.covered = String(covered);
  }
  function schedule() {
    if (!measureFrame) measureFrame = requestAnimationFrame(measure);
  }
  size();
  function render(time) {
    frame = 0;
    if (dead || failed || covered || document.hidden) return;
    frame = requestAnimationFrame(render);
    if (time - last < (small ? 32 : 15)) return;
    const dt = time - last;
    last = time;
    const smooth = 1 - Math.exp(-Math.min(dt, 150) / 105);
    current += (target - current) * smooth;
    const p = current;
    if (mode === "intro") {
      targetCamera.set(9 * (1 - p), 30 - 26 * p, 38 - 17 * p);
      look.set(0, 2, 8 - 14 * p);
    } else if (mode === "ride") {
      targetCamera.copy(route.getPointAt(p * 0.96));
      look.copy(route.getPointAt(Math.min(1, p * 0.96 + 0.07)));
      look.y = 2.15;
      look.lerp(new THREE.Vector3(1, 3, -12), clamp((p - 0.65) / 0.35) * 0.9);
    } else {
      targetCamera.set(0.9 + 14 * p, 3 + Math.pow(p, 0.7) * 33, 3 + 32 * p);
      look.set(0, 2, 0);
    }
    if (renders < 2) {
      camera.position.copy(targetCamera);
      smoothLook.copy(look);
    } else {
      camera.position.lerp(targetCamera, smooth);
      smoothLook.lerp(look, smooth);
    }
    camera.lookAt(smoothLook);
    const dusk = mode === "outro" ? p * 0.85 : 0;
    sunsetColor.copy(sky).lerp(sunset, dusk);
    scene.background.lerp(sunsetColor, smooth);
    scene.fog.color.copy(scene.background);
    sun.intensity = 2.6 - dusk * 1.4;
    ambient.intensity = 2 - dusk * 0.65;
    windows.forEach((m) => (m.emissiveIntensity = 0.08 + dusk * 1.6));
    renderer.render(scene, camera);
    renders++;
    document.body.classList.add("animated-site");
    backdrop.dataset.ready = "true";
    backdrop.dataset.drawCalls = String(renderer.info.render.calls);
    for (const section of sections) section.dataset.ready = "true";
    if (active) {
      active.dataset.progress = p.toFixed(3);
      active.dataset.drawCalls = String(renderer.info.render.calls);
      active.dataset.triangles = String(renderer.info.render.triangles);
      const line = active.querySelector(".city-meter i");
      if (line) line.style.transform = `scaleX(${p})`;
    }
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  function resize() {
    size();
    schedule();
  }
  function visibility() {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  }
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", (ev) => {
    if (dead) return;
    ev.preventDefault();
    failed = true;
    backdrop.remove();
    document.body.classList.remove("animated-site");
    if (showroomStage) showroomStage.style.opacity = "";
    cancelAnimationFrame(frame);
    for (const s of sections) {
      s.dataset.fallback = "true";
      s.dataset.ready = "false";
    }
  });
  schedule();
  return {
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measureFrame);

      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material)
          for (const m of Array.isArray(o.material)
            ? o.material
            : [o.material]) {
            m.map?.dispose();
            m.dispose();
          }
      });
      signTextures.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      backdrop.remove();
      if (!document.querySelector(".site-world-backdrop"))
        document.body.classList.remove("animated-site");
      if (showroomStage) showroomStage.style.opacity = "";
    },
  };
}
