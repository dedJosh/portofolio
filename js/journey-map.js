/*
  Perjalanan 2023 — animasi di peta (MapLibre GL)
  Padangsidimpuan Utara --mobil--> Bandara Silangit --pesawat--> Bandara Soekarno-Hatta --mobil--> STT Terpadu Nurul Fikri
*/

// The map libraries are big, so they load only when the section gets close to the screen.
const MAPLIBRE_URL = "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js";
const stageEl = document.getElementById("journeyStage");
let createVehicleLayer = null;
if (stageEl) {
  await new Promise((done) => {
    const near = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          near.disconnect();
          done();
        }
      },
      { rootMargin: "800px 0px" }
    );
    near.observe(stageEl);
  });
  try {
    await new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = MAPLIBRE_URL;
      s.onload = ok;
      s.onerror = fail;
      document.head.append(s);
    });
    ({ createVehicleLayer } = await import("./vehicles3d.js"));
  } catch {
    // offline or CDN blocked: the IIFE below sees the missing pieces and shows the step list instead
  }
}

(() => {
  "use strict";

  const root = document.getElementById("journey");
  const stage = document.getElementById("journeyStage");
  const steps = [...document.querySelectorAll("#journeySteps li")];
  const replayBtn = document.getElementById("journeyReplay");
  const R = window.JOURNEY_ROUTES;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!root || !stage) return;

  function fallback() {
    root.classList.add("no-map");
    steps.forEach((s) => s.classList.add("is-reached"));
  }
  if (!window.maplibregl || !R || !createVehicleLayer) return fallback();
  try {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return fallback();
  } catch {
    return fallback();
  }

  const STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
  const RED = "#ef233c";

  /* ---------- geometry ---------- */
  const road1 = R.road1;
  const road2 = R.road2;

  // curved flight path between the two airports
  function arc(a, b, bend = 0.22, n = 180) {
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const ctrl = [mid[0] + dy * bend, mid[1] - dx * bend];
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      pts.push([u * u * a[0] + 2 * u * t * ctrl[0] + t * t * b[0], u * u * a[1] + 2 * u * t * ctrl[1] + t * t * b[1]]);
    }
    return pts;
  }
  const flight = arc(road1[road1.length - 1], road2[0], -0.18);

  const STOPS = [
    { name: "Padangsidimpuan Utara", sub: "Sumatera Utara", ll: road1[0], pos: "below" },
    { name: "Bandara Silangit", sub: "Tapanuli Utara", ll: road1[road1.length - 1], pos: "above" },
    { name: "Bandara Soekarno-Hatta", sub: "Tangerang", ll: road2[0], pos: "above" },
    { name: "STT Terpadu Nurul Fikri", sub: "Jakarta Selatan", ll: road2[road2.length - 1], pos: "below" },
  ];

  // cumulative distance so the vehicle moves at an even pace
  function prep(coords) {
    const d = [0];
    for (let i = 1; i < coords.length; i++) {
      const [x1, y1] = coords[i - 1];
      const [x2, y2] = coords[i];
      const k = Math.cos(((y1 + y2) / 2) * (Math.PI / 180));
      d.push(d[i - 1] + Math.hypot((x2 - x1) * k, y2 - y1));
    }
    return { coords, d, len: d[d.length - 1] };
  }
  function at(path, t) {
    const target = Math.min(Math.max(t, 0), 1) * path.len;
    let i = 1;
    while (i < path.d.length - 1 && path.d[i] < target) i++;
    const seg = path.d[i] - path.d[i - 1] || 1;
    const f = (target - path.d[i - 1]) / seg;
    const a = path.coords[i - 1];
    const b = path.coords[i];
    return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], i };
  }
  function bearing(a, b) {
    const k = Math.cos(((a[1] + b[1]) / 2) * (Math.PI / 180));
    return (Math.atan2((b[0] - a[0]) * k, b[1] - a[1]) * 180) / Math.PI;
  }

  const legs = [
    { mode: "car", path: prep(road1), dur: 4600, zoom: 9.2, pitch: 55, bearing: -15 },
    { mode: "plane", path: prep(flight), dur: 6800, zoom: 8.2, pitch: 45, bearing: 10 },
    { mode: "car", path: prep(road2), dur: 3600, zoom: 10.6, pitch: 55, bearing: 20 },
  ];

  const schedule = [{ pause: 800 }];
  legs.forEach((leg, i) => {
    schedule.push({ leg: i, dur: leg.dur });
    schedule.push({ pause: i === legs.length - 1 ? 400 : 600 });
  });
  const total = schedule.reduce((a, s) => a + (s.dur || s.pause), 0);
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* ---------- map ---------- */
  const map = new maplibregl.Map({
    container: stage,
    style: STYLE,
    center: road1[0],
    zoom: legs[0].zoom,
    pitch: legs[0].pitch,
    bearing: legs[0].bearing,
    interactive: false,
    attributionControl: { compact: true },
    fadeDuration: 0,
  });

  let failed = false;
  map.on("error", (e) => {
    // a missing tile is fine; only give up if the style itself never loads
    if (!map.isStyleLoaded() && !failed && e?.error?.status !== 404) {
      failed = true;
      fallback();
    }
  });

  /* ---------- markers ---------- */
  const stopEls = STOPS.map((s) => {
    const el = document.createElement("div");
    el.className = `jm-stop jm-stop--${s.pos}`;
    el.innerHTML = `<span class="jm-stop__dot"></span><span class="jm-stop__label"><strong>${s.name}</strong><small>${s.sub}</small></span>`;
    new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(s.ll).addTo(map);
    return el;
  });

  const veh = createVehicleLayer(map);

  function setReached(i, on) {
    stopEls[i]?.classList.toggle("is-reached", on);
    steps[i]?.classList.toggle("is-reached", on);
  }

  /* ---------- style tweaks + route layers ---------- */
  const empty = { type: "FeatureCollection", features: [] };
  const line = (coords) => ({ type: "Feature", geometry: { type: "LineString", coordinates: coords }, properties: {} });

  map.on("load", () => {
    // push the dark basemap towards our black/red palette
    for (const layer of map.getStyle().layers) {
      try {
        if (layer.type === "background") map.setPaintProperty(layer.id, "background-color", "#0b0b0b");
        else if (layer.type === "fill" && /water/.test(layer.id)) map.setPaintProperty(layer.id, "fill-color", "#060606");
        else if (layer.type === "line" && /road|highway|tunnel|bridge|motorway|trunk|primary/.test(layer.id))
          map.setPaintProperty(layer.id, "line-color", "#3b1a1e");
        else if (layer.type === "line" && /boundary/.test(layer.id)) map.setPaintProperty(layer.id, "line-color", "#5a2a30");
      } catch {
        /* some layers use expressions we leave alone */
      }
    }

    map.addSource("track", {
      type: "geojson",
      data: { type: "FeatureCollection", features: [line(road1), line(flight), line(road2)] },
    });
    map.addLayer({
      id: "track",
      type: "line",
      source: "track",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#8a8a8a", "line-width": 1.6, "line-dasharray": [1, 2.2], "line-opacity": 0.7 },
    });
    map.addSource("progress", { type: "geojson", data: empty });
    map.addLayer({
      id: "progress-glow",
      type: "line",
      source: "progress",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": RED, "line-width": 12, "line-blur": 8, "line-opacity": 0.45 },
    });
    map.addLayer({
      id: "progress",
      type: "line",
      source: "progress",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": RED, "line-width": 3.5 },
    });

    veh.attach();
    ready = true;
    applyElapsed(started ? performance.now() - startAt : 0);
    if (wantStart) begin();
  });

  /* ---------- animation state ---------- */
  let ready = false;
  let started = false;
  let wantStart = false;
  let startAt = 0;
  let running = false;
  let visible = false;
  let lastFrame = performance.now();
  const cam = { center: [...road1[0]], zoom: legs[0].zoom, pitch: legs[0].pitch, bearing: legs[0].bearing };
  let overview = null;

  function computeOverview() {
    const b = new maplibregl.LngLatBounds();
    [...road1, ...flight, ...road2].forEach((c) => b.extend(c));
    const narrow = stage.clientWidth < 640;
    const pad = narrow ? { top: 70, bottom: 70, left: 40, right: 40 } : { top: 90, bottom: 90, left: 140, right: 140 };
    const c = map.cameraForBounds(b, { padding: pad, bearing: 0 });
    overview = { center: c.center.toArray ? c.center.toArray() : [c.center.lng, c.center.lat], zoom: c.zoom, pitch: 0, bearing: 0 };
  }

  function partial(path, t) {
    const { p, i } = at(path, t);
    return [...path.coords.slice(0, i), p];
  }

  // returns the camera target for this moment
  function applyElapsed(ms) {
    if (!ready) return null;
    let acc = 0;
    let done = 0;
    let active = null;
    for (const s of schedule) {
      const d = s.dur || s.pause;
      if (s.leg !== undefined) {
        if (ms >= acc + d) done = s.leg + 1;
        else if (ms >= acc) active = { leg: s.leg, t: ease((ms - acc) / d) };
      }
      acc += d;
    }

    const feats = [];
    legs.forEach((leg, i) => {
      if (i < done) feats.push(line(leg.path.coords));
      else if (active && active.leg === i) feats.push(line(partial(leg.path, active.t)));
    });
    map.getSource("progress").setData({ type: "FeatureCollection", features: feats });

    const legIdx = active ? active.leg : Math.max(done - 1, 0);
    const t = active ? active.t : done > 0 ? 1 : 0;
    const leg = legs[legIdx];
    const here = at(leg.path, t).p;
    const back = at(leg.path, Math.max(t - 0.01, 0)).p;
    const fwd = at(leg.path, Math.min(t + 0.01, 1)).p;
    const heading = bearing(t > 0.99 ? back : here, t > 0.99 ? here : fwd);

    const isPlane = leg.mode === "plane";
    veh.update({
      lngLat: here,
      bearing: heading,
      mode: leg.mode,
      lift: isPlane ? Math.sin(Math.PI * t) : 0,
      climb: isPlane && active ? Math.cos(Math.PI * t) : 0,
    });

    STOPS.forEach((_, i) => setReached(i, ms >= 400 && i <= done));

    if (ms >= total) return overview;
    if (!active && done === 0) return { center: road1[0], zoom: legs[0].zoom, pitch: legs[0].pitch, bearing: legs[0].bearing };
    const zoom = leg.mode === "plane" ? leg.zoom - 3.4 * Math.sin(Math.PI * t) : leg.zoom;
    return { center: here, zoom, pitch: leg.pitch, bearing: leg.bearing };
  }

  const lerp = (a, b, k) => a + (b - a) * k;
  function moveCamera(target, dt, snap = false) {
    if (!target) return;
    const k = snap ? 1 : 1 - Math.exp(-dt * (target === overview ? 3 : 24));
    const kz = snap ? 1 : 1 - Math.exp(-dt * 2.2);
    cam.center = [lerp(cam.center[0], target.center[0], k), lerp(cam.center[1], target.center[1], k)];
    cam.zoom = lerp(cam.zoom, target.zoom, kz);
    cam.pitch = lerp(cam.pitch, target.pitch, kz);
    cam.bearing = lerp(cam.bearing, target.bearing, kz);
    map.jumpTo(cam);
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const ms = now - startAt;
    const target = applyElapsed(ms);
    moveCamera(target, dt);
    // keep easing into the overview for a moment after the trip ends
    if (ms > total + 2500) {
      running = false;
      return;
    }
    if (visible) requestAnimationFrame(frame);
    else running = false;
  }

  function begin() {
    if (!ready) {
      wantStart = true;
      return;
    }
    wantStart = false;
    if (!overview) computeOverview();
    if (reduceMotion) return showFinal();
    started = true;
    startAt = performance.now();
    STOPS.forEach((_, i) => setReached(i, false));
    moveCamera(applyElapsed(0), 0, true);
    if (!running) {
      running = true;
      lastFrame = performance.now();
      requestAnimationFrame(frame);
    }
  }

  function showFinal() {
    started = true;
    startAt = performance.now() - total;
    moveCamera(applyElapsed(total), 0, true);
  }

  function resume() {
    if (!started || running || performance.now() - startAt > total + 2500) return;
    running = true;
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }

  new ResizeObserver(() => {
    map.resize();
    if (ready) computeOverview();
  }).observe(stage);

  let triggered = false;
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !triggered) {
        triggered = true;
        begin();
      } else if (visible) {
        resume();
      }
    },
    { threshold: 0.35 }
  ).observe(stage);

  replayBtn?.addEventListener("click", begin);
})();
