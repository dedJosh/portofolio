(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const T = window.THESIS || { steps: [], results: {} };
  const J = window.JOURNAL || [];
  const TAGS = window.JOURNAL_TAGS || {};
  const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function fmtDate(d) {
    if (!d) return "";
    const [y, m, day] = d.split("-").map(Number);
    return day ? `${day} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${y}`;
  }

  /* ---------- last updated ---------- */
  const dates = [T.updated, ...J.map((e) => e.date)].filter(Boolean).sort();
  if (dates.length) $("#updated").textContent = `Catatan kerja · diperbarui ${fmtDate(dates[dates.length - 1])}`;

  /* ---------- thesis steps ---------- */
  const STATUS = { done: "Selesai", doing: "Sedang dikerjakan", todo: "Belum" };
  const done = T.steps.filter((s) => s.status === "done").length;
  $("#stepCount").textContent = `${done}/${T.steps.length} selesai`;
  $("#steps").innerHTML = T.steps
    .map(
      (s, i) => `
      <li class="step step--${s.status}">
        <span class="step__mark" aria-hidden="true">${
          s.status === "done" ? '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10" /></svg>' : String(i + 1).padStart(2, "0")
        }</span>
        <div class="step__body">
          <strong>${esc(s.title)}</strong>
          ${s.note ? `<small>${esc(s.note)}</small>` : ""}
        </div>
        <span class="step__status mono">${STATUS[s.status] || ""}</span>
      </li>`
    )
    .join("");

  /* ---------- metrics ---------- */
  const R = T.results || {};
  const val = (v, unit) => (v === null || v === undefined ? '<span class="metrics__empty">—</span>' : `${v}${unit}`);
  const rows = [
    ["Detection rate", "dr", "%", "Episode serangan yang memicu alert"],
    ["False positive rate", "fpr", "%", "Aktivitas SSH sah yang salah dianggap serangan"],
    ["Latensi deteksi", "latency", " dtk", "Jeda dari serangan dijalankan sampai alert muncul"],
  ];
  $("#metrics").innerHTML = rows
    .map(
      ([label, key, unit, hint]) => `
      <tr>
        <th scope="row"><strong>${label}</strong><small>${hint}</small></th>
        <td>${val(R.a?.[key], unit)}</td>
        <td>${val(R.b?.[key], unit)}</td>
      </tr>`
    )
    .join("");
  const anyResult = ["a", "b"].some((k) => R[k] && Object.values(R[k]).some((v) => v !== null && v !== undefined));
  if (anyResult) $("#resultsNote").textContent = "Hasil eksperimen";

  /* ---------- journal ---------- */
  const entries = [...J].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const used = [...new Set(entries.flatMap((e) => e.tags || []))];
  let active = "all";
  const filters = $("#tagFilters");
  filters.innerHTML = [["all", "Semua", entries.length], ...used.map((t) => [t, TAGS[t] || t, entries.filter((e) => (e.tags || []).includes(t)).length])]
    .map(([k, label, n]) => `<button class="filter" role="tab" type="button" data-tag="${k}" aria-selected="${k === "all"}">${esc(label)}<small>${n}</small></button>`)
    .join("");

  function renderEntries() {
    const list = entries.filter((e) => active === "all" || (e.tags || []).includes(active));
    $("#entries").innerHTML = list
      .map(
        (e) => `
        <li class="entry">
          <time class="entry__date mono" datetime="${esc(e.date || "")}">${fmtDate(e.date)}</time>
          <div class="entry__body">
            <h3>${esc(e.title)}</h3>
            ${String(e.body || "")
              .split(/\n\s*\n/)
              .map((p) => `<p>${esc(p.trim())}</p>`)
              .join("")}
            <div class="entry__foot">
              ${(e.tags || []).map((t) => `<span class="chip">${esc(TAGS[t] || t)}</span>`).join("")}
              ${e.link ? `<a class="link" href="${esc(e.link)}" target="_blank" rel="noopener noreferrer">Tautan <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg></a>` : ""}
            </div>
          </div>
        </li>`
      )
      .join("");
    $("#entriesEmpty").hidden = list.length > 0;
  }
  filters.addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    active = b.dataset.tag;
    filters.querySelectorAll(".filter").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    renderEntries();
  });
  renderEntries();

  // last on purpose: if anything above throws, .no-js keeps every section visible
  document.documentElement.classList.remove("no-js");
})();
