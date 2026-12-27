/* Arsip jualan lama di IndexedDB, karena localStorage hanya muat ±5 juta huruf (±10.700 jualan).
   Catatan utama menyimpan jualan terbaru + penunjuk "arsip". Saat dibuka keduanya digabung lagi, jadi variabel `sales` selalu lengkap.
   Arsip selalu ditulis sebagai kumpulan (set) baru yang utuh, dibaca ulang, baru penunjuknya diganti. Mati di tengah = kumpulan lama tetap dipakai. */
window.nekoArsip = (() => {
  // Rilis A: hanya bisa membaca arsip. Rilis B: ganti menjadi true, jualan lama mulai dipindah.
  const PINDAH = false;
  const UTAMA = 'neko-pos-demo-v2', LAMA = 'neko-pos-lama', BUANG = 'neko-arsip-buang';
  const PENUH = 2.5e6, SISA = 3e5, MIN = 2e5, PEKAN = 7 * 864e5; // huruf, kecuali PEKAN
  let meta = null, peta = new Map(), hilang = false, sibuk = false;

  // Penunjuk ada di awal teks. Tanda kutip di nama barang tersimpan sebagai \" jadi tidak bisa menyerupainya.
  const penunjuk = raw => {
    const m = /^\{"arsip":(\{[^{}]*\})/.exec(raw || '');
    try { return m ? JSON.parse(m[1]) : null; } catch (e) { return { v: 1, set: '', potong: -1, huruf: 0, jumlah: 0 }; } // rusak = dianggap hilang, bukan layar kosong
  };
  const buka = () => new Promise((ok, no) => {
    setTimeout(() => no(new Error('terlalu lama')), 15000);
    const q = indexedDB.open('neko-arsip', 1);
    q.onupgradeneeded = () => { q.result.createObjectStore('isi'); q.result.createObjectStore('sampah'); };
    q.onsuccess = () => ok(q.result);
    q.onerror = () => no(q.error);
  });
  // Semua kerja IndexedDB lewat sini: satu transaksi, sambungan ditutup, dan tidak pernah menunggu selamanya.
  const kerja = async (mode, fn, ms = 60000) => {
    const db = await buka();
    let timer;
    try {
      return await new Promise((ok, no) => {
        const tx = db.transaction(['isi', 'sampah'], mode, { durability: 'strict' });
        let hasil;
        tx.oncomplete = () => ok(hasil && hasil.result !== undefined ? hasil.result : undefined);
        tx.onabort = tx.onerror = () => no(tx.error || new Error('batal'));
        timer = setTimeout(() => { try { tx.abort(); } catch (e) { /* sudah selesai */ } no(new Error('terlalu lama')); }, ms);
        hasil = fn(tx.objectStore('isi'), tx.objectStore('sampah'));
      });
    } finally { clearTimeout(timer); db.close(); }
  };
  const milik = set => IDBKeyRange.bound([set, 0], [set, Infinity]);
  // Isi satu kumpulan sebagai Map id -> teks jualan. Kurang satu huruf saja dianggap hilang (null).
  async function ambil(m) {
    try {
      const potong = await kerja('readonly', isi => isi.getAll(milik(m.set)));
      if (potong.length !== m.potong || potong.reduce((a, t) => a + t.length, 0) !== m.huruf) return null;
      const p = new Map(potong.flatMap(t => JSON.parse(t)).map(s => [s.id, JSON.stringify(s)]));
      return p.size === m.jumlah ? p : null;
    } catch (e) { return null; }
  }
  // Menulis jualan lama sebagai kumpulan baru. Yang terbaru tetap di catatan utama. null = tidak ada yang perlu atau bisa dipindah.
  async function siapkan(list, tetap = () => false, sudah = peta) {
    const kali = new Map(), arsip = new Map();
    list.forEach(s => kali.set(s.id, (kali.get(s.id) || 0) + 1));
    let huruf = 0, baru = 0;
    list.forEach((s, i) => {
      const t = JSON.stringify(s);
      huruf += t.length;
      if (huruf <= SISA || !s.id || kali.get(s.id) > 1 || tetap(s, i)) return;
      arsip.set(s.id, t);
      if (sudah.get(s.id) !== t) baru += t.length; // baru, atau berubah sejak diarsipkan
    });
    if (baru < MIN) return null;
    const teks = [...arsip.values()], potong = [];
    for (let i = 0; i < teks.length; i += 500) potong.push('[' + teks.slice(i, i + 500).join(',') + ']');
    const m = { v: 1, set: Date.now() + '-' + Math.random().toString(36).slice(2, 8), potong: potong.length, huruf: potong.reduce((a, t) => a + t.length, 0), jumlah: arsip.size };
    try {
      await kerja('readwrite', isi => { potong.forEach((t, i) => isi.put(t, [m.set, i])); });
      const cek = await kerja('readonly', isi => isi.getAll(milik(m.set)));
      if (cek.length !== potong.length || cek.some((t, i) => t !== potong[i])) return null;
    } catch (e) { return null; }
    return { meta: m, peta: arsip };
  }
  // Catatan utama + arsip = catatan lengkap seperti sebelum dipindah. Jualan lama yang pernah diubah ada di catatan utama dan yang itu yang dipakai.
  function lengkap(d, p = peta) {
    const { arsip, ...isi } = d;
    if (!arsip) return isi;
    const utama = Array.isArray(d.sales) ? d.sales : [], ubah = new Map(utama.filter(s => p.has(s.id)).map(s => [s.id, s]));
    return { ...isi, sales: [...utama.filter(s => !p.has(s.id)), ...JSON.parse('[' + [...p.values()].join(',') + ']').map(s => ubah.get(s.id) || s)] };
  }
  // Kebalikannya, untuk ditulis ke catatan utama.
  const ringkas = d => meta ? { arsip: meta, ...d, sales: d.sales.filter(s => { const t = peta.get(s.id); return t === undefined || t !== JSON.stringify(s); }) } : d;
  // Kumpulan yang tidak ditunjuk catatan utama atau salinan sebelum pemulihan. Dihapus setelah seminggu (tab lain mungkin masih memakainya), atau langsung saat ganti akun.
  // BUANG = catatan diganti akun lain: arsip akun lama dihapus saat aplikasi dibuka lagi, diulang sampai berhasil.
  async function bersih(langsung = !!localStorage.getItem(BUANG)) {
    // Penghapusan langsung hanya untuk kumpulan dari sebelum aplikasi dibuka: yang lebih baru mungkin sedang ditulis. Sisanya saat dibuka lagi.
    const tua = s => parseInt(s) < performance.timeOrigin;
    if (langsung) try { localStorage.setItem(BUANG, '1'); } catch (e) { /* penuh: dihapus lewat batas seminggu */ }
    const pakai = [UTAMA, LAMA].map(k => penunjuk(localStorage.getItem(k))?.set);
    try {
      const kunci = await kerja('readonly', isi => isi.getAllKeys()), sampah = [...new Set(kunci.map(k => k[0]))].filter(s => !pakai.includes(s));
      const sejak = new Map(await Promise.all(sampah.map(async s => [s, await kerja('readonly', (isi, sm) => sm.get(s))])));
      if (sampah.length) await kerja('readwrite', (isi, sm) => {
        sampah.forEach(s => {
          if (langsung && tua(s) || Date.now() - sejak.get(s) > PEKAN) { isi.delete(milik(s)); sm.delete(s); } else if (!sejak.get(s)) sm.put(Date.now(), s);
        });
      });
      if (langsung && sampah.every(tua)) localStorage.removeItem(BUANG);
    } catch (e) { /* dicoba lagi saat aplikasi dibuka berikutnya */ }
  }
  async function pindah() {
    if (!PINDAH || sibuk || hilang) return;
    sibuk = true;
    try {
      // HP kasir: jualan yang belum terkirim tetap di catatan utama, paling banyak 3.000 terbaru supaya tetap muat. Yang lebih lama tetap terkirim dari arsip.
      const kasir = !!settingsData.paired, mulai = sales, baru = await siapkan(sales, (s, i) => kasir && i < 3000 && !s.sent);
      if (!baru || mulai.length && !sales.includes(mulai[mulai.length - 1])) return; // akun diganti selama menulis
      const lama = { meta, peta };
      ({ meta, peta } = baru);
      saveNekoData();
      if (window.nekoSaveFailed) ({ meta, peta } = lama);
    } finally { sibuk = false; }
    bersih();
  }
  // Catatan pengganti (file atau server) yang terlalu besar untuk catatan utama.
  async function untukGanti(d) {
    const { arsip, ...isi } = d;
    if (!PINDAH || JSON.stringify(isi).length < PENUH) return isi;
    const b = await siapkan(isi.sales || [], undefined, new Map());
    return b ? { arsip: b.meta, ...isi, sales: isi.sales.filter(s => !b.peta.has(s.id)) } : isi;
  }
  const lepas = () => { meta = null; peta = new Map(); hilang = false; };

  const muat = () => ['app.js', 'enhancements.js', 'pwa-license.js', 'simple.js'].map(src => {
    const s = document.createElement('script');
    s.src = src; s.async = false;
    document.body.appendChild(s);
    return s;
  }).pop();
  meta = penunjuk(localStorage.getItem(UTAMA));
  if (!meta) muat();
  else {
    // Layar awal ditutup sampai arsip terbaca, supaya pemilik tidak sempat melihat layar daftar.
    const tutup = document.createElement('div');
    tutup.className = 'nk-buka'; tutup.textContent = 'Membuka catatan…';
    document.body.appendChild(tutup);
    // IndexedDB macet: toko tetap dibuka setelah 20 detik, jualan lama ditandai tidak terbaca.
    Promise.race([ambil(meta), new Promise(ok => setTimeout(ok, 20000))]).then(p => {
      if (p) peta = p; else hilang = true;
      const akhir = muat();
      akhir.onload = akhir.onerror = () => tutup.remove();
    });
  }
  return {
    ambil, lengkap, ringkas, bersih, pindah, untukGanti, lepas,
    get hilang() { return hilang; }, get meta() { return meta; },
    perlu: raw => PINDAH && !sibuk && !hilang && raw.length > PENUH
  };
})();
