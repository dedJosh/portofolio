/*
  Data untuk laman jurnal.html — cukup edit file ini.

  ── Menambah catatan jurnal ─────────────────────────────────────────
  Tambahkan objek baru di paling atas daftar JOURNAL:
    {
      date: "2026-12-01",            // "YYYY-MM-DD" atau "YYYY-MM"
      title: "Judul singkat",
      tags: ["skripsi"],             // skripsi | bughunting | belajar | lainnya
      body: "Apa yang dikerjakan, temuan, kendala, rencana berikutnya.",
      link: "https://..."            // opsional
    },
  Paragraf baru: pisahkan dengan "\n\n" di dalam body.

  ── Memperbarui progres skripsi ─────────────────────────────────────
  Ubah status tiap tahap di THESIS.steps: "done" | "doing" | "todo".

  ── Mengisi hasil eksperimen ────────────────────────────────────────
  Isi angka di THESIS.results setelah eksperimen. Biarkan null jika belum ada.
    dr  = detection rate (%)   → TP / (TP + FN)
    fpr = false positive rate (%) → FP / (FP + TN)
    latency = latensi deteksi rata-rata (detik)
*/

window.THESIS = {
  updated: "2026-11-16",
  steps: [
    {
      title: "Proposal: BAB I dan II",
      note: "Latar belakang, rumusan masalah, batasan, landasan teori, dan tujuh penelitian terkait",
      status: "done",
    },
    {
      title: "BAB III: metodologi",
      note: "Tahapan penelitian, rancangan eksperimen, sumber data, dan jadwal",
      status: "todo",
    },
    {
      title: "Lab dan uji pendahuluan",
      note: "Server Ubuntu dengan OpenSSH 7.7p1, agen Wazuh, validasi versi, LogLevel, dan jejak log enumerasi",
      status: "todo",
    },
    {
      title: "Rancang rule kustom",
      note: "Korelasi nama pengguna tidak terdaftar dari satu IP; nilai frequency dan timeframe ditetapkan dari uji pendahuluan",
      status: "todo",
    },
    {
      title: "Eksperimen berpasangan",
      note: "Enumerasi cepat, enumerasi lambat, dan aktivitas SSH sah pada konfigurasi A dan B",
      status: "todo",
    },
    {
      title: "Ukur dan analisis",
      note: "Detection rate, false positive rate, latensi deteksi, serta penyebab deteksi yang gagal atau salah",
      status: "todo",
    },
    {
      title: "Rekomendasi untuk mitra, BAB IV dan V",
      note: "Rancangan pemantauan, prasyarat log, laporan perbandingan, dan paket rule kustom",
      status: "todo",
    },
    {
      title: "Sidang",
      note: "",
      status: "todo",
    },
  ],
  results: {
    a: { dr: null, fpr: null, latency: null }, // A · ruleset bawaan
    b: { dr: null, fpr: null, latency: null }, // B · bawaan + rule kustom
  },
};

window.JOURNAL = [
  {
    date: "2026-11-16",
    title: "Portofolio baru",
    tags: ["lainnya"],
    body: "Membangun ulang portofolio: galeri 34 apresiasi, peta perjalanan 2023, dan laman jurnal ini untuk mencatat progres skripsi.",
  },
  {
    date: "2026-11",
    title: "Proposal tugas akhir: BAB I dan II",
    tags: ["skripsi"],
    body:
      "Menyusun latar belakang, rumusan masalah, tujuan, dan batasan penelitian tentang deteksi SSH user enumeration dengan Wazuh.\n\n" +
      "Kajian literatur membandingkan tujuh penelitian terkait. Belum ada yang membandingkan langsung rule bawaan dan rule kustom Wazuh untuk enumerasi pengguna SSH, jadi di situlah posisi penelitian ini.",
  },
];

window.JOURNAL_TAGS = {
  skripsi: "Skripsi",
  bughunting: "Bug hunting",
  belajar: "Belajar",
  lainnya: "Lainnya",
};
