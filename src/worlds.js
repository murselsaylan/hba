import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export async function createExperience(host, options = {}) {
  let mobile = matchMedia("(max-width:760px)").matches;
  const renderer = new THREE.WebGLRenderer({
    antialias: !mobile,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.35 : 1.7));
  renderer.setClearColor(0x10110f, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(mobile ? 46 : 34, 1, 0.1, 100);
  camera.position.set(3, 2, 4);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xfff7dc, 0x343b32, 1.2));
  const key = new THREE.DirectionalLight(0xffe8ca, 2.1);
  key.position.set(4, 6, 3);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xbcd5da, 1.1);
  fill.position.set(-4, 3, -3);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xff6a1a, 1.4);
  rim.position.set(-3, 2, 2);
  scene.add(rim);
  const hba = new THREE.Group(),
    holo = new THREE.Group(),
    limora = new THREE.Group();
  scene.add(hba, holo, limora);
  const material = (color, metalness = 0, roughness = 0.5) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(1.8, 1.86, 0.065, 72),
    material(0x333831, 0.12, 0.72),
  );
  floor.position.y = -0.05;
  hba.add(floor);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.74, 0.008, 6, 96),
    new THREE.MeshBasicMaterial({ color: 0xff6a1a }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.005;
  hba.add(ring);
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 48),
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.85, 1.35, 1);
  shadow.position.y = 0.002;
  hba.add(shadow);
  let loaded;
  try {
    loaded = await new GLTFLoader().loadAsync("models/hba-courier.glb");
  } catch (error) {
    environment.dispose();
    renderer.dispose();
    canvas.remove();
    throw error;
  }
  // Bake imported static meshes and merge by material to keep mobile draw calls low.
  loaded.scene.updateMatrixWorld(true);
  const buckets = new Map();
  loaded.scene.traverse((o) => {
    if (!o.isMesh) return;
    const materials = Array.isArray(o.material) ? o.material : [o.material];
    if (materials.length !== 1) {
      hba.add(o.clone());
      return;
    }
    const m = materials[0];
    m.roughness = Math.max(m.roughness, 0.26);
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    for (const name of Object.keys(geo.attributes))
      if (name !== "position" && name !== "normal") geo.deleteAttribute(name);
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const key = m.uuid;
    if (!buckets.has(key)) buckets.set(key, { m, geometries: [] });
    buckets.get(key).geometries.push(geo);
  });
  const model = new THREE.Group();
  for (const { m, geometries } of buckets.values()) {
    const geometry = mergeGeometries(geometries, false);
    if (geometry) model.add(new THREE.Mesh(geometry, m));
    for (const g of geometries) g.dispose();
  }
  const bounds = new THREE.Box3().setFromObject(model),
    center = bounds.getCenter(new THREE.Vector3());
  model.position.set(-center.x, -bounds.min.y, -center.z);
  hba.add(model);
  const sphereGeometry = new THREE.SphereGeometry(0.25, 32, 20);
  const orbA = new THREE.Mesh(sphereGeometry, material(0x1ecbdd, 0.45, 0.2)),
    orbB = new THREE.Mesh(sphereGeometry, material(0xf0e8cf, 0.45, 0.2));
  holo.add(orbA, orbB);
  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.009, 8, 100),
    new THREE.MeshBasicMaterial({ color: 0x5a8587 }),
  );
  holo.add(orbit);
  const tether = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1.7, 8),
    material(0x4f7778),
  );
  holo.add(tether);
  const gates = [];
  const gateMaterial = material(0x17434a, 0.4, 0.28);
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    for (const sign of [-1, 1]) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 1.1, 0.08),
        gateMaterial,
      );
      mesh.position.x = sign * 0.95;
      g.add(mesh);
    }
    const cross = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, 0.08, 0.08),
      gateMaterial,
    );
    cross.position.y = 0.55;
    g.add(cross);
    g.position.z = -i * 0.85;
    g.rotation.z = i * 0.13;
    holo.add(g);
    gates.push(g);
  }
  const cubes = [];
  const cubeGeometry = new THREE.BoxGeometry(0.66, 0.66, 0.66);
  const cubeMaterials = [
    material(0xc5b99c, 0.12, 0.65),
    material(0x486f64, 0.12, 0.62),
    material(0xdf6e3e, 0.12, 0.5),
  ];
  for (let i = 0; i < 23; i++) {
    const cube = new THREE.Mesh(cubeGeometry, cubeMaterials[i % 3]);
    const a = i * 2.39996;
    cube.userData = { a, r: 1.2 + (i % 3) * 0.5, y: ((i % 5) - 2) * 0.42 };
    cube.position.set(
      Math.cos(a) * cube.userData.r,
      cube.userData.y,
      Math.sin(a) * cube.userData.r,
    );
    cube.rotation.set(i * 0.21, i * 0.33, i * 0.08);
    limora.add(cube);
    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(cubeGeometry),
      new THREE.LineBasicMaterial({
        color: 0x171c17,
        transparent: true,
        opacity: 0.35,
      }),
    );
    cube.add(edge);
    cubes.push(cube);
  }
  let world = 0,
    target = 0,
    progress = 0,
    dead = false,
    frame = 0,
    visible = true,
    last = 0,
    draws = 0;
  const pointer = { x: 0, y: 0 };
  const bg = new THREE.Color(0x171b16),
    colors = [
      new THREE.Color(0x242c23),
      new THREE.Color(0x071b21),
      new THREE.Color(0xaca38e),
    ];
  const look = new THREE.Vector3(),
    targetCamera = new THREE.Vector3(),
    smoothedLook = new THREE.Vector3();
  const groups = [hba, holo, limora],
    weights = [1, 0, 0];
  function resize() {
    const r = host.getBoundingClientRect();
    mobile = r.width <= 760;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.fov = mobile ? 46 : 34;
    camera.setViewOffset(
      r.width,
      r.height,
      options.viewer ? 0 : mobile ? 0 : -r.width * 0.19,
      options.viewer ? 0 : mobile ? r.height * 0.14 : 0,
      r.width,
      r.height,
    );
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();
  function move(ev) {
    pointer.x = (ev.clientX / innerWidth - 0.5) * 2;
    pointer.y = (ev.clientY / innerHeight - 0.5) * 2;
  }
  if (!mobile) window.addEventListener("pointermove", move, { passive: true });
  function render(time) {
    frame = 0;
    if (dead || !visible || document.hidden) return;
    frame = requestAnimationFrame(render);
    if (time - last < (mobile ? 32 : 15)) return;
    const delta = time - last;
    const easing = 1 - Math.exp(-Math.min(delta, 150) / 110);
    const fade = 1 - Math.exp(-Math.min(delta, 500) / 85);
    last = time;
    progress += (target - progress) * easing;
    groups.forEach((group, i) => {
      weights[i] += ((world === i ? 1 : 0) - weights[i]) * fade;
      if (weights[i] < 0.006) weights[i] = 0;
      if (weights[i] > 0.994) weights[i] = 1;
      group.visible = weights[i] > 0.008;
      if (!group.visible) return;
      group.traverse((o) => {
        if (!o.material) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          if (m.userData.baseOpacity === undefined)
            m.userData.baseOpacity = m.opacity;
          m.opacity = m.userData.baseOpacity * weights[i];
          m.transparent = m.opacity < 0.999;
        }
      });
    });
    bg.lerp(colors[world], easing);
    renderer.setClearColor(bg, 1);
    const p = progress;
    if (world === 0) {
      const angle = 0.65 + p * (options.viewer ? Math.PI * 2 : 3.4);
      const radius = mobile ? 7.6 : 5.2;
      targetCamera.set(
        Math.sin(angle) * radius,
        1.95 + Math.sin(p * Math.PI) * 0.35,
        Math.cos(angle) * radius,
      );
      look.set(0, 1.02, 0);
      hba.rotation.y = pointer.x * 0.06;
      hba.rotation.z = Math.sin(time * 0.00045) * 0.009;
      rim.color.setHex(0xff8138);
    }
    if (world === 1) {
      targetCamera.set(
        Math.sin(p * 2) * 1.5,
        0.6 + Math.cos(p * 3) * 0.2,
        mobile ? 6 : 5.5,
      );
      look.set(0, 0, -0.4);
      const angle = p * Math.PI * 4;
      orbA.position.set(Math.cos(angle) * 0.85, Math.sin(angle) * 0.85, 0);
      orbB.position.copy(orbA.position).multiplyScalar(-1);
      tether.rotation.z = angle - Math.PI / 2;
      holo.rotation.z = pointer.x * 0.08;
      holo.rotation.y = Math.sin(p * 2) * 0.2;
      gates.forEach((g, i) => (g.rotation.z = p * 1.3 + i * 0.13));
      rim.color.setHex(0x33b3cb);
    }
    if (world === 2) {
      targetCamera.set(
        Math.sin(p * 2.3) * 4.9,
        1.4 + p * 0.6,
        Math.cos(p * 2.3) * 4.9,
      );
      look.set(0, 0, 0);
      limora.rotation.y = p * 0.3;
      const expand = 1.1 + Math.sin(p * Math.PI) * 0.6;
      cubes.forEach((cube, i) => {
        cube.position.set(
          Math.cos(cube.userData.a) * cube.userData.r * expand,
          cube.userData.y + Math.sin(p * 4 + i) * 0.13,
          Math.sin(cube.userData.a) * cube.userData.r * expand,
        );
        cube.rotation.y = p * 0.8 + i * 0.33;
      });
      rim.color.setHex(0xffd2a0);
    }
    if (draws < 2) {
      camera.position.copy(targetCamera);
      smoothedLook.copy(look);
    } else {
      camera.position.lerp(targetCamera, easing);
      smoothedLook.lerp(look, easing);
    }
    camera.lookAt(smoothedLook);
    renderer.render(scene, camera);
    draws++;
    if (draws === 2) {
      host.dataset.ready = "true";
      host.dataset.triangles = String(renderer.info.render.triangles);
      host.dataset.drawCalls = String(renderer.info.render.calls);
      const label = document.querySelector("#scene-status");
      if (label) label.textContent = "3D SAHNE / KAYDIRARAK DÖNDÜR";
    }
  }
  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !frame && !dead) frame = requestAnimationFrame(render);
      else if (!visible) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    { threshold: 0 },
  );
  observer.observe(host);
  const visibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (visible && !frame && !dead)
      frame = requestAnimationFrame(render);
  };
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", (ev) => {
    if (dead) return;
    ev.preventDefault();
    host.dataset.ready = "false";
    host.dataset.fallback = "true";
    document.body.classList.add("reduced-motion");
    cancelAnimationFrame(frame);
    frame = 0;
  });
  return {
    setWorld(index, p) {
      if (world !== index) progress = p;
      world = index;
      target = p;
      host.dataset.world = String(index);
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", visibility);
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) {
          for (const m of Array.isArray(o.material) ? o.material : [o.material])
            m.dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
