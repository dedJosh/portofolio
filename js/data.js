/*
  Daftar sertifikat & apresiasi.
  Untuk menambah item baru:
    1. Taruh gambar di folder img/ (dan thumbnail .webp di img/thumb/ jika ada).
    2. Tambahkan satu baris di bawah.
  cat: "pemda" | "lembaga" | "kampus" | "internasional"
  date: "YYYY-MM-DD", "YYYY-MM", atau null jika tidak diketahui.
*/
window.ACHIEVEMENTS = [
  { file: "2.jpg", title: "Kabupaten Cilacap", cat: "pemda", date: "2025-09-10" },
  { file: "3.jpg", title: "Kabupaten Kotawaringin Timur", cat: "pemda", date: "2025-08-21" },
  { file: "4.jpg", title: "Kabupaten Pati", cat: "pemda", date: "2025-08-21" },
  { file: "6.jpg", title: "Kabupaten Blora", cat: "pemda", date: "2025-08-21" },
  { file: "1.jpg", title: "Provinsi Kalimantan Tengah", cat: "pemda", date: "2025-08" },
  { file: "5.jpg", title: "Kota Banda Aceh", cat: "pemda", date: null },
  { file: "27-6-Juni.jpg", title: "Kota Bekasi", cat: "pemda", date: "2025-06-06" },
  { file: "26-4-Juni.jpg", title: "PT Nindya Karya", cat: "lembaga", date: "2025-06-04" },
  { file: "25-3-Juni.jpg", title: "Kota Cimahi", cat: "pemda", date: "2025-06-03" },
  { file: "24-28Mei.jpg", title: "Kabupaten Purbalingga", cat: "pemda", date: "2025-05-28" },
  { file: "23-22-Mei.jpg", title: "Universitas Airlangga", cat: "kampus", date: "2025-05-22" },
  { file: "22-15-Mei.jpg", title: "Kabupaten Tulungagung", cat: "pemda", date: "2025-05-15" },
  { file: "21-14-Mei.jpg", title: "Institut Teknologi Sepuluh Nopember", cat: "kampus", date: "2025-05-14" },
  { file: "20-14-Mei.jpg", title: "Universitas Jenderal Achmad Yani Yogyakarta", cat: "kampus", date: "2025-05-14" },
  { file: "19-24-April.png", title: "Universitas Alma Ata Yogyakarta", cat: "kampus", date: "2025-04-24" },
  {
    file: "18-17-Apr.jpg",
    title: "NASA",
    full: "National Aeronautics and Space Administration",
    note: "Letter of appreciation, NASA Vulnerability Disclosure Policy",
    cat: "internasional",
    date: "2025-04-17",
  },
  { file: "17-15-Apr.jpg", title: "Komisi Penyiaran Indonesia", cat: "lembaga", date: "2025-04-15" },
  { file: "17-15-Apr1.jpg", title: "Komisi Penyiaran Indonesia", cat: "lembaga", date: "2025-04-15" },
  { file: "16-11-Apr.jpg", title: "Komisi Pemberantasan Korupsi", cat: "lembaga", date: "2025-04-11" },
  { file: "15-19-Mar.jpg", title: "Kota Kediri", cat: "pemda", date: "2025-03-19" },
  { file: "14-19-Mar.jpg", title: "Kota Magelang", cat: "pemda", date: "2025-03-19" },
  { file: "13-12-Mar.jpg", title: "Kabupaten Bangkalan", cat: "pemda", date: "2025-03-12" },
  { file: "12-12-Mar.jpg", title: "Universitas Al-Azhar", cat: "kampus", date: "2025-03-12" },
  { file: "11-11-Maret.jpg", title: "Kabupaten Bantul", cat: "pemda", date: "2025-03-11" },
  { file: "10-10-Mar.jpg", title: "Kabupaten Lebak", cat: "pemda", date: "2025-03-10" },
  { file: "9-3-Mar.jpg", title: "Kota Pekalongan", cat: "pemda", date: "2025-03-03" },
  { file: "7-28-Feb.jpg", title: "Kabupaten Gunungkidul", cat: "pemda", date: "2025-02-28" },
  { file: "3-24-Feb.jpg", title: "Kabupaten Banyuwangi", cat: "pemda", date: "2025-02-24" },
  { file: "5-24-Feb.jpg", title: "Provinsi Sulawesi Tengah", cat: "pemda", date: "2025-02-24" },
  { file: "6-24-Feb.jpg", title: "Provinsi Aceh", cat: "pemda", date: "2025-02-24" },
  { file: "8-24-Feb.jpeg", title: "Kabupaten Sukoharjo", cat: "pemda", date: "2025-02-24" },
  {
    file: "4-21-Feb.jpg",
    title: "World Health Organization",
    note: "Hall of Fame, Information Disclosure on afro.who.int",
    cat: "internasional",
    hof: true,
    link: "https://www.who.int/about/cybersecurity/vulnerability-hall-of-fame/ethical-hacker-list",
    date: "2025-02-21",
  },
  { file: "1-12-Feb.jpg", title: "Provinsi D.I. Yogyakarta", cat: "pemda", date: "2025-02-12" },
  { file: "2-12-Feb.jpg", title: "Kabupaten Kulon Progo", cat: "pemda", date: "2025-02-12" },
];

window.CATEGORIES = {
  all: "Semua",
  pemda: "Pemerintah Daerah",
  lembaga: "Lembaga & BUMN",
  kampus: "Perguruan Tinggi",
  internasional: "Internasional",
};
