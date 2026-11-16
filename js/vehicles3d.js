/*
  Kendaraan 3D (mobil & pesawat) yang dirender langsung di atas peta MapLibre
  lewat custom layer + Three.js. Model dibuat dari geometri, tanpa file eksternal.
*/
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const RED = 0xef233c;

/* ---------------- models (forward = +x, up = +y, length ≈ 1) ---------------- */

function extrude(points, depth, bevel = 0.02) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

export function makeCar() {
  const car = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({
    color: RED,
    metalness: 0.45,
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.15,
  });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0d1117, metalness: 0.9, roughness: 0.08 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.6 });
  const tyre = new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.9 });
  const rim = new THREE.MeshStandardMaterial({ color: 0xbfc4cc, metalness: 0.9, roughness: 0.25 });
  const head = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 2 });
  const tail = new THREE.MeshStandardMaterial({ color: 0xff1f3d, emissive: 0xff1f3d, emissiveIntensity: 2 });

  // lower body: side profile extruded across the width
  const body = new THREE.Mesh(
    extrude(
      [
        [-0.5, 0.1],
        [0.5, 0.1],
        [0.52, 0.17],
        [0.49, 0.235],
        [0.25, 0.27],
        [-0.3, 0.275],
        [-0.48, 0.255],
        [-0.52, 0.2],
      ],
      0.36,
      0.035
    ),
    paint
  );
  car.add(body);

  // greenhouse (glass) + roof
  const cabin = new THREE.Mesh(
    extrude(
      [
        [-0.3, 0.27],
        [0.25, 0.27],
        [0.08, 0.42],
        [-0.17, 0.42],
      ],
      0.33,
      0.02
    ),
    glass
  );
  car.add(cabin);
  const roof = new THREE.Mesh(
    extrude(
      [
        [-0.17, 0.42],
        [0.08, 0.42],
        [0.07, 0.445],
        [-0.16, 0.445],
      ],
      0.3,
      0.02
    ),
    paint
  );
  car.add(roof);

  // bumpers / skirts
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.42), trim);
  skirt.position.y = 0.11;
  car.add(skirt);

  // wheels
  for (const x of [0.3, -0.3]) {
    for (const z of [0.2, -0.2]) {
      const w = new THREE.Group();
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.075, 28), tyre);
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 20), rim);
      w.add(t, r);
      w.rotation.x = Math.PI / 2;
      w.position.set(x, 0.1, z);
      car.add(w);
    }
  }

  // lights
  for (const z of [0.12, -0.12]) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.035, 0.09), head);
    h.position.set(0.56, 0.2, z);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.1), tail);
    t.position.set(-0.56, 0.215, z);
    car.add(h, t);
  }

  // mirrors
  for (const z of [0.215, -0.215]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.05), paint);
    m.position.set(0.2, 0.31, z);
    car.add(m);
  }
  return car;
}

export function makePlane() {
  const plane = new THREE.Group();
  const hull = new THREE.MeshPhysicalMaterial({ color: 0xf4f6f8, metalness: 0.35, roughness: 0.3, clearcoat: 0.6 });
  const wingMat = new THREE.MeshStandardMaterial({ color: 0xd9dde3, metalness: 0.4, roughness: 0.35 });
  const red = new THREE.MeshStandardMaterial({ color: RED, metalness: 0.3, roughness: 0.35, emissive: RED, emissiveIntensity: 0.15 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x15181d, metalness: 0.6, roughness: 0.3 });

  // fuselage (lathe along y, then laid along +x)
  const profile = [
    [0, -0.52],
    [0.03, -0.5],
    [0.05, -0.44],
    [0.068, -0.3],
    [0.075, -0.1],
    [0.075, 0.3],
    [0.07, 0.38],
    [0.058, 0.44],
    [0.035, 0.49],
    [0, 0.52],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const fuselage = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), hull);
  fuselage.rotation.z = -Math.PI / 2; // +y (nose) → +x
  plane.add(fuselage);

  // cockpit windows
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), dark);
  cockpit.scale.set(1.6, 0.7, 1.05);
  cockpit.position.set(0.41, 0.045, 0);
  plane.add(cockpit);

  // swept main wing (shape: x = forward, y = span) → laid flat
  const wing = new THREE.Mesh(
    extrude(
      [
        [0.1, 0],
        [-0.16, 0.56],
        [-0.25, 0.56],
        [-0.12, 0.07],
        [-0.12, -0.07],
        [-0.25, -0.56],
        [-0.16, -0.56],
      ],
      0.016,
      0.008
    ),
    wingMat
  );
  wing.rotation.x = -Math.PI / 2;
  wing.position.set(0.04, -0.03, 0);
  plane.add(wing);

  // winglets
  for (const z of [0.565, -0.565]) {
    const wl = new THREE.Mesh(
      extrude(
        [
          [0, 0],
          [-0.08, 0],
          [-0.11, 0.09],
          [-0.06, 0.09],
        ],
        0.01,
        0.004
      ),
      red
    );
    wl.position.set(-0.12, -0.03, z);
    plane.add(wl);
  }

  // engines
  for (const z of [0.22, -0.22]) {
    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.16, 24), hull);
    nacelle.rotation.z = -Math.PI / 2;
    nacelle.position.set(0.07, -0.075, z);
    const intake = new THREE.Mesh(new THREE.CircleGeometry(0.03, 24), dark);
    intake.rotation.y = Math.PI / 2;
    intake.position.set(0.151, -0.075, z);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.012), wingMat);
    pylon.position.set(0.05, -0.045, z);
    plane.add(nacelle, intake, pylon);
  }

  // horizontal stabiliser
  const stab = new THREE.Mesh(
    extrude(
      [
        [-0.36, 0],
        [-0.47, 0.2],
        [-0.52, 0.2],
        [-0.46, 0.03],
        [-0.46, -0.03],
        [-0.52, -0.2],
        [-0.47, -0.2],
      ],
      0.012,
      0.005
    ),
    wingMat
  );
  stab.rotation.x = -Math.PI / 2;
  stab.position.y = 0.02;
  plane.add(stab);

  // vertical fin (red)
  const fin = new THREE.Mesh(
    extrude(
      [
        [-0.3, 0.05],
        [-0.47, 0.25],
        [-0.53, 0.25],
        [-0.5, 0.05],
      ],
      0.014,
      0.006
    ),
    red
  );
  plane.add(fin);

  // nav lights
  const navL = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2a44 }));
  navL.position.set(-0.2, -0.02, 0.57);
  const navR = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  navR.position.set(-0.2, -0.02, -0.57);
  plane.add(navL, navR);
  plane.userData.nav = [navL, navR];

  return plane;
}

