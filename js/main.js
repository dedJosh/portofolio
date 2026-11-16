(() => {
  "use strict";

  const DATA = window.ACHIEVEMENTS || [];
  const CATS = window.CATEGORIES || {};
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);

  const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

  const thumb = (f) => `img/thumb/${f.replace(/\.[^.]+$/, "")}.webp`;
  const full = (f) => `img/${f}`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function fmtDate(d) {
    if (!d) return "Tanpa tanggal";
    const [y, m, day] = d.split("-").map(Number);
    return day ? `${day} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${y}`;
  }

  /* ---------------- hero ---------------- */
  $("#heroCount").textContent = DATA.length;

  /* ---------------- stats ---------------- */
  const count = (cat) => DATA.filter((d) => d.cat === cat).length;
  const institutions = new Set(DATA.map((d) => d.title)).size;
  const stats = [
    { n: DATA.length, label: "Apresiasi", sub: "sertifikat & surat penghargaan" },
    { n: institutions, label: "Instansi", sub: "yang pernah memberi apresiasi" },
    { n: count("pemda"), label: "Pemerintah Daerah", sub: "provinsi, kabupaten & kota" },
    { n: count("internasional"), label: "Internasional", sub: "WHO Hall of Fame & NASA VDP" },
  ];
  $("#stats").innerHTML = stats
    .map(
      (s) => `
      <div class="stat">
        <div class="stat__num"><span data-count="${s.n}">${reduceMotion ? s.n : 0}</span></div>
        <div class="stat__label">${s.label}</div>
        <div class="stat__sub">${s.sub}</div>
      </div>`
    )
    .join("");

  function countUp(el) {
    const target = Number(el.dataset.count);
    const t0 = performance.now();
    const dur = 1400;
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- terminal ---------------- */
  const term = $("#terminal");
  const script = [
    { cmd: "whoami", out: "abror_pratama_harahap — bug hunter" },
    { cmd: "cat status.txt", out: "status: hunting" },
    {
      cmd: "ls achievements/",
      out: () => `<span class="key">pemda/</span>  <span class="key">lembaga/</span>  <span class="key">kampus/</span>  <span class="key">internasional/</span>\n${DATA.length} files total`,
    },
    { cmd: "grep -i 'hall of fame' *", out: "who.int → Information Disclosure (afro.who.int)" },
  ];
  let termStarted = false;
  async function runTerminal() {
    if (termStarted) return;
    termStarted = true;
    term.innerHTML = "";
    const sleep = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
    for (const step of script) {
      const line = document.createElement("p");
      line.innerHTML = `<b>root@abror:~$</b> <span class="cmd"></span>`;
      term.appendChild(line);
      const cmdEl = line.querySelector(".cmd");
      for (const ch of step.cmd) {
        cmdEl.textContent += ch;
        await sleep(45);
      }
      await sleep(250);
      const out = document.createElement("p");
      out.className = "out";
      out.innerHTML = typeof step.out === "function" ? step.out() : esc(step.out);
      term.appendChild(out);
      await sleep(450);
    }
    const last = document.createElement("p");
    last.innerHTML = `<b>root@abror:~$</b><span class="caret"></span>`;
    term.appendChild(last);
  }

  /* ---------------- gallery ---------------- */
  const PAGE = 9;
  const state = { cat: "all", q: "", shown: PAGE };
  const gallery = $("#gallery");
  const filters = $("#filters");
  const moreBtn = $("#moreBtn");
  const empty = $("#empty");
  let currentList = DATA;

  filters.innerHTML = Object.entries(CATS)
    .map(([key, label]) => {
      const n = key === "all" ? DATA.length : count(key);
      return `<button class="filter" role="tab" type="button" data-cat="${key}" aria-selected="${key === "all"}">${label}<small>${n}</small></button>`;
    })
    .join("");

  function filtered() {
    const q = state.q.trim().toLowerCase();
    return DATA.filter(
      (d) =>
        (state.cat === "all" || d.cat === state.cat) &&
        (!q || `${d.title} ${d.full || ""} ${CATS[d.cat]}`.toLowerCase().includes(q))
    );
  }

  function renderGallery() {
    currentList = filtered();
    const list = currentList.slice(0, state.shown);
    gallery.innerHTML = list
      .map(
        (d, i) => `
        <button class="item" type="button" data-open="${d.file}" style="animation-delay:${Math.min(i % PAGE, 8) * 40}ms">
          <span class="item__media">
            <img src="${thumb(d.file)}" alt="Sertifikat ${esc(d.title)}" loading="lazy" decoding="async">
            <span class="item__zoom"><svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></span>
          </span>
          <span class="item__body">
            <span>${d.hof ? '<span class="chip chip--solid">Hall of Fame</span>' : `<span class="chip">${CATS[d.cat]}</span>`}</span>
            <span class="item__title">${esc(d.title)}</span>
            <span class="item__meta"><span>${fmtDate(d.date)}</span><span>#${String(DATA.length - DATA.indexOf(d)).padStart(2, "0")}</span></span>
          </span>
        </button>`
      )
      .join("");
    empty.hidden = currentList.length > 0;
    moreBtn.parentElement.hidden = currentList.length <= state.shown;
    moreBtn.textContent = `Tampilkan lebih banyak (${currentList.length - state.shown})`;
  }

  filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (!btn) return;
    filters.querySelectorAll(".filter").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
    state.cat = btn.dataset.cat;
    state.shown = PAGE;
    renderGallery();
  });

  let searchTimer;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.q = e.target.value;
      state.shown = PAGE;
      renderGallery();
    }, 120);
  });

  moreBtn.addEventListener("click", () => {
    state.shown += PAGE;
    renderGallery();
  });

  renderGallery();

  /* ---------------- lightbox ---------------- */
  const lb = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbStage = $("#lbStage");
  let lbList = DATA;
  let lbIndex = 0;
  let lastFocus = null;
  const view = { scale: 1, x: 0, y: 0 };

  function applyView() {
    lbImg.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
    lbStage.classList.toggle("is-zoomed", view.scale > 1);
  }
  function resetView() {
    view.scale = 1;
    view.x = 0;
    view.y = 0;
    applyView();
  }
  function zoom(f) {
    view.scale = Math.min(Math.max(view.scale * f, 1), 5);
    if (view.scale === 1) {
      view.x = 0;
      view.y = 0;
    }
    applyView();
  }

  function show(i) {
    lbIndex = (i + lbList.length) % lbList.length;
    const d = lbList[lbIndex];
    resetView();
    lbImg.src = thumb(d.file);
    lbImg.alt = `Sertifikat ${d.title}`;
    const hi = new Image();
    hi.onload = () => {
      if (lbList[lbIndex] === d) lbImg.src = hi.src;
    };
    hi.src = full(d.file);
    $("#lbTitle").textContent = d.full || d.title;
    $("#lbMeta").innerHTML =
      `#${String(DATA.length - DATA.indexOf(d)).padStart(2, "0")} · ${fmtDate(d.date)} · ${CATS[d.cat]}` +
      (d.note ? ` · ${esc(d.note)}` : "") +
      (d.link ? ` · <a href="${d.link}" target="_blank" rel="noopener noreferrer">sumber resmi ↗</a>` : "") +
      ` · ${lbIndex + 1}/${lbList.length}`;
    $("#lbOpen").href = full(d.file);
  }

  function openLightbox(file, list) {
    lbList = list && list.some((d) => d.file === file) ? list : DATA;
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    show(lbList.findIndex((d) => d.file === file));
    $("#lbClose").focus();
  }
  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = "";
    lastFocus?.focus();
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open]");
    if (!t || e.target.closest("a[href]")) return;
    openLightbox(t.dataset.open, t.closest("#gallery") ? currentList : DATA);
  });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) {
      const t = e.target.closest?.("[data-open]");
      if (t && t.tagName !== "BUTTON" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openLightbox(t.dataset.open, DATA);
      }
      return;
    }
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowRight") show(lbIndex + 1);
    else if (e.key === "ArrowLeft") show(lbIndex - 1);
    else if (e.key === "+" || e.key === "=") zoom(1.25);
    else if (e.key === "-") zoom(0.8);
    else if (e.key === "Tab") {
      // keep focus inside the dialog
      const f = [...lb.querySelectorAll("button, a[href]")];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });

  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", () => show(lbIndex - 1));
  $("#lbNext").addEventListener("click", () => show(lbIndex + 1));
  $("#lbZoomIn").addEventListener("click", () => zoom(1.25));
  $("#lbZoomOut").addEventListener("click", () => zoom(0.8));
  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target === lbStage) closeLightbox();
  });
  lbStage.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoom(e.deltaY < 0 ? 1.15 : 0.87);
    },
    { passive: false }
  );

  // click image to toggle zoom, drag to pan, swipe to navigate
  let drag = null;
  lbImg.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false };
    lbImg.setPointerCapture(e.pointerId);
  });
  lbImg.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (view.scale > 1 && drag.moved) {
      lbStage.classList.add("is-dragging");
      view.x = drag.vx + dx;
      view.y = drag.vy + dy;
      applyView();
    }
  });
  lbImg.addEventListener("pointerup", (e) => {
    if (!drag) return;
    lbStage.classList.remove("is-dragging");
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      view.scale > 1 ? resetView() : zoom(2);
    } else if (view.scale === 1 && Math.abs(dx) > 60) {
      show(lbIndex + (dx < 0 ? 1 : -1));
    }
    drag = null;
  });

  /* ---------------- contact form ---------------- */
  const form = $("#contactForm");
  const note = $("#formNote");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const message = form.message.value.trim();
    form.name.classList.toggle("is-invalid", !name);
    form.message.classList.toggle("is-invalid", !message);
    if (!name || !message) {
      note.textContent = "Nama dan pesan wajib diisi.";
      note.classList.add("is-error");
      return;
    }
    note.classList.remove("is-error");
    note.textContent = "Membuka aplikasi email…";
    const subject = form.subject.value.trim() || `Pesan dari ${name}`;
    const body = `${message}\n\n— ${name}`;
    window.location.href = `mailto:abrorpra@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  // stat counters and the terminal start when they scroll into view
  const startOnView = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        if (en.target.id === "stats") !reduceMotion && en.target.querySelectorAll("[data-count]").forEach(countUp);
        else runTerminal();
        startOnView.unobserve(en.target);
      }),
    { threshold: 0.15 }
  );
  startOnView.observe($("#stats"));
  startOnView.observe(term);

  // last on purpose: if anything above throws, .no-js keeps every section visible
  document.documentElement.classList.remove("no-js");
})();
