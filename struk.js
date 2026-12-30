// Cetak struk langsung ke printer Bluetooth. Hanya membaca jualan, tidak pernah menyimpan atau mengubahnya.
// window.nekoPrinter hanya ada di aplikasi Android (bridge.js). Tanpa itu, layar cetak yang lama dipakai.
(function () {
  const KUNCI = 'neko-printer'; // {nama, alamat, lebar, potong, kop, tokoAlamat, tokoTelp}: di luar data toko, jadi tidak ikut cadangan atau HP lain
  const HURUF = { 58: 32, 80: 48 };
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  // Printer hanya mengenal huruf ASCII. Kode kendali juga dibuang, supaya nama barang tidak bisa jadi perintah printer.
  const ascii = v => String(v ?? '')
    .replace(/[‘’‚′`´]/g, "'").replace(/[“”„″«»]/g, '"').replace(/[‐-―−•·●]/g, '-').replace(/[×✕✖]/g, 'x')
    .replace(/(\d)([¼½¾])/g, '$1 $2').normalize('NFKD').replace(/⁄/g, '/')
    .replace(/[\s\x00-\x1f\x7f]+/g, ' ').replace(/[^\x20-\x7e]/g, '').replace(/ {2,}/g, ' ').trim();
  const uang = n => ascii(rupiah(n)).replace('Rp ', 'Rp');

  function bungkus(teks, n) {
    const hasil = [];
    let baris = '';
    for (let kata of teks.split(' ')) {
      if (baris && baris.length + 1 + kata.length <= n) { baris += ' ' + kata; continue; }
      if (baris) hasil.push(baris);
      while (kata.length > n) { hasil.push(kata.slice(0, n)); kata = kata.slice(n); }
      baris = kata;
    }
    if (baris) hasil.push(baris);
    return hasil;
  }
  const tengah = (teks, n) => bungkus(teks, n).map(b => ' '.repeat(Math.floor((n - b.length) / 2)) + b);
  // Kiri dan kanan satu baris. Kalau tidak muat, tulisan kiri pindah baris dan angkanya tetap utuh di kanan.
  function duaSisi(kiri, kanan, n) {
    const baris = bungkus(kiri, n), akhir = baris.pop() || '';
    if (akhir.length + 1 + kanan.length <= n) return [...baris, akhir + kanan.padStart(n - akhir.length)];
    return [...baris, akhir, kanan.padStart(n)];
  }
  function tanggal(v) {
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}),? (\d{1,2})[.:](\d{2})/.exec(ascii(v));
    return m && BULAN[m[2] - 1] ? `${+m[1]} ${BULAN[m[2] - 1]} ${m[3]}, ${m[4].padStart(2, '0')}.${m[5]}` : ascii(v);
  }
  // Nota pendek seperti contoh: akhiran nomor jualan. Bon lama tanpa akhiran memakai 4 angka terakhirnya, jualan tanpa akhiran ditulis angkanya, nomor lain utuh.
  const nota = id => ascii(id).replace(/^BILL-RK2161-\d{9}(?=\d{4}$)/, '').replace(/^(SAL|BILL)-RK2161-/, '').replace(/^(SRV-)?\d{13}-(?=.)/, '');
  // Hanya untuk tampilan. Nomor lengkapnya tetap yang disimpan, dikirim, dan dicari.
  window.nekoNota = id => 'Nota #' + nota(id);
  window.nekoNotaTeks = teks => String(teks ?? '').replace(/\b(?:SAL|BILL|SRV)-[\w-]+/g, window.nekoNota).replace(/Rp (?=\d)/g, 'Rp\u00a0');

  // Hasil: [{t, tebal, besar}]. besar 1 = tinggi 2x, 2 = tinggi dan lebar 2x (muat setengah huruf).
  // toko: {brand, address, phone}; s.cashier, s.buyer, dan s.dibayar (kasbon) sudah dilengkapi pemanggilnya.
  function buatStruk(s, toko, lebar) {
    const n = HURUF[lebar] || 32, out = [];
    const tulis = (baris, gaya) => baris.forEach(t => out.push({ t, ...gaya }));
    const garis = () => tulis(['-'.repeat(n)]);
    const isi = (nama, nilai) => bungkus(ascii(nilai) || '-', n - 10).forEach((b, i) => tulis([(i ? '' : nama).padEnd(8) + (i ? '  ' : ': ') + b]));
    tulis(tengah(ascii(toko.brand) || 'NEKO POS', n), { tebal: true, besar: 1 });
    tulis(tengah(ascii(toko.address), n));
    if (ascii(toko.phone)) tulis(tengah('Telp ' + ascii(toko.phone), n));
    garis();
    if (s.queue) {
      tulis(tengah('NOMOR ANTREAN', n), { tebal: true });
      tulis(tengah(ascii(s.queue), n / 2), { tebal: true, besar: 2 });
      garis();
    }
    isi('Nota', nota(s.id));
    isi('Tanggal', tanggal(s.date));
    isi('Kasir', s.cashier);
    isi('Pembeli', s.buyer || s.member || 'Umum');
    garis();
    (s.items || []).forEach(x => {
      tulis(bungkus(ascii(x[0]) || 'Barang', n), { tebal: true });
      tulis(bungkus(ascii(x[3]), n - 2).map(b => '  ' + b)); // catatan barang, misalnya "Less sugar"
      tulis(duaSisi(`${ascii(jml(x[1]))} x ${uang(Math.round((x[2] || 0) / (x[1] || 1)))}`, uang(x[2]), n));
    });
    garis();
    const baris = (nama, nilai, gaya) => tulis(duaSisi(ascii(nama) || '-', nilai, n), gaya);
    baris('Subtotal', uang(s.subtotal ?? s.total));
    barisStruk(s).forEach(([nama, nilai]) => baris(nama, ascii(nilai).replace('Rp ', 'Rp')));
    baris('TOTAL', uang(s.total), { tebal: true });
    if (s.payment === 'Kasbon') baris('Dibayar', uang(s.dibayar || 0));
    else if (s.status !== 'Belum Lunas') {
      (s.split || [[s.payment, s.paid ?? s.total]]).forEach(([cara, nilai]) => baris(cara, uang(nilai)));
      baris('Kembalian', uang(s.change || 0));
    }
    if (s.status !== 'Lunas') {
      garis();
      tulis(tengah({ Void: 'DIBATALKAN', Kasbon: 'KASBON - BELUM LUNAS' }[s.status] || ascii(s.status || 'Belum Lunas').toUpperCase(), n), { tebal: true });
    }
    garis();
    tulis([...tengah('Terima kasih atas', n), ...tengah('kunjungan Anda', n)]);
    return out;
  }
  // Belum pernah diatur: 80 mm dipotong, 58 mm tidak (printernya jarang punya pisau).
  const potong = p => p.potong ?? p.lebar === 80;
  // ESC @ = mulai bersih, ESC E = tebal, GS ! = ukuran, ESC d = majukan kertas sampai baris terakhir melewati pisau, GS V 1 = potong sebagian.
  const perintah = (baris, p) => '\x1b@' + baris.map(b => `\x1bE${b.tebal ? '\x01' : '\x00'}\x1d!${['\x00', '\x01', '\x11'][b.besar || 0]}${b.t}\n`).join('') + '\x1bE\x00\x1d!\x00' + (potong(p) ? '\x1bd\x05\x1dV\x01' : '\x1bd\x04');
  const tesStruk = p => {
    const n = HURUF[p.lebar] || 32;
    return [...tengah('TES CETAK', n).map(t => ({ t, tebal: true, besar: 1 })),
      ...[...tengah(ascii(p.nama), n), ...tengah(`${p.lebar} mm, ${n} huruf`, n), '-'.repeat(n), '1234567890'.repeat(5).slice(0, n),
        ...bungkus('Nama barang yang panjang pindah baris, tidak terpotong.', n)].map(t => ({ t })),
      ...duaSisi('TOTAL', 'Rp1.234.567', n).map(t => ({ t, tebal: true })), { t: '-'.repeat(n) }, ...tengah('Bukan transaksi', n).map(t => ({ t }))];
  };

  const pilihan = () => { try { const p = JSON.parse(localStorage.getItem(KUNCI)); return p?.alamat ? p : null; } catch (e) { return null; } };
  const TOLONG = {
    tidakAda: 'HP ini tidak punya Bluetooth.',
    mati: 'Bluetooth HP belum menyala. Nyalakan Bluetooth, lalu coba lagi.',
    izin: 'NEKO POS belum diizinkan memakai Bluetooth. Buka menu Printer Struk, lalu pilih Izinkan.',
    izinBlokir: 'Izin Bluetooth ditolak. Buka Pengaturan HP → Aplikasi → NEKO → Izin → Perangkat di sekitar → Izinkan, lalu kembali ke sini.',
    lepas: 'Printer ini tidak ada lagi di daftar Bluetooth HP. Sambungkan lagi di Pengaturan Bluetooth HP, lalu pilih printernya di menu Printer Struk.',
    sambung: 'Printer tidak terhubung. Cek printernya menyala, dekat dengan HP, dan tidak sedang dipakai HP lain. Struk belum dikirim.',
    putus: 'Sambungan ke printer terputus. Struknya mungkin sudah tercetak sebagian, jadi lihat kertasnya dulu sebelum mencetak lagi.',
    usbTidakAda: 'HP ini tidak mendukung printer USB (OTG). Pakai printer Bluetooth.',
    usbIzin: 'NEKO POS belum diizinkan memakai printer USB ini. Coba lagi, lalu pilih Oke atau Izinkan saat HP bertanya. Struk belum dikirim.',
    usbLepas: 'Printer USB tidak ditemukan. Cek kabelnya terpasang dan printernya menyala. Struk belum dikirim.',
    usbSambung: 'Printer USB tidak bisa dipakai. Cabut kabelnya, pasang lagi, lalu coba lagi. Struk belum dikirim.',
    sibuk: 'Printer masih mengerjakan struk sebelumnya. Tunggu sebentar.',
    gagal: 'Struk gagal dikirim ke printer. Lihat kertasnya dulu sebelum mencetak lagi.'
  };
  // Alamat dan telepon di struk. HP kasir tidak menerimanya dari pemilik, jadi diketik di HP itu.
  const kop = p => p.kop ?? (!hpKasir() || !!(settingsData.profile.address || settingsData.profile.phone));
  const toko = p => {
    const t = settingsData.profile;
    if (!kop(p)) return { brand: t.brand };
    return hpKasir() ? { brand: t.brand, address: p.tokoAlamat ?? t.address, phone: p.tokoTelp ?? t.phone } : t;
  };
  let sibuk = false;
  // Satu ketukan = satu kiriman. Yang gagal tidak pernah dikirim ulang sendiri.
  async function kirim(p, baris) {
    if (sibuk) { notify(TOLONG.sibuk); return; }
    sibuk = true;
    notify(`Mengirim ke ${p.nama}…`);
    let kode;
    try { kode = await window.nekoPrinter.cetak(p.alamat, btoa(perintah(baris, p))); } catch (e) { kode = 'gagal'; }
    setTimeout(() => { sibuk = false; }, 1500);
    if (kode === 'ok') { notify(`Struk dikirim ke ${p.nama}.`); return; }
    const pesan = TOLONG[kode] || TOLONG.gagal;
    // Kasir bisa sudah mengisi jendela lain selama menunggu: isiannya tidak boleh tertimpa.
    if (document.getElementById('modal').classList.contains('open')) { notify(pesan); return; }
    openThemedModal('Cek printer', `<div class="themed-form"><p>${pesan}</p><p class="sb-muted">Catatan jualan tidak berubah.</p>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal();if(activeModule!=='Printer Struk')showWorkspace('Printer Struk')">Printer Struk</button><button type="button" class="gradient-button" onclick="closeModal()">Mengerti</button></div></div>`);
  }
  // true = sudah ditangani printer Bluetooth, false = pakai layar cetak yang lama.
  window.nekoCetakStruk = sale => {
    const p = window.nekoPrinter && pilihan();
    if (!p) return false;
    const bon = openBills.find(b => b.id === sale.id);
    kirim(p, buatStruk({
      ...sale,
      cashier: sale.cashier || (bon && currentUserName()) || settingsData.profile.owner || 'Admin',
      buyer: sale.buyer || (bon && (billBuyer(bon) || bon.label)),
      dibayar: receivables.find(r => r.note === 'Kasbon ' + sale.id)?.paid
    }, toko(p), p.lebar));
    return true;
  };

  // ----- Halaman Printer Struk -----
  window.nekoHalamanPrinter = async draf => {
    const simpan = pilihan(), p = { ...(draf || simpan || { lebar: 58 }) }, esc = escapeRoleHtml;
    const jenisUsb = x => !!x?.alamat?.startsWith('usb:'), usb = draf?.usb ?? jenisUsb(simpan);
    delete p.usb; // hanya tab yang sedang dibuka, tidak disimpan
    content.innerHTML = `${panelTitle('Printer Struk', 'nekoHistoryBack()')}
      <div class="sb-sec">SAMBUNGAN</div>
      <div class="sb-seg pr-lebar" role="radiogroup" aria-label="Sambungan printer">${['Bluetooth', 'USB'].map((s, i) => `<button type="button" role="radio" data-usb="${i}" class="${usb === !!i ? 'on' : ''}" aria-checked="${usb === !!i}">${s}</button>`).join('')}</div>
      <div id="pr-daftar"><p class="sb-muted">Membaca daftar printer…</p></div>
      <div class="sb-sec">LEBAR KERTAS</div>
      <div class="sb-seg pr-lebar" role="radiogroup" aria-label="Lebar kertas">${[58, 80].map(l => `<button type="button" role="radio" data-lebar="${l}">${l} mm</button>`).join('')}</div>
      <div class="sb-feat"><p>Potong kertas otomatis<small>Hanya untuk printer yang punya pisau pemotong</small></p><button type="button" class="sb-sw" role="switch" id="pr-potong" aria-label="Potong kertas otomatis"></button></div>
      <div class="sb-feat"><p>Tampilkan alamat dan telepon toko<small>${hpKasir() ? 'Ditulis di bawah nama toko' : 'Diambil dari Profil toko'}</small></p><button type="button" class="sb-sw" role="switch" id="pr-kop" aria-label="Tampilkan alamat dan telepon toko"></button></div>
      ${hpKasir() ? `<div class="stock-form pr-kop" id="pr-isian"><label>Alamat toko<input id="pr-almt" maxlength="120" autocomplete="off" value="${esc(toko({ ...p, kop: true }).address || '')}"></label><label>Telepon toko<input id="pr-telp" type="tel" maxlength="20" autocomplete="off" value="${esc(toko({ ...p, kop: true }).phone || '')}"></label></div>` : ''}
      <div class="pr-tombol"><button type="button" class="gradient-button" id="pr-tes">Tes cetak</button><button type="button" class="pr-putih" id="pr-simpan">Simpan</button>
      ${simpan ? '<button type="button" class="pr-putih" id="pr-lepas">Tidak pakai</button>' : ''}</div>
      <p class="sb-muted">Pilihan ini hanya untuk HP ini. Tanpa printer pilihan, struk memakai layar cetak HP seperti biasa.</p>`;
    const kotak = document.getElementById('pr-daftar'), masih = () => kotak.isConnected;
    const sakelar = document.getElementById('pr-potong'), sakelarKop = document.getElementById('pr-kop'), isian = document.getElementById('pr-isian');
    const tandai = () => {
      sakelarKop.classList.toggle('on', kop(p)); sakelarKop.setAttribute('aria-checked', kop(p));
      if (isian) isian.hidden = !kop(p);
      sakelar.classList.toggle('on', potong(p)); sakelar.setAttribute('aria-checked', potong(p));
      content.querySelectorAll('[data-lebar]').forEach(b => { const on = +b.dataset.lebar === p.lebar; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      kotak.querySelectorAll('[data-alamat]').forEach(b => {
        const on = b.dataset.alamat === p.alamat;
        b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
        b.querySelector('b').textContent = on ? (simpan?.alamat === p.alamat ? '✓ Dipakai' : '✓ Dipilih') : '';
      });
    };
    content.querySelectorAll('[data-lebar]').forEach(b => b.onclick = () => { if (p.lebar !== +b.dataset.lebar) delete p.potong; p.lebar = +b.dataset.lebar; tandai(); }); // ganti lebar = kembali ke bawaan lebar itu
    sakelarKop.onclick = () => { p.kop = !kop(p); tandai(); };
    if (isian) [['pr-almt', 'tokoAlamat'], ['pr-telp', 'tokoTelp']].forEach(([id, k]) => { document.getElementById(id).oninput = e => { p[k] = e.target.value; }; });
    sakelar.onclick = () => { p.potong = !potong(p); tandai(); };
    content.querySelectorAll('[data-usb]').forEach(b => b.onclick = () => {
      const ke = b.dataset.usb === '1';
      if (ke === usb) return;
      // Printer dari sambungan lain tidak terlihat di daftar, jadi tidak boleh ikut tersimpan.
      const asal = simpan && jenisUsb(simpan) === ke ? simpan : {};
      window.nekoHalamanPrinter({ ...p, alamat: asal.alamat, nama: asal.nama, usb: ke });
    });
    const sudahPilih = () => p.alamat || (notify('Pilih printer dulu.'), false);
    document.getElementById('pr-tes').onclick = () => { if (sudahPilih()) kirim({ ...p }, tesStruk(p)); };
    document.getElementById('pr-simpan').onclick = () => {
      if (!sudahPilih()) return;
      try { localStorage.setItem(KUNCI, JSON.stringify(p)); } catch (e) { notify('Pilihan printer tidak tersimpan karena memori HP penuh.'); return; }
      notify(`Printer ${p.nama} disimpan.`); window.nekoHalamanPrinter();
    };
    const lepas = document.getElementById('pr-lepas');
    if (lepas) lepas.onclick = () => { localStorage.removeItem(KUNCI); notify('Printer dilepas. Struk memakai layar cetak HP.'); window.nekoHalamanPrinter(); };
    tandai();
    let r;
    try { r = await window.nekoPrinter.daftar(usb ? 'usb' : ''); } catch (e) { r = null; }
    if (!masih()) return;
    const daftar = r?.kode === 'ok' ? r.daftar : [];
    const pesan = r?.kode !== 'ok' ? TOLONG[r?.kode === 'izin' ? 'izinTanya' : r?.kode] || 'Daftar printer tidak terbaca. Coba lagi.'
      : daftar.length ? '' : usb ? 'Belum ada printer USB. Sambungkan printer ke HP dengan kabel OTG, nyalakan printernya, lalu tekan Muat ulang daftar.' : 'Belum ada printer yang tersambung ke HP ini. Nyalakan printer, buka Pengaturan Bluetooth HP, sambungkan printernya (PIN biasanya 0000 atau 1234), lalu kembali ke sini.';
    kotak.innerHTML = `${pesan ? `<div class="sb-note warn"><span class="sb-ic">${nekoIcon('alert')}</span><p>${pesan}</p></div>` : ''}
      <div role="radiogroup" aria-label="Printer">${daftar.map(d => `<button type="button" role="radio" class="pr-alat" data-alamat="${esc(d.alamat)}" data-nama="${esc(d.nama)}"><span>${esc(d.nama)}<small>${`${d.printer ? 'Printer' : 'Perangkat'} ${usb ? 'USB' : 'Bluetooth'}`}</small></span><b></b></button>`).join('')}</div>
      <button type="button" class="pr-putih" id="pr-ulang">Muat ulang daftar</button>`;
    kotak.querySelectorAll('[data-alamat]').forEach(b => b.onclick = async () => {
      p.alamat = b.dataset.alamat; p.nama = b.dataset.nama; tandai();
      if (!usb) return;
      let k;
      try { k = await window.nekoPrinter.izinUsb(p.alamat); } catch (e) { k = 'gagal'; }
      if (k !== 'ok' && masih()) notify(TOLONG[k] || TOLONG.usbSambung);
    });
    document.getElementById('pr-ulang').onclick = () => window.nekoHalamanPrinter({ ...p, usb }); // pilihan yang belum disimpan tetap ada
    tandai();
  };
  TOLONG.izinTanya = 'Izin Bluetooth belum diberikan. Tekan Muat ulang daftar, lalu pilih Izinkan.';

  window.nekoStruk = { toko, buatStruk, perintah, tesStruk, ascii };
})();