/* ---------------- overlay synced with the MapLibre camera ---------------- */
/*
  The models are drawn on their own transparent canvas stacked on top of the map
  (but under the HTML markers). Every map frame we project the vehicle's lng/lat to
  screen pixels and tilt/rotate the model to match the map's pitch and bearing.
*/
export function createVehicleLayer(map) {
  const state = {
    lngLat: [0, 0],
    bearing: 0, // compass heading of the vehicle, degrees
    mode: "car",
    lift: 0, // 0 on the ground … 1 at cruise
    climb: 0, // + nose up, − nose down
  };

  const canvas = document.createElement("canvas");
  canvas.className = "jm-vehicles";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  // pixel-space orthographic camera: x right, y up, z toward the viewer
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -4000, 4000);

  // studio lighting fixed to the screen: key from upper-left-front, warm red rim from behind
  scene.add(new THREE.HemisphereLight(0xffffff, 0x330a10, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(-0.6, 1, 1.2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff4d5e, 1.6);
  rim.position.set(0.8, 0.4, -1);
  scene.add(rim);

  // ground frame: x = screen-right of heading, y = heading, z = up (toward the sky)
  const ground = new THREE.Group();
  const heading = new THREE.Group();
  ground.add(heading);
  scene.add(ground);

  // models face +x / up +y → turn them so forward = +y, up = +z
  const orient = (m) => {
    const holder = new THREE.Group();
    holder.rotation.y = Math.PI / 2;
    holder.add(m);
    const up = new THREE.Group();
    up.rotation.x = Math.PI / 2;
    up.add(holder);
    return up;
  };
  const car = makeCar();
  const plane = makePlane();
  const body = new THREE.Group(); // lifted for altitude
  body.add(orient(car), orient(plane));
  heading.add(body);

  // soft ground shadow
  const shadowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.8)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.renderOrder = -1;
  heading.add(shadow);

  function resize() {
    const c = map.getCanvas();
    const w = c.clientWidth;
    const h = c.clientHeight;
    renderer.setSize(w, h, false);
    camera.right = w;
    camera.bottom = -h;
    camera.updateProjectionMatrix();
  }

  function draw() {
    const isPlane = state.mode === "plane";
    const pitch = (map.getPitch() * Math.PI) / 180;
    const rel = ((state.bearing - map.getBearing()) * Math.PI) / 180;
    const p = map.project(state.lngLat);

    ground.position.set(p.x, -p.y, 0);
    ground.rotation.set(-pitch, 0, 0);
    heading.rotation.set(0, 0, -rel);

    // the car shrinks when the camera pulls far out (e.g. the final overview)
    const carScale = Math.min(1, Math.max(0.38, Math.pow(2, (map.getZoom() - 9) / 2)));
    const size = isPlane ? 110 * (1 + state.lift * 0.2) : 70 * carScale;
    body.scale.setScalar(size);
    body.position.set(0, 0, isPlane ? state.lift * 120 : 0);

    car.visible = !isPlane;
    plane.visible = isPlane;
    plane.rotation.set(0, 0, 0);
    if (isPlane) {
      plane.rotation.z = state.climb * 0.3; // nose up on climb, down on descent
      plane.rotation.x = Math.sin(state.lift * Math.PI) * 0.1; // gentle bank
      const blink = Math.floor(performance.now() / 700) % 2 === 0;
      plane.userData.nav[0].visible = blink;
      plane.userData.nav[1].visible = !blink;
    }

    const sh = isPlane ? size * (1 + state.lift * 0.5) : size;
    shadow.scale.set(sh * (isPlane ? 0.95 : 0.55), sh * 1.15, 1);
    shadow.material.opacity = isPlane ? 0.6 * (1 - state.lift * 0.65) : 0.75;

    renderer.render(scene, camera);
  }

  return {
    attach() {
      const container = map.getCanvasContainer();
      container.insertBefore(canvas, map.getCanvas().nextSibling);
      resize();
      map.on("resize", resize);
      map.on("render", draw);
      draw();
    },
    update(next) {
      Object.assign(state, next);
      map.triggerRepaint();
    },
  };
}
