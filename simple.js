/* NEKO POS - Mode Simpel (v2.2, fitur khas per jenis usaha v2.3)
   4 tombol bawah (Beranda, Jual, Barang/Menu/Layanan, Catatan), Beranda ringkas, halaman Atur Fitur,
   titipan barang, kembalian besar, dan pengingat jualan. Mode Lengkap = tampilan NEKO POS sebelumnya. */
(function () {
  const esc = escapeRoleHtml;
  const ui = () => {
    settingsData.ui = settingsData.ui || {};
    settingsData.ui.features = { stockAlert: true, ...(settingsData.ui.features || {}) };
    return settingsData.ui;
  };
  // 3.3.0: Mode Lengkap dihapus. Satu tampilan; fitur tambahan dinyalakan lewat checklist Atur Fitur.
  const isSimple = () => true;
  // Fitur yang tidak termasuk paket aktif dianggap mati (featureLock ada di blok paket 3.3.0).
  const feat = key => !!ui().features[key] && !featureLock(key);
  // Fitur yang dibuka dari tombolnya sendiri tampil sebagai halaman sendiri. Kotak semua fitur hanya dari Atur Fitur → Operasional (semua = true).
  let opsSendiri = false;
  const JUDUL_OPS = { 'Khusus Toko': 'Resep & Bahan', 'Tutup Kasir & Ekspor': 'Tutup Kasir', 'Retur & Void': 'Retur & Batal', 'Hutang & Piutang': 'Hutang & Supplier', 'Scan Barcode Kamera': 'Scan Barcode', Bengkel: 'Work Order' };
  const openOps = (tab, semua) => { operationTab = tab; opsSendiri = !semua; showWorkspace('Operasional'); };

  // [kunci, nama, keterangan, ikon, buka]
  const FEATURES = [
    ['stockAlert', 'Peringatan stok habis', 'Diingatkan sebelum barang habis', 'box', null],
    ['expiry', 'Barang kedaluwarsa', 'Catat tanggal kedaluwarsa, diingatkan 3 hari sebelumnya', 'clock', () => openOps('Stok & Kedaluwarsa')],
    ['consign', 'Titipan barang', 'Kue/gorengan titipan tetangga: laku berapa, setor berapa', 'gift', () => showWorkspace('Titipan Barang')],
    ['barcode', 'Scan barcode', 'Pakai kamera HP', 'barcode', () => openOps('Scan Barcode Kamera')],
    ['closing', 'Tutup kasir & hitung uang laci', 'Cek selisih uang di laci saat tutup', 'wallet', () => openOps('Tutup Kasir & Ekspor')],
    ['promo', 'Diskon & member', 'Harga promo dan poin pelanggan', 'tag', () => showWorkspace('Member/Pelanggan')],
    ['staff', 'Karyawan & PIN kasir', 'Yang jaga warung pakai PIN sendiri', 'users', () => { showWorkspace('Pengaturan'); settingsDetail('Pegawai & Akses'); }],
    ['report', 'Laporan lengkap & Excel', 'Laporan per bulan, unduh file', 'chart', () => showWorkspace('Laporan')],
    ['kasbon', 'Kasbon & tagih WA', 'Catat utang pembeli, tagih lewat WhatsApp', 'book', () => showWorkspace('Kasbon')],
    ['grosir', 'Harga grosir', 'Beli banyak otomatis pakai harga grosir', 'tag', () => showWorkspace('Atur Harga')],
    ['ecer', 'Jual eceran / ketengan', 'Satu renceng atau bungkus bisa dijual per biji', 'layers', () => showWorkspace('Atur Harga')],
    ['timbang', 'Jual per kg / seharga', 'Ketik beratnya, atau "seharga Rp 5.000"', 'leaf', null],
    ['busuk', 'Catat barang busuk / rusak', 'Stok berkurang, ruginya tercatat', 'trash', () => busukForm()],
    ['bon', 'Bon meja / nama', 'Pesan berkali-kali, bayar sekali saat pulang', 'note', () => showWorkspace('Bon Terbuka')],
    ['hitung', 'Hitung cepat', 'Ketuk barang yang diambil, total langsung keluar', 'grid', () => showWorkspace('POS/Kasir')],
    ['malam', 'Tutup malam', 'Rekap, setor ke penitip, hitung uang laci', 'moon', () => showWorkspace('Tutup Malam')],
    ['opsi', 'Pilihan minuman & nama di cup', 'Ukuran, gula, es, tambahan, nomor antrean', 'cup', null],
    ['hpp', 'Modal per menu (resep)', 'Modal & untung per cup, bahan berkurang otomatis', 'percent', () => showWorkspace('Modal per Menu')],
    ['ojol', 'Harga ojol', 'GoFood / Grab / Shopee otomatis lebih mahal', 'globe', () => ojolForm()],
    ['jasa', 'Jual jasa', 'Pulsa, pasang aksesori, servis kecil: tanpa stok, harga bisa diubah saat jual', 'scissors', () => showWorkspace('Produk')],
    ['retur', 'Retur & batal jualan', 'Barang kembali ke stok, tercatat sebagai koreksi', 'note', () => openOps('Retur & Void')],
    ['supplier', 'Supplier & hutang', 'Daftar supplier dan utang belanja', 'book', () => openOps('Hutang & Piutang')],
    ['servis', 'Servis & tanda terima', 'Nota servis, status, DP, garansi, kabari lewat WA', 'settings', () => showWorkspace('Servis')],
    ['varian', 'Varian & paket barang', 'Ukuran/warna/rasa, dan bundel beberapa barang', 'layers', () => showWorkspace('Varian & Paket')],
    ['shift', 'Shift kasir', 'Buka/tutup shift per pegawai, hitung selisih kas', 'clock', () => openOps('Shift Kasir')],
    ['target', 'Target penjualan', 'Target bulanan dan pencapaiannya', 'trend', () => openOps('Target Penjualan')],
    ['cabang', 'Cabang / outlet', 'Kelola beberapa cabang toko', 'building', () => { showWorkspace('Pengaturan'); settingsDetail('Cabang Toko'); }],
  ];

  // Nama pendek supaya muat di kotak menu Beranda.
  const SHORT = { expiry: 'Kedaluwarsa', consign: 'Titipan', barcode: 'Atur barcode', closing: 'Tutup kasir', promo: 'Diskon & member', staff: 'Karyawan', kasbon: 'Kasbon', grosir: 'Harga grosir', ecer: 'Jual eceran', busuk: 'Barang busuk', bon: 'Bon meja', hpp: 'Modal menu', ojol: 'Harga ojol', jasa: 'Jual jasa', retur: 'Retur', supplier: 'Supplier', servis: 'Servis & nota', varian: 'Varian', shift: 'Shift kasir', target: 'Target', cabang: 'Cabang', scan: 'Scan barcode' };
  const kind = () => businessKind();
  const thirdLabel = () => kind() === 'food' ? 'Menu' : kind() === 'service' ? 'Layanan' : 'Barang';
  const when = (key, name) => feat(key) ? [name] : [];
  const groups = () => [
    ['Beranda', 'home', ['Dashboard']],
    ['Jual', 'cart', ['POS/Kasir', ...when('bon', 'Bon Terbuka'), ...when('malam', 'Tutup Malam')]],
    [thirdLabel(), kind() === 'food' ? 'bowl' : 'box', ['Produk', ...when('hpp', 'Modal per Menu'), 'Pengaturan Stok', 'Pembelian']],
    ['Catatan', 'book', ['Penjualan', ...when('kasbon', 'Kasbon'), 'Pengeluaran', 'Laporan']],
  ];
  const TITLES = () => ({ ...(opsSendiri && { Operasional: JUDUL_OPS[operationTab] || operationTab }), Dashboard: 'Beranda', 'POS/Kasir': 'Jual', Produk: thirdLabel(), 'Pengaturan Stok': 'Hitung Stok', Pembelian: 'Belanja ke Grosir', Penjualan: 'Catatan Penjualan', Pengeluaran: 'Uang Keluar', Laporan: 'Laporan', 'Atur Fitur': 'Atur Fitur', 'Titipan Barang': 'Titipan Barang', 'Bon Terbuka': 'Bon', 'Tutup Malam': 'Tutup Malam', Kasbon: 'Kasbon', 'Modal per Menu': 'Modal per menu', 'Atur Harga': 'Atur Harga' });
  const PERM = { Dashboard: 'dashboard', 'POS/Kasir': 'pos', Produk: 'products', 'Pengaturan Stok': 'stock', Pembelian: 'purchases', Penjualan: 'sales', Pengeluaran: 'expenses', Laporan: 'reports' };
  const hakCustom = m => { const h = [].concat(CUSTOM[m][1]); return h.find(x => hasPermission(x)) || h[0]; }; // daftar hak = cukup punya salah satu
  const izinCustom = m => hasPermission(hakCustom(m)) && (m !== 'Modal per Menu' || lihatModal());
  const visibleModule = m => CUSTOM[m] ? izinCustom(m) : hasPermission(PERM[m] || 'settings') && (!businessMenus() || businessMenus().includes(m));

  // Tombol di Beranda hanya tampil kalau halaman yang dibukanya boleh untuk akun ini. aksi = fungsi atau teks onclick.
  const bolehBuka = aksi => {
    const m = (/showWorkspace\('([^']+)'\)/.exec(String(aksi)) || [])[1];
    if (m) return CUSTOM[m] ? izinCustom(m) : hasPermission(PERM[m] || (m === 'Member/Pelanggan' ? 'members' : 'settings'));
    return !/openOps/.test(String(aksi)) || hasPermission('operations');
  };

  // ----- kerangka: tombol bawah, sub-menu, tombol atur fitur -----
  const workspace = document.getElementById('workspace');
  const subnav = document.createElement('nav');
  subnav.id = 'simple-subnav';
  workspace.insertBefore(subnav, document.getElementById('module-content'));
  const nav = document.createElement('nav');
  nav.id = 'simple-nav';
  nav.setAttribute('aria-label', 'Menu utama');
  workspace.appendChild(nav);
  const gear = document.createElement('button');
  gear.className = 'icon-btn';
  gear.id = 'simple-gear';
  gear.setAttribute('aria-label', 'Atur fitur');
  gear.innerHTML = nekoIcon('sliders');
  gear.onclick = () => showWorkspace('Atur Fitur');
  document.getElementById('notifications').before(gear);

  function decorate() {
    const simple = isSimple();
    document.body.classList.toggle('simple', simple);
    document.body.classList.toggle('font-big', ui().fontBig === true);
    document.body.classList.toggle('kind-food', kind() === 'food');
    document.body.classList.toggle('dark', ui().dark === true);
    gear.hidden = !hasPermission('settings');
    const title = TITLES()[activeModule];
    if (simple && title && !CUSTOM[activeModule]) { document.getElementById('module-title').textContent = title; document.getElementById('module-subtitle').textContent = settingsData.profile.brand || ''; }
    if (simple && activeModule === 'POS/Kasir' && kind() !== 'food' && !isOjol()) posChannel = 'Toko (Offline)'; // pesanan ojol (juga dari bon) tetap harga ojol
    // HP kasir tidak tahu jenis usaha toko, tapi menerima daftar channel dari pemilik.
    if (settingsData.paired && posChannel === 'Dine-in' && settingsData.channels?.length && !settingsData.channels.includes('Dine-in')) posChannel = settingsData.channels[0];
    const gs = groups().map(([label, icon, mods]) => [label, icon, mods.filter(visibleModule)]).filter(g => g[2].length);
    nav.innerHTML = simple ? gs.map(([label, icon, mods]) => `<button type="button" class="${mods.includes(activeModule) ? 'on' : ''}" data-go-module="${mods[0]}">${nekoIcon(icon)}<span>${label}</span></button>`).join('') : '';
    nav.style.gridTemplateColumns = `repeat(${gs.length},1fr)`;
    const group = gs.find(g => g[2].includes(activeModule));
    subnav.innerHTML = simple && group && group[2].length > 1 ? group[2].map(m => `<button type="button" class="pill ${m === activeModule ? 'active' : ''}" data-go-module="${m}">${TITLES()[m]}</button>`).join('') : '';
    // Tab yang sedang dibuka digeser ke tengah supaya tidak terpotong di layar HP.
    const on = subnav.querySelector('.active');
    if (on) subnav.scrollLeft = on.offsetLeft - subnav.offsetLeft - (subnav.clientWidth - on.offsetWidth) / 2;
    [nav, subnav].forEach(el => el.querySelectorAll('[data-go-module]').forEach(b => b.onclick = () => showWorkspace(b.dataset.goModule)));
  }

  // [tampilkan, izin]
  const CUSTOM = { 'Atur Fitur': [renderFeatures, 'settings'], 'Titipan Barang': [renderConsign, 'settings'], Kasbon: [renderKasbon, 'pos'], 'Bon Terbuka': [renderBon, 'pos'], 'Tutup Malam': [renderMalam, 'pos'], 'Modal per Menu': [renderHpp, 'products'], 'Atur Harga': [renderHarga, 'products'] };
  const baseShow = showWorkspace;
  const halamanAwal = () => hasPermission('dashboard') ? 'Dashboard' : 'POS/Kasir'; // kasir tidak boleh membuka Beranda
  // Halaman di CUSTOM digambar di sini, sisanya oleh app.js.
  function gambarHalaman(name) {
    if (!CUSTOM[name]) { baseShow(name); decorate(); return; }
    if (!requirePermission(hakCustom(name))) return;
    if (!izinCustom(name)) { notify('Modal dan untung hanya bisa dilihat pemilik.'); return; }
    activeModule = name;
    document.getElementById('workspace').classList.remove('pos-step-mode');
    document.getElementById('drawer-shade').classList.remove('open');
    screens.forEach(s => s.classList.toggle('active', s.id === 'workspace'));
    document.getElementById('module-title').textContent = name;
    document.getElementById('module-subtitle').textContent = settingsData.profile.brand || '';
    CUSTOM[name][0]();
    decorate();
    window.scrollTo(0, 0);
  }
  showWorkspace = function (name = 'Dashboard') {
    if (!currentRole()) return; // tidak ada yang masuk: pewaktu dan jawaban server tidak boleh membuka halaman toko
    const from = activeModule;
    gambarHalaman(name);
    // Jendela tawaran untuk pemilik; masing-masing memeriksa sendiri apakah perlu muncul.
    maybeRecovery();
    offerCloud();
    renderNotificationBadge();
    askNewConsent();
    catatRiwayat(from, name);
    if (nekoArsip.hilang && activeModule === 'Dashboard' && isOwner()) kartuArsip();
  };

  // ----- Beranda -----
  const today = () => localISO(new Date());
  const saleDay = s => s.timestamp ? localISO(new Date(s.timestamp)) : dateISO(s.date);

  function berandaNotes() {
    const notes = [];
    if (isOwner()) {
      const pin = pinHilang(), kosong = products.filter(belumModal).length, servis = svList().filter(o => o.partKosong).length;
      if (pin.length) notes.push(['red', 'lock', 'PIN pegawai harus dibuat lagi', `${esc(pin.join(', '))} belum bisa masuk di HP ini`, 'Buat PIN', `showWorkspace('Pengaturan');settingsDetail('${pin[0] === 'Kasir utama' ? 'PIN & Keamanan' : 'Pegawai & Akses'}')`]);
      if (kosong) notes.push(['warn', 'box', `${kosong} barang belum ada modalnya`, 'Untungnya belum benar sampai modalnya diisi', 'Isi', "showWorkspace('Produk')"]);
      if (servis) notes.push(['warn', 'settings', `${servis} servis belum diperiksa modalnya`, 'Diterima pegawai. Buka Ubah, isi modal suku cadang, lalu Simpan', 'Lihat', "showWorkspace('Servis')"]);
      catatanModal().forEach(c => notes.push(['warn', 'box', ...c]));
    }
    const todaySales = sales.filter(s => s.status !== 'Void' && saleDay(s) === today());
    if (!todaySales.length && new Date().getHours() >= 12) notes.push(['warn', 'alert', 'Belum ada jualan dicatat hari ini', 'Jangan lupa catat setiap ada pembeli', 'Jual', "showWorkspace('POS/Kasir')"]);
    if (feat('stockAlert')) products.filter(p => p.type !== 'Paket' && stokTipis(p)).slice(0, 3)
      .forEach(p => notes.push(['warn', 'box', `${esc(p.name)} tinggal ${jml(+p.stock || 0)} ${esc(p.unit || '')}`, 'Saatnya belanja lagi', 'Belanja', "showWorkspace('Pembelian')"]));
    if (feat('expiry')) {
      const lots = JSON.parse(localStorage.getItem('neko-inventory-lots') || '[]');
      lots.filter(lotMasihAda).forEach(l => {
        const days = hariLagi(l.expiry);
        if (days <= 3) notes.push(['red', 'clock', `${esc(l.product)} ${days < 0 ? 'sudah kedaluwarsa' : days === 0 ? 'kedaluwarsa hari ini' : `kedaluwarsa ${days} hari lagi`}`, `${jml(+l.qty)} barang · jual diskon atau tarik dari rak`, 'Lihat', "openOpsTab('Stok & Kedaluwarsa')"]);
      });
    }
    if (feat('consign')) {
      const due = consignRows().filter(r => !r.c.settled && r.sold > 0);
      if (due.length) notes.push(['red', 'gift', 'Uang titipan yang harus disetor', `${due.length} penitip${lihatModal() ? ` · ${rupiah(due.reduce((a, r) => a + r.due, 0))}` : ''}`, 'Lihat', "showWorkspace('Titipan Barang')"]);
    }
    if (feat('kasbon')) {
      const debt = kasbonPeople();
      if (debt.length) notes.push(['warn', 'book', 'Kasbon belum dibayar', `${debt.length} orang · ${rupiah(debt.reduce((a, d) => a + d.left, 0))}`, 'Tagih', "showWorkspace('Kasbon')"]);
    }
    if (feat('bon') && openBills.length) notes.push(['warn', 'note', `${openBills.length} bon belum dibayar`, 'Pelanggan yang masih nongkrong', 'Lihat', "showWorkspace('Bon Terbuka')"]);
    if (feat('malam') && (new Date().getHours() >= 21 || new Date().getHours() < 5)) notes.push(['good', 'moon', 'Sudah mau tutup?', 'Rekap malam ini, setor penitip, hitung laci', 'Tutup', "showWorkspace('Tutup Malam')"]);
    const weekAgo = Date.now() - 7 * 86400000, top = palingLaku(sales.filter(s => s.status !== 'Void' && (s.timestamp || 0) >= weekAgo))[0];
    if (top) notes.push(['good', 'trend', `Paling laku: ${esc(top[0])}`, `${jml(round3(top[1].q))} terjual 7 hari terakhir`, '', '']);
    return notes;
  }
  window.openOpsTab = openOps;

  // Masalah cadangan online: [jenis, isi catatan]. Dipakai Beranda dan lonceng.
  function masalahCadangan() {
    if (settingsData.paired) return bisaKembali() ? ['kasir', ['red', 'alert', 'HP ini sedang jadi HP kasir', 'Yang tampil hanya catatan HP kasir. Catatan tokomu bisa diambil lagi dari server', 'Ambil lagi', 'nekoTokoKembali()']] : null;
    if (!cloudOn()) return null;
    const c = cloudState(), last = c.lastBackup || Date.parse(settingsData.consent.cloudAt || settingsData.account.createdAt) || Date.now(), days = Math.floor((Date.now() - last) / 86400000);
    if (c.conflict) return ['bentrok', ['red', 'alert', 'Cadangan online berhenti', 'Catatan di server berbeda dengan HP ini. Pilih mana yang dipakai', 'Pilih', 'cloudForm()']];
    if (c.pinChanged) return ['pin', ['red', 'alert', 'Cadangan online berhenti', PIN_CHANGED, 'Keluar', 'nekoKeluar()']];
    if (!myToken() && (!window.nekoOwnerPin || c.lastError)) return ['putus', ['red', 'alert', 'Cadangan online belum tersambung', 'Catatan hanya ada di HP ini. Masukkan PIN pemilik sekali untuk menyambungkan', 'Sambungkan', 'cloudForm()']];
    if (days >= 3) return ['lama', ['red', 'alert', `Sudah ${days} hari belum tercadangkan`, 'Kalau HP hilang, catatan terbaru ikut hilang', 'Cek', 'cloudForm()']];
    return null;
  }

  function renderBeranda() {
    const list = sales.filter(s => s.status !== 'Void' && saleDay(s) === today());
    const { omzet, keluar, untung } = labaRugi(list, s => saleDay(s) === today(), expenses.filter(x => dateISO(x.date) === today()));
    const o = rincianOmzet(list, sales.filter(s => s.status === 'Void' && saleDay(s) === today()));
    const hero = lihatModal() ? ['Untung hari ini', untung, `Terjual ${rupiah(omzet)} · ${list.length} kali jualan${keluar ? ` · uang keluar ${rupiah(keluar)}` : ''}`]
      : ['Omzet bersih hari ini', omzet, `Omzet kotor ${rupiah(o.kotor)} · diskon ${rupiah(o.diskon)} · retur ${rupiah(o.retur)} · ${list.length} kali jualan · ${o.batal} batal`];

    const food = kind() === 'food';
    const notes = berandaNotes(), masalah = isOwner() && masalahCadangan();
    const catatan = ([tone, icon, title, sub, btn, act]) => `<div class="sb-note ${tone}"><span class="sb-ic">${nekoIcon(icon)}</span><p>${title}<small>${sub}</small></p>${btn && bolehBuka(act) ? `<button type="button" class="sb-chip" onclick="${act}">${btn}</button>` : ''}</div>`;
    // Fitur khas bidang usahanya tampil lebih dulu. Laporan sudah ada di Menu toko.
    const rank = key => { const i = preset().indexOf(key); return i < 0 ? 99 : i; };
    const tiles = FEATURES.filter(f => f[4] && feat(f[0]) && f[0] !== 'report' && bolehBuka(f[4])).sort((a, b) => rank(a[0]) - rank(b[0]));
    const shop = [['Pengaturan Stok', 'box'], ['Pembelian', 'cart'], ['Pengeluaran', 'cash'], ['Laporan', 'chart']].filter(m => visibleModule(m[0]));
    content.innerHTML = `<p class="sb-hello">Selamat ${salam()} 👋</p>
      <div id="nk-cadangan" data-masalah="${masalah ? masalah[0] : ''}">${masalah ? catatan(masalah[1]) : ''}</div>
      <div class="sb-hero"><small>${hero[0]}</small><div class="sb-big">${rupiah(hero[1])}</div><div class="sb-sub">${hero[2]}</div></div>
      ${hasPermission('pos') ? `<button type="button" class="sb-jual" onclick="showWorkspace('POS/Kasir')">${nekoIcon('plus')}${food ? 'CATAT PESANAN' : 'JUAL'}</button>` : ''}
      ${tiles.length ? `<h3 class="nk-h">Fitur untuk usahamu</h3><div class="nk-menu">${tiles.map(f => `<button type="button" data-feature="${f[0]}">${nekoIcon(f[3])}<span>${SHORT[f[0]] || f[1]}</span></button>`).join('')}</div>` : ''}
      ${shop.length ? `<h3 class="nk-h">Menu toko</h3><div class="nk-menu">${shop.map(([m, icon]) => `<button type="button" data-shop="${m}">${nekoIcon(icon)}<span>${TITLES()[m]}</span></button>`).join('')}</div>` : ''}
      <h3 class="sb-h">Perlu diperhatikan</h3>
      ${notes.length ? notes.map(catatan).join('') : `<div class="sb-note good"><span class="sb-ic">${nekoIcon('trend')}</span><p>${masalah ? 'Yang lain aman' : 'Semua aman'}<small>Tidak ada ${masalah ? 'lagi ' : ''}yang perlu diperhatikan</small></p></div>`}`;
    content.querySelectorAll('[data-feature]').forEach(b => b.onclick = () => FEATURES.find(f => f[0] === b.dataset.feature)[4]());
    content.querySelectorAll('[data-shop]').forEach(b => b.onclick = () => showWorkspace(b.dataset.shop));
  }
  // Beranda. Tiap catatan disisipkan tepat di bawah judulnya, jadi yang ditulis terakhir tampil paling atas.
  let hariBeranda = '';
  renderDashboard = function () {
    hariBeranda = today();
    renderBeranda();
    const d = today(), dp = dapurOn(d), month = dapurMonth();
    const bulanIni = s => (saleDay(s) || '').startsWith(monthISO());
    const mUntung = labaRugi(sales.filter(s => s.status !== 'Void' && bulanIni(s)), bulanIni, expenses.filter(x => (dateISO(x.date) || '').startsWith(monthISO()))).untung;
    const hero = content.querySelector('.sb-hero');
    if (hero && isOwner()) hero.insertAdjacentHTML('afterend', `<div class="sb-dapur"><span>${nekoIcon('home')}Uang dapur hari ini <b>${rupiah(dp)}</b></span><button type="button" class="sb-chip" onclick="dapurForm()">Ambil</button></div>`);
    const h = content.querySelector('.sb-h'), s = settingsData.signup;
    if (lihatModal() && month > 0 && month > mUntung) h.insertAdjacentHTML('afterend', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('alert')}</span><p>Uang dapur melebihi untung<small>Bulan ini diambil ${rupiah(month)}, untung ${rupiah(Math.max(0, mUntung))}. Modal warung bisa berkurang.</small></p></div>`);
    if (products.length < 15 && !ui().packSeen && packFor().length && isOwner()) h.insertAdjacentHTML('afterend', `<div class="sb-note"><span class="sb-ic">${nekoIcon('box')}</span><p>Tambah barang lebih cepat<small>Pilih dari ${packFor().length} barang yang biasa dijual</small></p><button type="button" class="sb-chip" onclick="showWorkspace('Paket Barang')">Pilih</button></div>`);
    content.insertAdjacentHTML('beforeend', `<button type="button" class="sb-jual sb-jual-soft" id="sum-wa">${nekoIcon('share')}Kirim ringkasan hari ini ke WA</button>`);
    document.getElementById('sum-wa').onclick = () => wa(dailySummary());
    if (s?.blocked) h.insertAdjacentHTML('afterend', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>Akun diblokir admin<small>Catatan di HP tetap bisa dipakai, tapi layanan online dihentikan. Hubungi admin.</small></p><button type="button" class="sb-chip" onclick="chatAdminTrial()">Chat</button></div>`);
    else if (s?.removed) h.insertAdjacentHTML('afterend', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>Akun dihapus admin<small>Catatan di HP tetap bisa dipakai, tapi layanan online sudah berhenti. Hubungi admin.</small></p><button type="button" class="sb-chip" onclick="chatAdminTrial()">Hubungi</button></div>`);
    else if (s && (() => { const left = offlineLeft(), lim = (+onlineState().limit || 0) * 60000; return left !== null && left > 0 && left < lim * 0.3; })()) h.insertAdjacentHTML('afterend', `<div class="sb-note warn"><span class="sb-ic">${nekoIcon('alert')}</span><p>Sambungkan internet sebentar<small>Aplikasi terkunci dalam ${longText(offlineLeft())} kalau belum tersambung ke server.</small></p><button type="button" class="sb-chip" onclick="nekoCheckAccount()">Sambung</button></div>`);
    else if (s?.needCode) h.insertAdjacentHTML('afterend', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>Akun belum diaktivasi<small>Masukkan kode aktivasi dari admin NEKO POS.</small></p><button type="button" class="sb-chip" onclick="activationForm()">Aktivasi</button></div>`);
    // Catatan paket, juga untuk kasir.
    const paket = planBanner();
    if (paket) content.querySelector('.sb-hello').insertAdjacentHTML('afterend', paket);
  };

  // ----- Atur Fitur -----
  function renderFeatures() {
    const u = ui();
    content.innerHTML = `<div class="sb-seg" role="radiogroup" aria-label="Ukuran huruf"><button type="button" data-font="normal" class="${u.fontBig ? '' : 'on'}">Huruf normal</button><button type="button" data-font="big" class="${u.fontBig ? 'on' : ''}">Huruf besar</button></div>
      <div class="sb-seg" role="radiogroup" aria-label="Warna layar"><button type="button" data-dark="0" class="${u.dark ? '' : 'on'}">Layar terang</button><button type="button" data-dark="1" class="${u.dark ? 'on' : ''}">Layar gelap</button></div>
      <p class="sb-muted">Nyalakan fitur yang dibutuhkan usahamu. Menu menyesuaikan otomatis.</p>
      <div class="sb-sec">FITUR TOKO</div>
      ${featureRows(false)}
      <div class="sb-sec">FITUR USAHA · PAKET PRO</div>
      ${featureRows(true)}
      <div class="sb-sec">LAINNYA</div>
      <div class="sb-tiles">
        <button type="button" onclick="showWorkspace('Pengaturan')">${nekoIcon('settings')}<span>Profil &amp; pengaturan toko</span></button>
        <button type="button" onclick="openOpsTab('Retur &amp; Void', true)">${nekoIcon('layers')}<span>Operasional</span></button>
        <button type="button" onclick="downloadDemoBackup()">${nekoIcon('download')}<span>Cadangkan data</span></button>
      </div>`;
    const save = () => { saveNekoData(); showWorkspace('Atur Fitur'); };
    content.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { u.mode = b.dataset.mode; save(); notify(u.mode === 'full' ? 'Mode Lengkap aktif. Semua menu ada di tombol ☰.' : 'Mode Simpel aktif.'); });
    content.querySelectorAll('[data-font]').forEach(b => b.onclick = () => { u.fontBig = b.dataset.font === 'big'; save(); });
    content.querySelectorAll('[data-dark]').forEach(b => b.onclick = () => { u.dark = b.dataset.dark === '1'; save(); });
    // Sakelar berubah di tempat: tidak menggambar ulang halaman, jadi posisi gulir tidak lompat ke atas.
    content.querySelectorAll('.sb-sw').forEach(b => b.onclick = () => {
      const key = b.dataset.feature, on = !feat(key), f = FEATURES.find(x => x[0] === key);
      if (on && featureLock(key)) { planUpsell(featureLock(key), f[1]); return; }
      u.features[key] = on;
      saveNekoData();
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on);
      const row = b.closest('.sb-feat'), open = row.querySelector('[data-open]');
      if (on && f[4] && !open) { b.insertAdjacentHTML('beforebegin', `<button type="button" class="sb-chip" data-open="${key}">Buka</button>`); row.querySelector('[data-open]').onclick = () => f[4](); }
      if (!on && open) open.remove();
      decorate();
      notify(`${f[1]} ${on ? 'aktif' : 'dimatikan'}`);
    });
    content.querySelectorAll('[data-open]').forEach(b => b.onclick = () => FEATURES.find(f => f[0] === b.dataset.open)[4]());
  }

  // ----- Titipan barang (konsinyasi) -----
  // Barang titipan masuk sebagai produk biasa dengan modal = harga setor, jadi untung di laporan sudah benar.
  // Yang laku lewat paket, eceran, satuan besar, atau resep dibaca dari catatan potongan stok jualan itu, yang ikut berkurang saat retur.
  // Bahan yang sudah dimasak lalu masakannya diretur tetap habis, jadi tetap laku (s.habis), juga sesudah jualannya dibatalkan.
  // Catatan itu dibulatkan 3 angka, jadi selama masih cocok dipakai hitungan tepatnya (misal 1/3 renceng).
  function lakuDi(s, name) {
    const habis = (s.habis || []).reduce((a, m) => a + (m[0] === name ? +m[1] || 0 : 0), 0);
    if (s.status === 'Void') return habis;
    const qty = new Map();
    (s.items || []).forEach(it => qty.set(it[0], (qty.get(it[0]) || 0) + (+it[1] || 0)));
    const langsung = habis + (qty.has(name) ? qty.get(name) - returnedQty(s.id, name) : 0);
    const lewat = (s.stockMoves || []).reduce((a, m) => a + (m[0] === name ? +m[1] || 0 : 0), 0);
    if (!lewat && barang(name)) return langsung;
    let tepat = 0;
    qty.forEach((q, n) => { if (n !== name) stockParts(n, q - returnedQty(s.id, n), s).forEach(x => { if (x[0] === name) tepat += x[1]; }); });
    return langsung + (!lewat || Math.abs(tepat - lewat) < 0.01 ? tepat : lewat);
  }
  // ----- Titipan yang laku di HP kasir tetapi baru sampai sesudah disetor -----
  // s.titip = [[nomor titipan, jumlah, sudah dibayar, yang tidak dikembalikan ke stok]], diisi saat jualannya sampai. Jualan lama tidak punya, jadi tidak menagih.
  // Titipan dicari dari namanya, karena barangnya bisa sudah dihapus atau dibuat lagi sebagai barang lain.
  const titipParts = (name, qty, sale) => (settingsData.consignments || []).some(c => c.product === name) ? [[name, qty]] : stockParts(name, qty, sale);
  function tandaiTitipan(sale) {
    const at = sale.timestamp, telat = c => c.settled && c.settledAt > at && (c.created || 0) <= at;
    if (!(at > 0) || !(settingsData.consignments || []).some(telat)) return;
    const butuh = new Map(), titip = [];
    barisStok(sale).forEach(it => titipParts(it[0], +it[1] || 0, sale).forEach(([n, q]) => butuh.set(n, (butuh.get(n) || 0) + q)));
    // Urutannya sama dengan consignRows: titipan paling lama lebih dulu, sampai jatahnya habis.
    consignRows().sort((a, b) => a.c.created - b.c.created).forEach(({ c, left }) => {
      if ((c.created || 0) > at || (c.settled && !telat(c))) return;
      const q = round3(Math.min(butuh.get(c.product) || 0, Math.max(0, left)));
      if (!(q > 0)) return;
      butuh.set(c.product, butuh.get(c.product) - q);
      if (!c.settled) return;
      const t = [c.id, q, 0, q];
      titip.push(t);
      // Waktu disetor, yang sudah laku ini ikut dihapus dari stok sebagai sisa. Dikembalikan dulu supaya tidak terpotong dua kali.
      const p = barang(c.product);
      if (!p || p.dihitung > c.settledAt) return; // stoknya sudah dihitung lagi sesudah disetor
      const pakai = Math.min(q, c.kurangPotong || 0);
      if (pakai) c.kurangPotong = round3(c.kurangPotong - pakai);
      p.stock = round3((+p.stock || 0) + q - pakai);
      t[3] = pakai;
    });
    if (titip.length) sale.titip = titip;
  }
  // Retur atau batal sebelum dibayar mengurangi yang harus dibayar.
  function titipSisa(s, t) {
    if (t[2]) return t[1];
    const n = (settingsData.consignments || []).find(c => c.id === t[0])?.product, habis = sumBy((s.habis || []).filter(m => m[0] === n), m => m[1]);
    if (s.status !== 'Void' && !(s.items || []).some(it => returnedQty(s.id, it[0]) > 0)) return t[1];
    const sisa = s.status === 'Void' ? habis : habis + sumBy(barisStok(s).flatMap(it => titipParts(it[0], it[1] - returnedQty(s.id, it[0]), s)).filter(x => x[0] === n), x => x[1]);
    return round3(Math.max(0, Math.min(t[1], sisa)));
  }
  // Setor satu titipan. Sisa yang tidak ada di stok dicatat, supaya jualan yang telat tidak mengembalikan terlalu banyak.
  function setorTitipan(r, at) {
    const p = r.c.hapus ? null : products.find(x => x.name === r.c.product), ada = p ? +p.stock || 0 : 0; // hapus: yang bernama sama sekarang barang baru
    if (p) potongStok(p, r.left);
    if (p && r.left > ada) r.c.kurangPotong = round3(r.left - ada);
    Object.assign(r.c, { settled: true, sold: r.sold, paidOut: r.due, settledAt: at });
  }
  function catatanTitipan() {
    return consignRows().filter(r => r.kurang).map(r => [`${koma(r.kurang)} ${strip(r.c.product)} laku sebelum disetor, baru sampai`, `Masih harus dibayar ke ${strip(r.c.owner)} ${rupiah(r.uang)}`, 'Sudah dibayar', `nekoBayarTitipan(${settingsData.consignments.indexOf(r.c)})`]);
  }
  window.nekoBayarTitipan = i => {
    const c = (settingsData.consignments || [])[i];
    if (!c || paired() || !bolehBuka("showWorkspace('Titipan Barang')") || blockWrite()) return;
    const r = consignRows().find(x => x.c === c);
    if (!r.kurang || !confirm(`${rupiah(r.uang)} untuk ${koma(r.kurang)} ${c.product} sudah dibayar ke ${c.owner} dari laci?`)) return;
    sales.forEach(s => (s.titip || []).forEach(t => { const q = t[0] === c.id && !t[2] ? titipSisa(s, t) : 0; if (q > 0) { t[1] = q; t[2] = 1; } }));
    (c.bayarSusul = c.bayarSusul || []).push({ at: Date.now(), qty: r.kurang, amount: r.uang });
    logActivity('Setor titipan', `${koma(r.kurang)} ${c.product} · ${rupiah(r.uang)} ke ${c.owner}`);
    saveNekoData(); notify('Pembayaran ke penitip dicatat.');
    if (['Dashboard', 'Titipan Barang'].includes(activeModule)) showWorkspace(activeModule);
  };
  const koma = jml;
  function consignRows() {
    const all = settingsData.consignments || [], got = new Map(all.map(c => [c, 0]));
    const soldOf = c => c.sold ?? (+c.setor ? Math.round((+c.paidOut || 0) / c.setor) : 0);
    // Dihitung dari titipan paling lama, termasuk yang sudah disetor: jatahnya tidak boleh mengambil laku penitip lain.
    const start = Math.min(...all.map(c => c.created || 0));
    // Dikelompokkan per barang supaya riwayat titipan bertahun-tahun tidak memperlambat Beranda.
    const byName = new Map();
    [...all].sort((a, b) => a.created - b.created).forEach(c => { if (!byName.has(c.product)) byName.set(c.product, []); byName.get(c.product).push(c); });
    // Satu barang laku hanya mengisi satu titipan, mulai dari yang paling lama.
    // Barang yang sudah dihapus tidak ada di stockMoves, jadi yang laku lewat paket dicari dari isi paketnya.
    const hilang = all.filter(c => !c.settled && !barang(c.product)).map(c => c.product);
    if (all.some(c => !c.settled)) sales.filter(s => (s.status !== 'Void' || s.habis) && (s.timestamp || 0) >= start).reverse().forEach(s => {
      new Set([...(s.items || []), ...(s.stockMoves || []), ...(s.habis || [])].map(it => it[0]).concat(hilang)).forEach(name => {
        if (!byName.has(name)) return;
        let n = lakuDi(s, name);
        const telat = (s.titip || []).filter(t => byName.get(name).some(c => c.id === t[0]));
        telat.forEach(t => { n -= titipSisa(s, t); });
        byName.get(name).forEach(c => {
          if (n <= 0 || telat.some(t => t[0] === c.id) || (c.created || 0) > s.timestamp || (c.settled && c.settledAt <= s.timestamp)) return;
          const take = Math.max(0, Math.min(n, (c.settled ? soldOf(c) : +c.qty || 0) - got.get(c)));
          got.set(c, Math.round((got.get(c) + take) * 1e6) / 1e6); n -= take;
        });
      });
    });
    const susul = new Map();
    sales.forEach(s => { if (s.titip) s.titip.forEach(t => { const x = susul.get(t[0]) || [0, 0]; x[t[2] ? 1 : 0] += titipSisa(s, t); susul.set(t[0], x); }); });
    return all.map(c => {
      const [belum, lunas] = susul.get(c.id) || [0, 0], awal = c.settled ? soldOf(c) : got.get(c), laku = awal + belum + lunas, hitung = Math.round(awal * (+c.setor || 0));
      return { c, sold: round3(laku), left: round3((+c.qty || 0) - laku), due: (c.settled ? c.paidOut ?? hitung : hitung) + sumBy(c.bayarSusul || [], b => b.amount), kurang: round3(belum), uang: Math.round(belum * (+c.setor || 0)) };
    });
  }
  function renderConsign() {
    const rows = consignRows();
    const open = rows.filter(r => !r.c.settled), kurang = rows.filter(r => r.kurang), done = rows.filter(r => r.c.settled && !r.kurang).slice(-5).reverse();
    const card = r => `<div class="sb-consign ${r.c.settled && !r.kurang ? 'done' : ''}"><div><b>${esc(r.c.product)}</b><small>Penitip: ${esc(r.c.owner)} · ${esc(r.c.date)}</small></div>
      <div class="sb-consign-nums"><span>Titip<b>${koma(r.c.qty)}</b></span><span>Laku<b>${koma(r.sold)}</b></span><span>Sisa<b>${koma(r.left)}</b></span><span>Setor<b>${rupiah(r.due)}</b></span></div>
      ${r.kurang ? `<small>${koma(r.kurang)} laku sebelum disetor, baru sampai. Masih harus dibayar ${rupiah(r.uang)}</small><button type="button" class="sb-chip" onclick="nekoBayarTitipan(${settingsData.consignments.indexOf(r.c)})">Sudah dibayar</button>` : r.c.settled ? '<small>Sudah disetor</small>' : `<button type="button" class="sb-chip" data-settle="${r.c.id}">Setor &amp; selesai</button>`}</div>`;
    content.innerHTML = `<p class="sb-muted">Barang titipan (kue, gorengan, dll.) dijual di kasir seperti biasa. Di sini kelihatan berapa yang laku dan berapa uang yang harus disetor ke penitip.</p>
      <button type="button" class="sb-jual sb-jual-soft" id="consign-add">${nekoIcon('plus')}Terima titipan</button>
      ${kurang.length ? `<div class="sb-sec">MASIH HARUS DIBAYAR</div>${kurang.map(card).join('')}` : ''}
      ${open.length ? open.map(card).join('') : '<p class="sb-muted">Belum ada titipan berjalan.</p>'}
      ${done.length ? `<div class="sb-sec">SELESAI</div>${done.map(card).join('')}` : ''}`;
    document.getElementById('consign-add').onclick = consignForm;
    content.querySelectorAll('[data-settle]').forEach(b => b.onclick = () => {
      const r = consignRows().find(x => x.c.id === b.dataset.settle); // dihitung lagi: jualan bisa masuk selagi halaman ini terbuka
      if (!r || r.c.settled) { renderConsign(); return; }
      if (!confirm(`Setor ${rupiah(r.due)} ke ${r.c.owner}? Sisa ${koma(r.left)} barang dikembalikan${r.c.hapus && barang(r.c.product) ? `. Stok ${r.c.product} yang sekarang tidak diubah, karena barang titipannya pernah dihapus lalu dibuat lagi.` : ' dan dihapus dari stok.'}`)) return;
      setorTitipan(r, Date.now());
      saveNekoData(); renderConsign(); notify('Titipan selesai dicatat.');
    });
  }
  function consignForm() {
    openThemedModal('Terima Titipan', `<form id="consign-form" class="themed-form">
      <label>Nama penitip<input name="owner" required maxlength="40" placeholder="Contoh: Bu Ani"></label>
      <label>Nama barang<input name="product" required maxlength="40" placeholder="Contoh: Kue lapis"></label>
      <div class="form-two"><label>Jumlah titip<input name="qty" type="number" min="0.001" step="any" inputmode="decimal" required></label><label>Harga setor / pcs<input name="setor" type="number" min="0" inputmode="numeric" required></label></div>
      <label>Harga jual / pcs<input name="price" type="number" min="0" inputmode="numeric" required></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button" type="submit">Simpan</button></div></form>`);
    document.getElementById('consign-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), name = String(f.get('product')).trim(), qty = round3(+f.get('qty')), setor = +f.get('setor'), price = +f.get('price');
      if (!name || !(qty > 0)) return;
      if (price < setor && !confirm('Harga jual lebih kecil dari harga setor, jadi rugi. Tetap simpan?')) return;
      let p = products.find(x => x.name.toLowerCase() === name.toLowerCase());
      // Barang sendiri tidak boleh tertimpa harga setor titipan.
      if (p && !p.titipan && !(settingsData.consignments || []).some(c => c.product === p.name && (!c.settled || p.category === 'Titipan'))) { notify(`Nama sudah dipakai barang tokomu sendiri. Pakai nama lain, misalnya "${p.name} titipan".`); return; }
      if (p) Object.assign(p, { stock: round3((+p.stock || 0) + qty), cost: setor, price });
      else products.push(p = { name, type: 'Produk Jadi', price, cost: setor, stock: qty, unit: 'pcs', category: 'Titipan', img: 'assets/logo.webp', minStock: 0, titipan: true });
      settingsData.consignments = settingsData.consignments || [];
      settingsData.consignments.push({ id: 'TTP-' + Date.now(), owner: String(f.get('owner')).trim(), product: p.name, qty, setor, created: Date.now(), date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }), settled: false });
      saveNekoData(); closeModal(); renderConsign(); notify('Titipan dicatat dan masuk ke daftar barang.');
    };
  }

  // ----- Kembalian besar di layar bayar -----
  const baseCheckout = renderCheckout;
  renderCheckout = function () {
    reprice();
    baseCheckout.apply(this, arguments);
    checkoutExtras();
    const input = document.getElementById('amount-paid');
    if (!input || checkoutState.payment !== 'Tunai') return;
    const box = document.createElement('div');
    box.className = 'sb-change';
    input.closest('label').after(box);
    const paint = () => {
      const diff = (+input.value || 0) - checkoutGrand();
      box.classList.toggle('short', diff < 0);
      box.innerHTML = diff < 0 ? `<small>Uang kurang</small><b>${rupiah(-diff)}</b>` : `<small>Kembalian</small><b>${rupiah(diff)}</b>`;
    };
    input.addEventListener('input', paint);
    paint();
  };

  // ===================== 2.3: fitur khas per jenis usaha =====================
  const usaha = () => {
    const t = (settingsData.profile.businessType || '').toLowerCase();
    return /angkringan/.test(t) ? 'angkringan' : /warkop|warung kopi/.test(t) ? 'warkop' : /coffee|kafe|cafe|kopi/.test(t) ? 'coffee'
      : /sayur|buah/.test(t) ? 'sayur' : /sembako|kelontong/.test(t) ? 'sembako' : /warung|makan|resto|minum/.test(t) ? 'warung'
      : /bengkel/.test(t) ? 'bengkel' : /salon|barber|jasa/.test(t) ? 'jasa' : 'lain';
  };
  const PRESET = { sembako: ['kasbon', 'grosir', 'ecer', 'scan', 'expiry'], sayur: ['timbang', 'busuk', 'kasbon', 'grosir'], warung: ['bon', 'kasbon', 'hpp', 'ojol', 'closing'], coffee: ['opsi', 'hpp', 'ojol', 'promo', 'closing'], warkop: ['bon', 'kasbon', 'ecer', 'consign'], angkringan: ['hitung', 'consign', 'malam', 'kasbon'], jasa: ['jasa', 'promo', 'staff', 'closing'], lain: ['scan', 'promo', 'retur', 'varian'] };
  const preset = () => PRESET[usaha()];
  // [nama, harga, modal, satuan, kategori, emoji]
  const STARTER = {
    angkringan: [['Nasi kucing', 3000, 2000, 'pcs', 'Makanan', '🍙'], ['Sate usus', 2000, 1300, 'tusuk', 'Makanan', '🍢'], ['Sate puyuh', 3000, 2000, 'tusuk', 'Makanan', '🥚'], ['Gorengan', 1000, 600, 'pcs', 'Camilan', '🍤'], ['Sate ati', 2500, 1600, 'tusuk', 'Makanan', '🍗'], ['Tempe bacem', 1500, 900, 'pcs', 'Makanan', '🟫'], ['Wedang jahe', 4000, 1500, 'gelas', 'Minuman', '🫚'], ['Kopi joss', 5000, 1500, 'gelas', 'Minuman', '☕'], ['Es teh', 3000, 800, 'gelas', 'Minuman', '🧊']],
    warkop: [['Kopi hitam', 4000, 1200, 'gelas', 'Minuman', '☕'], ['Kopi susu', 5000, 1800, 'gelas', 'Minuman', '☕'], ['Teh manis', 3000, 700, 'gelas', 'Minuman', '🍵'], ['Es teh', 4000, 900, 'gelas', 'Minuman', '🧊'], ['Mie rebus', 7000, 3500, 'porsi', 'Makanan', '🍜'], ['Mie + telur', 10000, 5500, 'porsi', 'Makanan', '🍳'], ['Gorengan', 1000, 600, 'pcs', 'Camilan', '🍤']],
    coffee: [['Es Kopi Susu Aren', 18000, 0, 'cup', 'Minuman', '🧋'], ['Americano', 15000, 0, 'cup', 'Minuman', '☕'], ['Matcha Latte', 22000, 13400, 'cup', 'Minuman', '🍵'], ['Croissant', 20000, 11000, 'pcs', 'Makanan', '🥐'],
      ['Biji kopi', 0, 180, 'gram', 'Bahan Baku', ''], ['Susu', 0, 18, 'ml', 'Bahan Baku', ''], ['Gula aren', 0, 45, 'ml', 'Bahan Baku', ''], ['Cup + sedotan', 0, 1600, 'pcs', 'Bahan Baku', '']],
    warung: [['Nasi putih', 4000, 2000, 'porsi', 'Makanan', '🍚'], ['Nasi goreng', 15000, 8000, 'porsi', 'Makanan', '🍳'], ['Mie goreng', 13000, 7000, 'porsi', 'Makanan', '🍜'], ['Ayam goreng', 13000, 8000, 'potong', 'Makanan', '🍗'], ['Ayam geprek', 15000, 9000, 'porsi', 'Makanan', '🌶️'], ['Telur dadar', 5000, 2800, 'pcs', 'Makanan', '🥚'], ['Tempe / tahu goreng', 1000, 500, 'pcs', 'Camilan', '🟫'], ['Kerupuk', 1000, 500, 'pcs', 'Camilan', '🍘'], ['Es teh manis', 4000, 1000, 'gelas', 'Minuman', '🧊'], ['Es jeruk', 5000, 2000, 'gelas', 'Minuman', '🍊']],
    sembako: [['Beras 5 kg', 78000, 65000, 'sak', 'Beras & Pangan', '🍚'], ['Minyak goreng 1 L', 18000, 14500, 'pouch', 'Minyak, Gula & Tepung', '🛢️'], ['Gula pasir 1 kg', 17000, 14000, 'bungkus', 'Minyak, Gula & Tepung', '🍬'], ['Telur ayam', 30000, 26000, 'kg', 'Daging, Ikan & Telur', '🥚'], ['Mie instan', 3500, 2800, 'bungkus', 'Makanan & Minuman', '🍜'], ['Air mineral 600 ml', 4000, 2500, 'botol', 'Makanan & Minuman', '💧'], ['Gas LPG 3 kg', 22000, 19000, 'tabung', 'Perlengkapan Rumah', '🔥']],
    jasa: [['Potong rambut pria', 25000, 0, 'jasa', 'Jasa', '💇‍♂️'], ['Potong rambut wanita', 40000, 0, 'jasa', 'Jasa', '💇‍♀️'], ['Cuci + blow', 30000, 5000, 'jasa', 'Perawatan', '💨'], ['Creambath', 60000, 15000, 'jasa', 'Perawatan', '🧴'], ['Cat rambut', 120000, 45000, 'jasa', 'Perawatan', '🎨'], ['Cukur jenggot', 15000, 0, 'jasa', 'Jasa', '🪒']],
    sayur: [['Tomat', 16000, 11000, 'kg', 'Sayuran', '🍅'], ['Cabai rawit', 60000, 45000, 'kg', 'Bumbu Dapur', '🌶️'], ['Bawang merah', 40000, 32000, 'kg', 'Bumbu Dapur', '🧅'], ['Kangkung', 3000, 1800, 'ikat', 'Sayuran', '🥬'], ['Pisang', 20000, 14000, 'sisir', 'Buah-buahan', '🍌'], ['Jeruk', 25000, 18000, 'kg', 'Buah-buahan', '🍊']],
  };
  STARTER.fashion = [['Kaos polos', 50000, 30000, 'pcs', 'Atasan', '👕'], ['Kemeja', 120000, 80000, 'pcs', 'Atasan', '👔'], ['Celana jeans', 150000, 100000, 'pcs', 'Bawahan', '👖'], ['Dress', 135000, 90000, 'pcs', 'Dress', '👗'], ['Hijab segi empat', 35000, 20000, 'pcs', 'Hijab', '🧕'], ['Sandal', 45000, 28000, 'pasang', 'Sepatu', '🩴']];
  STARTER.retail = [['Air mineral 600 ml', 4000, 2500, 'botol', 'Makanan & Minuman', '💧'], ['Mie instan', 3500, 2800, 'bungkus', 'Makanan & Minuman', '🍜'], ['Beras 5 kg', 78000, 65000, 'sak', 'Beras & Pangan', '🍚'], ['Minyak goreng 1 L', 18000, 14500, 'pouch', 'Minyak, Gula & Tepung', '🛢️'], ['Sabun mandi', 5000, 3800, 'pcs', 'Produk Kebersihan', '🧼'], ['Tisu', 10000, 7500, 'pcs', 'Perlengkapan Rumah', '🧻']];
  const COFFEE_RECIPES = [['Es Kopi Susu Aren', [['Biji kopi', 18], ['Susu', 150], ['Gula aren', 20], ['Cup + sedotan', 1]]], ['Americano', [['Biji kopi', 18], ['Cup + sedotan', 1]]]];
  const RETAIL_STARTER = ['Beras Premium 5kg', 'Minyak Goreng 1L', 'Gula Pasir 1kg', 'Air Mineral'];
  const isStarter = () => !products.length || isStarterFoodCatalog() || products.every(p => p.starter || RETAIL_STARTER.includes(p.name));

  const baseApplyType = applyBusinessTypeSettings;
  applyBusinessTypeSettings = function (type) {
    // Jenis usaha tidak berubah: kategori dan channel buatan pemilik tidak boleh kembali ke bawaan.
    const tetap = ui().presetFor === type ? { categories: settingsData.categories, channels: settingsData.channels } : {};
    baseApplyType.apply(this, arguments);
    Object.assign(settingsData, tetap);
    const u = ui(), jenis = usaha(), k = jenis === 'lain' ? kind() : jenis;
    // Toko terdaftar hanya diisi contoh sekali, saat masih kosong; barang yang sudah diubah pemilik tidak boleh ditimpa.
    const contoh = settingsData.account ? !products.length && u.presetFor !== type : isStarter();
    if (STARTER[k] && contoh) {
      products = STARTER[k].map(([name, price, cost, unit, category, emoji]) => ({ name, type: category === 'Bahan Baku' ? 'Bahan Baku' : 'Produk Jadi', price, cost, stock: category === 'Bahan Baku' ? (unit === 'pcs' ? 100 : 2000) : unit === 'jasa' ? 999 : unit === 'kg' ? 20 : 50, unit, category, emoji, img: 'assets/logo.webp', minStock: category === 'Bahan Baku' ? (unit === 'pcs' ? 10 : 300) : 5, starter: true }));
      productRecipes = k !== 'coffee' ? [] : COFFEE_RECIPES.map(([product, items]) => ({ product, items: items.map(([name, qty]) => ({ name, qty })) }));
    } else if (contoh && !STARTER[k] && kind() !== 'food' && products.length && products.every(p => p.starter)) products = starterCatalogFor(kind());
    if (k === 'sembako' && contoh && !products.some(p => p.ecer)) products.push({ name: 'Kopi sachet (renceng)', type: 'Produk Jadi', price: 13000, cost: 11000, stock: 10, unit: 'renceng', category: 'Makanan & Minuman', img: 'assets/logo.webp', minStock: 2, starter: true, ecer: { unit: 'sachet', isi: 10, price: 1500 }, grosir: { min: 5, price: 12500 } });
    // Fitur bawaan jenis usaha dinyalakan sekali per jenis; pilihan pengguna setelahnya tidak ditimpa.
    if (u.presetFor !== type) {
      preset().forEach(f => u.features[f] = true);
      if (k === 'angkringan') u.dark = true;
      u.presetFor = type;
    }
    saveNekoData();
  };

  // ----- harga per baris keranjang: grosir, eceran, opsi minuman, harga ojol -----
  const ECER = ' (eceran)';
  const productOf = line => products.find(p => p.name === line.name) || null;
  const ecerBase = line => line.name.endsWith(ECER) ? products.find(p => p.name === line.name.slice(0, -ECER.length) && p.ecer) : null;
  const round3 = n => Math.round(n * 1000) / 1000;
  const isOjol = () => feat('ojol') && /gofood|grab|shopee|ojol|gojek/i.test(posChannel || '');
  // toFixed membuang sisa pecahan komputer: 25.000 + 10% jadi 27500,000000000004 dan ikut naik ke 28.000
  const hargaOjol = price => Math.ceil(+(price * (100 + (ui().ojolPct ?? 20)) / 50000).toFixed(9)) * 500;
  function reprice() {
    cart.forEach(line => {
      if (line.fixed) return; // harga jasa yang diketik saat jual
      const big = bigBase(line);
      if (big) { const dus = basePrice(big.p, line.qty * big.factor) * big.factor; line.price = isOjol() ? hargaOjol(dus) : Math.round(dus); return; }
      const e = ecerBase(line), p = e ? null : productOf(line);
      if (!e && !p) return;
      let price = e ? e.ecer.price : basePrice(p, line.qty);
      if (line.amount) { // "seharga Rp": total harus pas; kalau beratnya diubah lewat + atau -, nilainya ikut berubah
        if (line.amountQty && line.amountQty !== line.qty) line.amount = Math.round(line.amount * line.qty / line.amountQty);
        line.amountQty = line.qty;
        line.price = line.amount / line.qty; // tidak dibulatkan: harga x berat harus tepat sama dengan rupiah yang diketik
        return;
      }
      price += +line.extra || 0;
      if (isOjol()) price = hargaOjol(price);
      line.price = price;
    });
  }
  const basePosTotal = posTotal;
  // Total keranjang selalu memakai harga terbaru (grosir, promo, ojol), bukan harga saat barang pertama masuk.
  posTotal = function (lines) { if (!lines || lines === cart) reprice(); return Math.round(basePosTotal.apply(this, arguments)); };

  // Stok barang yang terpakai oleh satu baris keranjang: eceran, satuan besar, dan paket dihitung ke barang aslinya.
  // Dengan sale: memakai isi paket waktu jualan itu dibuat. tanpaResep: seperti HP kasir, yang tidak menerima resep.
  function stockParts(name, qty, sale, tanpaResep) {
    const e = ecerBase({ name }), big = bigBase({ name }), p = products.find(x => x.name === name);
    if (e) return stockParts(e.name, qty / e.ecer.isi, sale, tanpaResep);
    if (big) return stockParts(big.p.name, qty * big.factor, sale, tanpaResep);
    const isi = isiPaket(p || { name }, sale);
    if (isi) return isi.flatMap(([n, q]) => products.some(x => x.name === n) ? stockParts(n, q * qty, sale, tanpaResep) : [[n, q * qty]]);
    // Barang resep: stoknya adalah stok bahannya, yang bisa dipakai bersama menu lain.
    const r = p && !tanpaResep && feat('hpp') && productRecipes.find(x => x.product === name && x.items && x.items.length);
    if (r) return r.items.map(it => [it.name, it.qty * qty, true]); // true = bahan resep
    return p && !isJasa(p) ? [[name, qty]] : [];
  }
  // Isi paket waktu jualan itu dibuat (tanpa sale: isi sekarang). null = bukan paket, atau waktu itu belum punya isi.
  // p.isiLama = [[berlaku sampai kapan, isinya]], urut waktu. sale.isiPaket = [[paket, isinya]], hanya kalau yang terpakai beda dari yang berlaku menurut jamnya.
  // Nama kosong di sale.isiPaket = isi yang tidak jelas milik paket mana (lihat tebakIsi).
  const paketHapus = n => (settingsData.paketHapus || []).filter(x => x.name === n);
  function isiPaket(p, sale) {
    const pasti = p && sale?.isiPaket?.find(x => x[0] === p.name), dulu = p && sale ? paketHapus(p.name) : [];
    p = dulu.find(x => x.at > (+sale.timestamp || 0)) || (dulu.length && !barang(p.name) ? dulu.pop() : p);
    const lama = p && sale && (p.isiLama || []).find(x => x[0] > (+sale.timestamp || 0)), isi = pasti ? pasti[1] : lama ? lama[1] : p?.bundle;
    return Array.isArray(isi) ? isi : null;
  }
  const catatIsi = (sale, p, isi) => { if (isi !== isiPaket(p, sale)) (sale.isiPaket = sale.isiPaket || []).push([p.name, isi && isi.map(x => [...x])]); };
  // HP kasir bisa menjual dengan isi paket yang lama sesudah isinya diubah di HP pemilik. Isinya dicocokkan dengan potongan stok yang dicatat HP itu.
  function cocokkanIsi(s) {
    const moves = (s.stockMoves || []).map(([n, q]) => [namaKini(n, s.timestamp), q]);
    let coba = [[]];
    new Set(s.items.map(it => it[0])).forEach(n => {
      const p = barang(n) || { name: n }, semua = [p, ...paketHapus(n)].flatMap(x => [x.bundle, ...(x.isiLama || []).map(y => y[1]).reverse()]);
      const versi = [isiPaket(p, s), ...semua].map(x => Array.isArray(x) ? x : null).filter((x, i, a) => a.findIndex(y => JSON.stringify(y) === JSON.stringify(x)) === i);
      // shortcut: paling banyak 500 gabungan versi; paket selebihnya memakai isi menurut jamnya. Naikkan kalau satu nota biasa berisi banyak paket yang sering diubah.
      if (versi.length > 1 && coba.length * versi.length <= 500) coba = coba.flatMap(l => versi.map(isi => [...l, [p, isi]]));
    });
    if (coba.length > 1) {
      const hasil = coba.map(l => { const m = new Map(), jadi = { ...s, isiPaket: [...l.map(([p, isi]) => [p.name, isi]), ...(s.isiPaket || [])] }; s.items.forEach(it => stockParts(it[0], +it[1] || 0, jadi, true).forEach(([x, q]) => { if (x !== it[0]) m.set(x, (m.get(x) || 0) + q); })); return m; });
      const nama = new Set(hasil.flatMap(m => [...m.keys()]));
      const i = hasil.findIndex(m => [...nama].every(x => Math.abs((m.get(x) || 0) - sumBy(moves.filter(y => y[0] === x), y => y[1])) < 0.01));
      if (i > 0) coba[i].forEach(([p, isi]) => catatIsi(s, p, isi)); // tidak ada yang cocok: memakai yang berlaku menurut jamnya
    }
    tebakIsi(s, moves, true);
  }
  // Paket yang dihapus sebelum paketHapus ada: isinya = potongan stok yang bukan milik barang lain di jualan itu.
  // Lebih dari satu barang di nota sudah dihapus: tidak jelas mana paketnya. Untuk kiriman HP kasir isinya dicatat tanpa nama, supaya stok dan titipannya tetap terhitung.
  function tebakIsi(s, moves, kiriman) {
    const hilang = [...new Set(s.items.map(it => it[0]))].filter(n => !barang(n) && !ecerBase({ name: n }) && !bigBase({ name: n }) && !productRecipes.some(r => r.product === n) && !isiPaket({ name: n }, s)), sisa = new Map();
    if (!hilang.length || (!kiriman && hilang.length > 1)) return;
    moves.forEach(([n, q]) => sisa.set(n, (sisa.get(n) || 0) + (+q || 0)));
    s.items.forEach(it => stockParts(it[0], +it[1] || 0, s, kiriman).forEach(([n, q]) => { if (n !== it[0] && sisa.has(n)) sisa.set(n, sisa.get(n) - q); }));
    const satu = hilang.length === 1, banyak = satu ? sumBy(s.items.filter(it => it[0] === hilang[0]), it => +it[1] || 0) : 1;
    const isi = banyak > 0 ? [...sisa].filter(x => x[1] > 0.002).map(([n, q]) => [n, Math.round(q / banyak * 1e6) / 1e6]) : [];
    if (isi.length) (s.isiPaket = s.isiPaket || []).push([satu ? hilang[0] : '', isi]);
  }
  // Baris jualan, ditambah isi paket yang tidak jelas miliknya sebagai baris biasa.
  const barisStok = s => [...(s.items || []), ...((s.isiPaket || []).find(x => !x[0])?.[1] || [])];
  // Berapa paket yang masih bisa dibuat, dan barang mana yang paling sedikit.
  const cukupPaket = window.nekoCukupPaket = isi => {
    const butuh = new Map(), r = { n: Infinity, nama: '' }, stok = n => products.find(p => p.name === n)?.stock;
    isi.forEach(([n, q]) => (stok(n) === undefined ? [[n, q]] : stockParts(n, q)).forEach(([x, y]) => butuh.set(x, (butuh.get(x) || 0) + y)));
    butuh.forEach((q, x) => { const k = porsi(stok(x), q); if (k < r.n) { r.n = k; r.nama = x; } });
    return r.n === Infinity ? { n: 0, nama: '' } : r;
  };
  const stockShort = parts => {
    const need = new Map();
    parts.forEach(([n, q]) => need.set(n, (need.get(n) || 0) + q));
    return [...need].map(([n, q]) => [n, q, +products.find(p => p.name === n)?.stock || 0]).filter(([, q, ada]) => q > ada + 0.002);
  };
  // Retur menu resep. masak = bagian modal yang tetap jadi biaya: 0 = belum dimasak dan bahannya kembali, 1 = sudah dimasak.
  // Paket yang isinya campuran memakai porsi modal menu resepnya saja. Tanpa tanda ini = barang biasa, atau retur dari versi lama.
  const lewatResep = (name, sale) => stockParts(name, 1, sale).some(x => x[2]);
  window.nekoPakaiResep = (sale, name) => stockParts(name, 1, sale).some(([n, , resep]) => resep && (sale.stockMoves || []).some(m => m[0] === n));
  window.nekoMasak = (sale, name, mentah) => {
    if (!nekoPakaiResep(sale, name)) return {};
    if (mentah) return { masak: 0 };
    const isi = isiPaket(barang(name) || { name }, sale);
    if (!isi) return { masak: 1 };
    const modal = isi.map(([n, q]) => [lewatResep(n, sale), (+products.find(p => p.name === n)?.cost || 0) * q]), semua = modal.reduce((a, x) => a + x[1], 0);
    return { masak: semua ? modal.reduce((a, x) => a + (x[0] ? x[1] : 0), 0) / semua : 1 };
  };
  const cartParts = () => cart.flatMap(x => stockParts(x.name, +x.qty || 0));
  // Satu pemeriksaan untuk semua cara menambah barang. Toleransi 0,002 karena stok eceran dibulatkan 3 angka.
  const stokCukup = window.nekoStokCukup = (name, add) => {
    const parts = stockParts(name, add), mine = new Set(parts.map(x => x[0])), hilang = parts.find(([n]) => !products.some(p => p.name === n));
    if (hilang) { notify(`${hilang[0]} sudah dihapus dari daftar barang, jadi ${name} tidak bisa dijual. ${barang(name)?.bundle?.some(x => x[0] === hilang[0]) ? `Buka paketnya di ${thirdLabel()}, lalu ketuk Buang.` : 'Buat ulang tanpa barang itu.'}`); return false; }
    const short = stockShort([...cartParts(), ...parts]).find(x => mine.has(x[0]));
    if (!short) return true;
    notify(products.some(p => p.name === name && Array.isArray(p.bundle)) ? `Stok ${short[0]} tidak cukup untuk paket ini.` : ecerBase({ name }) || bigBase({ name }) || short[0] === name ? 'Jumlah melebihi stok tersedia.' : `Bahan ${short[0]} tidak cukup.`);
    return false;
  };
  function pushLine(p, line) {
    if (!stokCukup(line.name, line.qty)) return;
    const same = cart.find(x => x.name === line.name && (x.note || '') === (line.note || ''));
    if (same) { same.qty = round3(same.qty + line.qty); if (line.amount) { same.amount += line.amount; same.amountQty = same.qty; } }
    else cart.push({ price: p.price, note: '', unit: p.unit || 'pcs', ...line });
    closeModal();
    cartBeep();
    notify(line.name + ' ditambahkan');
    renderPOS();
  }
  const WEIGHT = /^(kg|ons|gram|gr|g|liter|ltr|l)$/i;
  // Kategori makanan, juga gabungan "Makanan & Minuman": hanya yang namanya diawali kata minuman ("Es Teh"), bukan "Roti Susu". Di gabungan, "Caffe Latte" juga minuman.
  const isDrink = p => p.type !== 'Bahan Baku' && (/makan/i.test(p.category) ? /^\s*(minum|es\b|iced?\b|kopi|coffee|teh|latte|matcha|susu)/i.test(p.name) || (/minum/i.test(p.category) && /\blatte\b/i.test(p.name))
    : /minum|kopi|coffee|teh|latte|matcha|susu/i.test(`${p.category} ${p.name}`));
  // Semua cara menambah barang ke keranjang lewat sini: jasa, satuan besar, lalu barang satuan kecil.
  window.addCart = function (name) {
    const p = products.find(x => x.name === name);
    if (!readOnly()) {
      if (p && Array.isArray(p.bundle)) p.stock = JASA_STOCK; // stok paket tidak dihitung sendiri: yang dicek stok barang isinya
      if (isJasa(p) && feat('jasa')) return askJasa(p);
    }
    if (blockWrite()) return;
    const r = p && unitRule(p);
    // Aturan lama yang satuan besarnya sama dengan satuan barang ("1 kg = 1000 gram" untuk barang per kg) tidak ditawarkan.
    if (r && r.large.trim().toLowerCase() !== (p.unit || 'pcs').trim().toLowerCase()) return askSatuan(p, r);
    tambahKecil(name);
  };
  function adaStok(name) {
    const p = products.find(x => x.name === name);
    if (p && (+p.stock || 0) > 0) return p;
    notify('Stok produk habis atau produk tidak ditemukan.');
  }
  function tambahKecil(name) {
    const p = adaStok(name);
    if (!p) return;
    if (feat('opsi') && isDrink(p) && !(feat('ecer') && p.ecer)) return askOpsi(p);
    if (feat('timbang') && WEIGHT.test(p.unit || '')) return askWeight(p);
    if (feat('ecer') && p.ecer) return askEcer(p);
    tambahSatu(name);
  }
  function tambahSatu(name) {
    if (!stokCukup(name, 1)) return;
    const p = adaStok(name), line = cart.find(x => x.name === name);
    if (!p) return;
    if (line && line.qty >= p.stock) { notify('Jumlah melebihi stok tersedia.'); return; }
    if (line) line.qty = round3(line.qty + 1);
    else cart.push({ name, price: p.price, qty: 1, note: '', unit: p.unit || 'pcs' });
    cartBeep(); notify(name + ' ditambahkan ke keranjang'); renderPOS();
  }
  function askSatuan(p, r) {
    openThemedModal(esc(p.name), `<div class="themed-form sb-pick">
      <button type="button" class="sb-pick-btn" data-big="0"><b>1 ${esc(p.unit || r.base || 'pcs')}</b><small>${rupiah(basePrice(p, 1))}</small></button>
      <button type="button" class="sb-pick-btn" data-big="1"><b>1 ${esc(r.large)}</b><small>isi ${jml(+r.factor)} ${esc(r.base || p.unit || 'pcs')} · ${rupiah(basePrice(p, +r.factor) * +r.factor)}</small></button></div>`);
    document.querySelectorAll('[data-big]').forEach(b => b.onclick = () => {
      closeModal();
      if (b.dataset.big !== '1') return tambahKecil(p.name);
      const lineName = `${p.name} (${r.large})`;
      if (!stokCukup(lineName, 1)) return;
      const same = cart.find(x => x.name === lineName);
      if (same) same.qty = round3(same.qty + 1); else cart.push({ name: lineName, qty: 1, unit: r.large, price: basePrice(p, +r.factor) * +r.factor, note: '' });
      cartBeep(); notify(lineName + ' ditambahkan'); renderPOS();
    });
  }
  function askJasa(p) {
    openThemedModal(esc(p.name), `<form class="themed-form" id="jasa-form"><label>Harga jasa<input name="price" type="number" inputmode="numeric" min="0" value="${+p.price || 0}" required></label><label>Catatan (opsional)<input name="note" maxlength="60" placeholder="Contoh: nomor HP pelanggan"></label><button class="gradient-button" type="submit">Masukkan ke keranjang</button></form>`);
    const f = document.getElementById('jasa-form');
    f.price.select();
    f.onsubmit = e => {
      e.preventDefault();
      cart.push({ name: p.name, price: Math.max(0, Math.round(+f.price.value || 0)), qty: 1, note: strip(f.note.value.trim()), unit: 'jasa', fixed: true });
      closeModal(); cartBeep(); notify(p.name + ' ditambahkan ke keranjang'); renderPOS();
    };
  }
  // Tombol + dan - di keranjang: barang utuh, eceran, dan satuan besar.
  window.updateCartQty = function (i, delta) {
    const x = cart[i];
    if (delta < 0 && ketukSisa()) return;
    if (delta > 0 && !stokCukup(x.name, delta)) return;
    const utuh = !ecerBase(x) && !bigBase(x) && products.find(p => p.name === x.name), next = round3(x.qty + delta);
    if (next <= 0) dropLine(i);
    else if (delta > 0 && utuh && next > utuh.stock) { notify('Jumlah melebihi stok tersedia.'); return; }
    else x.qty = next;
    if (delta > 0) cartBeep();
    openCart();
  };
  const baseOpenCart = openCart;
  openCart = function () {
    reprice();
    baseOpenCart.apply(this, arguments);
    if (feat('bon')) content.querySelectorAll('[onclick*="saveCurrentBill"]').forEach(b => b.innerHTML = nekoIcon('receipt') + (activeBillId ? ' Simpan ke bon' : ' Simpan jadi bon'));
  };

  // Tombol minus di kartu layar Jual.
  window.nekoKurangKartu = name => {
    if (ketukSisa()) return;
    const p = products.find(x => x.name === name), lines = p ? barisKartu(p) : [];
    const kurang = line => { line.qty = round3(line.qty - 1); if (line.qty <= 0) dropLine(cart.indexOf(line)); renderPOS(); };
    if (lines.length > 1) askKurang(p, lines, kurang); else if (lines.length) kurang(lines[0]);
  };
  // Layar Jual dan Hitung cepat: barang yang sama ada di beberapa baris (utuh, eceran, dus, atau beda catatan), jadi ditanya mana yang dikurangi.
  function askKurang(p, lines, kurangi) {
    openThemedModal(`Kurangi ${esc(p.name)}`, `<div class="themed-form sb-pick">${lines.map((x, i) => `<button type="button" class="sb-pick-btn" data-kurang="${i}"><b>${jml(x.qty)} ${esc(x.unit || 'pcs')}</b><small>${rupiah(Math.round(x.price * x.qty))}${x.note ? ' · ' + esc(x.note) : ''}</small></button>`).join('')}</div>`);
    document.querySelectorAll('[data-kurang]').forEach(b => b.onclick = () => { closeModal(); kurangi(lines[+b.dataset.kurang]); });
  }
  function askEcer(p) {
    openThemedModal(esc(p.name), `<div class="themed-form sb-pick">
      <button type="button" class="sb-pick-btn" data-ecer="0"><b>1 ${esc(p.unit || 'pcs')}</b><small>${rupiah(p.price)}</small></button>
      <button type="button" class="sb-pick-btn" data-ecer="1"><b>1 ${esc(p.ecer.unit)} (eceran)</b><small>${rupiah(p.ecer.price)} · isi ${jml(p.ecer.isi)} per ${esc(p.unit || 'pcs')}</small></button></div>`);
    document.querySelectorAll('[data-ecer]').forEach(b => b.onclick = () => {
      if (b.dataset.ecer === '1') pushLine(p, { name: p.name + ECER, qty: 1, unit: p.ecer.unit, price: p.ecer.price });
      else { closeModal(); tambahSatu(p.name); }
    });
  }

  function askWeight(p) {
    const u = esc(p.unit), chips = /ons/i.test(p.unit) ? [1, 2, 5] : /^g/i.test(p.unit) ? [100, 250, 500] : [0.25, 0.5, 1, 2];
    openThemedModal(`Berapa ${esc(p.name)}?`, `<form class="themed-form" id="weight-form">
      <div class="sb-seg"><button type="button" class="on" data-wmode="berat">Berat (${u})</button><button type="button" data-wmode="harga">Seharga Rp</button></div>
      <label><span id="w-label">Berat dalam ${u}</span><input id="w-val" type="number" step="any" min="0" inputmode="decimal" required></label>
      <div class="quick-pay" id="w-chips"></div>
      <p class="sb-muted" id="w-prev">Harga ${rupiah(p.price)} per ${u}</p>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Masukkan</button></div></form>`);
    let mode = 'berat';
    const val = document.getElementById('w-val'), prev = document.getElementById('w-prev');
    const qty = () => mode === 'berat' ? round3(+val.value || 0) : round3((+val.value || 0) / p.price);
    const paint = () => { prev.textContent = (+val.value || 0) > 0 ? `${jml(qty())} ${p.unit} = ${rupiah(Math.round(qty() * p.price))}` : `Harga ${rupiah(p.price)} per ${p.unit}`; };
    const setMode = m => {
      mode = m;
      // "Seharga Rp" = kolom uang bertitik, "Berat" = kolom jumlah yang boleh pecahan.
      if (val.dataset.money || val.dataset.jumlah) { delete val.value; delete val.dataset.money; delete val.dataset.jumlah; val.setCustomValidity(''); val.type = 'number'; }
      (m === 'harga' ? moneyify : jumlahkan)(val);
      document.querySelectorAll('[data-wmode]').forEach(b => b.classList.toggle('on', b.dataset.wmode === m));
      document.getElementById('w-label').textContent = m === 'berat' ? `Berat dalam ${p.unit}` : 'Pembeli minta seharga (Rp)';
      document.getElementById('w-chips').innerHTML = (m === 'berat' ? chips : [2000, 5000, 10000, 20000]).map(c => `<button type="button" data-chip="${c}">${m === 'berat' ? jml(c) + ' ' + u : rupiah(c)}</button>`).join('');
      document.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => { val.value = b.dataset.chip; paint(); });
      val.value = ''; paint(); val.focus();
    };
    document.querySelectorAll('[data-wmode]').forEach(b => b.onclick = () => setMode(b.dataset.wmode));
    val.oninput = paint;
    setMode('berat');
    document.getElementById('weight-form').onsubmit = e => {
      e.preventDefault();
      if (qty() <= 0) return;
      if (mode === 'harga') pushLine(p, { name: p.name, qty: qty(), amount: +val.value, note: 'seharga' });
      else pushLine(p, { name: p.name, qty: qty() });
    };
  }

  const OPSI = [['Ukuran', [['Regular', 0], ['Large', 4000]]], ['Gula', [['Normal', 0], ['Less', 0], ['No sugar', 0]]], ['Es', [['Normal', 0], ['Less ice', 0], ['Hot', 0]]], ['Tambahan', [['Shot espresso', 5000], ['Oat milk', 6000]], true]];
  function askOpsi(p) {
    openThemedModal(esc(p.name) + ' · ' + rupiah(p.price), `<form class="themed-form" id="opsi-form">${OPSI.map(([g, vals, multi]) => `<div class="sb-opt"><b>${g}</b><div>${vals.map(([v, add], i) => `<label><input type="${multi ? 'checkbox' : 'radio'}" name="${g}" value="${v}" data-add="${add}" ${!multi && i === 0 ? 'checked' : ''}><span>${multi ? '+ ' : ''}${v}${add ? ' ' + add / 1000 + 'rb' : ''}</span></label>`).join('')}</div></div>`).join('')}
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Masukkan</button></div></form>`);
    document.getElementById('opsi-form').onsubmit = e => {
      e.preventDefault();
      const form = e.currentTarget, picked = [...form.querySelectorAll('input:checked')];
      // Catatan hanya berisi pilihan yang bukan bawaan (Regular/Normal tidak ditulis).
      const note = picked.filter(i => i.type === 'checkbox' || i !== form.querySelector(`input[name="${i.name}"]`)).map(i => i.type === 'checkbox' ? '+' + i.value : i.value).join(' · ');
      pushLine(p, { name: p.name, qty: 1, note, extra: picked.reduce((a, i) => a + (+i.dataset.add || 0), 0) });
    };
  }

  // ----- stok: eceran, bahan resep, modal per menu -----
  function recipeCost(r) { return r.items.reduce((a, it) => a + (+(products.find(m => m.name === it.name) || {}).cost || 0) * it.qty, 0); }
  // Modal paket mengikuti modal isinya. null = bukan paket, atau ada isi yang sudah dihapus (modal terakhir dipakai).
  const bundleCost = b => {
    if (!Array.isArray(b.bundle)) return null;
    const isi = b.bundle.map(([n, q]) => [products.find(p => p.name === n), q]);
    return isi.every(x => x[0]) ? isi.reduce((a, [p, q]) => a + (+p.cost || 0) * q, 0) : null;
  };
  // Tambahan 1e-9: 9,6 / 0,1 di komputer jadi 95,99999999999999. Bahan yang memang kurang tetap dibulatkan turun.
  const porsi = (stok, butuh) => Math.floor((+stok || 0) / (butuh || 1) + 1e-9);
  function applyHpp() {
    if (feat('hpp')) productRecipes.forEach(r => {
      const p = products.find(x => x.name === r.product);
      if (!p || !r.items || !r.items.length) return;
      p.cost = Math.round(recipeCost(r));
      p.stock = Math.min(...r.items.map(it => porsi((products.find(m => m.name === it.name) || {}).stock, it.qty)));
    });
    // Sesudah resep, karena isi paket bisa menu yang modalnya baru dihitung di atas.
    products.forEach(b => { b.cost = bundleCost(b) ?? b.cost; });
  }
  // Stok sesudah jualan, untuk jualan di HP ini dan kiriman HP kasir. Urutan langkahnya menentukan angka: jangan ditukar.
  window.applySaleStock = function (sale) {
    const items = sale.items || [], diHpKasir = paired(), stok = n => +barang(n)?.stock || 0;
    // 1. Kebutuhan dan stok barang dasar sebelum dipotong, untuk tahu mana yang terjual melebihi stok.
    const butuh = new Map();
    if (!sale.device) items.forEach(it => { const p = barang(it[0]); if (p) catatIsi(sale, p, isiPaket(p)); });
    if (!diHpKasir) barisStok(sale).forEach(it => stockParts(it[0], +it[1] || 0, sale).forEach(([n, q]) => { if (barang(n) && !lewatResep(n) && !Array.isArray(barang(n).bundle)) butuh.set(n, (butuh.get(n) || 0) + q); }));
    const isi = [...butuh].map(([n, q]) => [n, round3(q), stok(n)]);
    // 2. Barang itu sendiri. short = yang terjual tetapi tidak terpotong karena stok tercatat kurang, supaya batal dan retur tidak mengembalikan lebih dari yang dipotong.
    const short = [];
    items.forEach(it => {
      const p = barang(it[0]);
      if (!p || isiPaket(p, sale)) return; // paket: langkah 6
      const had = +p.stock || 0, qty = +it[1] || 0, left = Math.max(0, round3(had - qty)), lack = round3(qty - (had - left));
      if (lack > 0) short.push([p.name, lack]);
      p.stock = left;
    });
    if (short.length) sale.short = short; else delete sale.short;
    addMemberRevenue(sale, sale.total);
    // 3. Eceran dan bahan resep. Semua potongan dicatat di jualan, supaya "Batalkan jualan" bisa mengembalikannya persis.
    const moves = [], take = (p, qty) => moves.push([p.name, potongStok(p, qty)]);
    items.forEach(it => {
      const e = it[0].endsWith(ECER) && products.find(p => p.name === it[0].slice(0, -ECER.length) && p.ecer);
      if (e) take(e, (+it[1] || 0) / e.ecer.isi);
      // Eceran dan satuan besar memakai resep barang aslinya.
      const big = bigBase({ name: it[0] }), menu = e ? e.name : big ? big.p.name : it[0], n = (+it[1] || 0) * (e ? 1 / e.ecer.isi : big ? big.factor : 1);
      const r = feat('hpp') && productRecipes.find(x => x.product === menu);
      if (r) r.items.forEach(b => { const m = barang(b.name); if (m) take(m, b.qty * n); });
    });
    if (!moves.length) delete sale.stockMoves; // jualan dari HP kasir membawa catatan potongannya sendiri
    applyHpp();
    // 4. Satuan besar (dus).
    items.forEach(it => { const big = bigBase({ name: it[0] }); if (big) take(big.p, (+it[1] || 0) * big.factor); });
    applyHpp();
    // 5. Stok jasa dan paket berisi tidak berkurang.
    products.forEach(p => { if (isJasa(p) || Array.isArray(p.bundle)) p.stock = JASA_STOCK; });
    // 6. Paket: stok barang isinya ikut berkurang.
    items.forEach(it => {
      if (!isiPaket(barang(it[0]) || { name: it[0] }, sale)) return;
      stockParts(it[0], +it[1] || 0, sale).forEach(([n, q]) => { const p = barang(n); if (p) take(p, q); });
      applyHpp();
    });
    barisStok(sale).slice(items.length).forEach(it => stockParts(it[0], it[1], sale).forEach(([n, q]) => { const p = barang(n); if (p) take(p, q); }));
    if (moves.length) sale.stockMoves = moves;
    logActivity('Penjualan', `${sale.id} · ${rupiah(+sale.total || 0)} · ${sale.payment || ''}`);
    if (diHpKasir) { setTimeout(kasirSync, 500); return; } // jualan baru langsung dicoba kirim
    // 7. Jualan melebihi stok, dan jualan yang baru sampai sesudah stoknya dihitung (lihat tanyaAktif).
    const potong = isi.map(([n, q, tadi]) => [n, q, round3(tadi - stok(n))]), lebih = potong.flatMap(([n, q, p]) => {
      // Yang sudah ditagih sebagai titipan tidak disebut lagi sebagai kelebihan.
      const kurang = round3(q - p), a = Math.min(kurang, sumBy((sale.titip || []).filter(t => settingsData.consignments.some(c => c.id === t[0] && c.product === n)), t => t[3]));
      return [[n, a, 1], [n, round3(kurang - a)]];
    }).filter(x => x[1] > 0.002);
    const tanya = sale.device && sale.timestamp > 0 ? potong.filter(([n]) => barang(n).dihitung > sale.timestamp).map(x => [...x, barang(x[0]).dihitung]) : [];
    if (lebih.length) sale.lebih = lebih; else delete sale.lebih;
    if (tanya.length) sale.tanya = tanya; else delete sale.tanya;
  };
  // Modal satu jualan menurut modal barang sekarang. baris = [{ name, qty }].
  function modalJual(baris) {
    const jumlah = modal => baris.reduce((a, x) => a + modal(x) * x.qty, 0);
    // Dibulatkan dulu sebelum modal satuan besar ditambahkan, supaya angkanya sama dengan jualan lama.
    const modalKecil = Math.round(jumlah(x => barang(x.name)?.cost || 0) + jumlah(x => { const e = ecerBase(x); return e ? (+e.cost || 0) / e.ecer.isi : 0; }));
    return Math.round(modalKecil + jumlah(x => { const big = bigBase(x); return big ? (+big.p.cost || 0) * big.factor : 0; }));
  }
  // Isi satu jualan dari keranjang dan layar bayar. Belum disimpan dan belum memotong stok.
  window.makeSale = function (status = 'Lunas', payment = checkoutState.payment) {
    applyHpp();
    const total = checkoutGrand(), paid = status === 'Lunas' ? Math.max(total, +checkoutState.paid || 0) : 0, member = selectedCartMember();
    const sale = {
      id: 'SAL-RK2161-' + Date.now() + '-' + idTail(), channel: posChannel, date: new Date().toLocaleString('id-ID'), timestamp: Date.now(), total, status,
      payment: payment === 'Lainnya' ? (checkoutState.otherPayment || 'Lainnya') : payment, count: jumlahItem(), discount: checkoutDiscount(), tax: checkoutTax(), service: checkoutService(),
      costTotal: modalJual(cart),
      branch: settingsData.branches[0], member: member?.name || '', ...(member ? { memberId: checkoutState.memberId } : {}),
      items: cart.map(x => [x.name, x.qty, Math.round(x.price * x.qty), x.note || '']), subtotal: checkoutSubtotal(), extraName: checkoutState.extraName, extraAmount: checkoutExtra(),
      paid, change: Math.max(0, paid - total), note: checkoutState.orderNote, detail: checkoutState.detail, buyer: (checkoutState.buyer || '').trim()
    };
    if (feat('opsi')) {
      sale.queue = 'A' + (sales.filter(x => x.queue && saleDay(x) === today()).length + 1);
      sale.cupName = sale.buyer;
    }
    sale.cashier = currentUserName() || currentRole() || '-';
    if (sale.items.length > 1) sale.itemCosts = modalBaris(sale);
    const belum = barisBelum(sale.items);
    if (belum.length) sale.modalBelum = belum;
    if (activeShiftId) sale.shift = activeShiftId;
    if (checkoutState.split) { sale.split = checkoutState.split; sale.payment = checkoutState.split.map(x => x[0]).join(' + '); }
    // Nomor jualannya ditulis sebelum jualan disimpan. Kalau aplikasi mati di tengah, saat dibuka lagi kelihatan sudah dibayar atau belum.
    if (membayar) simpanKeranjang(sale.id);
    return sale;
  };

  // ----- layar bayar: kasbon dan nama di cup -----
  function checkoutExtras() {
    const methods = content.querySelector('.payment-methods');
    // Nama pembeli selalu bisa diisi; tercetak di struk sebagai Customer (dan nama di cup untuk kafe).
    if (methods) {
      methods.previousElementSibling.insertAdjacentHTML('beforebegin', `<label class="checkout-field">${feat('opsi') ? 'Nama di cup / pembeli' : 'Nama pembeli (boleh kosong)'}<input id="buyer-name" maxlength="30" placeholder="Contoh: Dina" value="${esc(checkoutState.buyer || '')}"></label>`);
      document.getElementById('buyer-name').oninput = e => checkoutState.buyer = e.target.value;
    }
    if (!feat('kasbon') || !methods) return;
    const on = checkoutState.payment === 'Kasbon';
    methods.insertAdjacentHTML('beforeend', `<button class="${on ? 'active' : ''}" id="pay-kasbon">${nekoIcon('book')} Kasbon</button>`);
    document.getElementById('pay-kasbon').onclick = () => { checkoutState.payment = 'Kasbon'; renderCheckout(); };
    if (!on) return;
    const paid = document.getElementById('amount-paid');
    paid.closest('label').hidden = true;
    content.querySelectorAll('.quick-pay').forEach(x => x.hidden = true);
    const names = kasbonPeople().map(d => `<option value="${esc(d.name)}">`).join('');
    paid.closest('label').insertAdjacentHTML('afterend', `<div class="sb-kasbon-fields"><label class="checkout-field">Nama yang ngutang<input id="kb-name" list="kb-names" maxlength="40" placeholder="Contoh: Mas Rudi" value="${esc(checkoutState.debtor || checkoutState.buyer || '')}"></label><datalist id="kb-names">${names}</datalist>
      <label class="checkout-field">No. WA (untuk tagih, boleh kosong)<input id="kb-phone" inputmode="tel" maxlength="24" placeholder="0812..." value="${esc(checkoutState.debtorPhone || '')}"></label></div>`);
    const nm = document.getElementById('kb-name'), ph = document.getElementById('kb-phone');
    nm.oninput = () => { checkoutState.debtor = nm.value; const d = kasbonPeople().find(x => x.name.toLowerCase() === nm.value.trim().toLowerCase()); if (d && d.phone && !ph.value) { ph.value = '0' + d.phone.slice(2); checkoutState.debtorPhone = ph.value; } };
    ph.oninput = () => checkoutState.debtorPhone = ph.value;
  }
  window.completePayment = function () {
    if (kunciNonaktif()) return;
    const n = sales.length, was = { sales: [...sales], products: products.map(p => ({ ...p })), receivables: [...receivables], members: members.map(m => ({ ...m })), openBills: [...openBills], activityLog, cart, activeBillId, posChannel, checkoutState: { ...checkoutState } };
    membayar = true;
    try { catatJualan(); } finally { membayar = false; }
    if (sales.length === n || !window.nekoSaveFailed) { simpanKeranjang(); return; }
    // Jualan yang gagal tersimpan tidak boleh terlihat berhasil: semuanya dikembalikan dan keranjang tetap ada.
    ({ sales, products, receivables, members, openBills, activityLog, cart, activeBillId, posChannel, checkoutState } = was);
    posView = 'checkout'; renderCheckout();
    notify('Jualan TIDAK tersimpan karena memori penuh. Unduh cadangan dan hapus beberapa foto barang, lalu bayar lagi.');
  };
  function catatJualan() {
    reprice();
    const kasbon = checkoutState.payment === 'Kasbon', name = (checkoutState.debtor || checkoutState.buyer || '').trim(), phone = checkoutState.debtorPhone ? normalizePhone(checkoutState.debtorPhone) : '';
    if (kasbon) {
      if (!name) { notify('Isi nama yang ngutang.'); document.getElementById('kb-name')?.focus(); return; }
      if (checkoutState.debtorPhone && !phone) { notify('Nomor WA belum benar. Contoh: 0812 3456 7890'); return; }
    } else {
      if (checkoutState.payment === 'Lainnya' && !checkoutState.otherPayment?.trim()) { notify('Isi nama metode pembayaran.'); return; }
      if ((+checkoutState.paid || 0) < checkoutGrand()) { notify('Jumlah bayar masih kurang.'); return; }
    }
    const sale = kasbon ? makeSale('Kasbon', 'Kasbon') : makeSale('Lunas');
    if (kasbon) { sale.member = name; sale.debtorPhone = phone; }
    sales.unshift(sale);
    applySaleStock(sale);
    if (kasbon) {
      receivables.push({ name, phone, amount: sale.total, paid: 0, due: '', note: 'Kasbon ' + sale.id, created: Date.now(), date: localISO(new Date()) });
      logActivity('Kasbon', `${name} · ${rupiah(sale.total)}`);
    }
    if (activeBillId) openBills = openBills.filter(b => b.id !== activeBillId);
    lastReceipt = sale; resetCart();
    saveBills();
    renderReceipt(sale);
    notify(kasbon ? `Kasbon ${name} dicatat: ${rupiah(sale.total)}` : 'Pembayaran berhasil. Stok diperbarui.');
  }

  // ----- Kasbon -----
  function kasbonPeople() {
    const map = {};
    receivables.forEach((r, i) => {
      const left = (+r.amount || 0) - (+r.paid || 0);
      if (left <= 0) return;
      const key = String(r.name || '').trim().toLowerCase();
      const d = map[key] = map[key] || { name: r.name, phone: '', left: 0, rows: [], since: Infinity };
      d.left += left; d.rows.push(i); d.phone = r.phone || d.phone; d.since = Math.min(d.since, r.created || Infinity);
    });
    return Object.values(map).sort((a, b) => b.left - a.left);
  }
  const initials = n => String(n).trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  function renderKasbon() {
    const people = kasbonPeople();
    content.innerHTML = `<div class="sb-hero"><small>Total kasbon belum dibayar</small><div class="sb-big">${rupiah(people.reduce((a, d) => a + d.left, 0))}</div><div class="sb-sub">${people.length} orang</div></div>
      <button type="button" class="sb-jual sb-jual-soft" id="kb-add">${nekoIcon('plus')}Catat kasbon</button>
      ${people.map((d, i) => `<div class="sb-bon kasbon"><span class="sb-av">${esc(initials(d.name))}</span><p>${esc(d.name)}<small>${d.rows.length} catatan${isFinite(d.since) ? ' · sejak ' + new Date(d.since).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : ''}</small></p><b>${rupiah(d.left)}</b>
        <div class="sb-bon-act">${d.phone ? `<button type="button" class="sb-chip" data-wa="${i}">Tagih WA</button>` : ''}<button type="button" class="sb-chip" data-bayar="${i}">Bayar</button></div></div>`).join('') || '<p class="sb-muted">Tidak ada kasbon. Kasbon tercatat dari tombol Kasbon di layar bayar.</p>'}`;
    document.getElementById('kb-add').onclick = kasbonForm;
    content.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => {
      const d = people[+b.dataset.wa];
      const text = `Halo ${d.name}, ini dari ${settingsData.profile.brand || 'warung'}. Catatan kasbon sampai hari ini ${rupiah(d.left)}. Kalau sudah longgar boleh dibayar ya. Terima kasih 🙏`;
      window.open(`https://wa.me/${d.phone}?text=${encodeURIComponent(text)}`, '_blank');
    });
    content.querySelectorAll('[data-bayar]').forEach(b => b.onclick = () => payKasbon(people[+b.dataset.bayar]));
  }
  function payKasbon(d) {
    const rows = d.rows.map(i => receivables[i]);
    openThemedModal('Bayar kasbon · ' + esc(d.name), `<form class="themed-form" id="kb-pay"><p>Sisa kasbon <b>${rupiah(d.left)}</b></p><label>Dibayar<input name="amount" type="number" min="1" value="${d.left}" inputmode="numeric" required></label>
      <label>Dibayar pakai<select name="method">${(settingsData.payments || ['Tunai']).map(p => `<option>${esc(p)}</option>`).join('')}</select></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('kb-pay').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), given = +f.get('amount') || 0, method = f.get('method');
      let n = Math.min(d.left, given);
      if (n <= 0) { notify('Isi jumlah yang dibayar.'); return; }
      // Sisa bisa berubah selama formulir terbuka, karena pembayaran di HP lain baru masuk.
      if (rows.reduce((a, r) => a + (receivables.includes(r) ? Math.max(0, (+r.amount || 0) - (+r.paid || 0)) : 0), 0) !== d.left) { closeModal(); showWorkspace('Kasbon'); notify(`Sisa kasbon ${d.name} baru saja berubah. Cek lagi sebelum mencatat pembayaran.`); return; }
      logActivity('Bayar kasbon', `${d.name} · ${rupiah(n)}`);
      rows.forEach(r => { const take = Math.min(n, (+r.amount || 0) - (+r.paid || 0)); if (take <= 0) return; r.paid = (+r.paid || 0) + take; n -= take; (r.pays = r.pays || []).push({ id: nomorBayar(), at: Date.now(), amount: take, method }); settleKasbon(r); });
      setTimeout(() => { kasirSync(); ownerSync(); }, 500);
      saveNekoData(); closeModal(); showWorkspace('Kasbon'); notify(given > d.left ? `Pembayaran dicatat, kasbon lunas. Kembalian ${rupiah(given - d.left)}.` : 'Pembayaran kasbon dicatat.');
    };
  }
  function kasbonForm() {
    openThemedModal('Catat kasbon', `<form class="themed-form" id="kb-form"><label>Nama<input name="name" required maxlength="40" placeholder="Contoh: Mas Rudi"></label>
      <label>Jumlah (Rp)<input name="amount" type="number" min="1" inputmode="numeric" required></label><label>No. WA (boleh kosong)<input name="phone" inputmode="tel" maxlength="24"></label><label>Catatan<input name="note" maxlength="60" placeholder="Contoh: rokok 1 bungkus"></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('kb-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), phone = f.get('phone') ? normalizePhone(f.get('phone')) : '';
      if (f.get('phone') && !phone) return notify('Nomor WA belum benar.');
      if (!(+f.get('amount') > 0)) return notify('Isi jumlah kasbonnya.');
      if (!nekoYakin(e.currentTarget, `Simpan kasbon ${rupiah(+f.get('amount'))} untuk ${String(f.get('name')).trim()}?`)) return;
      receivables.push({ name: String(f.get('name')).trim(), phone, amount: +f.get('amount'), paid: 0, due: '', note: String(f.get('note') || ''), created: Date.now(), date: localISO(new Date()), ...(paired() ? { ref: newKasbonRef() } : {}) });
      setTimeout(kasirSync, 500);
      saveNekoData(); closeModal(); renderKasbon(); notify('Kasbon dicatat.');
    };
  }

  // ----- Bon meja / nama -----
  let bonLabel = '';
  const baseResetCart = resetCart;
  // Harga ojol hanya untuk satu pesanan: mati sesudah dibayar atau disimpan jadi bon. Channel di mode lengkap tidak disentuh.
  resetCart = function () { baseResetCart(); bonLabel = ''; if (isSimple() && isOjol()) posChannel = settingsData.channels[0]; };
  // Keranjang yang dikosongkan bisa diisi lagi untuk pesanan yang sama, jadi harga ojolnya tetap.
  const baseAbandon = abandonCart;
  abandonCart = function () { const ch = posChannel; baseAbandon.apply(this, arguments); posChannel = ch; };
  const baseSaveBill = saveCurrentBill;
  // Bill selalu bernama: nama pembeli (atau meja) diminta dulu, lalu jadi judul bill dan Customer di struk.
  saveCurrentBill = function () {
    if (!cart.length) return baseSaveBill.apply(this, arguments);
    const old = activeBillId && openBills.find(b => b.id === activeBillId);
    const finish = label => {
      const id = activeBillId, before = new Set(openBills.map(b => b.id));
      const buyer = (isMeja(label) || old ? (checkoutState.buyer || (old && old.buyer) || '').trim() : '') || (isMeja(label) ? '' : label);
      baseSaveBill();
      const bill = openBills.find(b => b.id === id) || openBills.find(b => !before.has(b.id));
      if (bill) Object.assign(bill, { label, buyer, started: (old && old.started) || Date.now() });
      bonLabel = '';
      saveBills();
      notify(`Bill ${label} disimpan, belum dibayar.`);
      if (isSimple() && feat('bon')) showWorkspace('Bon Terbuka');
    };
    const known = (old && (old.label || old.buyer)) || bonLabel;
    if (known) return finish(known);
    askBonLabel(finish);
  };
  function askBonLabel(done) {
    const meja = feat('bon');
    openThemedModal('Nama pembeli', `<form class="themed-form" id="bon-form"><label>${meja ? 'Nama pembeli atau meja' : 'Nama pembeli'}<input name="label" required maxlength="30" placeholder="${meja ? 'Contoh: Pak Udin / Meja 3' : 'Contoh: Pak Udin'}" value="${esc((checkoutState.buyer || '').trim())}"></label>
      ${meja ? `<div class="quick-pay">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-meja="Meja ${n}">Meja ${n}</button>`).join('')}</div>` : ''}
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan bill</button></div></form>`);
    setTimeout(() => document.querySelector('#bon-form [name=label]')?.focus(), 50);
    const form = document.getElementById('bon-form');
    form.querySelectorAll('[data-meja]').forEach(b => b.onclick = () => { form.label.value = b.dataset.meja; });
    form.onsubmit = e => { e.preventDefault(); const v = form.label.value.trim(); if (!v) return; closeModal(); done(v); };
  }
  function renderBon() {
    const ago = ts => { const m = Math.max(0, Math.round((Date.now() - ts) / 60000)); return m < 60 ? m + ' mnt' : Math.floor(m / 60) + ' jam'; };
    const summary = items => items.map(x => `${jml(x.qty)} ${esc(x.name)}`).join(' · ');
    const debt = feat('kasbon') ? kasbonPeople().slice(0, 3) : [];
    content.innerHTML = `<p class="sb-muted">Pelanggan pesan berkali-kali, bayar sekali saat pulang.</p>
      <button type="button" class="sb-jual sb-jual-soft" id="bon-new">${nekoIcon('plus')}Bon baru</button>
      ${openBills.map(b => `<div class="sb-bon"><span class="sb-av">${isMeja(b.label) ? `<small>MEJA</small>${esc(b.label.replace(/\D/g, ''))}` : esc(initials(b.label || 'Bon'))}</span><p>${esc(billName(b))}<small>${billBuyer(b) && billBuyer(b) !== b.label ? 'Pembeli: ' + esc(billBuyer(b)) + ' · ' : ''}${summary(b.items)}</small></p><b>${rupiah(billTotal(b))}<small>${b.started ? ago(b.started) : ''}</small></b>
        <div class="sb-bon-act"><button type="button" class="sb-chip" data-rename="${esc(b.id)}">Ubah nama</button><button type="button" class="sb-chip primary" data-bill="${esc(b.id)}">Buka &amp; bayar</button></div></div>`).join('') || '<p class="sb-muted">Belum ada bon terbuka.</p>'}
      ${debt.length ? `<div class="sb-sec">KASBON LANGGANAN</div>${debt.map(d => `<button type="button" class="sb-bon kasbon" data-go-kasbon><span class="sb-av">${esc(initials(d.name))}</span><p>${esc(d.name)}<small>${d.rows.length} catatan</small></p><b>${rupiah(d.left)}</b></button>`).join('')}` : ''}`;
    document.getElementById('bon-new').onclick = () => askBonLabel(label => {
      if (cart.length && !activeBillId && !confirm('Keranjang sekarang akan dikosongkan. Lanjut?')) return;
      resetCart(); bonLabel = label;
      showWorkspace('POS/Kasir');
      notify(`Bon ${label}: pilih pesanan, lalu ${feat('hitung') ? 'ketuk Simpan jadi bon' : 'Simpan jadi bon di keranjang'}.`);
    });
    content.querySelectorAll('[data-bill]').forEach(b => b.onclick = () => { const dari = activeModule; activeModule = 'POS/Kasir'; if (openBill(b.dataset.bill) === false) activeModule = dari; else decorate(); });
    content.querySelectorAll('[data-rename]').forEach(b => b.onclick = () => renameBill(b.dataset.rename, renderBon));
    content.querySelectorAll('[data-go-kasbon]').forEach(b => b.onclick = () => showWorkspace('Kasbon'));
  }

  // ----- Hitung cepat (angkringan) -----
  // Selama kotak diketuk cukup angkanya yang diganti: kotak yang digambar ulang bisa menelan ketukan cepat berikutnya.
  let lukisHitung = null;
  const basePOS = renderPOS;
  renderPOS = function () {
    const gulir = document.querySelector('.side-cart-list')?.scrollTop || 0;
    if (/ojol/i.test(posChannel || '') && !feat('ojol')) posChannel = settingsData.channels[0];
    if (lukisHitung) return lukisHitung();
    applyHpp();
    basePOS();
    reprice();
    if (feat('hitung') && activeModule === 'POS/Kasir') renderHitung();
    const search = document.getElementById('pos-search'); // tidak ada di layar hitung cepat
    if (search && feat('scan')) {
      search.insertAdjacentHTML('afterend', `<button type="button" class="sb-jual sb-jual-soft" id="sc-open">${nekoIcon('barcode')}Scan barcode</button>`);
      document.getElementById('sc-open').onclick = openScan;
    }
    // Harga ojol punya tombol sendiri; pilihan channel disembunyikan.
    if (search && feat('ojol')) {
      const on = /gofood|grab|shopee|ojol|gojek/i.test(posChannel || '');
      search.insertAdjacentHTML('afterend', `<button type="button" class="sb-ojol${on ? ' on' : ''}" id="ojol-toggle">${nekoIcon('globe')}Harga ojol: <b>${on ? 'NYALA' : 'mati'}</b></button>`);
      document.getElementById('ojol-toggle').onclick = () => { posChannel = on ? settingsData.channels[0] : 'Ojol'; renderPOS(); notify(on ? 'Harga normal.' : 'Harga ojol aktif untuk pesanan ini.'); };
    }
    window.nekoKeranjangSamping?.(gulir); // belum terpasang saat aplikasi baru dibuka langsung ke layar Jual; dipanggil lagi di bagian Tablet
  };
  function renderHitung() {
    posView = 'catalog';
    const list = products.filter(p => p.type !== 'Bahan Baku');
    const milik = x => (ecerBase(x) || bigBase(x)?.p || x).name; // baris eceran dan dus tetap milik barang aslinya
    const paint = () => {
      const isi = new Map();
      cart.forEach(x => { const n = milik(x), t = isi.get(n) || {}, unit = x.name === n ? '' : x.unit; t[unit] = (t[unit] || 0) + x.qty; isi.set(n, t); });
      list.forEach((p, i) => { const t = Object.entries(isi.get(p.name) || {}).sort((a, b) => !!a[0] - !!b[0]), el = content.querySelector(`[data-tile="${i}"]`), angka = el.querySelector('.n'); el.classList.toggle('on', t.length > 0); angka.classList.toggle('kecil', t.some(x => x[0])); angka.textContent = t.map(([unit, q]) => `${jml(round3(q))} ${unit}`.trim()).join(' + '); });
      const qty = cart.reduce((a, x) => a + x.qty, 0);
      const total = document.getElementById('h-total'); total.textContent = rupiah(posTotal()); total.style.setProperty('--n', total.textContent.length);
      document.getElementById('h-info').textContent = qty ? `${jml(round3(qty))} barang dipilih · tahan untuk kurangi` : 'Ketuk = tambah 1 · tahan = kurangi 1';
    };
    content.innerHTML = `<div class="sb-tiles3">${list.map((p, i) => `<button type="button" class="sb-tile" data-tile="${i}" ${(+p.stock || 0) <= 0 ? 'disabled' : ''}><span class="n"></span><span class="emo">${p.emoji ? esc(p.emoji) : productPhoto(p) + '</span>'}</span><b>${esc(p.name)}</b><small style="--n:${rupiah(p.price).length}">${rupiah(p.price)}</small></button>`).join('') || '<p class="sb-muted">Belum ada barang. Tambahkan di menu Barang.</p>'}</div>
      <p class="sb-muted sb-center" id="h-info"></p>
      <div class="sb-hbar"><div><small>Total</small><b id="h-total"></b></div><button type="button" class="soft-button" id="h-reset">Ulang</button><button type="button" class="gradient-button" id="h-pay">BAYAR</button>${bonLabel || activeBillId ? `<button type="button" class="soft-button" id="h-bon">${nekoIcon('receipt')} ${activeBillId ? 'Simpan ke bon' : 'Simpan jadi bon'}</button>` : ''}</div>`;
    const bon = document.getElementById('h-bon');
    if (bon) bon.onclick = () => { if (cart.length) saveCurrentBill(); else notify('Pilih pesanannya dulu.'); };
    const kurang = line => { line.qty = round3(line.qty - 1); if (line.qty <= 0) dropLine(cart.indexOf(line)); paint(); };
    list.forEach((p, i) => {
      const el = content.querySelector(`[data-tile="${i}"]`);
      let timer = null, held = false;
      el.onpointerdown = () => { held = false; timer = setTimeout(() => { held = true; const mine = cart.filter(x => milik(x) === p.name); if (mine.length > 1) askKurang(p, mine, kurang); else if (mine.length) kurang(mine[0]); }, 450); };
      el.onpointerleave = () => clearTimeout(timer);
      // Jendela "Kurangi" terbuka selagi jari menempel: ketukan sisa saat jari diangkat tidak boleh menutupnya atau memilih isinya.
      el.onpointerup = e => { clearTimeout(timer); if (held && document.getElementById('modal').classList.contains('open')) nekoTahanKetuk([e.clientX, e.clientY]); };
      el.oncontextmenu = e => e.preventDefault();
      el.onclick = () => {
        if (held) return;
        lukisHitung = paint;
        try { addCart(p.name); } finally { lukisHitung = null; } // pertanyaannya sama dengan layar Jual biasa
      };
    });
    document.getElementById('h-reset').onclick = () => { abandonCart(); paint(); };
    document.getElementById('h-pay').onclick = () => checkout();
    paint();
  }

  // ----- Tutup malam -----
  // Tutup sebelumnya tercatat saat jam HP maju: mulai dari jualan terakhir yang jamnya benar sebelum jam itu maju, atau dari penutupan sebelumnya lagi.
  function sejakJamMaju(now) {
    const i = sales.findIndex(s => s.timestamp > now && s.timestamp <= ui().lastClose), benar = l => l.reduce((a, t) => t <= now && t > a ? t : a, 0);
    return Math.max(benar((settingsData.closings || []).map(c => +c.at || 0)), i < 0 ? 0 : benar(sales.slice(i).map(s => +s.timestamp || 0)) + 1);
  }
  // Dihitung sejak tutup terakhir, walau terlewat beberapa hari. 24 jam hanya untuk toko yang belum pernah tutup.
  function rentangMalam() {
    const u = ui(), now = Date.now(), dayAgo = now - 24 * 3600000, maju = u.lastClose > now, tutupMaju = u.lastClose, sudah = new Set(u.sudahTutup || []);
    return { dayAgo, since: (maju ? sejakJamMaju(now) : u.lastClose) || dayAgo, lewat: t => sudah.has(t) || (maju && t > now && t <= tutupMaju) };
  }
  // wadah: kartu di halaman Tutup Kasir. Hitungan dan pencatatannya satu, hanya bungkusnya yang beda.
  function renderMalam(wadah) {
    const u = ui(), { dayAgo, since, lewat } = rentangMalam(), sejak = since < dayAgo ? new Date(since).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const list = sales.filter(s => s.status !== 'Void' && (s.timestamp || 0) >= since && !lewat(s.timestamp));
    // Laci memakai hitungan yang sama dengan Tutup Shift. Uang keluar non-tunai mengurangi untung, tidak mengurangi laci.
    const flow = cashFlow(since, lewat), cash = flow.jual, day = localISO(new Date(since));
    const keluarList = expenses.filter(x => x.created ? x.created >= since && !lewat(x.created) && dateISO(x.date) >= day : dateISO(x.date) === today());
    const { omzet, keluar, untung } = labaRugi(list, s => (s.timestamp || 0) >= since && !lewat(s.timestamp), keluarList);
    const keluarTampil = sumBy(pengeluaranTampil(keluarList), x => x.amount); // yang disimpan tetap keluar
    const hhmm = ts => new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const range = list.length ? `${hhmm(Math.min(...list.map(s => s.timestamp)))}–${hhmm(Math.max(...list.map(s => s.timestamp)))}` : '';
    const rows = hpKasir() ? [] : consignRows().filter(r => !r.c.settled); // titipan disetor di HP pemilik
    const owners = {};
    rows.forEach(r => (owners[r.c.owner] = owners[r.c.owner] || []).push(r));
    const setor = rows.reduce((a, r) => a + r.due, 0), dapur = flow.dapur;
    (wadah || content).innerHTML = `<div class="${wadah ? 'stock-panel sb-laci' : 'sb-night'}">
      ${wadah ? `<h3>Hitung uang laci</h3><p class="muted">${u.lastClose ? 'Dihitung sejak tutup terakhir' : 'Belum pernah tutup, jadi dihitung 24 jam terakhir'}, mulai ${new Date(since).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. Bisa berbeda dengan ringkasan hari ini. Terjual ${rupiah(omzet)} dari ${list.length} pembeli.</p>` : `<div class="sb-hero"><small>${isOwner() ? 'Untung' : 'Terjual'} ${sejak ? 'sejak tutup terakhir' : 'malam ini'}</small><div class="sb-big">${rupiah(isOwner() ? untung : omzet)}</div><div class="sb-sub">Terjual ${rupiah(omzet)} · ${list.length} pembeli${sejak ? ' · sejak ' + sejak : range ? ' · ' + range : ''}${keluarTampil ? ' · uang keluar ' + rupiah(keluarTampil) : ''}</div></div>`}
      ${nekoBelumTutup()}
      ${rows.length ? `<div class="sb-card"><h4>${nekoIcon('gift')}Setor ke penitip</h4>${Object.entries(owners).map(([o, rs]) => `<div class="sb-line"><span>${esc(o)}<small>${rs.map(r => `${esc(r.c.product)} laku ${koma(r.sold)} dari ${koma(r.c.qty)}`).join(' · ')}</small></span><b>${rupiah(rs.reduce((a, r) => a + r.due, 0))}</b></div>`).join('')}
        <div class="sb-line total"><span>Total setoran</span><b>${rupiah(setor)}</b></div></div>
        <div class="sb-card"><h4>${nekoIcon('trash')}Sisa tidak laku</h4><div class="sb-line"><span>${rows.filter(r => r.left > 0).map(r => `${esc(r.c.product)} ${koma(r.left)}`).join(' · ') || 'Habis semua'}</span><small class="sb-tag">dikembalikan</small></div></div>` : ''}
      <div class="sb-card"><h4>${nekoIcon('wallet')}Uang di laci</h4>
        <div class="sb-line"><span>Jualan tunai</span><b>${rupiah(cash)}</b></div>
        <label class="sb-line"><span>Modal awal di laci</span><input id="m-awal" type="number" min="0" inputmode="numeric" value="${+u.drawerStart || 0}"></label>
        ${[['DP servis tunai', Math.abs(flow.dp), flow.dp < 0 ? '−' : '+'], ['Bayar kasbon tunai', flow.kasbon, '+'], ['Uang keluar tunai', flow.keluar, '−'], ['Retur & batal jualan lama', flow.retur, '−'], ['Bayar hutang tunai', flow.hutang, '−'], ['Sudah disetor ke penitip', flow.setor, '−']].filter(x => x[1]).map(([t, v, sign]) => `<div class="sb-line"><span>${t}</span><b>${sign} ${rupiah(v)}</b></div>`).join('')}
        ${setor ? `<div class="sb-line"><span>Diambil untuk setor penitip</span><b>− ${rupiah(setor)}</b></div>` : ''}
        ${dapur ? `<div class="sb-line"><span>Diambil untuk uang dapur</span><b>− ${rupiah(dapur)}</b></div>` : ''}
        <label class="sb-line"><span>Uang dihitung</span><input id="m-hitung" type="number" min="0" inputmode="numeric" placeholder="Hitung uangnya"></label>
        <div class="sb-line"><span>Selisih</span><b id="m-selisih">-</b></div></div>
      <button type="button" class="sb-jual" id="m-done">SELESAI &amp; KIRIM REKAP KE WA</button></div>`;
    const awal = document.getElementById('m-awal'), hit = document.getElementById('m-hitung'), sel = document.getElementById('m-selisih');
    // Uang laci yang seharusnya ada setelah setoran penitip dibayar dari laci.
    const diff = () => (+hit.value || 0) - (flow.total + (+awal.value || 0) - setor);
    const paint = () => { if (hit.value === '') { sel.textContent = '-'; sel.className = ''; return; } const d = diff(); sel.textContent = (d < 0 ? '− ' : d > 0 ? '+ ' : '') + rupiah(Math.abs(d)); sel.className = d < 0 ? 'neg' : 'pos'; };
    awal.oninput = hit.oninput = paint;
    const isi = () => JSON.stringify([sales.length, cashFlow(since, lewat), consignRows().filter(r => !r.c.settled).map(r => r.sold)]), isiAwal = isi();
    document.getElementById('m-done').onclick = () => {
      // Jualan HP kasir bisa masuk selagi halaman ini terbuka: angkanya digambar ulang dulu, isian tetap.
      if (isi() !== isiAwal) {
        const isian = [awal.value, hit.value];
        renderMalam(wadah);
        ['m-awal', 'm-hitung'].forEach((id, i) => { const el = document.getElementById(id); el.value = isian[i]; el.dispatchEvent(new Event('input')); });
        notify('Ada catatan baru masuk. Periksa lagi hitungannya, lalu tutup.');
        return;
      }
      if (hit.value === '' && !confirm('Uang laci belum dihitung. Tetap tutup?')) return;
      if (rows.length && !confirm(`Setor ${rupiah(setor)} ke penitip dan kembalikan sisa barang titipan?`)) return;
      rows.forEach(r => {
        // Setoran ini sudah masuk hitungan malam ini, jadi waktunya 1 ms sebelum tutup supaya tidak terhitung lagi besok.
        setorTitipan(r, Date.now() - 1);
      });
      const rec = { at: Date.now(), omzet, untung, keluar, pembeli: list.length, tunai: cash, laci: flow.total - setor, awal: +awal.value || 0, dihitung: hit.value === '' ? null : +hit.value, setor };
      (settingsData.closings = settingsData.closings || []).push(rec);
      u.lastClose = rec.at; u.drawerStart = rec.awal;
      // Catatan berjam maju yang sudah ikut penutupan ini (atau sebelumnya) tidak boleh terhitung lagi besok.
      // Waktunya diambil dari cashFlow sendiri, jadi semua yang dihitung masuk laci ikut tercatat.
      const maju = [...sales.map(s => s.timestamp), ...expenses.map(x => x.created)];
      cashFlow(0, t => { maju.push(t); });
      u.sudahTutup = [...new Set(maju)].filter(t => t > rec.at);
      saveNekoData();
      const text = [`Rekap ${settingsData.profile.brand || ''} ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}`, `Terjual: ${rupiah(omzet)} (${list.length} pembeli)`, keluarTampil ? `Uang keluar: ${rupiah(keluarTampil)}` : '', isOwner() ? `Untung: ${rupiah(untung)}` : '', // hanya pemilik yang boleh melihat untung
        ...Object.entries(owners).map(([o, rs]) => `Setor ${o}: ${rupiah(rs.reduce((a, r) => a + r.due, 0))}`), hit.value === '' ? '' : `Laci: ${rupiah(+hit.value)} (selisih ${rupiah(diff())})`].filter(Boolean).join('\n');
      if (!window.nekoSaveFailed) window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank'); // belum tersimpan = rekapnya jangan dikirim
      notify('Tutup malam dicatat. Istirahat dulu ya!');
      showWorkspace(halamanAwal());
    };
  }

  // ----- Modal per menu (resep) -----
  function renderHpp() {
    applyHpp();
    const withRecipe = productRecipes.filter(r => r.items && r.items.length && products.some(p => p.name === r.product));
    const portions = {};
    withRecipe.forEach(r => r.items.forEach(it => { const m = products.find(x => x.name === it.name); if (m) portions[it.name] = Math.min(portions[it.name] ?? Infinity, porsi(m.stock, it.qty)); }));
    const warn = Object.entries(portions).filter(([, n]) => n <= 15).map(([name, n]) => { const m = products.find(x => x.name === name); return `<div class="sb-note warn"><span class="sb-ic">${nekoIcon('alert')}</span><p>${esc(name)} tinggal ${jml(+m.stock)} ${esc(m.unit)}<small>cukup ±${n} porsi lagi</small></p><button type="button" class="sb-chip" onclick="showWorkspace('Pembelian')">Belanja</button></div>`; }).join('');
    const card = (p, lines) => {
      const cost = Math.round(+p.cost || 0), pct = p.price ? Math.max(0, Math.min(100, Math.round(cost / p.price * 100))) : 0;
      return `<div class="sb-hpp"><div class="sb-hpp-top"><span class="emo">${esc(p.emoji || '🍽️')}</span><b>${esc(p.name)}<small>Harga jual ${rupiah(p.price)}</small></b></div>${lines}
        <div class="sb-bar"><i style="width:${pct}%"></i></div><div class="sb-sum"><span>Modal<b>${rupiah(cost)}</b></span><span class="good">Untung<b>${rupiah(p.price - cost)}</b></span><span class="${100 - pct >= 50 ? 'good' : ''}">Margin<b>${100 - pct}%</b></span></div></div>`;
    };
    content.innerHTML = `<p class="sb-muted">Isi harga beli bahan sekali saja di menu ${esc(thirdLabel())} (jenis Bahan Baku). Modal per cup/porsi dihitung otomatis, dan bahan berkurang sendiri tiap menu terjual.</p>${warn}
      ${withRecipe.map(r => { const p = products.find(x => x.name === r.product); return card(p, r.items.map(it => { const m = products.find(x => x.name === it.name) || {}; return `<div class="sb-line"><span>${esc(it.name)} ${jml(it.qty)} ${esc(m.unit || '')}</span><b>${rupiah(Math.round((+m.cost || 0) * it.qty))}</b></div>`; }).join('')); }).join('') || '<p class="sb-muted">Belum ada resep.</p>'}
      <button type="button" class="sb-jual sb-jual-soft" onclick="openOpsTab('Khusus Toko')">${nekoIcon('edit')}Atur resep &amp; bahan</button>`;
  }

  // Form resep di Operasional → Khusus Toko hanya dibuat untuk toko makanan; kalau fitur resep dinyalakan di jenis toko lain, form resep ditambahkan di atasnya.
  window.nekoHpp = () => feat('hpp');
  const baseShopPanel = renderBusinessSpecificPanel;
  renderBusinessSpecificPanel = function () {
    const html = baseShopPanel.apply(this, arguments);
    if (!feat('hpp') || businessKind() === 'food') return html;
    const realKind = businessKind;
    businessKind = () => 'food';
    try { return baseShopPanel.apply(this, arguments) + html; } finally { businessKind = realKind; }
  };

  // ----- Harga grosir & eceran -----
  function renderHarga() {
    const list = products.filter(p => p.type !== 'Bahan Baku');
    content.innerHTML = `<p class="sb-muted">${feat('grosir') ? 'Harga grosir otomatis dipakai kalau beli sebanyak jumlah minimal. ' : ''}${feat('ecer') ? 'Eceran: satu renceng/bungkus bisa dijual per biji, stok tetap terhitung.' : ''}</p>
      ${list.map((p, i) => `<button type="button" class="sb-bon" data-harga="${i}"><span class="sb-av">${p.emoji ? esc(p.emoji) : esc(initials(p.name))}</span><p>${esc(p.name)}<small>${rupiah(p.price)} / ${esc(p.unit || 'pcs')}${p.grosir ? ` · grosir ≥${p.grosir.min}: ${rupiah(p.grosir.price)}` : ''}${p.ecer ? ` · eceran ${rupiah(p.ecer.price)} / ${esc(p.ecer.unit)}` : ''}</small></p><b>Ubah</b></button>`).join('')}`;
    content.querySelectorAll('[data-harga]').forEach(b => b.onclick = () => hargaForm(list[+b.dataset.harga]));
  }
  function hargaForm(p) {
    const g = p.grosir || {}, e = p.ecer || {};
    openThemedModal(esc(p.name), `<form class="themed-form" id="harga-form">
      ${feat('grosir') ? `<div class="sb-sec">HARGA GROSIR</div><div class="form-two"><label>Minimal beli (${esc(p.unit || 'pcs')})<input name="gmin" type="number" min="2" inputmode="numeric" value="${g.min || ''}"></label><label>Harga grosir / ${esc(p.unit || 'pcs')}<input name="gprice" type="number" min="0" inputmode="numeric" value="${g.price || ''}"></label></div>` : ''}
      ${feat('ecer') ? `<div class="sb-sec">JUAL ECERAN</div><div class="form-two"><label>Satuan kecil<input name="eunit" maxlength="12" placeholder="sachet / batang" value="${esc(e.unit || '')}"></label><label>Isi per ${esc(p.unit || 'pcs')}<input name="eisi" type="number" min="2" inputmode="numeric" value="${e.isi || ''}"></label></div><label>Harga eceran / satuan kecil<input name="eprice" type="number" min="0" inputmode="numeric" value="${e.price || ''}"></label>` : ''}
      <p class="sb-muted">Kosongkan untuk mematikan.</p>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('harga-form').onsubmit = ev => {
      ev.preventDefault();
      const f = new FormData(ev.currentTarget);
      // Diisi sebagian = belum disimpan; kosong semua (atau 0) = dimatikan.
      const min = +f.get('gmin'), gprice = +f.get('gprice'), unit = String(f.get('eunit') || '').trim(), isi = +f.get('eisi'), eprice = +f.get('eprice'), satuan = p.unit || 'pcs';
      const kurang = [[[min >= 2, `Minimal beli (${satuan})`], [gprice > 0, `Harga grosir / ${satuan}`]], [[!!unit, 'Satuan kecil'], [isi >= 2, `Isi per ${satuan}`], [eprice > 0, 'Harga eceran']]]
        .flatMap(b => b.some(x => x[0]) ? b.filter(x => !x[0]).map(x => x[1]) : []);
      if (kurang.length) { notify(`Belum tersimpan. Isi dulu: ${kurang.join(', ')}. Atau kosongkan semua isiannya untuk mematikan.`); return; }
      if (feat('grosir')) { if (gprice) p.grosir = { min, price: gprice }; else delete p.grosir; }
      if (feat('ecer')) { if (unit) p.ecer = { unit, isi, price: eprice }; else delete p.ecer; }
      saveNekoData(); closeModal(); renderHarga(); notify('Harga disimpan.');
    };
  }

  // ----- Barang busuk dan harga ojol -----
  function busukForm() {
    const list = products.filter(p => p.type !== 'Bahan Baku' && !Array.isArray(p.bundle) && (+p.stock || 0) > 0);
    openThemedModal('Catat barang busuk / rusak', `<form class="themed-form" id="busuk-form"><label>Barang<select name="product">${list.map(p => `<option>${esc(p.name)}</option>`).join('')}</select></label>
      <label>Jumlah dibuang<input name="qty" type="number" step="any" min="0" inputmode="decimal" required></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('busuk-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), p = products.find(x => x.name === f.get('product')), qty = round3(+f.get('qty') || 0);
      if (!p || qty <= 0) return;
      if (qty > (+p.stock || 0)) return notify(`Stok ${p.name} cuma ${jml(p.stock)}.`);
      tambahStok(p, -qty);
      const amount = Math.round((+p.cost || 0) * qty);
      expenses.unshift({ id: 'EXP-BSK-' + Date.now() + '-' + idTail(), created: Date.now(), name: `Barang busuk: ${p.name} ${jml(qty)} ${p.unit || ''}`.trim(), vendor: 'Barang busuk / rusak', method: '-', date: localISO(new Date()), branch: settingsData.branches[0], category: 'Barang Rusak', amount, items: [], note: '', buang: [p.name, qty] });
      logActivity('Barang busuk', `${p.name} ${jml(qty)} · ${rupiah(amount)}`);
      saveNekoData(); closeModal(); notify(lihatModal() ? `Dicatat. Rugi ${rupiah(amount)} masuk ke uang keluar.` : 'Dicatat. Stok berkurang.');
      if (activeModule === 'Dashboard') showWorkspace('Dashboard');
    };
  }
  function ojolForm() {
    openThemedModal('Harga ojol', `<form class="themed-form" id="ojol-form"><p class="sb-muted">Kalau pesanan lewat GoFood, GrabFood, atau ShopeeFood, harga tiap menu otomatis dinaikkan supaya potongan komisi tidak memakan untung.</p>
      <label>Naik berapa persen?<input name="pct" type="number" min="0" max="100" step="any" value="${ui().ojolPct ?? 20}"></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('ojol-form').onsubmit = e => { e.preventDefault(); ui().ojolPct = Math.max(0, Math.min(100, +new FormData(e.currentTarget).get('pct') || 0)); saveNekoData(); closeModal(); notify('Harga ojol disimpan.'); };
  }

  // ===================== 2.3.2: hasil uji di HP =====================
  // ----- Nama pembeli pada tagihan (bill) -----
  const isMeja = label => /^meja\s*\d+$/i.test(label || '');
  function renameBill(id, done) {
    const b = openBills.find(x => x.id === id);
    if (!b) return;
    openThemedModal('Nama pembeli', `<form class="themed-form" id="bill-name-form"><label>Nama pembeli (tercetak di struk)<input name="buyer" maxlength="30" placeholder="Contoh: Pak Udin" value="${esc(billBuyer(b))}"></label>
      ${feat('bon') ? `<label>Meja / nama bon<input name="label" maxlength="30" placeholder="Contoh: Meja 3" value="${esc(b.label || '')}"></label>` : ''}
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('bill-name-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      b.buyer = String(f.get('buyer') || '').trim();
      if (!f.has('label') && !isMeja(b.label)) b.label = b.buyer || b.label;
      if (f.has('label')) b.label = String(f.get('label') || '').trim() || b.label;
      saveBills(); closeModal(); notify('Nama disimpan.'); done();
    };
  }
  const baseBillList = openBillList;
  openBillList = function () {
    baseBillList.apply(this, arguments);
    document.querySelectorAll('.bill-list .bill-card').forEach((card, i) => {
      const b = openBills[i];
      if (!b) return;
      card.querySelector('header b').textContent = billName(b);
      card.querySelector('header').insertAdjacentHTML('afterend', `<button type="button" class="sb-bill-name" data-rename="${esc(b.id)}">${nekoIcon('user')}<span>${billBuyer(b) ? esc(billBuyer(b)) : 'Tambah nama pembeli'}</span><b>Ubah</b></button>`);
    });
    document.querySelectorAll('[data-rename]').forEach(btn => btn.onclick = () => renameBill(btn.dataset.rename, openBillList));
  };
  window.renameBill = renameBill;

  // ----- Keluar atau ganti hak akses -----
  function logoutNow() {
    closeModal();
    if (typeof closeProfile === 'function') closeProfile();
    document.getElementById('drawer-shade').classList.remove('open');
    activeSession = { name: '', role: '' };
    localStorage.removeItem(ROLE_SESSION_KEY);
    go('login');
  }
  document.getElementById('switch-account').onclick = () => {
    if (typeof closeProfile === 'function') closeProfile();
    openThemedModal('Akun', `<div class="themed-form sb-pick">
      <button type="button" class="sb-pick-btn" id="acc-role">${nekoIcon('users')}<b>Ganti hak akses</b><small>Pindah ke kasir atau pegawai dengan PIN masing-masing</small></button>
      <button type="button" class="sb-pick-btn danger" id="acc-out">${nekoIcon('logout')}<b>Keluar</b><small>Kembali ke halaman masuk. Catatan di HP tetap aman.</small></button></div>`);
    document.getElementById('acc-role').onclick = () => { closeModal(); openRoleAccess(); };
    document.getElementById('acc-out').onclick = logoutNow;
  };

  // ----- Salam mengikuti jam WIB, diperbarui tiap menit -----
  const wibHour = () => +new Intl.DateTimeFormat('id-ID', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date());
  const salam = () => { const h = wibHour(); return h < 4 ? 'malam' : h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam'; };
  setInterval(() => { const el = content.querySelector('.sb-hello'); if (el) el.textContent = `Selamat ${salam()} 👋`; }, 60000);

  // ===================== 2.3.6: tombol kembali HP & seret-tutup =====================
  // Dipanggil aplikasi Android saat tombol kembali ditekan. true = sudah ditangani, false = boleh keluar.
  window.nekoBack = function () {
    const open = id => document.getElementById(id)?.classList.contains('open');
    if (open('modal')) { const b = document.querySelector('.nk-yakin .soft-button'); if (b) b.click(); else closeModal(); return true; }
    if (open('profile-shade')) { closeProfile(); return true; }
    if (open('notification-shade')) { closeNotifications(); return true; }
    if (open('drawer-shade')) { document.getElementById('drawer-shade').classList.remove('open'); return true; }
    const screen = document.querySelector('.screen.active')?.id;
    if (screen === 'register') { go('welcome'); return true; }
    if (screen !== 'workspace') return false;
    // Tombol kembali di halaman (‹ di kasir, ← Kembali di halaman detail).
    const back = [...content.querySelectorAll('.pos-back, .back-square, .nk-back, button')].find(b => b.offsetParent && (b.matches('.pos-back, .back-square, .nk-back') || /^\s*[←‹]/.test(b.textContent)));
    if (back) { back.click(); return true; }
    // Tanpa tombol kembali di halaman: kembali ke halaman sebelumnya (mis. Atur Fitur), bukan langsung ke Beranda.
    if (window.nekoHistoryBack && window.nekoHistoryBack()) return true;
    if (activeModule !== 'Dashboard') { showWorkspace(halamanAwal()); return true; }
    return false;
  };

  // Jendela bawah (Daftar Tagihan, form, pilihan) bisa ditutup dengan diseret ke bawah.
  (() => {
    const sheet = document.querySelector('#modal .modal'), list = () => document.getElementById('modal-options');
    if (!sheet) return;
    let y0 = null, dy = 0;
    sheet.addEventListener('touchstart', e => {
      const fromTop = e.target.closest('.modal-head') || (list()?.scrollTop || 0) <= 0;
      y0 = fromTop && !e.target.closest('input,textarea,select') ? e.touches[0].clientY : null;
      dy = 0;
    }, { passive: true });
    sheet.addEventListener('touchmove', e => {
      if (y0 == null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      sheet.style.transition = 'none';
      sheet.style.transform = dy ? `translateY(${dy}px)` : '';
    }, { passive: true });
    sheet.addEventListener('touchend', () => {
      if (y0 == null) return;
      y0 = null;
      sheet.style.transition = 'transform .18s ease-out';
      if (dy > 90) { sheet.style.transform = 'translateY(100%)'; setTimeout(() => { closeModal(); sheet.style.transform = ''; }, 170); }
      else sheet.style.transform = '';
    });
  })();
  // ===================== 2.4.0: siap riset =====================
  // Nomor WA admin utama (nomor kedua tercantum di Kebijakan Privasi). Kosong = pengguna memilih kontak sendiri di WA.
  const ADMIN_WA = '6289507844123';
  const wa = (text, to = '') => window.open(`https://wa.me/${to}?text=${encodeURIComponent(text)}`);
  const isOwner = () => !!activeSession && activeSession.role === 'Owner';
  const appVersion = () => { const t = document.body.innerHTML; return `${(t.match(/Versi:<\/strong>\s*([\d.]+)/) || [])[1] || '?'} (build ${(t.match(/Build:<\/strong>\s*(\d+)/) || [])[1] || '?'})`; };
  const sumBy = (list, f) => list.reduce((a, x) => a + (+f(x) || 0), 0);
  const monthISO = () => today().slice(0, 7);

  // ----- Kode pemulihan PIN (pengganti reset lewat admin selama belum ada server) -----
  const newCode = () => {
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(8));
    const s = [...r].map(x => A[x % A.length]).join('');
    return s.slice(0, 4) + '-' + s.slice(4);
  };
  const recovery = () => {
    const acc = settingsData.account;
    if (!acc) return null;
    // Kode milik akun lama (sebelum daftar ulang) tidak boleh terbawa ke akun baru.
    if (!settingsData.recovery || settingsData.recovery.for !== acc.createdAt) settingsData.recovery = { code: newCode(), for: acc.createdAt, saved: false };
    return settingsData.recovery;
  };
  function showRecovery() {
    const r = recovery();
    if (!r) return;
    // Kode tersimpan sebagai hash, jadi tidak bisa ditampilkan lagi: buat kode baru (kode lama tidak berlaku).
    if (!r.code) { r.code = newCode(); r.saved = false; delete r.codeHash; }
    saveNekoData();
    openThemedModal('Kode pemulihan PIN', `<div class="themed-form">
      ${window.nekoSaveFailed ? '<div class="sb-note red"><p>Memori penuh, kode ini belum tersimpan<small>Jangan buang kode yang lama. Kode lama masih dipakai kalau aplikasi tertutup sebelum memorinya lega.</small></p></div>' : ''}
      <p class="sb-muted">Kalau lupa PIN, kode ini dipakai untuk membuat PIN baru. Simpan baik-baik, jangan beri tahu orang lain.</p>
      <div class="sb-code">${r.code}</div>
      <button type="button" class="gradient-button" id="rc-wa">${nekoIcon('share')} Kirim ke WA saya</button>
      <button type="button" class="soft-button" id="rc-ok">Sudah saya simpan</button></div>`);
    document.getElementById('rc-wa').onclick = () => wa(`Kode pemulihan PIN NEKO POS (${settingsData.profile.brand}): ${r.code}\nSimpan pesan ini. Jangan bagikan ke orang lain.`, settingsData.account.phone);
    document.getElementById('rc-ok').onclick = () => { r.saved = true; saveNekoData(); closeModal(); notify('Kode pemulihan tersimpan.'); };
  }
  let recoveryAsked = false;
  // langsung: sudah ditunda. Diperiksa lagi, karena formulir bisa dibuka selagi menunggu; kalau begitu, dicoba lagi di halaman berikutnya.
  const maybeRecovery = langsung => {
    const r = recovery();
    if (!r || r.saved || recoveryAsked || !isOwner() || document.getElementById('modal').classList.contains('open')) return;
    recoveryAsked = true;
    if (langsung === true) showRecovery();
    else setTimeout(() => { recoveryAsked = false; maybeRecovery(true); }, 600);
  };

  // Layar masuk: Lupa PIN -> kode pemulihan -> PIN baru.
  document.getElementById('forgot-pin')?.addEventListener('click', () => {
    const r = settingsData.recovery;
    if (!settingsData.account) { notify('Belum ada akun di HP ini.'); return; }
    if (!r) {
      openThemedModal('Lupa PIN', `<div class="themed-form"><p>Akun ini belum punya kode pemulihan.</p><p class="sb-muted">Hubungi admin NEKO POS lewat WhatsApp untuk dibantu.</p><button type="button" class="gradient-button" id="fp-admin">Chat admin</button></div>`);
      document.getElementById('fp-admin').onclick = () => wa(`Halo admin NEKO POS, saya lupa PIN.\nUsaha: ${settingsData.profile.brand}\nVersi: ${appVersion()}`, ADMIN_WA);
      return;
    }
    if ((r.lockUntil || 0) > Date.now()) { notify(`Terlalu banyak salah. Coba lagi ${Math.ceil((r.lockUntil - Date.now()) / 60000)} menit lagi.`); return; }
    openThemedModal('Buat PIN baru', `<form class="themed-form" id="fp-form">
      <label>Kode pemulihan<input name="code" autocomplete="off" autocapitalize="characters" placeholder="Contoh: AB2C-7XYZ" required></label>
      <label>PIN baru (6 angka)<input name="pin" type="password" inputmode="numeric" maxlength="6" required></label>
      <label>Ulangi PIN baru<input name="pin2" type="password" inputmode="numeric" maxlength="6" required></label>
      <p class="sb-muted">Kode pemulihan ada di pesan WA yang kamu kirim ke diri sendiri waktu daftar.</p>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan PIN</button></div></form>`);
    document.getElementById('fp-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), clean = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const pin = String(f.get('pin')), pin2 = String(f.get('pin2'));
      if (!recoveryMatches(r, f.get('code'))) {
        r.fails = (r.fails || 0) + 1;
        if (r.fails >= 5) { r.fails = 0; r.lockUntil = Date.now() + 10 * 60000; saveNekoData(); closeModal(); notify('Kode salah 5 kali. Coba lagi 10 menit lagi.'); return; }
        saveNekoData(); notify(`Kode pemulihan salah. Sisa ${5 - r.fails} kali coba.`); return;
      }
      if (!/^\d{6}$/.test(pin)) { notify('PIN harus 6 angka.'); return; }
      if (/^(\d)\1{5}$/.test(pin) || pin === '123456') { notify('PIN terlalu mudah ditebak. Pakai angka lain.'); return; }
      if (pin !== pin2) { notify('Ulangi PIN belum sama.'); return; }
      if (pinTaken(pin, 'Owner')) { notify(PIN_TAKEN); return; }
      settingsData.authPins = { ...(settingsData.authPins || {}), Owner: pin };
      window.nekoOwnerPin = pin;
      // Kode sekali pakai: diganti bersama PIN dalam satu simpanan. Belum ditandai tersimpan, jadi ditanyakan lagi saat pemilik masuk.
      settingsData.recovery = { code: newCode(), for: settingsData.account.createdAt, saved: false };
      recoveryAsked = false;
      closeModal(); showRecovery();
      notify(window.nekoSaveFailed ? 'PIN baru dipakai sekarang, tetapi belum tersimpan karena memori penuh.' : 'PIN baru tersimpan. Simpan kode pemulihan yang baru, kode lama tidak berlaku lagi.');
      kirimPin();
    };
  });

  // ----- Batalkan jualan yang salah ketik -----
  window.voidSale = function (i) {
    const s = sales[i];
    if (s?.status !== 'Void' && jawabDulu(s)) return;
    if (blockWrite() || !bolehKoreksi()) return;
    if (!s || s.status === 'Void') { notify('Transaksi tidak dapat di-void.'); return; }
    const jumlah = (s.items || []).reduce((m, x) => { m[x[0]] = (m[x[0]] || 0) + (+x[1] || 0); return m; }, {});
    if (!confirm(`Batalkan jualan ${rupiah(s.total)}?\n${Object.entries(jumlah).map(([n, q]) => [n, round3(q - returnedQty(s.id, n))]).filter(x => x[1] > 0).map(([n, q]) => `${jml(q)} ${n}`).join(', ')}${s.returned ? ` (sudah diretur ${rupiah(s.returned)})` : ''}\n\nStok dikembalikan dan jualan ini tidak dihitung lagi.${s.habis ? ' Bahan yang sudah dimasak tetap dihitung sebagai modal.' : ''}`)) return;
    Object.keys(jumlah).forEach(n => { const p = barang(n); if (p && !isiPaket(p, s)) tambahStok(p, restorable(s, n)); });
    addMemberRevenue(s, (+s.returned || 0) - (+s.total || 0));
    s.status = 'Void';
    const dariLaci = Math.max(0, saleCash(s) + dpTunai(s) - (+s.returned || 0));
    voidLog.unshift({ type: 'Void', saleId: s.id, at: Date.now(), cash: dariLaci, date: new Date().toLocaleString('id-ID'), amount: s.total, note: 'Dibatalkan oleh admin' });
    logActivity('Void transaksi', s.id);
    (s.stockMoves || []).forEach(([name, qty]) => { const p = products.find(x => x.name === name); if (p) tambahStok(p, qty); });
    const r = receivables.find(x => x.note === 'Kasbon ' + s.id);
    // Kasbon: uang yang sudah kembali lewat retur tidak dikembalikan dua kali.
    const back = returnsLog.filter(x => x.saleId === s.id).reduce((a, x) => a + (+x.cash || 0), 0);
    const refund = r ? Math.max(0, (+r.paid || 0) - back) : s.payment === 'Kasbon' ? 0 : saleGross(s);
    // Bagian tunainya sama dengan yang dikurangi dari laci.
    const keTunai = Math.min(refund, r ? Math.max(0, (r.pays || []).filter(p => isCash(p.method)).reduce((a, p) => a + p.amount, 0) - back) : dariLaci), cara = r ? (r.pays || []).map(p => p.method) : caraBayar(s);
    if (r) { if (+r.paid > 0) { r.amount = +r.paid; r.note += ' (jualan dibatalkan)'; const tunai = Math.max(0, (r.pays || []).filter(p => isCash(p.method)).reduce((a, p) => a + p.amount, 0) - back); if (tunai) r.pays.push({ at: Date.now(), amount: -tunai, method: 'Tunai' }); } else receivables.splice(receivables.indexOf(r), 1); }
    products.forEach(p => { if (isJasa(p) || Array.isArray(p.bundle)) p.stock = JASA_STOCK; });
    applyHpp();
    saveNekoData();
    showWorkspace('Penjualan');
    notify(`Jualan dibatalkan dan stok dikembalikan.${refund ? ` ${uangKembali(refund, keTunai, cara)}.` : ''}`);
  };
  const undoButton = i => hasPermission('operations') && !paired() ? `<button type="button" class="sb-undo" onclick="voidSale(${i})">${nekoIcon('back')} Salah ketik? Batalkan jualan ini</button>` : '';
  const baseReceipt = renderReceipt;
  renderReceipt = function (sale) {
    baseReceipt.apply(this, arguments);
    if (sale.queue) content.querySelector('.receipt-paper').insertAdjacentHTML('afterbegin', `<div class="sb-ticket"><b>${sale.queue}</b><span>${esc(sale.cupName || 'Pesanan')}<small>${(sale.items || []).map(it => `${esc(it[0])}${it[3] ? ' (' + esc(it[3]) + ')' : ''}`).join(', ')}</small></span></div>`);
    window.scrollTo(0, 0);
    const i = sales.indexOf(sale);
    if (isSimple() && i >= 0 && sale.status !== 'Void') {
      content.insertAdjacentHTML('beforeend', undoButton(i));
      // Tombol ini muncul di bekas tombol Bayar: ketukan kedua yang terlalu cepat tidak boleh mengenainya.
      const undo = content.querySelector('.sb-undo');
      if (undo) { undo.disabled = true; setTimeout(() => { undo.disabled = false; }, 1000); }
    }
  };
  const baseDetail = saleDetail;
  saleDetail = function (i) {
    baseDetail.apply(this, arguments);
    const s = sales[i], kartu = content.querySelectorAll('.card');
    if (s.note) kartu[0].insertAdjacentHTML('beforeend', `<div class="detail-line"><span>Catatan</span><b>${esc(s.note)}</b></div>`);
    if (s.lebih?.length) kartu[1].insertAdjacentHTML('beforeend', `<div class="detail-line"><span>Lebih banyak dari stok</span><b>${s.lebih.map(([n, q]) => `${jumlahDi(n, q)} ${esc(n)}`).join(', ')}</b></div>`);
    if (isOwner() && !paired()) content.querySelector('h2').insertAdjacentHTML('afterend', `<button type="button" class="sb-chip edit-chip" onclick="editSale(${i})">${nekoIcon('edit')} Ubah data</button>`);
    if (s.status !== 'Void') content.insertAdjacentHTML('beforeend', undoButton(i));
    else content.insertAdjacentHTML('afterbegin', `<div class="sb-note red"><p>Jualan ini sudah dibatalkan<small>${s.habis ? 'Tidak dihitung sebagai penjualan. Bahan yang sudah dimasak tetap dihitung sebagai modal.' : 'Tidak dihitung di untung dan laporan.'}</small></p></div>`);
  };

  // ----- Pulihkan cadangan dari file -----
  function restoreForm() {
    openThemedModal('Pulihkan data', `<div class="themed-form">
      <p class="sb-muted">Pilih file cadangan NEKO POS (.json) yang dulu kamu simpan. Semua catatan di HP ini akan <b>diganti</b> isi cadangan. File jualan pegawai hanya ditambahkan, tidak mengganti.</p>
      <label>File cadangan<input type="file" id="rs-file" accept="application/*,text/*"></label>
      <button type="button" class="gradient-button" id="rs-go">Pulihkan</button>
      ${localStorage.getItem('neko-pos-lama') ? '<button type="button" class="sb-undo" id="rs-undo">Kembalikan catatan sebelum pemulihan terakhir</button>' : ''}</div>`);
    const back = document.getElementById('rs-undo');
    if (back) back.onclick = kembalikanSalinan;
    const tombol = document.getElementById('rs-go');
    tombol.onclick = () => {
      const file = document.getElementById('rs-file').files[0];
      if (!file) { notify('Pilih file cadangan dulu.'); return; }
      pulihkanFile(file, tombol);
    };
  }
  // Satu jalan untuk semua tombol pulihkan dari file (juga Operasional → Backup & Restore).
  function pulihkanFile(file, tombol = {}) {
    // Isi terbesar yang muat di memori aplikasi ±5 juta huruf; file lama ditulis dengan spasi, jadi bisa beberapa kali lebih besar.
    if (file.size > 40 * 1024 * 1024) { notify('File terlalu besar untuk cadangan NEKO POS (maks. 40 MB).'); return; }
    const reader = new FileReader();
    reader.onload = async () => {
      let b;
      try { b = JSON.parse(reader.result); } catch (e) { b = null; }
      if (b?.jenis === JUALAN_PEGAWAI) {
        fileJualan(b);
        return;
      }
      const d = b && b.data;
      if (!validBackupData(d)) { notify('File ini bukan cadangan NEKO POS.'); return; }
      const when = b.createdAt ? new Date(b.createdAt).toLocaleString('id-ID') : 'tanggal tidak diketahui';
      tombol.disabled = true;
      // Yang belum tercadang dikirim dulu. Kalau tidak bisa, pemilik diberi tahu sebelum menjawab.
      if (!await jagaSalinan()) { tombol.disabled = false; return; }
      notify('Memeriksa cadangan catatan sekarang…');
      const aman = await catatanAman() ? isiHP() : '';
      tombol.disabled = false;
      if (!confirm(`Pulihkan cadangan "${d.settingsData.profile?.brand || 'tanpa nama'}" (${when})?\n${(d.sales || []).length} jualan, ${d.products.length} barang.\n${b.tidakLengkap ? `\nPERHATIAN: file ini tidak lengkap, ${b.tidakLengkap} jualan lama tidak ada di dalamnya.\n` : ''}\nCatatan di HP ini sekarang, ${isiSalinan(isiHP())}, akan diganti. ${aman ? 'Catatan itu sudah terkirim.' : `PERHATIAN: catatan itu BELUM SEMUANYA ${settingsData.paired ? 'TERKIRIM KE PEMILIK' : 'TERCADANG DI SERVER'}. ${isiBelumKirim()}`}\n\nSalinannya disimpan dulu di HP ini. Kalau tidak muat, pemulihan dibatalkan. Salah file? Kembalikan lewat ${tempatSalinan(settingsData, d.settingsData)}.`)) return;
      if (!await replaceNekoData(d, true, { salinan: true, aman })) return;
      alert(`Data dipulihkan. Masuk lagi dengan PIN yang dipakai waktu cadangan dibuat.\n\nSalah file? Kembalikan lewat ${tempatSalinan(settingsData, d.settingsData)}.${pesanPinHilang(d.settingsData)}`);
      location.reload();
    };
    reader.readAsText(file);
  }
  window.nekoPulihkanFile = pulihkanFile;

  // ----- Laporkan masalah -----
  function reportForm() {
    openThemedModal('Laporkan masalah', `<form class="themed-form" id="rp-form">
      <label>Apa yang terjadi?<textarea name="msg" rows="4" required placeholder="Contoh: waktu pencet Bayar, layarnya diam saja"></textarea></label>
      <p class="sb-muted">Versi aplikasi dan jenis HP ikut terkirim supaya cepat dicek. Catatan jualanmu tidak ikut.</p>
      <button class="gradient-button">${nekoIcon('share')} Kirim lewat WA</button></form>`);
    document.getElementById('rp-form').onsubmit = e => {
      e.preventDefault();
      const msg = String(new FormData(e.currentTarget).get('msg') || '').trim();
      if (!msg) return;
      const device = (navigator.userAgent.match(/\(([^)]*Android[^)]*)\)/) || [])[1] || navigator.platform;
      wa(`*Laporan masalah NEKO POS*\n${msg}\n\n---\nVersi: ${appVersion()}\nHP: ${device}\nLayar: ${screen.width}×${screen.height}\nUsaha: ${settingsData.profile.businessType || '-'} · Mode ${isSimple() ? 'Simpel' : 'Lengkap'}\nHalaman: ${activeModule}\nWaktu: ${new Date().toLocaleString('id-ID')}`, ADMIN_WA);
      closeModal();
    };
  }

  // ----- Persetujuan data saat daftar (UU PDP) -----
  // Satu sumber teks: halaman yang sama dipakai di aplikasi dan sebagai tautan Kebijakan Privasi di Play Store.
  const bukaTeks = async (judul, file) => {
    let html = `<p>${judul} tidak bisa dibuka.</p>`;
    try { html = new DOMParser().parseFromString(await (await fetch(file)).text(), 'text/html').querySelector('main').innerHTML; } catch (e) { /* tetap tampilkan pesan */ }
    openThemedModal(judul, `<div class="themed-form sb-privacy">${html}</div>`);
  };
  window.openPrivacy = () => bukaTeks('Kebijakan Privasi', 'privasi.html');
  document.getElementById('profile-news').onclick = () => { closeProfile(); bukaTeks('Yang Baru', 'yang-baru.html'); };
  document.getElementById('privacy-open')?.addEventListener('click', e => { e.preventDefault(); openPrivacy(); });

  // ----- Paket barang siap pakai per jenis usaha -----
  // nama|harga|modal|satuan|kategori|emoji
  const PACK = {
    sembako: `Beras 5 kg|78000|65000|sak|Beras & Pangan|🍚;Beras literan|15000|12500|liter|Beras & Pangan|🍚;Minyak goreng 1 L|18000|14500|pouch|Minyak, Gula & Tepung|🛢️;Minyak goreng 2 L|35000|29000|pouch|Minyak, Gula & Tepung|🛢️;Gula pasir 1 kg|17000|14000|bungkus|Minyak, Gula & Tepung|🍬;Gula pasir ¼ kg|4500|3600|plastik|Minyak, Gula & Tepung|🍬;Tepung terigu 1 kg|13000|10500|bungkus|Minyak, Gula & Tepung|🌾;Telur ayam|30000|26000|kg|Daging, Ikan & Telur|🥚;Telur ayam butir|2000|1700|butir|Daging, Ikan & Telur|🥚;Mie instan goreng|3500|2900|bungkus|Makanan & Minuman|🍜;Mie instan kuah|3300|2700|bungkus|Makanan & Minuman|🍜;Kecap manis botol kecil|9000|7500|botol|Bumbu Dapur|🫙;Saus sambal sachet|1000|700|sachet|Bumbu Dapur|🌶️;Garam dapur|3000|2200|bungkus|Bumbu Dapur|🧂;Penyedap rasa sachet|500|350|sachet|Bumbu Dapur|🧂;Teh celup kotak|7000|5500|kotak|Makanan & Minuman|🍵;Susu kental manis kaleng|13000|11000|kaleng|Makanan & Minuman|🥛;Susu kental manis sachet|2000|1600|sachet|Makanan & Minuman|🥛;Air mineral 600 ml|4000|2500|botol|Makanan & Minuman|💧;Air galon isi ulang|7000|5000|galon|Makanan & Minuman|💧;Teh botol|5000|3800|botol|Makanan & Minuman|🧃;Minuman soda kaleng|8000|6200|kaleng|Makanan & Minuman|🥤;Roti tawar|15000|12500|bungkus|Makanan & Minuman|🍞;Biskuit|2000|1600|bungkus|Makanan & Minuman|🍪;Permen|500|300|pcs|Makanan & Minuman|🍬;Es krim cup|5000|3800|cup|Frozen Food|🍦;Gas LPG 3 kg|22000|19000|tabung|Perlengkapan Rumah|🔥;Sabun mandi batang|4000|3200|pcs|Produk Kebersihan|🧼;Sabun cuci piring sachet|1000|700|sachet|Produk Kebersihan|🧽;Deterjen sachet|1000|750|sachet|Produk Kebersihan|🫧;Deterjen 800 g|22000|18500|bungkus|Produk Kebersihan|🫧;Sampo sachet|1000|750|sachet|Produk Kebersihan|🧴;Pasta gigi|9000|7500|pcs|Produk Kebersihan|🪥;Pembalut|10000|8200|bungkus|Produk Kebersihan|🩹;Popok bayi|3000|2400|pcs|Produk Kebersihan|👶;Korek api gas|3000|2000|pcs|Perlengkapan Rumah|🔥;Obat nyamuk bakar|6000|4800|kotak|Perlengkapan Rumah|🦟;Lilin|2000|1400|pcs|Perlengkapan Rumah|🕯️;Baterai AA isi 2|6000|4500|pak|Perlengkapan Rumah|🔋;Bawang merah ¼ kg|10000|8000|plastik|Bumbu Dapur|🧅;Bawang putih ¼ kg|9000|7200|plastik|Bumbu Dapur|🧄;Tempe papan|5000|4000|papan|Daging, Ikan & Telur|🟫;Tahu isi 10|6000|4800|plastik|Daging, Ikan & Telur|⬜`,
    warung: `Nasi putih|4000|2000|porsi|Makanan|🍚;Nasi goreng|15000|8000|porsi|Makanan|🍳;Nasi goreng spesial|20000|11000|porsi|Makanan|🍳;Mie goreng|13000|7000|porsi|Makanan|🍜;Mie rebus|12000|6500|porsi|Makanan|🍜;Kwetiau goreng|15000|8000|porsi|Makanan|🍝;Nasi ayam goreng|17000|10000|porsi|Makanan|🍗;Nasi ayam geprek|17000|10000|porsi|Makanan|🌶️;Nasi rames|13000|7500|porsi|Makanan|🍱;Nasi pecel|10000|5500|porsi|Makanan|🥗;Soto ayam|15000|8000|porsi|Makanan|🍲;Bakso|15000|8500|porsi|Makanan|🍲;Ayam bakar|18000|11000|potong|Makanan|🍗;Lele goreng|15000|8500|porsi|Makanan|🐟;Ikan goreng|15000|9000|porsi|Makanan|🐟;Telur dadar|5000|2800|pcs|Makanan|🥚;Telur ceplok|4000|2300|pcs|Makanan|🍳;Tempe / tahu goreng|1000|500|pcs|Camilan|🟫;Perkedel|2000|1000|pcs|Camilan|🥔;Sayur sop|5000|2500|mangkuk|Makanan|🥣;Sambal tambahan|2000|800|porsi|Makanan|🌶️;Kerupuk|1000|500|pcs|Camilan|🍘;Es teh manis|4000|1000|gelas|Minuman|🧊;Teh hangat|3000|800|gelas|Minuman|🍵;Es jeruk|5000|2000|gelas|Minuman|🍊;Jeruk hangat|4000|1800|gelas|Minuman|🍊;Kopi hitam|4000|1200|gelas|Minuman|☕;Air mineral|4000|2500|botol|Minuman|💧`,
    sayur: `Tomat|16000|11000|kg|Sayuran|🍅;Cabai rawit|60000|45000|kg|Bumbu Dapur|🌶️;Cabai merah keriting|45000|34000|kg|Bumbu Dapur|🌶️;Bawang merah|40000|32000|kg|Bumbu Dapur|🧅;Bawang putih|38000|30000|kg|Bumbu Dapur|🧄;Kentang|18000|13500|kg|Umbi-umbian|🥔;Wortel|14000|10000|kg|Sayuran|🥕;Kol|10000|7000|kg|Sayuran|🥬;Sawi hijau|4000|2500|ikat|Sayuran|🥬;Kangkung|3000|1800|ikat|Sayuran|🥬;Bayam|3000|1800|ikat|Sayuran|🥬;Kacang panjang|4000|2500|ikat|Sayuran|🫛;Terong|12000|8500|kg|Sayuran|🍆;Timun|10000|7000|kg|Sayuran|🥒;Labu siam|3000|1800|pcs|Sayuran|🥒;Jagung manis|4000|2800|pcs|Sayuran|🌽;Daun bawang|3000|1800|ikat|Bumbu Dapur|🌿;Seledri|2000|1200|ikat|Bumbu Dapur|🌿;Jahe|3000|2000|ons|Bumbu Dapur|🫚;Kunyit|2000|1300|ons|Bumbu Dapur|🫚;Lengkuas|2000|1300|ons|Bumbu Dapur|🫚;Serai|2000|1200|ikat|Bumbu Dapur|🌿;Tauge|3000|2000|plastik|Sayuran|🌱;Tempe papan|5000|4000|papan|Daging, Ikan & Telur|🟫;Tahu|6000|4800|plastik|Daging, Ikan & Telur|⬜;Telur ayam|30000|26000|kg|Daging, Ikan & Telur|🥚;Pisang|20000|14000|sisir|Buah-buahan|🍌;Jeruk|25000|18000|kg|Buah-buahan|🍊;Apel|35000|27000|kg|Buah-buahan|🍎;Pepaya|15000|10000|buah|Buah-buahan|🥭;Semangka|9000|6000|kg|Buah-buahan|🍉`,
    warkop: `Kopi hitam|4000|1200|gelas|Minuman|☕;Kopi susu|5000|1800|gelas|Minuman|☕;Teh manis|3000|700|gelas|Minuman|🍵;Es teh|4000|900|gelas|Minuman|🧊;Es teh susu|6000|2200|gelas|Minuman|🧋;Susu jahe|7000|3000|gelas|Minuman|🫚;Wedang jahe|5000|1800|gelas|Minuman|🫚;Minuman sereal sachet|5000|2500|gelas|Minuman|🥣;Cokelat panas|6000|3000|gelas|Minuman|🍫;Es jeruk|5000|2000|gelas|Minuman|🍊;Mie rebus|7000|3500|porsi|Makanan|🍜;Mie goreng|7000|3500|porsi|Makanan|🍜;Mie + telur|10000|5500|porsi|Makanan|🍳;Mie dobel|13000|7000|porsi|Makanan|🍜;Nasi telur|10000|5500|porsi|Makanan|🍳;Roti bakar|12000|6000|porsi|Makanan|🍞;Pisang goreng|2000|1000|pcs|Camilan|🍌;Gorengan|1000|600|pcs|Camilan|🍤;Kerupuk|1000|500|pcs|Camilan|🍘;Air mineral|4000|2500|botol|Minuman|💧`,
    angkringan: `Nasi kucing|3000|2000|bungkus|Makanan|🍙;Nasi bakar|6000|3800|bungkus|Makanan|🍙;Sate usus|2000|1300|tusuk|Makanan|🍢;Sate puyuh|3000|2000|tusuk|Makanan|🥚;Sate ati ampela|2500|1600|tusuk|Makanan|🍗;Sate kulit|2000|1300|tusuk|Makanan|🍢;Sate bakso|2500|1600|tusuk|Makanan|🍢;Sate sosis|3000|2000|tusuk|Makanan|🌭;Tempe bacem|1500|900|pcs|Makanan|🟫;Tahu bacem|1500|900|pcs|Makanan|⬜;Gorengan|1000|600|pcs|Camilan|🍤;Mendoan|1500|900|pcs|Camilan|🟫;Kerupuk|1000|500|pcs|Camilan|🍘;Wedang jahe|4000|1500|gelas|Minuman|🫚;Kopi joss|5000|1500|gelas|Minuman|☕;Kopi hitam|4000|1200|gelas|Minuman|☕;Es teh|3000|800|gelas|Minuman|🧊;Teh hangat|3000|700|gelas|Minuman|🍵;Susu jahe|6000|2800|gelas|Minuman|🫚;Es jeruk|5000|2000|gelas|Minuman|🍊`,
    coffee: `Es Kopi Susu Aren|18000|7000|cup|Minuman|🧋;Americano|15000|5000|cup|Minuman|☕;Kopi Susu Panas|18000|6500|cup|Minuman|☕;Cappuccino|22000|8000|cup|Minuman|☕;Cafe Latte|22000|8000|cup|Minuman|☕;Caramel Latte|25000|9500|cup|Minuman|🧋;Vanilla Latte|25000|9500|cup|Minuman|🧋;Matcha Latte|22000|13400|cup|Minuman|🍵;Chocolate|20000|8000|cup|Minuman|🍫;Red Velvet|22000|9000|cup|Minuman|🥤;Lemon Tea|15000|4500|cup|Minuman|🍋;Lychee Tea|18000|6000|cup|Minuman|🧃;Croissant|20000|11000|pcs|Makanan|🥐;Roti bakar|18000|8000|porsi|Makanan|🍞;Kentang goreng|18000|7500|porsi|Makanan|🍟;Cireng|15000|6000|porsi|Makanan|🍘;Air mineral|6000|3000|botol|Minuman|💧`,
    jasa: `Potong rambut pria|25000|0|jasa|Jasa|💇‍♂️;Potong rambut wanita|40000|0|jasa|Jasa|💇‍♀️;Potong rambut anak|20000|0|jasa|Jasa|🧒;Cukur jenggot|15000|0|jasa|Jasa|🪒;Cukur + cuci|35000|3000|jasa|Jasa|💈;Cuci + blow|30000|5000|jasa|Perawatan|💨;Creambath|60000|15000|jasa|Perawatan|🧴;Hair mask|80000|20000|jasa|Perawatan|🧴;Cat rambut|120000|45000|jasa|Perawatan|🎨;Highlight|200000|70000|jasa|Perawatan|🎨;Smoothing|250000|80000|jasa|Perawatan|✨;Keriting|200000|60000|jasa|Perawatan|🌀;Facial|75000|20000|jasa|Perawatan|🧖;Totok wajah|50000|5000|jasa|Perawatan|💆;Manicure|40000|8000|jasa|Perawatan|💅;Pedicure|45000|9000|jasa|Perawatan|🦶;Sanggul|100000|15000|jasa|Paket Layanan|👰;Make up|150000|40000|jasa|Paket Layanan|💄`,
  };
  const packFor = () => (PACK[usaha()] || '').split(';').filter(Boolean).map(r => { const [name, price, cost, unit, category, emoji] = r.split('|'); return { name, price: +price, cost: +cost, unit, category, emoji }; });
  function renderPaket() {
    const rows = packFor(), has = new Set(products.map(p => p.name.toLowerCase()));
    if (!rows.length) { content.innerHTML = '<p class="sb-muted">Belum ada daftar barang siap pakai untuk jenis usaha ini. Tambah barang satu per satu lewat menu Barang.</p>'; return; }
    content.innerHTML = `<p class="sb-muted">Centang barang yang kamu jual. Harga bisa diubah nanti di menu ${kind() === 'food' ? 'Menu' : 'Barang'}.</p>
      <button type="button" class="sb-chip" id="pk-all">Centang semua</button>
      <div class="sb-pack">${rows.map((r, i) => has.has(r.name.toLowerCase())
        ? `<div class="sb-pack-row done"><span class="emo">${r.emoji}</span><p>${esc(r.name)}<small>sudah ada</small></p></div>`
        : `<label class="sb-pack-row"><input type="checkbox" data-pk="${i}"><span class="emo">${r.emoji}</span><p>${esc(r.name)}<small>${rupiah(r.price)} / ${esc(r.unit)}</small></p></label>`).join('')}</div>
      <div class="stock-form-actions"><button type="button" class="main-action" id="pk-add">TAMBAHKAN</button></div>`;
    const boxes = [...content.querySelectorAll('[data-pk]')], btn = document.getElementById('pk-add');
    const paint = () => { const n = boxes.filter(b => b.checked).length; btn.textContent = n ? `TAMBAHKAN ${n} BARANG` : 'CENTANG BARANG DULU'; btn.disabled = !n; };
    boxes.forEach(b => b.onchange = paint);
    document.getElementById('pk-all').onclick = () => { boxes.forEach(b => b.checked = true); paint(); };
    btn.onclick = () => {
      const picked = boxes.filter(b => b.checked).map(b => rows[+b.dataset.pk]);
      picked.forEach(r => products.push({ ...r, type: 'Produk Jadi', stock: r.unit === 'jasa' ? 999 : r.unit === 'kg' ? 10 : 20, minStock: r.unit === 'jasa' ? 0 : 3, img: 'assets/logo.webp' }));
      ui().packSeen = true;
      saveNekoData();
      notify(`${picked.length} barang ditambahkan. Cek stoknya di menu ${kind() === 'food' ? 'Menu' : 'Barang'}.`);
      showWorkspace('POS/Kasir');
    };
    paint();
  }
  CUSTOM['Paket Barang'] = [renderPaket, 'products'];

  // ----- Uang dapur: uang warung yang dipakai untuk rumah, dipisah dari untung -----
  const dapurList = () => (settingsData.dapur = settingsData.dapur || []);
  // Catatan uang selalu ditanya dulu. Formulirnya hanya disembunyikan, jadi Batal mengembalikan isian apa adanya.
  // "Ya" mengirim formulir yang sama sekali lagi, jadi yang tersimpan pasti sama dengan yang ditanyakan.
  const yakin = window.nekoYakin = (form, tanya) => {
    if (form.dataset.ya) { delete form.dataset.ya; return true; }
    const judul = document.getElementById('modal-title'), asal = judul.textContent, kotak = document.createElement('div');
    kotak.className = 'themed-form nk-yakin';
    kotak.innerHTML = '<p></p><div class="modal-actions"><button type="button" class="soft-button">Batal</button><button type="button" class="gradient-button">Ya, simpan</button></div>';
    kotak.firstChild.textContent = tanya;
    const [batal, ya] = kotak.querySelectorAll('button');
    const tutup = () => { nekoTahanKetuk(); kotak.remove(); form.style.display = ''; judul.textContent = asal; };
    batal.onclick = tutup;
    ya.onclick = () => { if (!kotak.isConnected) return; tutup(); form.dataset.ya = '1'; form.requestSubmit(); delete form.dataset.ya; };
    nekoTahanKetuk(); // ketukan kedua pada Simpan tidak boleh langsung menjawab pertanyaannya
    form.style.display = 'none'; form.after(kotak); judul.textContent = 'Sudah benar?';
    return false;
  };
  const dapurOn = day => sumBy(dapurList().filter(x => x.date === day), x => x.amount);
  const dapurMonth = () => sumBy(dapurList().filter(x => (x.date || '').startsWith(monthISO())), x => x.amount);
  const bolehDapur = () => isOwner() || (notify('Hanya pemilik yang bisa mencatat atau membatalkan uang dapur.'), false);
  function dapurForm() {
    if (!bolehDapur()) return;
    openThemedModal('Ambil uang dapur', `<form class="themed-form" id="dp-form">
      <p class="sb-muted">Uang warung yang dipakai untuk keperluan rumah. Dicatat terpisah supaya untung warung tetap kelihatan jujur.</p>
      <label>Jumlah<input name="amount" type="number" min="1" inputmode="numeric" required placeholder="Contoh: 50000"></label>
      <div class="quick-pay">${['Belanja dapur', 'Uang sekolah', 'Listrik rumah', 'Lainnya'].map(x => `<button type="button" data-dp="${x}">${x}</button>`).join('')}</div>
      <label>Untuk apa<input name="note" maxlength="40" value="Belanja dapur"></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div>
      ${dapurList().length ? `<h4>Catatan terakhir</h4>${dapurList().slice(0, 10).map((x, i) => `<div class="detail-line"><span>${esc(x.note)}<small>${rupiah(x.batal ? x.asal : x.amount)} · ${esc(new Date(x.created || x.date).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }))}</small></span>${x.batal ? '<small>Dibatalkan</small>' : `<button type="button" class="sb-chip del" data-dp-batal="${i}">Batalkan</button>`}</div>`).join('')}` : ''}</form>`);
    const f = document.getElementById('dp-form');
    f.querySelectorAll('[data-dp-batal]').forEach(b => {
      const x = dapurList()[+b.dataset.dpBatal];
      b.onclick = () => {
        if (!bolehDapur() || blockWrite() || x.batal || !confirm(`Batalkan uang dapur ${rupiah(x.amount)}?`)) return;
        // Jumlahnya jadi 0, bukan dihapus: laci dan laporan ikut benar, juga di versi lama, dan catatannya tetap ada.
        Object.assign(x, { asal: x.amount, amount: 0, batal: Date.now(), oleh: currentUserName() });
        logActivity('Batal uang dapur', `${x.note} · ${rupiah(x.asal)}`);
        saveNekoData(); closeModal(); notify(`Uang dapur ${rupiah(x.asal)} dibatalkan.`);
        if (activeModule === 'Dashboard') showWorkspace('Dashboard');
      };
    });
    f.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { f.note.value = b.dataset.dp; });
    f.onsubmit = e => {
      e.preventDefault();
      if (!bolehDapur()) return;
      const amount = Math.round(+f.amount.value || 0);
      if (amount <= 0) { notify('Isi jumlah uangnya.'); return; }
      if (!yakin(f, `Simpan uang dapur ${rupiah(amount)} untuk ${f.note.value.trim() || 'Uang dapur'}?`)) return;
      dapurList().unshift({ amount, note: f.note.value.trim() || 'Uang dapur', date: today(), created: Date.now() });
      saveNekoData(); closeModal(); notify(`Uang dapur ${rupiah(amount)} dicatat.`);
      if (activeModule === 'Dashboard') showWorkspace('Dashboard');
    };
  }
  window.dapurForm = dapurForm;

  // ----- Ringkasan harian lewat WA -----
  function dailySummary() {
    const d = today(), list = sales.filter(s => s.status !== 'Void' && saleDay(s) === d);
    const { omzet, keluar, untung } = labaRugi(list, s => saleDay(s) === d, expenses.filter(x => dateISO(x.date) === d));
    const top = palingLaku(list).slice(0, 3).map(([n, x]) => `${n} (${jml(round3(x.q))})`).join(', ');
    const low = products.filter(p => p.type !== 'Bahan Baku' && p.unit !== 'jasa' && stokTipis(p)).slice(0, 5).map(p => p.name).join(', ');
    const debt = kasbonPeople(), dp = dapurOn(d), o = rincianOmzet(list, sales.filter(s => s.status === 'Void' && saleDay(s) === d));
    return [`*Ringkasan ${settingsData.profile.brand || 'warung'}*`, new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), '',
      ...[...(lihatModal() ? [`Terjual: ${rupiah(omzet)} (${list.length} kali jualan)`, `Untung: ${rupiah(untung)}`, keluar && `Uang keluar: ${rupiah(keluar)}`, dp && `Uang dapur: ${rupiah(dp)}`]
        : [`Omzet kotor: ${rupiah(o.kotor)}`, `Omzet bersih: ${rupiah(omzet)} (${list.length} kali jualan)`, `Diskon: ${rupiah(o.diskon)}`, o.retur && `Retur: ${rupiah(o.retur)}`, `Batal: ${o.batal}`]),
        debt.length && `Kasbon belum dibayar: ${rupiah(sumBy(debt, x => x.left))} (${debt.length} orang)`,
        top && `Paling laku: ${top}`, low && `Stok menipis: ${low}`].filter(Boolean), '', '_dari NEKO POS_'].join('\n');
  }

  // ----- Tambahan di Atur Fitur -----
  const baseFeatures = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures.apply(this, arguments);
    const tiles = content.querySelector('.sb-tiles');
    if (!tiles) return;
    tiles.insertAdjacentHTML('beforeend', `${packFor().length ? `<button type="button" id="ft-pack">${nekoIcon('box')}<span>Paket barang siap pakai</span></button>` : ''}
      ${isOwner() ? `<button type="button" id="ft-restore">${nekoIcon('upload')}<span>Pulihkan data</span></button><button type="button" id="ft-code">${nekoIcon('lock')}<span>Kode pemulihan PIN</span></button>` : ''}
      <button type="button" id="ft-report">${nekoIcon('alert')}<span>Laporkan masalah</span></button>
      <button type="button" id="ft-privacy">${nekoIcon('eye')}<span>Kebijakan privasi</span></button>`);
    const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
    on('ft-pack', () => showWorkspace('Paket Barang'));
    on('ft-restore', restoreForm);
    on('ft-code', showRecovery);
    on('ft-report', reportForm);
    on('ft-privacy', openPrivacy);
  };

  // Kode pemulihan ditawarkan sekali ke pemilik (akun baru dan akun lama yang belum punya).
  // ===================== 3.0.0: cadangan online ke server laptop =====================
  // Alamat server dibaca dari Netlify, jadi alamat tunnel boleh berganti tanpa update aplikasi.
  const CLOUD_CFG = 'https://diegom-ship.github.io/neko-pos/server.json';
  const CLOUD_KEY = 'neko-cloud';   // {phone, token, pinSig, lastBackup, usageSig} — di luar data, jadi tidak ikut cadangan
  let cloudBase = localStorage.getItem('neko-cloud-base') || '';
  let cloudSisa = null; // memori penuh: status terakhir dipegang di sini sampai bisa ditulis, supaya sinkron tetap jalan
  const cloudState = () => { if (cloudSisa) return cloudSisa; try { return JSON.parse(localStorage.getItem(CLOUD_KEY) || '{}'); } catch (e) { return {}; } };
  const setCloud = patch => { const c = { ...cloudState(), ...patch }; try { localStorage.setItem(CLOUD_KEY, JSON.stringify(c)); cloudSisa = null; } catch (e) { cloudSisa = c; } segarkanCadangan(); };
  // Keadaan cadangan berubah: angka lonceng dan Beranda yang sedang terbuka langsung ikut.
  function segarkanCadangan() {
    try {
      renderNotificationBadge();
      const tempat = document.getElementById('nk-cadangan'), masalah = isOwner() && masalahCadangan();
      if (tempat && tempat.dataset.masalah !== (masalah ? masalah[0] : '')) renderDashboard();
    } catch (e) { console.error(e); } // dipanggil di tengah sinkron: tampilan yang gagal tidak boleh menghentikan kiriman
  }
  const cloudOn = () => !!(settingsData.account && !settingsData.account.paired && settingsData.consent && settingsData.consent.cloud);
  const myToken = () => { const c = cloudState(); return settingsData.account && c.phone === settingsData.account.phone ? c.token : ''; };
  // AbortSignal.timeout tidak ada di WebView Android lama, jadi batas waktu dibuat sendiri.
  const timeout = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
  async function cloudCall(method, url, body, token = myToken()) {
    if (!cloudBase) await loadCloudBase();
    if (!cloudBase) throw new Error('Alamat server belum didapat. Cek internet, atau server laptop belum dinyalakan.');
    const json = body ? JSON.stringify(body) : undefined;
    let send = json, gz = false;
    // Catatan besar dipadatkan (±10x lebih kecil) kalau server dan HP mendukung.
    if (json && json.length > 50000 && window.CompressionStream && localStorage.getItem('neko-gzip') === '1') {
      try { send = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); gz = true; } catch (e) { send = json; }
    }
    // Batas waktu mengikuti besarnya kiriman (paling lambat 128 kbps), lalu 3 menit untuk menerima jawabannya.
    const ctl = new AbortController(), size = send ? send.byteLength || send.length : 0;
    let timer = 0, slow = false;
    const limit = ms => { clearTimeout(timer); timer = setTimeout(() => { slow = true; ctl.abort(); }, ms); };
    let res, data;
    try {
      limit(15000 + size / 16);
      res = await fetch(cloudBase + url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: send, signal: ctl.signal });
      limit(180000);
      data = await res.json().catch(e => { if (res.ok) throw e; return {}; }); // jawaban terpotong bukan jawaban kosong
      clearTimeout(timer);
    } catch (e) {
      clearTimeout(timer);
      if (slow && (size > 50000 || res)) throw new Error('Internet sedang lambat, jadi catatan belum selesai terkirim. Nanti dicoba lagi otomatis.');
      // Alamat lama (tunnel sudah diganti)? Ambil alamat terbaru sekali lagi untuk percobaan berikutnya.
      cloudBase = ''; loadCloudBase();
      throw new Error('Server tidak bisa dihubungi. Mungkin laptop server mati atau internet putus.');
    }
    // Server lama tidak mengenal kiriman padat: kirim lagi apa adanya.
    if (gz && res.status === 400) { localStorage.removeItem('neko-gzip'); return cloudCall(method, url, body, token); }
    return [res.status, data];
  }
  async function loadCloudBase() {
    try {
      const cfg = await (await fetch(CLOUD_CFG + '?t=' + Date.now(), { signal: timeout(8000) })).json();
      if (cfg && /^https:\/\//.test(cfg.base || '')) { cloudBase = cfg.base.replace(/\/$/, ''); localStorage.setItem('neko-cloud-base', cloudBase); }
    } catch (e) { cloudBase = cloudBase || localStorage.getItem('neko-cloud-base') || ''; /* offline: pakai alamat terakhir */ }
  }
  const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
  // Cadangan online tanpa PIN, PIN pegawai, dan kode pemulihan.
  const cloudData = () => {
    const d = nekoArsip.lengkap(JSON.parse(localStorage.getItem('neko-pos-demo-v2') || '{}'));
    if (d.settingsData) { d.settingsData = { ...d.settingsData, authPins: {}, ...(d.settingsData.authPins?.Kasir ? { adaPinKasir: true } : {}), recovery: undefined, employees: (d.settingsData.employees || []).map(e => ({ ...e, pin: '' })) }; }
    return d;
  };

  // Waktu daftar (untuk ukuran riset "daftar < 3 menit").
  let regStart = 0;
  document.getElementById('reg-brand')?.addEventListener('focus', () => { regStart = regStart || Date.now(); });

  let syncing = false, syncTimer = 0, relogin = 0;
  const PIN_CHANGED = 'PIN akun ini sudah diganti, jadi berbeda dengan PIN di HP ini. Keluar, lalu masuk dengan PIN baru.';
  // Pemilik menghapus data akun ini di server lewat HP lain: HP ini berhenti mengirim sampai dinyalakan lagi di sini. Tidak mengunci, catatan HP tetap.
  function serverErased() {
    settingsData.consent = { ...(settingsData.consent || {}), cloud: false };
    settingsData.signup = { for: settingsData.account.createdAt, deleted: true };
    setCloud({ token: '', lastBackup: 0, pinSig: '', signupKey: '', base: '', conflict: false, pinChanged: false, lastError: '' });
    baseSave300();
    notify('Data akun ini di server sudah dihapus dari HP lain, jadi cadangan online di HP ini ikut mati. Catatan di HP ini tetap ada.');
  }
  // PIN baru dikirim terpisah dari cadangan, jadi tetap sampai walau cadangan sedang bentrok. Isi cadangan tidak disentuh.
  // pinTunda = tanda PIN yang belum sampai ke server; pemilik diberi tahu sekali untuk tiap PIN.
  async function kirimPin(pin = window.nekoOwnerPin || '') {
    const sig = await sha(pin), c = cloudState();
    if (!cloudOn() || !myToken() || !/^\d{6}$/.test(pin)) return;
    if (c.pinSig === sig) { if (c.pinTunda) setCloud({ pinTunda: '' }); return; }
    setCloud({ pinTunda: sig });
    let code = 0;
    if (navigator.onLine) try { [code] = await cloudCall('POST', '/api/pin', { pin, key: signupKey() || '' }); } catch (e) { /* code tetap 0 */ }
    if (code === 200) { setCloud({ pinSig: sig, pinTunda: '' }); return; }
    if (code === 401 && !cloudState().conflict) { setCloud({ pinTunda: '' }); return; } // sesi berakhir: diurus syncNow saat mengirim cadangan
    if (c.pinTunda !== sig) notify('PIN baru sudah berlaku di HP ini, tetapi belum sampai ke server. HP lain belum memakai PIN ini. Lihat Atur Fitur → Cadangan online.');
  }
  window.nekoKirimPin = kirimPin;
  // force: pemilik memilih "Pakai catatan HP ini" saat isi server berbeda.
  async function syncNow(force) {
    if (!cloudOn() || !navigator.onLine) return;
    if (cloudState().conflict && force !== true) { await kirimPin(); return; }
    if (nekoArsip.hilang) return; // jualan lama tidak terbaca: cadangan yang lengkap di server tidak boleh tertimpa
    if (syncing) { scheduleSync(); return; } // kiriman besar masih berjalan: perubahan terbaru menyusul
    syncing = true;
    let retry = 0;
    try {
      if (signupDue()) await reportSignup(); // kunci pendaftaran dibutuhkan server untuk membuat akun cadangan
      // PIN di HP sudah di-hash; PIN asli hanya diketahui sesaat setelah pemilik mengetiknya (daftar/masuk/konfirmasi).
      const acc = settingsData.account, stored = String((settingsData.authPins || {}).Owner || ''), pin = window.nekoOwnerPin || (isPinHash(stored) ? '' : stored);
      // Sebelum membuat akun cadangan lagi: pastikan datanya bukan sengaja dihapus (pemilik atau admin).
      const pinKini = () => window.nekoOwnerPin || pin;
      if (!myToken() && signupKey()) { await refreshPlan(); if (!cloudOn() || settingsData.signup?.removed) return; }
      if (!myToken() && !pin) throw new Error(cloudState().pinChanged ? PIN_CHANGED : 'Masukkan PIN pemilik sekali untuk menyambungkan cadangan online (Atur Fitur → Cadangan online).');
      if (!myToken()) {
        // PIN yang sudah pernah ditolak tidak dicoba lagi: 5 kali salah mengunci nomor ini 15 menit di server.
        if (cloudState().badPin === await sha(pin)) throw new Error(PIN_CHANGED);
        const [code, res] = await cloudCall('POST', '/api/register', { phone: acc.phone, pin, device: deviceName(), brand: settingsData.profile.brand, type: settingsData.profile.businessType, regSeconds: acc.regSeconds, appVersion: appVersion(), key: signupKey() || undefined }, '');
        if (settingsData.account !== acc) return; // HP sudah berganti akun selagi menunggu
        // PIN diganti selagi menunggu balasan: yang ditolak PIN lama, jadi coba sekali lagi dengan PIN baru.
        if (code === 409 && pinKini() !== pin && relogin++ < 3) { setCloud({ badPin: await sha(pin) }); retry = 1000; throw new Error('PIN baru saja diganti, sedang menyambung ulang.'); }
        if (code === 409) { setCloud({ badPin: await sha(pin), pinChanged: true }); notify('Cadangan online berhenti. ' + PIN_CHANGED); throw new Error(PIN_CHANGED); }
        if (code !== 200) throw new Error(res.error || `Server menolak pendaftaran (kode ${code}).`);
        setCloud({ phone: acc.phone, token: res.token, pinSig: await sha(pin), badPin: '', pinChanged: false, pinTunda: '' });
      }
      const sig = await sha(pin);
      await kirimPin(pinKini()); // pemilik bisa masuk dengan PIN baru selagi menunggu di atas: PIN lama tidak boleh terpasang lagi di server
      // base = cadangan server terakhir yang dikenal HP ini. Kalau server punya yang lain, server menolak (409) supaya tidak saling timpa.
      // Tanda kiriman tetap sama sampai server menjawab, jadi kiriman yang balasannya hilang tetap dikenali sebagai milik HP ini.
      const m = cloudState(), same = m.markAcct === acc.createdAt;
      if (!same || !m.next) setCloud({ markAcct: acc.createdAt, mark: same ? m.mark : '', next: [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('') });
      if (window.nekoDiganti) return; // catatan HP baru diganti: yang di memori bukan lagi catatan HP ini
      const c = cloudState(), body = { data: { ...cloudData(), mark: c.next }, marks: [c.mark, c.next].filter(Boolean), replace: force === true };
      if (force !== true && !(c.lastBackup && c.acct === undefined)) body.base = c.acct === acc.createdAt ? c.base || '' : '';
      const kunci = myToken(), [code, bres] = await cloudCall('PUT', '/api/backup', body, kunci);
      if (window.nekoDiganti || settingsData.account !== acc) return; // kiriman ini milik catatan lama, tandanya tidak boleh menempel ke catatan pengganti
      if (code === 409 && bres.conflict) {
        setCloud({ conflict: true });
        notify('Cadangan online berhenti: catatan di server berbeda dengan HP ini. Buka Atur Fitur → Cadangan online.');
        throw new Error('Catatan di server berbeda dengan HP ini.');
      }
      if (code === 403) throw new Error(bres.error || 'Akun diblokir admin.');
      // Pemilik masuk lagi selagi menunggu: yang ditolak kunci lamanya, jadi kirim ulang dengan kunci baru.
      if (code === 401 && myToken() && myToken() !== kunci) { retry = 1000; throw new Error('Baru masuk lagi, sedang mengirim ulang.'); }
      if (code === 401 && bres.erased) { serverErased(); return; }
      if (code === 401 && bres.deleted) { setCloud({ token: '' }); await refreshPlan(); return; }
      if (code === 401) {
        // PIN di HP ini juga baru diganti dan belum pernah dicoba di server: bukan PIN salah, coba masuk sekali dengan PIN itu.
        // Yang dipakai PIN saat ini, karena bisa diganti selagi menunggu balasan.
        const kini = pinKini(), sigKini = await sha(kini), pinLama = !!bres.pinChanged && !(kini && cloudState().pinSig !== sigKini);
        setCloud({ token: '', pinChanged: pinLama, ...(pinLama && kini ? { badPin: sigKini } : {}) });
        if (pinLama) { notify('Cadangan online berhenti. ' + PIN_CHANGED); throw new Error(PIN_CHANGED); }
        if (/^\d{6}$/.test(kini) && relogin++ < 3) { retry = 1000; throw new Error('Sambungan terputus, sedang menyambung ulang.'); }
        notify('Cadangan online berhenti. Buka Atur Fitur → Cadangan online, lalu masukkan PIN pemilik.');
        throw new Error('Sambungan ke server terputus. Tekan Cadangkan sekarang, lalu masukkan PIN pemilik. Kalau PIN pernah diganti admin: keluar, lalu masuk dengan PIN baru.');
      }
      if (code !== 200) throw new Error(`Cadangan ditolak server (kode ${code}).`);
      setCloud({ lastBackup: Date.now(), terkirim: (body.data.sales || []).length, lastError: '', conflict: false, base: bres.savedAt || '', acct: acc.createdAt, mark: c.next, next: '' });
      const d = today(), usage = { day: d, sales: sales.filter(s => s.status !== 'Void' && saleDay(s) === d).length, products: products.length, mode: isSimple() ? 'simple' : 'full',
        features: Object.keys(ui().features || {}).filter(feat), version: appVersion(), device: (navigator.userAgent.match(/\(([^)]*Android[^)]*)\)/) || [])[1] || navigator.platform };
      const usig = JSON.stringify(usage);
      if (cloudState().usageSig !== usig) { const [c2] = await cloudCall('POST', '/api/usage', usage); if (c2 === 200) setCloud({ usageSig: usig }); }
    } catch (e) {
      // Jualan tetap jalan; alasannya disimpan supaya kelihatan di Atur Fitur → Cadangan online.
      setCloud({ lastError: String((e && e.message) || e).slice(0, 160), lastErrorAt: Date.now() });
      if (!retry && !cloudState().conflict && !cloudState().pinChanged && myToken()) retry = 10 * 60000;
    } finally { syncing = false; if (retry) { clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(force === true), retry); } }
  }
  // Catatan HP diganti (file, salinan lama): isi server belum tentu sama lagi, jadi cadangan berikutnya harus dicek server dulu.
  // Yang memasang isi server (takeServerBackup, cloudLogin) menulis base-nya sendiri setelah ini.
  const baseReplace339 = replaceNekoData;
  // aman = isi catatan yang sudah terkirim. salinan = pemilik sudah ditanya soal salinan lama.
  replaceNekoData = async function (d, keep = true, { salinan = false, aman = '' } = {}) {
    if (!salinan && !await jagaSalinan()) return false;
    const { base, mark, next, acct, markAcct, lastBackup, terkirim: jumlah, conflict } = cloudState(), terkirim = !!aman && aman === isiHP();
    const ok = await baseReplace339.call(this, d, keep);
    if (!ok) return ok;
    if (localStorage.getItem(SALINAN)) try { localStorage.setItem(INFO_SALINAN, JSON.stringify({ aman: terkirim, jejak: jejakCatatan(d), cloud: { base, mark, next, acct, markAcct, lastBackup, terkirim: jumlah, conflict } })); } catch (e) { /* penuh: salinan dianggap belum tercadang */ }
    setCloud({ base: '', mark: '', next: '', acct: d.settingsData?.account?.createdAt || '' });
    return ok;
  };
  // ----- Salinan catatan sebelum pemulihan: bisa dikembalikan tanpa masuk, dan tidak dibuang diam-diam -----
  const SALINAN = 'neko-pos-lama', INFO_SALINAN = 'neko-lama-info';
  const bacaSalinan = () => { try { const d = JSON.parse(localStorage.getItem(SALINAN)); return d && d.settingsData ? d : null; } catch (e) { return null; } };
  // Sama = catatan pengganti belum dipakai apa-apa, jadi isinya masih sama dengan filenya.
  const jejakCatatan = d => nekoSha256Hex(JSON.stringify([...['sales', 'expenses', 'purchases', 'productions', 'receivables', 'payables', 'members', 'openBills', 'returnsLog', 'voidLog', 'cashShifts', 'serviceOrders', 'stockAdjustments', 'activityLog'].map(k => (d[k] || []).length), (d.activityLog || [])[0]?.id, (d.products || []).map(p => [p.name, +p.price || 0, +p.cost || 0, +p.stock || 0])]));
  async function kembalikanSalinan() {
    let d = bacaSalinan(), info = {};
    if (d && d.arsip) { const p = await nekoArsip.ambil(d.arsip); d = p && nekoArsip.lengkap(d, p); }
    if (!validBackupData(d)) { notify('Salinan lama tidak bisa dibaca.'); return false; }
    try { info = JSON.parse(localStorage.getItem(INFO_SALINAN)) || {}; } catch (e) { /* salinan dari versi lama */ }
    const simpan = info.jejak !== jejakCatatan(collectNekoData());
    if (!confirm(`Kembalikan catatan ${isiSalinan(localStorage.getItem(SALINAN))}?\n\nCatatan sekarang, ${isiSalinan(isiHP())}, akan diganti${simpan ? ` dan disimpan sebagai salinan. ${isiBelumKirim()} Mengembalikannya lewat ${tempatSalinan(settingsData, d.settingsData)}` : ''}. Sesudah itu masuk dengan PIN toko yang dikembalikan.`)) return false;
    if (!await replaceNekoData(d, simpan, { salinan: true })) return false;
    if (info.cloud) setCloud(info.cloud); // tanda cadangannya ikut kembali, jadi yang belum terkirim bisa langsung menyusul
    location.reload();
    return true;
  }
  // true = tidak ada yang hilang, atau pemilik setuju salinannya dihapus.
  function jagaSalinan() {
    const d = bacaSalinan();
    if (!d || salinanAman() || !((d.sales || []).length + (d.products || []).length + (d.arsip?.jumlah || 0))) return Promise.resolve(true);
    return new Promise(resolve => {
      const isi = isiSalinan(localStorage.getItem(SALINAN));
      openThemedModal('Salinan belum tercadang', `<div class="themed-form"><p>HP ini masih menyimpan catatan dari sebelum pemulihan. Kalau dilanjutkan, salinan itu hilang selamanya.</p>
        <div class="sb-note red"><span class="sb-ic">${nekoIcon('alert')}</span><p>${esc(isi)}<small>Belum semua jualannya tercadang.</small></p></div>
        <button type="button" class="gradient-button" id="js-balik">Kembalikan catatan ini</button>
        <button type="button" class="soft-button" id="js-batal">Batal</button>
        <button type="button" class="sb-undo" id="js-lanjut">Lanjut dan hapus salinan ini</button></div>`);
      const tombol = document.getElementById('js-lanjut'), selesai = ya => { clearInterval(watch); if (document.body.contains(tombol)) closeModal(); resolve(ya); };
      const watch = setInterval(() => { if (!document.body.contains(tombol) || !document.getElementById('modal').classList.contains('open')) selesai(false); }, 300);
      document.getElementById('js-balik').onclick = async () => { if (await kembalikanSalinan()) selesai(false); };
      document.getElementById('js-batal').onclick = () => selesai(false);
      tombol.onclick = () => { if (confirm(`Catatan ${isi} akan hilang selamanya dan tidak bisa dikembalikan. Yakin?`)) selesai(true); };
    });
  }
  // Di halaman Masuk hanya kalau PIN sekarang bukan PIN catatan lama. Selain itu tombolnya ada di Pulihkan data.
  const tombolDiMasuk = (lama, kini) => lama.account?.createdAt !== kini.account?.createdAt || lama.authPins?.Owner !== kini.authPins?.Owner;
  const PULIHKAN = 'Atur Fitur → Pulihkan data → "Kembalikan catatan sebelum pemulihan terakhir"';
  const tempatSalinan = (lama, kini) => tombolDiMasuk(lama, kini) ? 'tombol "Kembalikan catatan" di halaman Masuk' : PULIHKAN;
  const semuaJualan = () => sales.length + (nekoArsip.hilang ? nekoArsip.meta?.jumlah || 0 : 0);
  // Dihitung dari jumlah jualan yang ikut di kiriman terakhir (c.terkirim), bukan dari jam: jualan bisa dibuat selagi server belum menjawab,
  // jam HP bisa tertinggal, dan jualan kasir bisa datang belakangan. Tidak yakin sudah sampai di server = dihitung belum terkirim.
  function belumDiServer() {
    const c = cloudState(), semua = semuaJualan();
    if (!(c.lastBackup && (c.acct === undefined || (c.acct === settingsData.account?.createdAt && c.base)))) return semua;
    // Tanda dari versi lama belum punya jumlahnya: 5 menit sebelum jawaban server dianggap belum pasti.
    if (c.terkirim === undefined) return sales.filter(s => (s.timestamp || 0) > c.lastBackup - 5 * 60000).length;
    return semua >= c.terkirim ? semua - c.terkirim : semua;
  }
  // Dipakai semua pertanyaan sebelum catatan diganti.
  function isiBelumKirim() {
    if (settingsData.paired) { const n = antreKasir().jual; return n ? `${n} jualan belum terkirim ke pemilik.` : 'Semua jualan sudah terkirim ke pemilik.'; }
    const semua = semuaJualan(), n = belumDiServer();
    return !semua ? 'Belum ada jualan di dalamnya.' : !n ? 'Semua jualan sudah terkirim ke server.' : n === semua ? `Semua ${n} jualan belum terkirim ke server.` : `${n} jualan di antaranya belum terkirim ke server.`;
  }
  // HP dipindah ke akun atau toko lain: catatan lama tidak ditinggal di HP ini.
  const catatanPindah = () => `Catatan di HP ini sekarang: ${isiSalinan(isiHP())}. ${isiBelumKirim()}${/belum terkirim/.test(isiBelumKirim()) ? ' Yang belum terkirim dikirim dulu; kalau gagal, kamu ditanya lagi.' : ''}\n\n${settingsData.paired ? 'Jualan yang sudah terkirim ada di HP pemilik.' : 'Catatan yang sudah terkirim bisa dibuka lagi dengan masuk memakai nomor lama.'}`;
  function tombolSalinan() {
    document.getElementById('nk-salinan')?.remove();
    const d = bacaSalinan(), l = d?.settingsData, s = settingsData;
    if (!l || !tombolDiMasuk(l, s)) return;
    document.getElementById('login-submit').insertAdjacentHTML('afterend', `<button type="button" class="nk-join" id="nk-salinan">Salah file? Kembalikan catatan ${esc(isiSalinan(localStorage.getItem(SALINAN)))}</button>`);
    document.getElementById('nk-salinan').onclick = kembalikanSalinan;
  }
  tombolSalinan();
  const buangSalinan = () => { localStorage.removeItem(SALINAN); localStorage.removeItem(INFO_SALINAN); tombolSalinan(); };
  // Seluruh catatan dikirim tiap kali, jadi catatan besar diberi jarak lebih panjang (paling lama 5 menit) supaya kuota tidak boros.
  const syncGap = () => Math.min(5 * 60000, ((localStorage.getItem('neko-pos-demo-v2') || '').length + (nekoArsip.meta?.huruf || 0)) / 10);
  const scheduleSync = () => { if (!cloudOn()) return; clearTimeout(syncTimer); const next = (cloudState().lastBackup || 0) + syncGap() - Date.now(); syncTimer = setTimeout(syncNow, Math.max(20000, Math.min(5 * 60000, next))); };
  const baseSave300 = saveNekoData;
  saveNekoData = function () {
    if (settingsData.account && regStart && !settingsData.account.regSeconds) { settingsData.account.regSeconds = Math.round((Date.now() - regStart) / 1000); regStart = 0; }
    baseSave300.apply(this, arguments);
    scheduleSync();
  };
  window.addEventListener('online', () => scheduleSync());
  setTimeout(() => { loadCloudBase().then(syncNow); }, 3000);

  // Masuk dari HP lain (atau dengan PIN yang direset admin): dicek ke server sebelum cara masuk lama.
  // Kunci salah PIN juga di HP ini (5× salah → 15 menit), supaya PIN tidak bisa ditebak saat offline atau lewat cek lokal.
  const PIN_LOCK_KEY = 'neko-pin-lock';
  // Catatannya selalu ada dan panjangnya tetap (until 13 angka), jadi masih bisa ditulis saat memori penuh. Kalau tetap gagal, dihitung di pinSisa.
  const PIN_NOL = { n: 0, until: 1e12 };
  let pinSisa = null;
  const setPinLock = l => { try { localStorage.setItem(PIN_LOCK_KEY, JSON.stringify(l)); pinSisa = null; } catch { pinSisa = l; } };
  const pinLock = () => { let l = pinSisa; if (!l) try { l = JSON.parse(localStorage.getItem(PIN_LOCK_KEY)); } catch { /* rusak: mulai dari nol */ } return { n: l?.n || 0, until: l?.until || PIN_NOL.until }; };
  const lockFor15 = () => setPinLock({ n: 0, until: Date.now() + 15 * 60000 });
  const pinFail = () => { const l = pinLock(); if (++l.n >= 5) lockFor15(); else setPinLock(l); return Math.max(0, 5 - l.n); }; // sisa kesempatan
  const pinOk = () => setPinLock(PIN_NOL);
  setPinLock(pinLock());
  window.nekoPinLock = { left: () => Math.max(0, Math.ceil((pinLock().until - Date.now()) / 60000)), fail: pinFail, ok: pinOk };
  // Mengganti catatan HP dengan cadangan terakhir di server. PIN di HP ini tetap berlaku.
  async function takeServerBackup(sudahYa) {
    if (sudahYa !== true && !confirm(`Ganti semua catatan di HP ini dengan cadangan terakhir di server?\n\nCatatan di HP ini sekarang, ${isiSalinan(isiHP())}, akan diganti. ${isiBelumKirim()}\n\nCatatan lama disimpan dulu di HP ini dan bisa dikembalikan lewat ${PULIHKAN}. Kalau tidak muat, tidak jadi diganti.`)) return;
    const kunci = myToken(), [code, res] = await cloudCall('GET', '/api/backup', null, kunci).catch(() => [0, {}]);
    if (code === 401 && myToken() && myToken() !== kunci) { notify('Belum bisa mengambil cadangan. Coba lagi.'); return; } // yang ditolak kunci sebelum masuk lagi
    // HP kasir: kunci pemilik habis atau dimatikan, jadi masuk lagi di sini. Catatan HP kasir tidak disentuh.
    if (code === 401 && settingsData.paired) { setCloud({ token: '' }); if (await masukAkun(res.pinChanged)) await takeServerBackup(true); return; }
    if (code === 401 && res.erased) { closeModal(); serverErased(); return; }
    if (code === 401 && res.pinChanged) { setCloud({ token: '', pinChanged: true }); closeModal(); notify(PIN_CHANGED); return; }
    if (code === 401) { setCloud({ token: '' }); notify('Sesi habis. Buka lagi Cadangan online dan masukkan PIN.'); return; }
    if (code !== 200) { notify(res.blocked ? res.error : 'Belum bisa terhubung ke server. Coba lagi nanti.'); return; }
    const d = res.backup && res.backup.data;
    if (!validBackupData(d)) { notify('Belum ada cadangan di server.'); return; }
    const cur = settingsData, s = d.settingsData, createdAt = (s.account || {}).createdAt || cur.account.createdAt;
    d.settingsData = { ...s, account: { ...(s.account || {}), phone: cur.account.phone, createdAt }, authPins: cur.authPins, recovery: cur.recovery, consent: { ...(s.consent || {}), ...(cur.paired ? {} : cur.consent) },
      employees: (s.employees || []).map(x => ({ ...x, pin: ((cur.employees || []).find(y => y.name === x.name) || {}).pin || '' })) };
    if (!await replaceNekoData(d)) return;
    setCloud({ conflict: false, base: res.backup.createdAt, acct: createdAt, lastBackup: Date.parse(res.backup.createdAt) || Date.now(), terkirim: (d.sales || []).length, lastError: '' });
    alert(`Catatan dari server sudah dipasang. Masuk lagi dengan PIN-mu.\n\nMau catatan yang tadi? Kembalikan lewat ${PULIHKAN}.${pesanPinHilang(d.settingsData)}`);
    location.reload();
  }
  // HP pemilik yang disambungkan jadi HP kasir tokonya sendiri. Jualan yang belum terkirim dikirim dulu; kalau gagal, pemilik ditanya.
  // paired.pegawai = sejak disambungkan memang HP kasir, bukan HP pemilik toko ini. HP yang disambungkan sebelum tanda ini ada tidak bisa dibedakan.
  const bisaKembali = () => isOwner() && !!settingsData.paired && !settingsData.paired.pegawai;
  window.nekoTokoKembali = async () => { if (bisaKembali() && (myToken() || await masukAkun()) && await amankanCatatan()) await takeServerBackup(); };
  // Masuk ke akun toko dari HP kasir, hanya untuk mengambil catatan. true = kunci baru sudah didapat.
  function masukAkun(pinBaru) {
    return new Promise(resolve => {
      const terkunci = () => { const m = nekoPinLock.left(); if (m) notify(`Terlalu banyak salah PIN. Coba lagi ${m} menit lagi.`); return m; };
      if (terkunci()) { resolve(false); return; }
      openThemedModal('Masuk ke akun toko', `<form class="themed-form" id="ma-form"><p>${pinBaru ? 'PIN akun toko ini sudah diganti. Masukkan PIN yang baru untuk mengambil catatan tokomu.' : 'Masukkan PIN akun toko untuk mengambil catatan tokomu dari server.'}</p>
        <label>PIN pemilik<input name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" required></label>
        <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Lanjut</button></div></form>`);
      const f = document.getElementById('ma-form'), terbuka = () => document.body.contains(f) && document.getElementById('modal').classList.contains('open');
      const selesai = ya => { clearInterval(watch); if (terbuka()) closeModal(); resolve(ya); };
      const watch = setInterval(() => { if (!terbuka()) selesai(false); }, 300);
      setTimeout(() => f.pin.focus(), 50);
      let cek = false;
      f.onsubmit = async e => {
        e.preventDefault();
        if (cek) return;
        if (terkunci()) { selesai(false); return; }
        const pin = f.pin.value, phone = settingsData.account.phone;
        if (!/^\d{6}$/.test(pin)) { notify('PIN harus 6 angka.'); return; }
        cek = true; notify('Mengecek ke server…');
        const [code, res] = await cloudCall('POST', '/api/login', { phone, pin, device: deviceName() }, '').catch(() => [0, {}]);
        cek = false;
        if (!terbuka()) return; // dibatalkan selagi menunggu
        if (code === 200) {
          pinOk(); setCloud({ phone, token: res.token, pinSig: await sha(pin), badPin: '', pinChanged: false, pinTunda: '', lastError: '' });
          settingsData.authPins = { ...(settingsData.authPins || {}), Owner: pin }; baseSave300();
          selesai(true); return;
        }
        f.pin.value = '';
        if (code === 429) lockFor15();
        const salah = code === 401 && /^PIN salah/.test(res.error || ''), sisa = salah ? pinFail() : 0;
        if (code === 429 || (salah && !sisa)) { terkunci(); selesai(false); return; }
        notify((salah ? `PIN salah. Sisa ${sisa} kali coba.` : code === 401 ? 'Akun toko ini sudah tidak ada di server, jadi tidak ada catatan yang bisa diambil.' : !code ? 'Tidak bisa menghubungi server. Cek internet, lalu coba lagi.' : `Belum bisa masuk. ${res.error || 'Coba lagi nanti.'}`) + ' Catatan di HP ini tetap ada.');
      };
    });
  }
  // Kirim cadangan sekarang. true hanya kalau server menjawab tersimpan untuk kiriman ini (tandanya berganti).
  async function kirimSekarang(force) {
    const batas = Date.now() + 60000, jeda = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 3; i++) {
      while (syncing && Date.now() < batas) await jeda(200);
      if (syncing) return false;
      const tanda = cloudState().mark || '';
      await Promise.race([syncNow(force), jeda(Math.max(1000, batas - Date.now()))]);
      const c = cloudState();
      if (c.mark && c.mark !== tanda) return true;
      if (c.conflict || c.pinChanged || !cloudOn() || !navigator.onLine || Date.now() > batas) return false;
    }
    return false;
  }
  const belumKirim = () => {
    const c = cloudState();
    if (!navigator.onLine) return 'Belum terkirim karena tidak ada internet. Cadangan dicoba lagi otomatis saat internet menyala.';
    return 'Cadangan belum terkirim. ' + ((c.lastErrorAt || 0) > (c.lastBackup || 0) && c.lastError || 'Coba lagi nanti.');
  };
  // ----- Catatan HP akan diganti akun atau toko lain: yang belum tercadang dikirim dulu dengan kunci lamanya -----
  const isiHP = () => localStorage.getItem('neko-pos-demo-v2') || '';
  // HP kasir: yang belum diterima server pemilik.
  const antreKasir = () => {
    markSent(settingsData.pairSent || []);
    return { jual: sales.filter(s => s.id && !s.sent && !s.device).length, kasbon: receivables.filter(r => (r.ref && !r.sent) || ((r.ref || kasbonSale(r)) && (r.pays || []).some(p => !p.sent && p.amount > 0))).length };
  };
  // ----- Unduh cadangan oleh selain pemilik -----
  // File lengkap memuat modal, hutang, dan data pelanggan, jadi hanya dengan PIN pemilik. Tanpa PIN: jualannya saja.
  // Bentuknya tetap: file yang sudah diunduh harus bisa dibaca versi berikutnya. Tidak ada kolom "data", supaya aplikasi lama menolaknya sebagai cadangan.
  const JUALAN_PEGAWAI = 'jualan-pegawai';
  const ambil = (o, kolom) => Object.fromEntries(kolom.filter(k => o[k] != null && o[k] !== '').map(k => [k, o[k]]));
  function isiJualanPegawai() {
    const kasir = !!settingsData.paired;
    if (kasir) antreKasir(); // menandai yang sudah diterima server
    const n = kasir || settingsData.signup?.removed ? sales.length : belumDiServer(), semua = n >= sales.length, sejak = semua ? 0 : cloudState().lastBackup - 5 * 60000; // akun dihapus: cadangan di server ikut hilang
    const list = kasir ? sales.filter(s => s.id && !s.sent && !s.device) : sales.slice(0, n), hidup = list.filter(s => s.status !== 'Void'), ada = new Set(list.map(s => s.id));
    const susulan = l => l.filter(r => ada.has(r.saleId) || (!kasir && (+r.at || 0) >= sejak));
    const baru = r => ada.has(kasbonSale(r)) || (kasir ? !!r.ref && !r.sent : !kasbonSale(r) && (+r.created || 0) >= sejak);
    // Kolom yang boleh ditulis satu per satu: kolom baru di jualan tidak ikut keluar tanpa sengaja.
    return {
      jualan: hidup.map(s => ({
        ...ambil(s, ['id', 'channel', 'date', 'timestamp', 'total', 'status', 'payment', 'count', 'discount', 'tax', 'service', 'subtotal', 'extraName', 'extraAmount', 'paid', 'change', 'note', 'detail', 'cashier', 'shift', 'queue', 'branch', 'servis', 'tech', 'partKosong', 'returned', 'device']),
        ...(s.payment === 'Kasbon' ? ambil(s, ['member', 'debtorPhone']) : {}),
        items: (s.items || []).map(it => [it[0], it[1], it[2], it[3] || '']),
        ...(Array.isArray(s.stockMoves) ? { stockMoves: s.stockMoves.map(m => [m[0], m[1]]) } : {}),
        ...(Array.isArray(s.split) ? { split: s.split.map(x => [x[0], x[1]]) } : {}),
        ...(Array.isArray(s.dpPays) ? { dpPays: s.dpPays.map(p => ambil(p, ['at', 'amount', 'method'])) } : {}),
      })),
      retur: susulan(returnsLog).map(r => ({ ...ambil(r, ['saleId', 'at', 'amount', 'cash', 'note']), items: (r.items || []).map(it => Array.isArray(it) ? [it[0], it[1]] : ambil(it, ['name', 'qty', 'line', 'masak'])) })),
      batal: [...new Set([...list.filter(s => s.status === 'Void').map(s => s.id), ...susulan(voidLog).map(v => v.saleId)])],
      kasbon: receivables.filter(baru).map(r => ({ jualan: kasbonSale(r) || '', ...ambil(r, ['ref', 'name', 'phone', 'amount', 'due', 'note', 'created']) })),
      bayar: receivables.flatMap(r => (r.pays || []).filter(p => p.amount > 0 && (kasir ? !p.sent : (+p.at || 0) >= sejak)).map(p => ({ jualan: kasbonSale(r) || '', ref: r.ref || '', name: r.name, ...ambil(p, ['id', 'at', 'amount', 'method']) }))),
    };
  }
  async function unduhJualan() {
    const isi = isiJualanPegawai(), p = settingsData.profile || {}, jumlah = isi.jualan.length;
    if (!Object.values(isi).some(l => l.length)) { closeModal(); notify(`Tidak ada yang perlu diunduh. ${isiBelumKirim()}`); return; }
    const jadi = await unduhJson(`NEKO-POS-JUALAN-PEGAWAI-${localISO(new Date())}.json`, { app: 'NEKO POS', jenis: JUALAN_PEGAWAI, version: 1, createdAt: new Date().toISOString(), aplikasi: appVersion(), toko: { nomor: settingsData.account.phone, nama: p.brand || '' }, hpKasir: settingsData.paired?.name || '', ...isi });
    if (!jadi) return;
    openThemedModal('Unduh cadangan', `<div class="themed-form"><p><b>${jumlah} jualan ada di file.</b> Kirim filenya ke pemilik toko.</p>
      <p class="sb-muted">Pemilik memasukkannya di HP pemilik lewat Atur Fitur → Pulihkan data. Jangan hapus aplikasi atau datanya di HP ini sebelum pemilik selesai.</p>
      <button type="button" class="gradient-button" onclick="closeModal()">Mengerti</button></div>`);
    logActivity('Unduh jualan', `${jumlah} jualan ke file`); saveNekoData();
  }
  const unduhLengkap = downloadDemoBackup;
  window.downloadDemoBackup = function () {
    if (isOwner() || !settingsData.account) return unduhLengkap();
    const kasir = !!settingsData.paired;
    openThemedModal('Unduh cadangan', `<div class="themed-form"><p>${kasir ? 'Yang bisa diunduh di HP kasir hanya jualan yang belum terkirim. Catatan toko yang lengkap ada di HP pemilik.' : 'Cadangan lengkap memuat modal dan data toko, jadi perlu PIN pemilik. Tanpa PIN, yang bisa diunduh hanya jualannya.'}</p>
      ${kasir ? '' : '<button type="button" class="gradient-button" id="uc-lengkap">File lengkap (PIN pemilik)</button>'}
      <button type="button" class="${kasir ? 'gradient-button' : 'soft-button'}" id="uc-jualan">Jualan saja</button></div>`);
    const penuh = document.getElementById('uc-lengkap');
    if (penuh) penuh.onclick = () => askOwnerPin('Unduh cadangan', unduhLengkap, true);
    document.getElementById('uc-jualan').onclick = unduhJualan;
  };
  async function catatanAman() {
    if (window.nekoSaveFailed) return false; // yang di memori belum tertulis, jadi tidak ikut terkirim
    if (settingsData.paired) {
      const batas = Date.now() + 60000, jumlah = () => { const n = antreKasir(); return n.jual + n.kasbon; };
      for (let sisa = Infinity; ;) {
        while (kasirBusy && Date.now() < batas) await new Promise(r => setTimeout(r, 200));
        await kasirSync();
        const kini = jumlah();
        if (!kini || kini >= sisa || Date.now() > batas) return !kini;
        sisa = kini;
      }
    }
    // Ada perubahan selama menunggu: yang tersimpan di server bukan yang terakhir, jadi dikirim lagi.
    for (let i = 0; i < 3; i++) { const isi = isiHP(); if (!await kirimSekarang()) return false; if (isiHP() === isi) return true; }
    return false;
  }
  // Tidak bisa dicadangkan: pemilik diberi tahu apa yang hilang dan memilih sendiri. true = tetap ganti.
  function tanyaHilang() {
    return new Promise(resolve => {
      const c = cloudState(), n = semuaJualan(), kasir = settingsData.paired && antreKasir();
      const last = !kasir && myToken() && c.acct === settingsData.account.createdAt && c.lastBackup || 0, tgl = last && new Date(last).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }), baru = belumDiServer();
      const isi = kasir ? `${kasir.jual} jualan${kasir.kasbon ? ` dan ${kasir.kasbon} catatan kasbon` : ''} belum terkirim ke pemilik` : `${n} jualan dan ${products.length} barang di HP ini`;
      const rinci = kasir ? 'Pemilik toko belum menerimanya.' : last ? `Cadangan terakhir di server ${tgl}. Sesudah itu ada ${baru} jualan baru.` : cloudOn() ? 'Belum ada cadangan yang tersambung di server.' : 'Cadangan online mati, jadi catatan ini hanya ada di HP ini.';
      openThemedModal('Catatan belum tercadang', `<div class="themed-form"><p>Catatan <b>${esc(settingsData.profile.brand || 'toko ini')}</b> belum tercadang. Kalau HP ini diganti ke akun lain, catatan yang belum tercadang hilang selamanya.</p>
        <div class="sb-note red"><span class="sb-ic">${nekoIcon('alert')}</span><p>${isi}<small>${rinci}</small></p></div>
        <button type="button" class="gradient-button" id="ah-simpan">Simpan file cadangan</button>
        <button type="button" class="soft-button" id="ah-batal">Batal, jangan diganti</button>
        <button type="button" class="sb-undo" id="ah-lanjut">Tetap ganti dan hapus catatan ini</button></div>`);
      const tombol = document.getElementById('ah-lanjut'), selesai = ya => { clearInterval(watch); if (document.body.contains(tombol)) closeModal(); resolve(ya); };
      // Ditutup dengan cara apa pun sama dengan batal.
      const watch = setInterval(() => { if (!document.body.contains(tombol) || !document.getElementById('modal').classList.contains('open')) selesai(false); }, 300);
      document.getElementById('ah-simpan').onclick = () => {
        downloadDemoBackup();
        if (document.body.contains(tombol)) return;
        // Selain pemilik memilih dulu isi filenya. Sesudah itu pertanyaan ini muncul lagi, bukan dianggap batal.
        clearInterval(watch);
        const tunggu = setInterval(() => { if (!document.getElementById('modal').classList.contains('open')) { clearInterval(tunggu); resolve(tanyaHilang()); } }, 300);
      };
      document.getElementById('ah-batal').onclick = () => selesai(false);
      tombol.onclick = () => { if (confirm(`${last ? `Semua catatan sesudah cadangan ${tgl}, termasuk ${baru} jualan,` : isi} akan hilang selamanya dan tidak bisa dikembalikan. Yakin tetap ganti?`)) selesai(true); };
    });
  }
  // Mengembalikan '' kalau dibatalkan. Selain itu: isi catatan yang sudah tersimpan, atau 'setuju' kalau pemilik memilih kehilangan.
  let mengamankan = false;
  async function amankanCatatan() {
    if (mengamankan) return '';
    mengamankan = true;
    try {
      notify(settingsData.paired ? 'Mengirim jualan yang belum terkirim…' : 'Menyimpan catatan lama dulu…');
      if (await catatanAman()) return isiHP();
      if (await tanyaHilang()) return 'setuju';
      notify('Tidak jadi. Catatan di HP ini tetap ada.');
      return '';
    } finally { mengamankan = false; }
  }
  // Sesudah menunggu server lagi, catatan bisa saja bertambah: amankan ulang sebelum diganti.
  const masihAman = async aman => aman === 'setuju' || aman === isiHP() || !!await amankanCatatan();
  async function cloudLogin(e) {
    const phone = normalizePhone(document.getElementById('login-phone').value), pin = document.getElementById('login-pin').value;
    const acc = settingsData.account, local = acc && acc.phone === phone;
    const lk = pinLock();
    if (lk.until > Date.now()) {
      e.preventDefault(); e.stopImmediatePropagation();
      notify(`Terlalu banyak salah PIN. Coba lagi ${Math.ceil((lk.until - Date.now()) / 60000)} menit lagi.`);
      return;
    }
    const okLocal = local && (secretMatches(pin, (settingsData.authPins || {}).Owner)   // PIN lokal benar: cara lama
      || (settingsData.authPins?.Kasir && secretMatches(pin, settingsData.authPins.Kasir))
      || (settingsData.employees || []).some(x => x.pin && secretMatches(pin, x.pin)));
    if (okLocal) { pinOk(); return; }
    if (local && pin) pinFail();
    if (!phone || !/^\d{6}$/.test(pin)) return;
    if (!local && acc && !confirm(`Masuk akun lain akan mengganti semua catatan di HP ini.\n\n${catatanPindah()}\n\nLanjut?`)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    notify('Mengecek ke server…');
    let code, res;
    try { [code, res] = await cloudCall('POST', '/api/login', { phone, pin, device: deviceName() }, ''); } catch (err) { notify(local ? (pinHilang().length ? pesanPinSalah(pin) : 'PIN tidak cocok. Kalau PIN baru diganti, sambungkan internet lalu coba lagi.') : 'Tidak bisa menghubungi server. Cek internet, lalu coba lagi.'); return; }
    if (code === 429) lockFor15();
    if (code !== 200) { notify(local && code === 401 ? pesanPinSalah(pin) : res.error || 'PIN salah.'); return; } // akun di HP ini bisa saja belum ada di server
    pinOk();
    const sesi = { phone, token: res.token, pinSig: await sha(pin), badPin: '', pinChanged: false, pinTunda: '' };
    if (!local && (!await jagaSalinan() || (acc && !await amankanCatatan()))) return; // kunci akun lama belum disentuh
    if (local) {
      const nyala = cloudOn();
      setCloud({ ...sesi, lastError: '' });
      // PIN direset admin: pakai PIN baru di HP ini, catatan HP tetap.
      settingsData.authPins = { ...(settingsData.authPins || {}), Owner: pin };
      settingsData.consent = { ...(settingsData.consent || {}), cloud: true };
      baseSave300();
      if (nyala) scheduleSync(); // jualan yang tertahan selama PIN berbeda dikirim tanpa menunggu jualan baru
      submitLogin();
      // Kunci HP ini bisa ikut mati saat PIN direset: minta yang baru sekarang, lalu ambil jualan HP kasir.
      refreshPlan().then(() => ownerSync());
      return;
    }
    const d = res.backup && res.backup.data;
    const data = d && Array.isArray(d.products) ? d : { products: [], sales: [], settingsData: { profile: { brand: res.profile.brand, owner: res.profile.brand, businessType: res.profile.type, phone } } };
    data.settingsData = { ...data.settingsData, account: { ...(data.settingsData.account || {}), phone, createdAt: (data.settingsData.account || {}).createdAt || new Date().toISOString() },
      authPins: { Owner: pin, Kasir: '' }, consent: { ...(data.settingsData.consent || {}), privacy: 1, cloud: true, at: new Date().toISOString() } };
    data.extra = data.extra || { lots: [], units: {}, promos: [] };
    if (!await replaceNekoData(data, false, { salinan: true })) return; // akun lain: catatan lama tidak ditinggal di HP ini
    setCloud({ ...sesi, base: res.backup ? res.backup.createdAt : '', acct: data.settingsData.account.createdAt, conflict: false, lastBackup: res.backup ? Date.parse(res.backup.createdAt) || Date.now() : 0, terkirim: (data.sales || []).length, lastError: '' });
    alert(`Berhasil. Catatan "${res.profile.brand}" sudah dipindah ke HP ini. Masuk sekali lagi dengan PIN-mu.${pesanPinHilang(data.settingsData)}`);
    location.reload();
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#login-submit')) cloudLogin(e); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'login-pin') cloudLogin(e); }, true);

  // Tawaran cadangan online untuk akun yang belum memilih (sekali per pembukaan aplikasi).
  let cloudAsked = false;
  function offerCloud(langsung) {
    if (!settingsData.account || !isOwner() || cloudAsked || settingsData.consent?.cloudAsked || document.getElementById('modal').classList.contains('open')) return;
    if (!settingsData.recovery?.saved) return;   // tunggu kode pemulihan disimpan dulu
    cloudAsked = true;
    if (langsung === true) cloudForm(true);
    else setTimeout(() => { cloudAsked = false; offerCloud(true); }, 800); // diperiksa lagi: formulir bisa dibuka selagi menunggu
  }
  // Masalah cadangan juga ada di lonceng. Tanda "sudah dibaca" dilupakan begitu masalahnya beres, supaya kalau muncul lagi terhitung baru.
  const baseNotices = currentNotifications;
  currentNotifications = function () {
    const items = baseNotices.apply(this, arguments), masalah = masalahCadangan(), id = masalah ? 'cadangan-' + masalah[0] : '';
    const usang = [...notificationReadIds].filter(x => String(x).startsWith('cadangan-') && x !== id);
    if (usang.length) { usang.forEach(x => notificationReadIds.delete(x)); tulisLS('neko-notification-read', JSON.stringify([...notificationReadIds])); }
    const pin = isOwner() ? pinHilang() : [], kosong = isOwner() ? products.filter(belumModal).length : 0;
    if (kosong) items.unshift({ id: 'modal-kosong-' + kosong, title: 'Modal barang belum diisi', body: `${kosong} barang belum ada modalnya, jadi untungnya belum benar.`, module: 'Produk', icon: '!' });
    catatanModal().forEach(([title, body]) => items.unshift({ id: 'modal-' + title, title, body: body + '.', module: 'Dashboard', icon: '!' }));
    if (pin.length) items.unshift({ id: 'pin-hilang-' + pin.join(), title: 'PIN pegawai harus dibuat lagi', body: `${pin.join(', ')} belum bisa masuk di HP ini.`, module: 'Pengaturan', icon: '!' });
    if (masalah && isOwner()) items.unshift({ id, title: masalah[1][2], body: masalah[1][3], module: 'Dashboard', icon: '!' });
    return items;
  };
  // Keadaan cadangan online yang sebenarnya: 'aktif' hanya kalau kiriman terakhir berhasil.
  const cloudStatus = () => {
    const c = cloudState();
    if (c.conflict || c.pinChanged || (!myToken() && c.lastBackup)) return 'berhenti';
    return !myToken() || (c.lastError && (c.lastErrorAt || 0) > (c.lastBackup || 0)) ? 'belum tersambung' : 'aktif';
  };
  // PIN akun diganti admin atau HP lain: isian PIN di HP ini masih mengenal PIN lama, jadi satu-satunya jalan masuk lagi dengan PIN baru.
  const pinBaruHtml = () => `<div class="sb-note red"><p>PIN akun sudah diganti<small>${PIN_CHANGED}</small></p></div><button type="button" class="gradient-button" id="cl-keluar" onclick="nekoKeluar()">Keluar sekarang</button>`;
  window.nekoKeluar = () => logoutNow();
  window.nekoPinDiganti = () => cloudState().pinChanged ? PIN_CHANGED : '';
  function cloudForm(first) {
    if (settingsData.paired) { // cadangan online tidak jalan di HP kasir
      openThemedModal('Cadangan online', `<div class="themed-form"><p>HP ini sedang jadi HP kasir, jadi cadangan online tidak jalan di sini. Yang tampil hanya catatan HP kasir.</p>${bisaKembali() ? '<p>Mau dipakai lagi sebagai HP pemilik? Ambil catatan tokomu dari server.</p><button type="button" class="gradient-button" id="cl-take" onclick="nekoTokoKembali()">Ambil catatan toko</button>' : ''}<button type="button" class="soft-button" onclick="closeModal()">Tutup</button></div>`);
      return;
    }
    const on = cloudOn(), c = cloudState();
    openThemedModal('Cadangan online', `<div class="themed-form">
      <p>Catatanmu dicadangkan otomatis ke server NEKO POS. Kalau HP hilang atau rusak, cukup masuk di HP baru dengan No. HP dan PIN.</p>
      <p class="sb-muted">Yang dikirim: nama &amp; jenis usaha, No. HP, PIN (diacak), salinan catatan (tanpa PIN), dan ringkasan pemakaian harian untuk riset. Tidak dijual atau dibagikan. Bisa dimatikan dan dihapus kapan saja.</p>
      ${on ? `<p><b>Status:</b> ${cloudStatus()}${c.lastBackup ? ` · terakhir tersimpan ${new Date(c.lastBackup).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}` : ' · belum pernah tersimpan'}</p>
        ${c.lastError && !c.conflict && !c.pinChanged && (c.lastErrorAt || 0) > (c.lastBackup || 0) ? `<div class="sb-note red"><p>Belum tersambung<small>${esc(c.lastError)}</small></p></div>` : ''}` : ''}
      ${on && c.pinTunda ? '<div class="sb-note red"><p>PIN baru belum sampai ke server<small>HP lain belum memakai PIN ini. Pastikan internet tersambung, lalu keluar dan masuk lagi dengan PIN baru.</small></p></div>' : ''}
      ${on && c.conflict ? `<div class="sb-note red"><p>Catatan di server berbeda dengan HP ini<small>Mungkin akun ini dipakai di HP lain, atau admin memasang cadangan lama. Cadangan berhenti sampai kamu memilih.</small></p></div>
        <button type="button" class="soft-button" id="cl-mine">Pakai catatan HP ini</button>` : c.pinChanged ? pinBaruHtml() : `<button type="button" class="gradient-button" id="cl-yes">${on ? 'Cadangkan sekarang' : 'Ya, aktifkan'}</button>`}
      ${on && myToken() ? '<button type="button" class="soft-button" id="cl-take">Ambil cadangan dari server</button>' : ''}
      <button type="button" class="soft-button" id="cl-no">${on ? 'Matikan' : first ? 'Nanti saja' : 'Tutup'}</button>
      ${on || myToken() || signupKey() ? '<button type="button" class="sb-undo" id="cl-del">Hapus data saya di server</button>' : ''}
      <p class="sb-muted"><button type="button" class="text-link" onclick="openPrivacy()">Baca Kebijakan Privasi</button></p></div>`);
    const consent = settingsData.consent = settingsData.consent || {};
    consent.cloudAsked = true;
    const take = document.getElementById('cl-take'), mine = document.getElementById('cl-mine');
    if (take) take.onclick = takeServerBackup;
    if (mine) mine.onclick = async () => {
      if (!confirm(`Catatan di server akan diganti catatan HP ini, ${isiSalinan(isiHP())}. ${isiBelumKirim()}\n\nCatatan server yang diganti tidak ada di HP ini. Kalau nanti diperlukan, tanyakan ke admin NEKO POS, tetapi belum tentu masih ada. Lanjut?`)) return;
      closeModal(); notify(await kirimSekarang(true) ? 'Cadangan online tersimpan.' : belumKirim());
    };
    const yes = document.getElementById('cl-yes');
    const aktifkan = () => { consent.cloud = true; consent.cloudAt = new Date().toISOString(); baseSave300(); closeModal(); notify('Menyambungkan cadangan online…'); (async () => {
      // Pernah "Hapus data saya di server": nomornya dicatat lagi (isinya sudah tertulis di persetujuan ini).
      const r = signupKey() ? {} : await signUpAgain();
      if (r.needCode) { consent.cloud = false; baseSave300(); notify(r.error); activationForm(); return; }
      const jadi = await kirimSekarang();
      if (!cloudOn()) return; // ternyata sudah dihapus dari HP lain, pemberitahuannya sudah tampil
      notify(jadi ? 'Cadangan online tersimpan.' : belumKirim()); refreshPlan();
      if (jadi && activeModule === 'Dashboard' && document.getElementById('workspace').classList.contains('active')) showWorkspace('Dashboard');
    })(); };
    if (yes) yes.onclick = () => { if (!window.nekoOwnerPin && !myToken()) askOwnerPin('Konfirmasi PIN', aktifkan); else aktifkan(); };
    document.getElementById('cl-no').onclick = () => { if (on) { consent.cloud = false; notify('Cadangan online dimatikan. Data lama di server tetap ada sampai kamu hapus.'); } saveNekoData(); closeModal(); };
    const del = document.getElementById('cl-del');
    if (del) del.onclick = async () => {
      // Dengan cadangan online: wajib PIN (server ikut menghapus data pendaftaran). Tanpa itu: cukup kunci pendaftaran di HP ini.
      const token = myToken(), pin = token ? prompt('Masukkan PIN untuk menghapus datamu di server. Log tindakan admin tetap disimpan:') : (confirm('Hapus data pendaftaranmu (nama usaha, jenis, No. HP) di server NEKO POS? Log tindakan admin tetap disimpan.') ? 'ok' : '');
      if (!pin) return;
      try {
        const [code, res] = token ? await cloudCall('POST', '/api/delete', { pin }) : await cloudCall('POST', '/api/signup/delete', { phone: settingsData.account.phone, key: signupKey() }, '');
        if (code !== 200) { notify(res.error || 'Gagal menghapus.'); return; }
        // Setelah dihapus, pendataan tidak dikirim ulang untuk akun ini.
        settingsData.signup = { for: settingsData.account.createdAt, deleted: true };
        consent.cloud = false; setCloud({ token: '', lastBackup: 0, pinSig: '', signupKey: '', base: '', conflict: false }); baseSave300(); closeModal();
        notify('Data di server sudah dihapus, kecuali log tindakan admin. Catatan di HP ini tetap ada.');
      } catch (e) { notify('Tidak bisa menghubungi server. Coba lagi nanti.'); }
    };
  }
  window.cloudForm = cloudForm;
  const baseFeatures300 = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures300.apply(this, arguments);
    const tiles = content.querySelector('.sb-tiles');
    if (tiles && isOwner()) {
      tiles.insertAdjacentHTML('afterbegin', `<button type="button" id="ft-cloud">${nekoIcon('globe')}<span>Cadangan online${cloudOn() ? ' · ' + cloudStatus() : ''}</span></button>`);
      document.getElementById('ft-cloud').onclick = () => cloudForm(false);
    }
  };
  // ===================== 3.0.0: Bengkel & scan barcode (Fase 7 bagian teknis) =====================
  PRESET.bengkel = ['servis', 'jasa', 'kasbon', 'supplier', 'stockAlert'];
  STARTER.bengkel = [['Oli mesin motor 1 L', 55000, 42000, 'botol', 'Oli & Pelumas', '🛢️'], ['Ganti oli (jasa)', 10000, 0, 'jasa', 'Jasa Servis', '🔧'], ['Servis ringan motor', 50000, 0, 'jasa', 'Jasa Servis', '🛠️'],
    ['Tambal ban', 15000, 3000, 'jasa', 'Jasa Servis', '🛞'], ['Kampas rem motor', 45000, 30000, 'set', 'Sparepart', '⚙️'], ['Busi motor', 20000, 13000, 'pcs', 'Sparepart', '🔩']];
  PACK.bengkel = `Oli mesin motor 0,8 L|50000|38000|botol|Oli & Pelumas|🛢️;Oli mesin motor 1 L|55000|42000|botol|Oli & Pelumas|🛢️;Oli gardan|15000|10000|botol|Oli & Pelumas|🛢️;Oli mobil 4 L|280000|220000|galon|Oli & Pelumas|🛢️;Busi motor|20000|13000|pcs|Sparepart|🔩;Kampas rem depan motor|45000|30000|set|Sparepart|⚙️;Kampas rem belakang motor|40000|27000|set|Sparepart|⚙️;Ban dalam motor|35000|25000|pcs|Ban|🛞;Ban luar motor|180000|145000|pcs|Ban|🛞;Aki motor|230000|185000|pcs|Aki|🔋;Lampu depan motor|25000|15000|pcs|Sparepart|💡;Filter udara motor|45000|30000|pcs|Sparepart|🌀;Rantai + gir set|250000|190000|set|Sparepart|⛓️;Air radiator|15000|9000|botol|Oli & Pelumas|💧;Ganti oli (jasa)|10000|0|jasa|Jasa Servis|🔧;Servis ringan motor|50000|0|jasa|Jasa Servis|🛠️;Servis besar motor|150000|0|jasa|Jasa Servis|🛠️;Tambal ban|15000|3000|jasa|Jasa Servis|🛞;Tambal ban tubeless|20000|5000|jasa|Jasa Servis|🛞;Isi angin|2000|0|jasa|Jasa Servis|💨;Ganti kampas rem (jasa)|15000|0|jasa|Jasa Servis|🔧;Cuci motor|15000|3000|jasa|Jasa Servis|🧽`;

  // ----- Scan barcode lewat kamera HP -----
  const codeOf = code => products.find(x => barcodeRegistry[x.name] === code || x.sku === code || x.barcode === code);
  async function openScan() {
    if (!('BarcodeDetector' in window)) { notify('HP ini belum bisa scan barcode lewat kamera. Cari barang lewat namanya saja.'); return; }
    openThemedModal('Scan barcode', `<div class="themed-form"><video id="sc-video" class="sb-scan" playsinline muted></video>
      <p id="sc-msg" class="sb-muted">Arahkan kamera ke barcode barang. Bisa scan beberapa barang berturut-turut.</p>
      <button type="button" class="gradient-button" id="sc-done">Selesai, lihat keranjang</button></div>`);
    const video = document.getElementById('sc-video'), msg = document.getElementById('sc-msg');
    let stream = null, stopped = false, last = '', lastAt = 0;
    const stop = () => { stopped = true; if (stream) stream.getTracks().forEach(t => t.stop()); };
    // Ditutup dengan cara apa pun (seret, tombol kembali, Selesai): kamera ikut mati.
    const watch = setInterval(() => { if (!document.body.contains(video) || !document.getElementById('modal').classList.contains('open')) { stop(); clearInterval(watch); } }, 400);
    document.getElementById('sc-done').onclick = () => { stop(); closeModal(); if (cart.length) openCart(); };
    try {
      const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'] });
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      if (stopped) { stop(); return; }
      video.srcObject = stream;
      await video.play();
      const loop = async () => {
        if (stopped) return;
        try {
          const code = ((await det.detect(video))[0] || {}).rawValue;
          if (code && !(code === last && Date.now() - lastAt < 2500)) {
            last = code; lastAt = Date.now();
            const p = codeOf(code);
            if (!p) { stop(); closeModal(); linkBarcode(code); return; }
            const semula = jumlahItem();
            addCart(p.name);
            // Barang eceran/timbang/opsi membuka pilihan sendiri: scan berhenti di sini.
            if (document.getElementById('modal-title').textContent !== 'Scan barcode') { stop(); return; }
            if (jumlahItem() <= semula) msg.textContent = `${p.name} tidak masuk keranjang: ${(+p.stock || 0) <= 0 ? 'stoknya habis' : 'stoknya tidak cukup'}.`;
            else { if (navigator.vibrate) navigator.vibrate(60); msg.textContent = `✓ ${p.name} masuk keranjang · total ${jml(jumlahItem())} barang`; }
          }
        } catch (e) { /* bingkai kamera belum siap */ }
        setTimeout(loop, 250);
      };
      loop();
    } catch (e) { stop(); msg.textContent = 'Kamera tidak bisa dibuka. Izinkan kamera untuk NEKO POS di Pengaturan HP.'; }
  }
  function linkBarcode(code) {
    const list = products.filter(p => p.type !== 'Bahan Baku' && !barcodeRegistry[p.name]);
    openThemedModal('Barcode baru', `<div class="themed-form"><p>Barcode <b>${esc(code)}</b> belum dikenal. Ini barang apa? Cukup sekali, berikutnya tinggal scan.</p>
      <input id="lb-q" placeholder="Cari nama barang">
      <div class="sb-pack" id="lb-list"></div></div>`);
    const paint = q => { document.getElementById('lb-list').innerHTML = list.filter(p => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 30).map(p => `<button type="button" class="sb-pack-row" data-lb="${esc(p.name)}"><span class="emo">${p.emoji || '📦'}</span><p>${esc(p.name)}<small>${rupiah(p.price)}</small></p></button>`).join('') || '<p class="sb-muted">Tidak ketemu. Tambahkan barangnya dulu di menu Barang.</p>';
      document.querySelectorAll('[data-lb]').forEach(b => b.onclick = () => { barcodeRegistry[b.dataset.lb] = code; saveNekoData(); closeModal(); addCart(b.dataset.lb); notify(`Barcode disimpan untuk ${b.dataset.lb}.`); }); };
    document.getElementById('lb-q').oninput = e => paint(e.target.value);
    paint('');
  }
  FEATURES.push(['scan', 'Scan barcode', 'Pakai kamera HP untuk memasukkan barang ke keranjang', 'barcode', openScan]);
  // ===================== 3.0.3: masa coba gratis =====================
  // shortcut: masa coba hanya pengingat, fitur tidak dikunci karena belum ada cara bayar; kunci setelah harga diputuskan dari hasil riset.
  const TRIAL_DAYS = 30;
  // Hari masa coba memakai jam server (selisih terakhir yang diketahui) dan tanggal daftar di server, jadi tidak bisa diakali dengan mengubah jam HP. Offline: pakai selisih terakhir.
  const deviceName = () => ((navigator.userAgent.match(/\(([^)]*Android[^)]*)\)/) || [])[1] || navigator.platform || "").replace(/; wv/, "").slice(0, 80);
  // Selisih itu diukur dengan jam HP saat tersambung. Kalau jam HP lalu melompat sejauh selisihnya ke arah yang benar, jamnya sudah dibetulkan: selisih lama tidak berlaku lagi.
  // shortcut: HP berjam salah yang tidak dibuka selama selisihnya juga dianggap sudah betul, sampai server menjawab lagi.
  function serverNow() {
    const now = Date.now(), off = +localStorage.getItem('neko-time-offset') || 0, seen = +localStorage.getItem('neko-time-seen') || 0, jump = seen ? now - seen : 0;
    if (Math.abs(now - seen) > 30000) tulisLS('neko-time-seen', String(now));
    if (Math.abs(off) < 600000 || jump * off <= 0 || Math.abs(jump) < Math.abs(off) - 600000) return now + off;
    tulisLS('neko-time-offset', '0');
    return now;
  }
  function noteServerTime(res) {
    const t = Date.parse(res && res.now);
    if (t) { tulisLS('neko-time-offset', String(t - Date.now())); tulisLS('neko-time-seen', String(Date.now())); }
    const a = settingsData.account;
    if (a && res && res.created && a.serverCreated !== res.created) { a.serverCreated = res.created; baseSave300(); }
  }
  const trialDay = () => { const a = settingsData.account, c = a && Math.min(Date.parse(a.createdAt) || Infinity, Date.parse(a.serverCreated) || Infinity); return c && c !== Infinity ? Math.floor((serverNow() - c) / 86400000) + 1 : 0; };
  const trialLeft = () => TRIAL_DAYS - trialDay() + 1;
  // kode = true: tombol "Minta kode ke admin", apa pun keadaan akunnya.
  const chatAdmin = kode => {
    const s = settingsData.signup || {}, sisa = trialLeft();
    const perlu = kode !== true && s.blocked ? 'akun saya diblokir. Mohon dibantu.' : kode !== true && s.removed ? 'akun saya dihapus. Mohon dibantu.' : kode === true || s.needCode ? 'saya mau minta kode aktivasi.'
      : `masa coba gratis saya ${sisa > 0 ? `tinggal ${sisa} hari` : 'sudah selesai'}. Saya mau lanjut pakai.`;
    wa(`Halo admin NEKO POS, ${perlu}\nUsaha: ${settingsData.profile.brand}`, ADMIN_WA);
  };
  window.chatAdminTrial = chatAdmin;
  const baseFeatures303 = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures303.apply(this, arguments);
  };
  // ===================== 3.0.4: pendataan pengguna (wajib, data minimal) =====================
  // Saat daftar, nama & jenis usaha, No. HP, lama daftar, dan versi dikirim ke admin. Tanpa PIN, tanpa catatan jualan.
  const signupKey = () => { const c = cloudState(); return settingsData.account && c.signupPhone === settingsData.account.phone ? c.signupKey : ''; };
  // Akun lama setuju dengan kebijakan versi sebelumnya; Cadangan online sudah mencakup data ini.
  const signupConsent = () => (settingsData.consent?.privacy || 0) >= 3 || !!settingsData.consent?.cloud;
  // HP kasir memakai akun toko yang sudah terdaftar, jadi tidak ikut mendaftar.
  const signupDue = () => !!settingsData.account && !settingsData.account.paired && signupConsent() && settingsData.signup?.for !== settingsData.account.createdAt;
  let signingUp = false;
  async function reportSignup() {
    if (!signupDue() || signingUp || !navigator.onLine) return;
    signingUp = true;
    try {
      const acc = settingsData.account;
      const [code, res] = await cloudCall('POST', '/api/signup', { device: window.nekoDeviceId(), phone: acc.phone, brand: settingsData.profile.brand, type: settingsData.profile.businessType, regSeconds: acc.regSeconds, appVersion: appVersion(), key: signupKey() || undefined }, '');
      // Server minta kode aktivasi atau nomor diblokir: dicatat supaya Beranda menampilkannya, dan tidak dikirim ulang terus.
      if (code === 403) { settingsData.signup = { for: acc.createdAt, needCode: !!res.needCode, blocked: !!res.blocked }; baseSave300(); return; }
      if (code !== 200) return;
      if (res.key) setCloud({ signupPhone: acc.phone, signupKey: res.key });
      noteServerTime(res);
      settingsData.signup = { for: acc.createdAt, at: Date.now() };
      baseSave300();
    } catch (e) { /* offline atau server mati: dicoba lagi saat aplikasi dibuka / internet kembali */ } finally { signingUp = false; }
  }
  // Mencatat nomor ini lagi di server: setelah "Hapus data saya di server", atau setelah database server dipulihkan (had = paket di HP).
  // Berbeda dengan reportSignup, kegagalannya tidak pernah mengunci aplikasi.
  async function signUpAgain(had = '') {
    const acc = settingsData.account, fail = { error: 'Belum bisa terhubung ke server. Coba lagi nanti.' };
    try {
      const [code, res] = await cloudCall('POST', '/api/signup', { device: window.nekoDeviceId(), phone: acc.phone, brand: settingsData.profile.brand, type: settingsData.profile.businessType, regSeconds: acc.regSeconds, appVersion: appVersion(), had: had || undefined }, '');
      if (code !== 200) return { error: res.error || fail.error, needCode: !!res.needCode };
      let key = res.key;
      if (!key && myToken()) { const [c, k] = await cloudCall('POST', '/api/key', {}); if (c === 200) key = k.key; }
      if (!key) return { error: 'Nomor ini sudah tercatat di server dari HP lain. Masuk dengan No. HP dan PIN, atau hubungi admin.' };
      setCloud({ signupPhone: acc.phone, signupKey: key });
      noteServerTime(res);
      settingsData.signup = { for: acc.createdAt, at: Date.now(), again: !!had };
      baseSave300();
      return {};
    } catch (e) { return fail; }
  }
  const baseSave304 = saveNekoData;
  saveNekoData = function () { baseSave304.apply(this, arguments); if (signupDue()) setTimeout(reportSignup, 1500); };
  window.addEventListener('online', reportSignup);
  setTimeout(reportSignup, 5000);

  // Persetujuan baru sekali untuk akun lama (didaftarkan sebelum pendataan wajib ada).
  let consentAsked = false;
  function askNewConsent() {
    if (!settingsData.account || signupConsent() || consentAsked || !isOwner() || !settingsData.recovery?.saved || document.getElementById('modal').classList.contains('open')) return;
    consentAsked = true;
    setTimeout(() => {
      if (!isOwner() || document.getElementById('modal').classList.contains('open')) { consentAsked = false; return; } // formulir dibuka selagi menunggu: dicoba lagi di halaman berikutnya
      openThemedModal('Kebijakan Privasi diperbarui', `<div class="themed-form">
        <p>Supaya admin NEKO POS tahu siapa saja yang memakai aplikasi dan bisa membantu (misalnya soal masa coba atau kalau ada masalah), aplikasi mengirim <b>nama usaha, jenis usaha, No. HP, dan versi aplikasi</b> ke admin.</p>
        <p class="sb-muted">PIN dan catatan jualan <b>tidak</b> ikut. Data ini bisa kamu hapus kapan saja di Atur Fitur → Cadangan online → Hapus data saya di server.</p>
        <button type="button" class="gradient-button" id="nc-yes">Setuju</button>
        <button type="button" class="soft-button" id="nc-later">Nanti</button>
        <p class="sb-muted"><button type="button" class="text-link" onclick="openPrivacy()">Baca Kebijakan Privasi</button></p></div>`);
      document.getElementById('nc-yes').onclick = () => { settingsData.consent = { ...(settingsData.consent || {}), privacy: 3, privacyAt: new Date().toISOString() }; saveNekoData(); closeModal(); notify('Terima kasih.'); };
      document.getElementById('nc-later').onclick = closeModal;
    }, 900);
  }
  // Aplikasi yang dibuka dengan sesi tersimpan langsung ke Beranda tanpa lewat showWorkspace di atas.
  setTimeout(() => { if (document.querySelector('#workspace.active')) askNewConsent(); }, 2500);
  // ===================== 3.1.0: langganan & kode pemulihan terlindung PIN =====================
  // Kode pemulihan sama kuatnya dengan PIN, jadi untuk melihatnya lagi harus memasukkan PIN pemilik dulu.
  // unduh = hanya membuka file cadangan di HP ini: PIN yang dipakai di HP ini cukup, dan tidak menjadikan pemakainya pemilik.
  function askOwnerPin(title, done, unduh) {
    const terkunci = () => { const m = nekoPinLock.left(); if (m) { closeModal(); notify(`Terlalu banyak salah PIN. Coba lagi ${m} menit lagi.`); } return m; };
    if (terkunci()) return;
    if (cloudState().pinChanged && !unduh) { openThemedModal(title, `<div class="themed-form">${pinBaruHtml()}</div>`); return; }
    openThemedModal(title, `<form class="themed-form" id="${unduh ? 'uc-form' : 'op-form'}"><label>${unduh && cloudState().pinChanged ? 'Masukkan PIN pemilik yang lama (yang dipakai di HP ini)' : 'Masukkan PIN pemilik'}<input name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" required></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Lanjut</button></div></form>`);
    const f = document.getElementById(unduh ? 'uc-form' : 'op-form');
    setTimeout(() => f.pin.focus(), 50);
    f.onsubmit = e => {
      e.preventDefault();
      if (terkunci()) return;
      if (!secretMatches(f.pin.value, (settingsData.authPins || {}).Owner)) {
        const sisa = nekoPinLock.fail();
        if (!terkunci()) { notify(`PIN salah. Sisa ${sisa} kali coba.`); f.pin.value = ''; }
        return;
      }
      nekoPinLock.ok(); if (!unduh) window.nekoOwnerPin = f.pin.value; closeModal(); done();
    };
  }
  window.nekoAskOwnerPin = askOwnerPin;
  const showRecoverySafe = () => { if (!settingsData.account) { notify('Belum ada akun di HP ini.'); return; } askOwnerPin('Kode pemulihan PIN', showRecovery); };
  window.showRecoverySafe = showRecoverySafe;
  document.getElementById('switch-account')?.insertAdjacentHTML('beforebegin', `<button class="recovery-open" id="recovery-open" type="button">${nekoIcon('lock')}Kode pemulihan PIN</button>`);
  document.getElementById('recovery-open')?.addEventListener('click', () => { if (typeof closeProfile === 'function') closeProfile(); showRecoverySafe(); });

  // Paket langganan. shortcut: harga masih perkiraan roadmap dan pembayaran lewat admin (WA); ganti setelah harga diputuskan dari riset.
  const PLANS = [
    ['Gratis', 'Rp 0', 'selamanya', 'Kasir, catat jualan & stok, untung hari ini, sampai ±50 barang'],
    ['Warung', '± Rp 19 rb', 'per bulan', 'Kasbon + tagih WA, ringkasan harian, cadangan online, barang tanpa batas'],
    ['Usaha', '± Rp 39 rb', 'per bulan', 'Semua paket Warung + Mode Lengkap: karyawan, cabang, laporan Excel/KUR'],
    ['Perintis', 'Rp 99 rb', 'per tahun', 'Khusus peserta awal: semua fitur Warung, harga tidak naik. Ajak teman = gratis 1 bulan'],
  ];
  window.openLangganan = () => {
    const left = settingsData.account ? trialLeft() : null;
    openThemedModal('Paket NEKO POS', `<div class="themed-form">
      ${left !== null ? `<div class="sb-note${left > 0 ? '' : ' red'}"><span class="sb-ic">${nekoIcon('gift')}</span><p>${left > 0 ? `Masa coba gratis: sisa ${left} hari` : 'Masa coba gratis sudah selesai'}<small>Selama masa coba semua fitur terbuka.</small></p></div>` : ''}
      <div class="sb-plans">${PLANS.map(([name, price, per, desc]) => `<div class="sb-plan${name === 'Perintis' ? ' best' : ''}">${name === 'Perintis' ? '<span class="sb-plan-tag">PALING HEMAT</span>' : ''}<b>${name}</b><div class="sb-plan-price">${price}<small> ${per}</small></div><p>${desc}</p>${name === 'Gratis' ? '' : `<button type="button" class="${name === 'Perintis' ? 'gradient-button' : 'soft-button'}" data-plan="${name}">Pilih ${name}</button>`}</div>`).join('')}</div>
      <p class="sb-muted">Harga masih perkiraan selama masa riset. Pembayaran dan aktivasi dibantu langsung oleh admin lewat WhatsApp.</p></div>`);
    document.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => wa(`Halo admin NEKO POS, saya mau berlangganan paket ${b.dataset.plan}.\nUsaha: ${settingsData.profile.brand || '-'}\nNo. HP: ${settingsData.account ? '0' + settingsData.account.phone.slice(2) : '-'}`, ADMIN_WA));
  };
  const baseFeatures310 = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures310.apply(this, arguments);
    const first = content.querySelector('.sb-note');
    if (first && /Masa coba/.test(first.textContent)) { first.classList.add('tap'); first.insertAdjacentHTML('beforeend', '<button type="button" class="sb-chip">Paket</button>'); first.onclick = openLangganan; }
    const code = document.getElementById('ft-code');
    if (code) code.onclick = showRecoverySafe;
  };
  // ===================== 3.1.0: kode aktivasi pendaftaran =====================
  // Admin bisa mewajibkan kode aktivasi (panel admin). Kode diperiksa server sebelum akun dibuat di HP.
  const activationCached = () => localStorage.getItem('neko-activation') === '1';
  async function refreshActivation() {
    let ok = false;
    try { const [code, res] = await cloudCall('GET', '/api/config', null, ''); if (code === 200) { ok = true; localStorage.setItem('neko-activation', res.activation ? '1' : '0'); localStorage.setItem('neko-gzip', res.gzip ? '1' : ''); noteServerTime(res); } } catch (e) { /* offline: pakai status terakhir */ }
    const need = activationCached();
    ['reg-code', 'reg-code-label'].forEach(id => { const el = document.getElementById(id); if (el) el.hidden = !need; });
    return ok;
  }
  const baseGo311 = go;
  go = function (id) { baseGo311.apply(this, arguments); if (id === 'register') refreshActivation(); };
  setTimeout(refreshActivation, 1500);

  // Isian lain dicek dulu (seperti submitRegistration) supaya kode tidak terpakai sia-sia.
  const regFormValid = () => {
    const pin = document.getElementById('reg-pin').value, type = regType === 'Lainnya' ? document.getElementById('reg-type-other').value.trim() : regType;
    return document.getElementById('reg-brand').value.trim() && type && normalizePhone(document.getElementById('reg-phone').value)
      && /^\d{6}$/.test(pin) && !/^(\d)\1{5}$/.test(pin) && pin !== '123456' && document.getElementById('reg-consent').checked;
  };
  let activating = false, kunciDaftar = {}; // kunci nomor yang sudah dicatat server tetapi pendaftarannya dibatalkan di tengah jalan
  document.addEventListener('click', async e => {
    if (!(e.target.closest && e.target.closest('#register-submit')) || !regFormValid()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (activating) return;
    // Status "wajib kode" diperiksa ulang ke server saat tombol ditekan: status tersimpan bisa basi (admin baru menyalakannya).
    // Daftar akun baru wajib online: tanpa jawaban server, akun tidak dibuat di HP.
    activating = true;
    let online = false;
    try { online = await refreshActivation(); } finally { activating = false; }
    if (!online) { notify('Daftar akun butuh internet.'); return; }
    const wajibKode = activationCached(), codeInput = document.getElementById('reg-code'), code = codeInput.value.trim();
    if (wajibKode && !code) { notify('Masukkan kode aktivasi dari admin NEKO POS.'); codeInput.hidden = false; codeInput.focus(); return; }
    if (settingsData.account && !confirm(`HP ini sudah punya akun. Daftar baru akan menghapus semua catatan lama.\n\n${catatanPindah()}\n\nLanjutkan?`)) return;
    activating = true;
    const nomor = () => normalizePhone(document.getElementById('reg-phone').value), phone = nomor();
    try {
      if (!await jagaSalinan()) return;
      const aman = settingsData.account ? await amankanCatatan() : 'setuju';
      if (!aman || !regFormValid() || nomor() !== phone) return;
      if (wajibKode) notify('Memeriksa kode aktivasi…');
      const [status, res] = await cloudCall('POST', '/api/signup', { device: window.nekoDeviceId(), phone, brand: document.getElementById('reg-brand').value.trim(), type: regType === 'Lainnya' ? document.getElementById('reg-type-other').value.trim() : regType, code: wajibKode ? code : undefined, appVersion: appVersion(), regSeconds: regStart ? Math.round((Date.now() - regStart) / 1000) : undefined }, '');
      if (wajibKode && status !== 200) { notify(res.error || 'Kode aktivasi tidak bisa diperiksa.'); return; }
      // Nomor baru selalu dijawab dengan kunci. Tanpa kunci = nomornya sudah tercatat: dicek apakah tokonya ada di server dan bisa dimasuki.
      // Kalau hanya tercatat tanpa toko di server, daftar tetap boleh, karena Masuk pasti gagal.
      if (status === 200 && !res.key) {
        const [masuk, jawab] = await cloudCall('POST', '/api/login', { phone, pin: document.getElementById('reg-pin').value, device: deviceName() }, '');
        if (masuk === 429) { notify(jawab.error); return; }
        if (masuk === 200 || (masuk === 401 && !/belum terdaftar/i.test(jawab.error || ''))) { notify('Nomor ini sudah punya toko, silakan Masuk.'); return; }
      }
      if (res.key) kunciDaftar = { phone, key: res.key };
      if (!await masihAman(aman) || !regFormValid() || nomor() !== phone) return;
      // Kunci, bentrok, dan PIN salah milik akun lama tidak terbawa ke akun baru.
      localStorage.removeItem(CLOUD_KEY); cloudSisa = null;
      if (kunciDaftar.phone === phone) setCloud({ signupPhone: phone, signupKey: kunciDaftar.key });
      const confirmBefore = window.confirm;
      window.confirm = () => true; // sudah ditanyakan di atas
      try { submitRegistration(); } finally { window.confirm = confirmBefore; }
      if (settingsData.account?.phone === phone) buangSalinan();
      if (status === 200 && settingsData.account && settingsData.account.phone === phone) { settingsData.signup = { for: settingsData.account.createdAt, at: Date.now() }; codeInput.value = ''; saveNekoData(); refreshPlan(); }
      syncNow(); // cadangan pertama tidak menunggu jadwal: PIN hanya diketahui selama aplikasi masih terbuka
    } catch (err) {
      notify(wajibKode ? 'Aktivasi butuh internet dan server NEKO POS yang menyala. Coba lagi sebentar.' : 'Daftar akun butuh internet.');
    } finally { activating = false; }
  }, true);

  // Pendaftaran yang terlanjur dibuat tanpa kode (misal saat offline) diminta kodenya di Beranda.
  function activationForm() {
    openThemedModal('Aktivasi akun', `<form class="themed-form" id="ac-form"><p>Pendaftaran NEKO POS sekarang memakai kode aktivasi dari admin.</p>
      <label>Kode aktivasi<input name="code" autocapitalize="characters" placeholder="Contoh: AB2C-7XYZ" required></label>
      <button class="gradient-button">Aktifkan</button><button type="button" class="soft-button" onclick="chatAdminTrial(true)">Minta kode ke admin</button></form>`);
    document.getElementById('ac-form').onsubmit = async e => {
      e.preventDefault();
      const acc = settingsData.account;
      try {
        const [code, res] = await cloudCall('POST', '/api/signup', { device: window.nekoDeviceId(), phone: acc.phone, brand: settingsData.profile.brand, type: settingsData.profile.businessType, regSeconds: acc.regSeconds, appVersion: appVersion(), code: e.target.code.value }, '');
        if (code !== 200) { notify(res.error || 'Kode tidak bisa diperiksa.'); return; }
        if (res.key) setCloud({ signupPhone: acc.phone, signupKey: res.key });
        noteServerTime(res);
        settingsData.signup = { for: acc.createdAt, at: Date.now() }; baseSave300(); closeModal(); syncLock(); notify('Akun sudah aktif. Terima kasih!'); refreshPlan();
        if (activeModule === 'Dashboard') showWorkspace('Dashboard');
      } catch (err) { notify('Butuh internet dan server NEKO POS yang menyala. Coba lagi sebentar.'); }
    };
  }
  window.activationForm = activationForm;
  // ===================== 3.2.0 Bagian 4: form & tampilan =====================
  // ----- Kolom uang bertitik ribuan saat diketik (18000 -> 18.000); kode tetap membaca angka polos -----
  const valueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const NOT_MONEY = /%|persen|stok|stock|qty|minimal|isi satuan|berat|gram|pin\b|kode/i;
  const IS_MONEY = /harga|modal|hpp|nominal|\(rp\)|\brp\b|bayar|uang|biaya|target|setor|price|cost|amount|paid|awal|hitung|retail|wholesale|grosir|eceran/i;
  const toRaw = v => {
    if (typeof v === 'number') return isFinite(v) ? String(Math.round(v)) : '';
    const s = String(v ?? '').trim();
    if (/^\d{1,3}(\.\d{3})+(,\d*)?$/.test(s)) return String(Math.round(parseFloat(s.replace(/\./g, '').replace(',', '.'))));
    if (/^-?\d+([.,]\d+)?$/.test(s)) return String(Math.round(parseFloat(s.replace(',', '.'))));
    return s.replace(/\D/g, '');
  };
  const withDots = raw => raw ? String(raw).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
  // Kolom uang yang labelnya tidak bisa jadi patokan: tanpa kata uang, atau memuat satuan/nama barang ("Harga grosir / gram", "Kopi 100 gram (Rp)").
  const PASTI_UANG = /^(a1|total|gprice|item\d+)$/;
  const isMoneyInput = el => {
    if (el.type !== 'number' || el.dataset.money || el.id === 'w-val') return false;
    if (PASTI_UANG.test(el.name)) return true;
    const step = el.getAttribute('step');
    if (step && step !== '1') return false;
    const text = `${el.closest('label')?.textContent || ''} ${el.name || ''} ${el.id || ''} ${el.placeholder || ''}`;
    return !NOT_MONEY.test(text) && IS_MONEY.test(text);
  };
  function moneyify(el) {
    const raw = toRaw(valueDesc.get.call(el));
    el.dataset.money = '1';
    el.type = 'text';
    el.inputMode = 'numeric';
    el.autocomplete = 'off';
    Object.defineProperty(el, 'value', { configurable: true, get() { const v = valueDesc.get.call(this).replace(/\./g, ''); return v.includes(',') ? toRaw(v.replace(/,$/, '')) : v; }, set(v) { valueDesc.set.call(this, withDots(toRaw(v))); } });
    valueDesc.set.call(el, withDots(raw));
  }
  // ----- Kolom jumlah, stok, berat: titik + tepat 3 angka = ribuan, koma = desimal, titik lain = desimal -----
  // '' = kosong, null = tidak jelas. Hasilnya angka polos seperti kolom type="number".
  const bacaJumlah = t => {
    const s = String(t).trim().replace(/^(-?)0+(?=\d)/, '$1');
    if (!s) return '';
    if (/^-?(\d+|[1-9]\d{0,2}(\.\d{3})+)(,\d*)?$|^-?,\d+$/.test(s)) return String(+s.replace(/\./g, '').replace(',', '.'));
    const m = /^-?(\d*)\.(\d*)$/.exec(s);
    return !m || !(m[1] + m[2]) || (m[2].length === 3 && +m[1]) ? null : String(+s);
  };
  const tampilJumlah = jml;
  window.nekoJumlah = { baca: bacaJumlah, tampil: tampilJumlah };
  // step tanpa "any" = hanya angka bulat (isi per dus, minimal grosir).
  const isJumlahInput = el => el.type === 'number' && (el.step && el.step !== '1' || /^(qty\d*|minQty|gmin|eisi)$/.test(el.name) || el.id === 'weight-grams');
  const cekJumlah = el => {
    const t = valueDesc.get.call(el).trim(), v = bacaJumlah(t), n = +v, step = el.step || 1;
    el.setCustomValidity(v === null ? `Angka "${t.slice(0, 15)}" tidak jelas. Contoh: 1.250 atau 2,5`
      : v === '' ? (el.required ? 'Jumlahnya belum diisi.' : '')
      : el.min && n < +el.min ? `Angka tidak boleh kurang dari ${tampilJumlah(el.min)}.`
      : el.max && n > +el.max ? `Angka tidak boleh lebih dari ${tampilJumlah(el.max)}.`
      : step === 'any' || Math.abs(n / step - Math.round(n / step)) < 1e-6 ? '' : +step === 1 ? 'Angka harus bulat, tidak boleh pecahan.' : 'Angka di belakang koma maksimal 3.');
  };
  // rapi = titik di kolom itu buatan aplikasi, bukan ketikan orang, jadi boleh ditata ulang saat isinya diedit.
  const tulisJumlah = (el, teks, rapi) => { valueDesc.set.call(el, teks); el.nkTeks = teks; el.nkRapi = rapi; cekJumlah(el); };
  function jumlahkan(el) {
    const v = valueDesc.get.call(el);
    el.dataset.jumlah = '1';
    el.type = 'text';
    el.inputMode = 'decimal';
    el.autocomplete = 'off';
    Object.defineProperty(el, 'value', { configurable: true, get() { return bacaJumlah(valueDesc.get.call(this)) ?? ''; }, set(x) { tulisJumlah(this, tampilJumlah(x), true); } });
    el.value = v;
  }
  const rapikanAngka = el => { if (isJumlahInput(el)) jumlahkan(el); else if (isMoneyInput(el)) moneyify(el); };
  const scanMoney = root => root.querySelectorAll && root.querySelectorAll('input[type="number"]').forEach(rapikanAngka);
  // Titik ditata ulang tanpa memindahkan kursor.
  const gantiTeks = (el, next, kursor) => {
    const digitsBefore = valueDesc.get.call(el).slice(0, el.selectionStart || 0).replace(/[^\d,]/g, '').length;
    valueDesc.set.call(el, next);
    let pos = 0, seen = 0;
    while (pos < next.length && seen < digitsBefore) { if (/[\d,]/.test(next[pos])) seen++; pos++; }
    pos = kursor ?? pos;
    try { el.setSelectionRange(pos, pos); } catch (err) { /* beberapa keyboard tidak mendukung */ }
  };
  document.addEventListener('beforeinput', e => { const el = e.target; if (el.dataset?.jumlah && el.selectionStart === 0 && el.selectionEnd === valueDesc.get.call(el).length) el.nkRapi = false; }, true);
  document.addEventListener('input', e => {
    const el = e.target;
    if (!el.dataset?.jumlah) return;
    const kini = valueDesc.get.call(el), dulu = el.nkTeks;
    let s = kini, kursor;
    if (el.nkRapi) {
      // Titik lama dibuang, titik yang baru diketik tetap: 1.250 dihapus satu angka jadi 125, bukan 1,25.
      let a = 0, b = 0;
      while (a < Math.min(dulu.length, kini.length) && dulu[a] === kini[a]) a++;
      while (b < Math.min(dulu.length, kini.length) - a && dulu.at(-1 - b) === kini.at(-1 - b)) b++;
      const akhir = kini.length - b;
      s = kini.slice(0, a).replace(/\./g, '') + kini.slice(a, akhir);
      kursor = s.length;
      s += kini.slice(akhir).replace(/\./g, '');
    }
    const m = /^(\d+)(,\d*)?$/.exec(s), next = m ? withDots(m[1].replace(/^0+(?=\d)/, '')) + (m[2] || '') : s;
    if (next !== kini) gantiTeks(el, next, m ? undefined : kursor);
    el.nkTeks = next; el.nkRapi = !!m;
    cekJumlah(el);
  }, true);
  // Selesai mengetik: kolom memperlihatkan hasil bacaannya (2.5 jadi 2,5), atau alasan kenapa tidak bisa dibaca.
  document.addEventListener('focusout', e => {
    const el = e.target;
    if (!el.dataset?.jumlah) return;
    const v = bacaJumlah(valueDesc.get.call(el));
    if (v === null) notify(el.validationMessage); else if (v !== '') el.value = v;
  }, true);
  document.addEventListener('invalid', e => {
    const el = e.target;
    if (!el.dataset?.jumlah) return;
    e.preventDefault();
    if (el.form?.querySelector('input:invalid,select:invalid,textarea:invalid') === el) { notify(el.validationMessage); el.focus(); el.scrollIntoView({ block: 'center' }); }
  }, true);
  // Dijalankan sebelum oninput bawaan form, jadi handler lama langsung menerima angka polos lewat .value.
  document.addEventListener('input', e => {
    const el = e.target;
    if (!el.dataset || !el.dataset.money) return;
    const before = valueDesc.get.call(el);
    // Koma = desimal: tetap terlihat selama diketik, dan yang tersimpan dibulatkan ke rupiah.
    const koma = before.indexOf(','), utuh = (koma < 0 ? before : before.slice(0, koma)).replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    const next = withDots(utuh) + (koma > 0 && utuh ? ',' + before.slice(koma).replace(/\D/g, '').slice(0, 2) : '');
    gantiTeks(el, next);
  }, true);
  document.addEventListener('change', e => { const el = e.target; if (el.dataset && el.dataset.money && valueDesc.get.call(el).includes(',')) el.value = el.value; }, true);
  // Kolom uang yang sudah terisi (0, 200.000, dst.) terseleksi saat disentuh, jadi ketikan menggantikan isi lama, bukan menyambung.
  document.addEventListener('focusin', e => { const el = e.target; if (el.dataset && (el.dataset.money || el.dataset.jumlah)) setTimeout(() => { if (document.activeElement === el) el.select(); }); }, true);
  // FormData membaca isi kolom apa adanya (dengan titik); kolom uang diganti angka polos.
  const BaseFormData = window.FormData;
  window.FormData = function (form, ...rest) {
    const fd = new BaseFormData(form, ...rest);
    if (form && form.querySelectorAll) form.querySelectorAll('[data-money][name],[data-jumlah][name]:not(:disabled)').forEach(el => fd.set(el.name, el.value));
    return fd;
  };
  window.FormData.prototype = BaseFormData.prototype;

  // ----- Keterangan fungsi di bawah kolom form -----
  const HELP = [
    [/^Nama Produk/i, 'Nama yang tampil di kasir dan di struk.'],
    [/^Jenis Produk/i, 'Produk Jadi = dijual ke pembeli. Bahan Baku = bahan untuk resep, tidak tampil di kasir.'],
    [/^Harga Jual/i, 'Harga yang dibayar pembeli untuk 1 satuan.'],
    [/^Modal \/ HPP/i, 'Harga beli atau biaya membuat 1 barang. Dipakai untuk menghitung untung.'],
    [/^Stok Awal$|^Stok$/i, 'Jumlah barang yang ada sekarang. Berkurang otomatis setiap terjual.'],
    [/^Satuan$/i, 'Cara barang dihitung: pcs, kg, porsi, botol, bungkus.'],
    [/^Kategori$/i, 'Kelompok, supaya mudah dicari dan dibaca di laporan.'],
    [/^Foto Produk/i, 'Boleh dikosongkan. Foto memudahkan mencari barang di kasir.'],
    [/^Nama item/i, 'Nama biaya, misalnya: Gas LPG, listrik, plastik.'],
    [/^Nominal/i, 'Besar uang yang dikeluarkan.'],
    [/^Penerima \/ Vendor/i, 'Kepada siapa uang dibayarkan. Boleh dikosongkan.'],
    [/^Metode Pembayaran/i, 'Cara membayar: tunai, transfer, atau QRIS.'],
    [/^Tanggal$/i, 'Tanggal transaksi ini terjadi.'],
    [/^Catatan$/i, 'Keterangan tambahan. Boleh dikosongkan.'],
    [/^Produk \/ Bahan/i, 'Barang yang dibeli dari supplier. Stoknya bertambah otomatis.'],
    [/^Harga Satuan/i, 'Harga beli untuk 1 satuan.'],
    [/^Jumlah \(Rp\)/i, 'Besar uang yang dicatat.'],
    [/^No\. WA/i, 'Untuk menagih atau mengirim struk lewat WhatsApp.'],
    [/^Nama penitip/i, 'Orang yang menitipkan barang di warungmu.'],
    [/^Jumlah titip/i, 'Banyaknya barang yang dititipkan.'],
    [/^Harga setor/i, 'Uang yang disetor ke penitip untuk setiap barang yang laku.'],
    [/^Harga jual \/ pcs/i, 'Harga ke pembeli. Selisih dengan harga setor jadi untungmu.'],
    [/^Modal awal kas/i, 'Uang di laci saat mulai jualan, untuk menghitung selisih saat tutup.'],
    [/^Target harian/i, 'Penjualan yang ingin dicapai setiap hari.'],
    [/^Target bulanan/i, 'Penjualan yang ingin dicapai dalam sebulan.'],
    [/^Pajak \(%\)/i, 'Persen pajak yang ditambahkan ke total belanja. Isi 0 kalau tidak memungut pajak.'],
    [/^Service charge/i, 'Persen biaya layanan yang ditambahkan ke total belanja. Isi 0 kalau tidak ada.'],
    [/^Nama Member/i, 'Nama pelanggan langganan.'],
    [/^Nomor HP/i, 'Nomor HP pelanggan untuk dihubungi.'],
  ];
  const labelText = l => [...l.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
  function addHelp(root) {
    if (!root.querySelectorAll) return;
    root.querySelectorAll('label').forEach(l => {
      if (l.dataset.help || !l.querySelector('input:not([type=checkbox]):not([type=radio]),select,textarea')) return;
      l.dataset.help = '1';
      const t = labelText(l), hit = HELP.find(([re]) => re.test(t));
      if (hit) l.insertAdjacentHTML('beforeend', `<small class="field-help">${hit[1]}</small>`);
    });
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return;
    if (n.matches('input[type="number"]')) rapikanAngka(n); else scanMoney(n);
    addHelp(n.matches('label') ? n.parentElement || n : n);
  }))).observe(document.body, { childList: true, subtree: true });
  scanMoney(document); addHelp(document);
  // Isi pop-up baru selalu mulai dari atas, bukan dari posisi gulir pop-up sebelumnya.
  { const box = document.getElementById('modal-options'); new MutationObserver(() => { box.scrollTop = 0; }).observe(box, { childList: true }); }

  // ----- Import produk dari CSV (Excel/Google Sheets: Simpan sebagai CSV) -----
  const cleanText = s => String(s ?? '').replace(/[<>"`]/g, '').replace(/'/g, '’').trim();
  function parseCSV(text) {
    const first = text.split('\n')[0], d = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === d) { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c !== '\r') cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(x => String(x).trim()));
  }
  // "Rp 17.500", "17.500", "17500", "17.500,00", dan "17,500" = 17500. Untuk jumlah (uang = false) koma selalu desimal: "2,5" = 2.5. Kosong atau bukan angka = null.
  const numOf = (v, uang) => {
    let s = String(v ?? '').replace(/[^\d,.-]/g, '').replace(/^[.,]+/, '').replace(/[.,-]+$/, '');
    if (!/\d/.test(s)) return null;
    const dot = s.lastIndexOf('.'), comma = s.lastIndexOf(',');
    if (dot >= 0 && comma >= 0) s = dot > comma ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else if (uang && /^-?\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
    return isFinite(+s) ? +s : null;
  };
  window.readMemberCSV = () => {
    const file = document.getElementById('member-csv').files[0];
    if (!file) { notify('Pilih file CSV terlebih dahulu.'); return; }
    if (file.size > 2 * 1024 * 1024) { notify('File terlalu besar (maks. 2 MB).'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const rows = parseCSV(String(reader.result).replace(/^\uFEFF/, '')), head = (rows.shift() || []).map(h => String(h).toLowerCase().trim());
      const col = re => head.findIndex(h => re.test(h)), ci = { name: col(/^(nama|name)/), phone: col(/\bhp\b|\bwa\b|whatsapp|telepon|telp|phone/), type: col(/tipe|type/), revenue: col(/revenue|belanja/) };
      if (ci.name < 0 || ci.phone < 0) { notify('Kolom "Nama" dan "Nomor HP" wajib ada di baris pertama.'); return; }
      let added = 0;
      const lewat = [];
      rows.forEach((c, i) => {
        const [name, phone, type, uang] = ['name', 'phone', 'type', 'revenue'].map(k => ci[k] < 0 ? '' : cleanText(c[ci[k]])), revenue = uang ? numOf(uang, true) : 0, kembar = memberBernomor(phone);
        const salah = !name ? 'nama kosong' : !phone ? 'nomor HP kosong' : !normalizePhone(phone) ? `nomor HP "${phone.slice(0, 20)}" tidak benar` : kembar ? `nomor HP sudah dipakai ${kembar.name}`
          : revenue === null ? `revenue "${uang.slice(0, 15)}" bukan angka` : revenue < 0 ? 'revenue minus' : '';
        if (salah) { lewat.push(`Baris ${i + 2}${name ? ` (${name.slice(0, 30)})` : ''}: ${salah}`); return; }
        members.push({ name, phone, type: memberTypes.some(t => t.name === type) ? type : memberTypes[0]?.name || 'Member', revenue: Math.round(revenue) }); added++;
      });
      if (added) { saveNekoData(); renderMembers(); }
      notify(added ? `${added} member berhasil diimpor.${lewat.length ? ` ${lewat.length} baris dilewati.` : ''}` : 'Tidak ada member yang diimpor.');
      if (lewat.length) openThemedModal('Hasil import member', `<div class="themed-form"><p><b>${added} member</b> masuk, ${lewat.length} baris dilewati:</p><div class="sb-note warn"><p><small>${lewat.slice(0, 100).map(esc).join('<br>')}${lewat.length > 100 ? `<br>…dan ${lewat.length - 100} lainnya` : ''}</small></p></div><button type="button" class="gradient-button" onclick="closeModal()">Mengerti</button></div>`);
      else if (added) closeModal();
    };
    reader.readAsText(file);
  };
  window.importProducts = () => {
    openThemedModal('Import produk', `<div class="themed-form">
      <p class="sb-muted">Isi daftar barang di Excel atau Google Sheets dengan kolom <b>Nama, Harga Jual, ${lihatModal() ? 'Modal, ' : ''}Stok, Satuan, Kategori</b>, lalu simpan sebagai <b>CSV</b>. Barang yang namanya sudah ada akan diperbarui.</p>
      <button type="button" class="soft-button" id="im-tpl">${nekoIcon('download')} Unduh contoh file</button>
      <label>File CSV<input type="file" id="im-file" accept="application/*,text/*"></label>
      <div id="im-prev"></div></div>`);
    document.getElementById('im-tpl').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([lihatModal() ? '﻿Nama;Harga Jual;Modal;Stok;Satuan;Kategori\nBeras 5 kg;78000;65000;20;sak;Sembako\nMie instan goreng;3500;2900;40;bungkus;Makanan & Minuman\n' : '﻿Nama;Harga Jual;Stok;Satuan;Kategori\nBeras 5 kg;78000;20;sak;Sembako\nMie instan goreng;3500;40;bungkus;Makanan & Minuman\n'], { type: 'text/csv' }));
      a.download = 'contoh-import-produk.csv'; a.click();
    };
    document.getElementById('im-file').onchange = e => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { notify('File terlalu besar (maks. 2 MB).'); return; }
      const r = new FileReader();
      r.onload = () => {
        const rows = parseCSV(String(r.result).replace(/^﻿/, ''));
        const head = (rows.shift() || []).map(h => String(h).toLowerCase().trim());
        const col = re => head.findIndex(h => re.test(h));
        const ci = { name: col(/^nama/), price: col(/harga( jual)?$|^harga jual/), cost: lihatModal() ? col(/modal|hpp/) : -1, stock: col(/stok|stock/), unit: col(/satuan|unit/), cat: col(/kategori|category/) };
        if (ci.name < 0 || ci.price < 0) { notify('Kolom "Nama" dan "Harga Jual" wajib ada di baris pertama.'); return; }
        const has = n => products.find(p => p.name.toLowerCase() === n.toLowerCase());
        const cell = (x, k) => ci[k] >= 0 ? String(x[ci[k]] ?? '').trim() : '';
        const uang = v => { const n = numOf(v, true); return n === null ? null : Math.round(n); };
        // Sel kosong = tidak diisi: barang lama tidak berubah, barang baru memakai nilai bawaan. Baris yang salah dilewati dan disebutkan.
        const skipped = [], items = [];
        rows.slice(0, 2000).forEach(x => {
          const name = cleanText(x[ci.name]).slice(0, 60), it = { name }, no = why => skipped.push(`${name}: ${why}`);
          if (!name) return;
          for (const [k, label, read] of [['price', 'harga', uang], ['cost', 'modal', uang], ['stock', 'stok', v => { const n = bacaJumlah(v); return n === null ? null : +n; }]]) {
            const v = cell(x, k);
            if (!v) continue;
            const n = read(v);
            if (n === null) return no(`${label} "${v.slice(0, 15)}" bukan angka`);
            if (n < 0) return no(`${label} minus`);
            it[k] = n;
          }
          if (it.price === 0) return no('harga 0');
          if (it.price === undefined && !has(name)) return no('harga kosong');
          const unit = cleanText(cell(x, 'unit')).slice(0, 15), category = cleanText(cell(x, 'cat')).slice(0, 40);
          if (unit) it.unit = unit;
          if (category) it.category = category;
          items.push(it);
        });
        const lewat = skipped.length ? `<div class="sb-note warn"><p>${skipped.length} baris dilewati<small>${skipped.slice(0, 5).map(esc).join('<br>')}${skipped.length > 5 ? `<br>…dan ${skipped.length - 5} lainnya` : ''}</small></p></div>` : '';
        if (!items.length) { document.getElementById('im-prev').innerHTML = lewat; notify('Tidak ada baris barang yang bisa dibaca.'); return; }
        const upd = items.filter(x => has(x.name)).length;
        document.getElementById('im-prev').innerHTML = `<p><b>${items.length} barang</b> terbaca: ${items.length - upd} baru, ${upd} diperbarui.</p>${lewat}
          <div class="sb-pack">${items.slice(0, 5).map(x => `<div class="sb-pack-row"><p>${esc(x.name)}<small>${[x.price !== undefined && rupiah(x.price), x.cost !== undefined && `modal ${rupiah(x.cost)}`, x.stock !== undefined && `stok ${jml(x.stock)} ${esc(x.unit || has(x.name)?.unit || 'pcs')}`].filter(Boolean).join(' · ') || 'tidak ada yang berubah'}</small></p></div>`).join('')}${items.length > 5 ? `<p class="sb-muted">…dan ${items.length - 5} lainnya</p>` : ''}</div>
          <button type="button" class="gradient-button" id="im-save">Simpan ${items.length} barang</button>`;
        document.getElementById('im-save').onclick = () => {
          items.forEach(x => { const p = has(x.name); if (Array.isArray(p?.bundle)) { delete x.stock; delete x.cost; } if (p) { if (x.stock !== undefined) p.dihitung = Date.now(); Object.assign(p, { ...x, name: p.name }); if (x.cost !== undefined) delete p.modalKosong; } else products.push({ ...(x.cost === undefined && !(lihatModal() && isJasa(x)) ? { modalKosong: true } : {}), cost: 0, stock: isJasa(x) ? JASA_STOCK : 0, unit: 'pcs', category: 'Lainnya', ...x, type: 'Produk Jadi', img: 'assets/logo.webp', minStock: 3 }); });
          saveNekoData(); closeModal(); notify(`${items.length} barang tersimpan.`);
          if (typeof renderProducts === 'function' && activeModule === 'Produk') showWorkspace('Produk');
        };
      };
      r.readAsText(file);
    };
  };

  // ----- Ketuk untuk mengedit: penjualan (pembeli, metode bayar, catatan), uang keluar, kasbon -----
  window.editSale = i => {
    const s = sales[i];
    if (!s) return;
    // Pegawai tidak boleh mengubah jualan yang sudah tercatat (bisa dipakai menutupi selisih laci).
    // HP kasir: ubahannya tidak sampai ke HP pemilik, jadi catatannya bisa berbeda.
    const bukanPemilik = () => { if (isOwner() && !paired()) return false; notify(paired() ? 'Jualan yang sudah tercatat tidak bisa diubah di HP kasir. Ubah di HP pemilik.' : 'Hanya pemilik yang bisa mengubah data penjualan.'); return true; };
    if (bukanPemilik()) return;
    const locked = s.status === 'Void' || s.payment === 'Kasbon' || (s.split || []).some(x => x[0] === 'DP servis');
    const pays = [...new Set([...(settingsData.payments || []), 'Lainnya', s.payment])];
    openThemedModal('Ubah data penjualan', `<form class="themed-form" id="es-form">
      <label>Nama pembeli<input name="buyer" maxlength="30" value="${esc(s.buyer || s.member || '')}"></label>
      <label>Metode pembayaran<select name="payment" ${locked ? 'disabled' : ''}>${pays.map(p => `<option ${p === s.payment ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
      ${locked ? '<p class="sb-muted">Metode bayar jualan kasbon, dibatalkan, atau servis ber-DP tidak bisa diubah.</p>' : ''}
      <label>Catatan<input name="note" maxlength="80" value="${esc(s.note || '')}"></label>
      <p class="sb-muted">Barang atau jumlah salah? Pakai <b>Batalkan jualan</b>, lalu catat ulang supaya stok dan untung tetap benar.</p>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('es-form').onsubmit = e => {
      e.preventDefault();
      if (bukanPemilik()) return; // penggunanya bisa berganti selagi formulir ini terbuka
      const f = new FormData(e.currentTarget), dulu = s.payment;
      s.buyer = cleanText(f.get('buyer')).slice(0, 30);
      if (!locked && s.payment !== String(f.get('payment'))) { s.payment = String(f.get('payment')); delete s.split; }
      s.note = cleanText(f.get('note')).slice(0, 80);
      logActivity('Ubah penjualan', s.id + (s.payment === dulu ? '' : ` · metode bayar ${dulu} jadi ${s.payment}`));
      saveNekoData(); closeModal(); notify('Data penjualan diperbarui.'); saleDetail(i);
    };
  };
  window.editExpense = id => {
    const x = pengeluaranTampil().find(e => e.id === id);
    if (!x) return;
    // Lebih dari satu item: yang diubah nominal tiap itemnya, totalnya mengikuti.
    const rinci = Array.isArray(x.items) && x.items.length > 1 ? x.items : null;
    openThemedModal('Ubah uang keluar', `<form class="themed-form" id="ee-form">
      <label>Nama item<input name="name" maxlength="60" required value="${esc(x.name || '')}"></label>
      <label>Kategori<input name="category" maxlength="40" value="${esc(x.category || '')}"></label>
      ${rinci ? rinci.map((it, i) => `<label>${esc(it.name)} (Rp)<input name="item${i}" type="number" min="0" required value="${+it.amount || 0}"></label>`).join('') : `<label>Nominal (Rp)<input name="amount" type="number" min="0" required value="${+x.amount || 0}"></label>`}
      <label>Penerima / Vendor<input name="vendor" maxlength="60" value="${esc(x.vendor || '')}"></label>
      <label>Tanggal<input name="date" type="date" value="${esc(dateISO(x.date) || '')}"></label>
      <label>Catatan<input name="note" maxlength="80" value="${esc(x.note || '')}"></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('ee-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), isi = rinci && rinci.map((it, i) => Math.max(0, Math.round(+f.get('item' + i) || 0)));
      const amount = isi ? isi.reduce((a, n) => a + n, 0) : Math.round(+f.get('amount') || 0);
      if (amount <= 0) { notify('Nominal harus lebih dari 0.'); return; }
      Object.assign(x, { name: cleanText(f.get('name')), category: cleanText(f.get('category')) || x.category, amount, vendor: cleanText(f.get('vendor')), note: cleanText(f.get('note')) });
      if (f.get('date')) x.date = String(f.get('date'));
      if (isi) isi.forEach((n, i) => { x.items[i].amount = n; });
      else if (Array.isArray(x.items) && x.items.length === 1) x.items[0].amount = amount;
      logActivity('Ubah pengeluaran', x.id);
      saveNekoData(); closeModal(); notify('Uang keluar diperbarui.'); expenseDetail(id);
    };
  };
  const baseExpDetail320 = expenseDetail;
  expenseDetail = function (id) {
    baseExpDetail320.apply(this, arguments);
    content.querySelector('.stock-page-title')?.insertAdjacentHTML('afterend', `<button type="button" class="sb-chip edit-chip" onclick="editExpense('${esc(id)}')">${nekoIcon('edit')} Ubah data</button>`);
  };
  const baseKasbon320 = CUSTOM.Kasbon[0];
  CUSTOM.Kasbon[0] = function () {
    baseKasbon320.apply(this, arguments);
    const people = kasbonPeople();
    content.querySelectorAll('.sb-bon.kasbon .sb-bon-act').forEach((act, i) => {
      const d = people[i];
      if (!d) return;
      act.insertAdjacentHTML('afterbegin', `<button type="button" class="sb-chip" data-kb-edit="${i}">Ubah</button>`);
    });
    content.querySelectorAll('[data-kb-edit]').forEach(b => b.onclick = () => {
      const d = people[+b.dataset.kbEdit];
      openThemedModal('Ubah data kasbon', `<form class="themed-form" id="ke-form"><label>Nama<input name="name" maxlength="40" required value="${esc(d.name)}"></label>
        <label>No. WA (boleh kosong)<input name="phone" type="tel" inputmode="numeric" maxlength="24" value="${d.phone ? '0' + esc(d.phone.slice(2)) : ''}"></label>
        <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
      document.getElementById('ke-form').onsubmit = e => {
        e.preventDefault();
        const f = new FormData(e.currentTarget), name = cleanText(f.get('name')), raw = String(f.get('phone') || '').trim(), phone = raw ? normalizePhone(raw) : '';
        if (!name) return;
        if (raw && !phone) { notify('Nomor WA belum benar. Contoh: 0812 3456 7890'); return; }
        d.rows.forEach(ix => { receivables[ix].name = name; receivables[ix].phone = phone; });
        logActivity('Ubah kasbon', name);
        saveNekoData(); closeModal(); notify('Data kasbon diperbarui.'); CUSTOM.Kasbon[0]();
      };
    });
  };
  // ===================== 3.2.0 Bagian 2: laporan sungguhan =====================
  // Menggantikan 22 laporan kerangka: 8 laporan yang dihitung dari transaksi asli, dengan filter periode dan CSV lengkap.
  const RPT = ['Penjualan', 'Produk Terlaris', 'Metode Pembayaran', 'Penjualan per Channel', 'Untung-Rugi', 'Pengeluaran', 'Pajak & Service', 'Stok Barang'];
  Object.keys(reportGroups).forEach(k => delete reportGroups[k]);
  reportGroups.Dasar = RPT;
  Object.assign(reportDescriptions, {
    'Penjualan': 'Semua transaksi, total, dan rata-rata belanja',
    'Produk Terlaris': 'Barang paling laku dan perkiraan untungnya',
    'Metode Pembayaran': 'Tunai, QRIS, transfer, kasbon',
    'Penjualan per Channel': 'Dari mana pesanan datang',
    'Untung-Rugi': 'Penjualan − modal − pengeluaran = untung',
    'Pengeluaran': 'Uang keluar per kategori',
    'Pajak & Service': 'Pajak dan service charge yang terkumpul',
    'Stok Barang': 'Sisa stok, nilai stok, dan barang menipis',
  });
  const PERIODS = ['Hari ini', 'Minggu ini', 'Bulan ini', 'Bulan lalu', 'Semua'];
  let rptPeriod = 'Bulan ini';
  let periodRange = p => {
    const d = new Date(), t = localISO(d);
    if (p === 'Hari ini') return [t, t];
    if (p === 'Minggu ini') { const f = new Date(d); f.setDate(d.getDate() - 6); return [localISO(f), t]; }
    if (p === 'Bulan ini') return [t.slice(0, 8) + '01', t];
    if (p === 'Bulan lalu') return [localISO(new Date(d.getFullYear(), d.getMonth() - 1, 1)), localISO(new Date(d.getFullYear(), d.getMonth(), 0))];
    return ['0000-00-00', '9999-12-31'];
  };
  const inRange = (day, [a, b]) => !!day && day >= a && day <= b;
  const salesIn = r => sales.filter(s => s.status !== 'Void' && inRange(saleDay(s), r));
  const batalIn = r => sales.filter(s => s.status === 'Void' && inRange(saleDay(s), r));
  // Omzet kotor = sebelum diskon dan retur. Omzet bersih (saleNet) = sesudahnya, tanpa pajak. Bukan untung.
  const rincianOmzet = (list, batal) => {
    const bersih = sumBy(list, saleNet), diskon = sumBy(list, s => s.discount), retur = sumBy(list, s => Math.max(0, (+s.total || 0) - (+s.tax || 0) - saleNet(s)));
    return { bersih, diskon, retur, kotor: bersih + retur + diskon, batal: batal.length, nilaiBatal: sumBy(batal, s => s.total) };
  };
  const expensesIn = r => expenses.filter(x => inRange(dateISO(x.date), r));
  const labaRugiIn = (r, list) => labaRugi(list, s => inRange(saleDay(s), r), expensesIn(r));
  // Pajak dan service sesudah retur. Pajak = selisih dengan penjualan bersih, jadi keduanya selalu cocok.
  const sisaPajak = s => Math.round(saleGross(s) - saleNet(s)), sisaService = s => Math.round((+s.service || 0) * sisaRetur(s));
  const costOf = window.nekoModal = s => s.status === 'Void' || s.returned || returOf(s).length ? barisJual(s).reduce((a, x) => a + x.c, 0) : +s.costTotal || 0;
  // Jualan batal yang masakannya sempat diretur sesudah dimasak: bukan penjualan, tetapi modal bahannya tetap biaya di hari jualan itu.
  const batalMasak = ok => sales.filter(s => s.status === 'Void' && s.habis && ok(s));
  const modalDari = (list, ok) => Math.round([...list, ...batalMasak(ok)].reduce((a, s) => a + costOf(s), 0));
  // Satu hitungan untung untuk semua layar. Rentang waktunya (list, ok, belanja) ditentukan masing-masing layar.
  const labaRugi = (list, ok, belanja) => {
    const omzet = sumBy(list, saleNet), modal = modalDari(list, ok), keluar = sumBy(belanja, x => x.amount);
    return { omzet, modal, keluar, untung: omzet - modal - keluar };
  };
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
  const groupBy = (list, key, val) => { const m = {}; list.forEach(x => { const k = key(x) || '-'; m[k] = m[k] || { n: 0, v: 0 }; m[k].n++; m[k].v += val(x); }); return Object.entries(m).sort((a, b) => b[1].v - a[1].v); };

  // Modal satu satuan menurut nama di jualan: eceran, satuan besar, dan paket dihitung dari barang aslinya.
  const unitCost = name => {
    const e = ecerBase({ name }), big = bigBase({ name }), p = products.find(x => x.name === name);
    return e ? (+e.cost || 0) / e.ecer.isi : big ? (+big.p.cost || 0) * big.factor : p ? bundleCost(p) ?? (+p.cost || 0) : undefined; // undefined = barangnya sudah tidak ada
  };
  // Membagi n menurut bobot w dalam rupiah bulat. Jumlahnya selalu tepat n.
  const bagi = (n, w) => { const all = w.reduce((a, x) => a + x, 0); let jalan = 0, lalu = 0; return w.map(x => { jalan += x; const kini = all ? Math.round(n * jalan / all) : 0, isi = kini - lalu; lalu = kini; return isi; }); };
  let returIsi = null, returSrc = null, returN = -1;
  const returOf = s => {
    if (returSrc !== returnsLog || returN !== returnsLog.length) {
      returIsi = new Map(); returSrc = returnsLog; returN = returnsLog.length;
      returnsLog.forEach(r => returIsi.set(r.saleId, [...(returIsi.get(r.saleId) || []), ...(r.items || [])]));
    }
    return returIsi.get(s.id) || [];
  };
  // Modal tiap baris, jumlahnya selalu costTotal. Jualan lama tidak menyimpan rinciannya: dibagi menurut modal barang sekarang,
  // dan sisanya untuk baris yang modalnya tidak dikenal (servis, barang yang sudah dihapus).
  function modalBaris(s, harga = new Map()) {
    const items = s.items || [], all = +s.costTotal || 0;
    if (items.length < 2) return items.map(() => all);
    let w = Array.isArray(s.itemCosts) && s.itemCosts.length === items.length ? s.itemCosts : null;
    if (!w) {
      const satuan = items.map(it => { if (!harga.has(it[0])) harga.set(it[0], unitCost(it[0])); return harga.get(it[0]); });
      const uang = items.reduce((a, it, i) => a + (satuan[i] === undefined ? +it[2] || 0 : 0), 0), tahu = items.reduce((a, it, i) => a + (satuan[i] || 0) * (+it[1] || 0), 0);
      w = items.map((it, i) => satuan[i] === undefined ? (uang ? Math.max(0, all - tahu) * (+it[2] || 0) / uang : 0) : satuan[i] * (+it[1] || 0));
    }
    if (!w.some(x => x > 0)) w = items.map(it => +it[2] || 0);
    return bagi(all, w.some(x => x > 0) ? w : items.map(() => 1));
  }
  // Tiap baris jualan sesudah retur: { n: nama, q: jumlah, v: penjualan sesudah diskon (tanpa pajak, service, biaya lain), c: modal }.
  function barisJual(s, harga) {
    const items = s.items || [], ret = returOf(s), sisa = sisaRetur(s), modal = modalBaris(s, harga), lama = {};
    // Retur versi lama tidak menyimpan nomor baris: dicocokkan lewat nama, satu kali saja walau namanya ada di dua baris.
    ret.forEach(z => { if (z.line === undefined) lama[z.name] = (lama[z.name] || 0) + (+z.qty || 0); });
    const q = items.map((it, i) => {
      const sold = +it[1] || 0, pas = Math.min(sold, ret.reduce((a, z) => a + (z.line === i ? +z.qty || 0 : 0), 0)), ikut = Math.min(sold - pas, lama[it[0]] || 0);
      if (ikut) lama[it[0]] -= ikut;
      return pas + ikut ? round3(sold - pas - ikut) : sold;
    });
    const batal = s.status === 'Void';
    if (batal) q.fill(0);
    const porsiSisa = items.map((it, i) => batal ? 0 : +it[1] ? q[i] / it[1] : 1);
    // Menu yang diretur sesudah dimasak: uangnya kembali, tetapi bahannya habis, jadi modalnya tetap biaya.
    const modalSisa = items.map((it, i) => +it[1] ? Math.min(1, porsiSisa[i] + ret.reduce((a, z) => a + (z.line === i ? (+z.masak || 0) * (+z.qty || 0) : 0), 0) / it[1]) : porsiSisa[i]);
    const uang = batal ? 0 : Math.max(0, saleNet(s) - sisaService(s) - Math.min(+s.extraAmount || 0, saleGross(s))), v = bagi(uang, items.map((it, i) => (+it[2] || 0) * porsiSisa[i]));
    return items.map((it, i) => ({ n: it[0], q: q[i], v: v[i], c: batal || ret.length ? Math.round(modal[i] * modalSisa[i]) : s.returned ? Math.round(modal[i] * sisa) : modal[i] }));
  }
  // Barang yang benar-benar terjual (retur sudah dikurangi): [[nama, { q: jumlah, v: penjualan, c: modal }]].
  window.nekoTerjual = list => {
    const m = {}, harga = new Map();
    list.forEach(s => barisJual(s, harga).forEach(b => { const x = m[b.n] = m[b.n] || { q: 0, v: 0, c: 0 }; x.q += b.q; x.v += b.v; x.c += b.c; }));
    return Object.entries(m).filter(([, x]) => x.q > 0.0005 || x.c >= 1); // diretur semua tetapi sudah dimasak: ruginya tetap tampil
  };
  const terlaris = list => nekoTerjual(list).sort((a, b) => b[1].q - a[1].q), palingLaku = list => terlaris(list).filter(([, x]) => x.q > 0.0005);

  function buildReport(name, r) {
    const list = salesIn(r);
    const total = list.reduce((a, s) => a + saleGross(s), 0);
    switch (name) {
      case 'Penjualan': {
        const o = rincianOmzet(list, batalIn(r));
        return { cards: !lihatModal() ? [['Omzet kotor', rupiah(o.kotor)], ['Diskon', rupiah(o.diskon)], ['Retur', rupiah(o.retur)], ['Omzet bersih', rupiah(o.bersih)], ['Transaksi', list.length], ['Batal', `${o.batal} (${rupiah(o.nilaiBatal)})`]] : [['Total penjualan', rupiah(total)], ['Transaksi', list.length], ['Rata-rata', rupiah(list.length ? Math.round(total / list.length) : 0)], ['Diskon diberikan', rupiah(list.reduce((a, s) => a + (+s.discount || 0), 0))]],
          head: ['Tanggal', 'No. transaksi', 'Pembeli', 'Metode', 'Status', 'Total'],
          rows: list.map(s => [s.date, s.id, s.buyer || s.member || '-', s.payment, s.status, saleGross(s)]) };
      }
      case 'Produk Terlaris': {
        const rows = terlaris([...list, ...batalMasak(s => inRange(saleDay(s), r))]);
        return { cards: [['Jenis barang terjual', rows.length], ['Total terjual', round3(rows.reduce((a, x) => a + x[1].q, 0))]],
          head: ['Produk', 'Terjual', 'Penjualan', ...(lihatModal() ? ['Perkiraan untung'] : [])], rows: rows.map(([n, x]) => [n, +x.q.toFixed(3), Math.round(x.v), ...(lihatModal() ? [Math.round(x.v - x.c)] : [])]) };
      }
      case 'Metode Pembayaran': {
        const g = groupBy(list, s => isCash(s.payment) ? 'Tunai' : s.payment, saleGross);
        return { cards: g.slice(0, 4).map(([k, x]) => [k, rupiah(x.v)]), head: ['Metode', 'Transaksi', 'Total', 'Porsi'], rows: g.map(([k, x]) => [k, x.n, x.v, pct(x.v, total)]) };
      }
      case 'Penjualan per Channel': {
        const g = groupBy(list, s => s.channel, saleGross);
        return { cards: g.slice(0, 4).map(([k, x]) => [k, rupiah(x.v)]), head: ['Channel', 'Transaksi', 'Total', 'Porsi'], rows: g.map(([k, x]) => [k, x.n, x.v, pct(x.v, total)]) };
      }
      case 'Untung-Rugi': {
        const { omzet: net, modal, keluar, untung } = labaRugiIn(r, list), tax = sumBy(list, sisaPajak);
        const dapur = (settingsData.dapur || []).filter(x => inRange(x.date, r)).reduce((a, x) => a + (+x.amount || 0), 0);
        return { cards: [['Untung bersih', rupiah(untung)], ['Penjualan bersih', rupiah(net)], ['Modal barang', rupiah(modal)], ['Pengeluaran', rupiah(keluar)]],
          head: ['Pos', 'Jumlah'], rows: [['Penjualan bersih (tanpa pajak, setelah retur)', net], ['Modal barang terjual (HPP)', -modal], ['Laba kotor', net - modal], ['Pengeluaran', -keluar], ['Untung bersih', untung], ['Info: pajak terkumpul (untuk disetor)', tax], ['Info: uang diambil untuk dapur', dapur]] };
      }
      case 'Pengeluaran': {
        const ex = pengeluaranTampil(expensesIn(r)), sum = ex.reduce((a, x) => a + (+x.amount || 0), 0), g = groupBy(ex, x => x.category, x => +x.amount || 0);
        return { cards: [['Total pengeluaran', rupiah(sum)], ...g.slice(0, 3).map(([k, x]) => [k, rupiah(x.v)])], head: ['Tanggal', 'Nama', 'Kategori', 'Nominal'],
          rows: ex.map(x => [dateISO(x.date) || x.date, x.name, x.category, +x.amount || 0]) };
      }
      case 'Pajak & Service': {
        const days = {};
        list.forEach(s => { const d = saleDay(s); days[d] = days[d] || { n: 0, t: 0, sv: 0 }; days[d].n++; days[d].t += sisaPajak(s); days[d].sv += sisaService(s); });
        const tax = list.reduce((a, s) => a + sisaPajak(s), 0), sv = list.reduce((a, s) => a + sisaService(s), 0);
        return { cards: [['Pajak terkumpul', rupiah(tax)], ['Service charge', rupiah(sv)], ['Pajak sekarang', jml(+settingsData.tax || 0) + '%'], ['Service sekarang', jml(+settingsData.service || 0) + '%']],
          head: ['Tanggal', 'Transaksi', 'Pajak', 'Service'], rows: Object.entries(days).sort().reverse().map(([d, x]) => [d, x.n, x.t, x.sv]),
          note: +settingsData.tax || +settingsData.service ? '' : 'Pajak dan service charge sedang 0%. Atur di Pengaturan → Pajak & Service Charge.' };
      }
      case 'Stok Barang': {
        const ps = products.filter(p => p.unit !== 'jasa' && !p.bundle), nilai = ps.reduce((a, p) => a + (+p.stock || 0) * (+p.cost || 0), 0);
        const status = p => (+p.stock || 0) <= 0 ? 'Habis' : (+p.stock || 0) <= (+p.minStock || 0) ? 'Menipis' : 'Aman';
        return { cards: [['Jenis barang', ps.length], ...(lihatModal() ? [['Nilai stok (modal)', rupiah(Math.round(nilai))]] : []), ['Menipis/habis', ps.filter(p => status(p) !== 'Aman').length]],
          head: ['Produk', 'Stok', 'Satuan', ...(lihatModal() ? ['Modal', 'Nilai stok'] : []), 'Status'], rows: ps.map(p => [p.name, +(+p.stock || 0).toFixed(3), p.unit || '', ...(lihatModal() ? [+p.cost || 0, Math.round((+p.stock || 0) * (+p.cost || 0))] : []), status(p)]),
          note: 'Stok tidak mengikuti periode: yang tampil adalah sisa stok saat ini.' };
      }
    }
    return { cards: [], head: [], rows: [] };
  }
  const isMoneyCol = h => /total|penjualan|untung|nominal|pajak|service|modal|nilai|jumlah|komisi/i.test(h);
  window.reportDetail = function (name) {
    if (PRO_RPT.includes(name) && !isPro()) { planUpsell('Pro', name); return; }
    if (!RPT.includes(name) || (name === 'Untung-Rugi' && !lihatModal())) name = RPT[0];
    const r = periodRange(rptPeriod), rep = buildReport(name, r), custom = !PERIODS.includes(rptPeriod), label = periodLabel(rptPeriod);
    content.innerHTML = `${panelTitle(name, 'renderReports()')}
      <div class="periods rpt-periods">${PERIODS.map(p => `<button class="pill ${p === rptPeriod ? 'active' : ''}" data-rp="${p}">${p}</button>`).join('')}<button class="pill ${custom ? 'active' : ''}" id="rp-pick">${custom ? esc(label) : 'Pilih tanggal / bulan'}</button></div>
      <div class="rpt-cards">${rep.cards.map(([k, v]) => `<div class="rpt-card"><small>${esc(k)}</small><b>${esc(typeof v === 'number' ? jml(v) : v)}</b></div>`).join('')}</div>
      ${rep.note ? `<p class="sb-muted">${esc(rep.note)}</p>` : ''}
      <div class="rpt-table-wrap"><table class="rpt-table"><thead><tr>${rep.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rep.rows.map(row => `<tr>${row.map((c, i) => `<td class="${typeof c === 'number' && isMoneyCol(rep.head[i]) ? 'num' : ''}">${typeof c === 'number' && isMoneyCol(rep.head[i]) ? rupiah(c) : esc(typeof c === 'number' ? jml(c) : c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${rep.head.length || 1}">Belum ada data di periode ini.</td></tr>`}</tbody></table></div>
      <button type="button" class="main-action" id="rpt-csv"${custom ? ` title="${r[0]} s/d ${r[1]}"` : ''}>${nekoIcon('download')} Unduh CSV (${rep.rows.length} baris)</button>`;
    content.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { rptPeriod = b.dataset.rp; reportDetail(name); });
    document.getElementById('rp-pick').onclick = () => pickPeriod(name);
    document.getElementById('rpt-csv').onclick = () => {
      const lines = [[`Laporan ${name}`], [`Periode: ${label} (${r[0] === '0000-00-00' ? 'semua' : r[0] + ' s/d ' + r[1]})`], [`Usaha: ${settingsData.profile.brand || '-'}`], [], rep.head, ...rep.rows];
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + lines.map(l => l.map(csvSel).join(';')).join('\n')], { type: 'text/csv' }));
      a.download = `NEKO-POS-${name.replace(/[^a-z0-9]+/gi, '-')}-${localISO(new Date())}.csv`;
      a.click();
    };
  };
  // Halaman Laporan: ringkasan bulan berjalan, daftar laporan, lalu riwayat per bulan (ketuk satu bulan untuk membuka laporannya).
  window.renderReports = function () {
    if (!requirePermission('reports')) return;
    const semua = lihatModal(), bulanIni = new Date().toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }).toUpperCase();
    reportGroups.Dasar = RPT.filter(x => (x !== 'Penjualan Jasa' || feat('jasa')) && (x !== 'Untung-Rugi' || semua));
    Object.assign(reportDescriptions, { 'Produk Terlaris': semua ? 'Barang paling laku dan perkiraan untungnya' : 'Barang paling laku', 'Stok Barang': semua ? 'Sisa stok, nilai stok, dan barang menipis' : 'Sisa stok dan barang menipis', 'Servis & Komisi': semua ? 'Servis per teknisi dan komisinya' : 'Servis per teknisi' });
    const hitung = p => { const r = periodRange(p), list = salesIn(r), { omzet, untung } = labaRugiIn(r, list); return { list, omzet, untung, kotor: rincianOmzet(list, []).kotor }; };
    const warna = n => n >= 0 ? 'green' : 'negative', kini = hitung('Bulan ini'), daftar = reportGroups.Dasar, months = saleMonths().slice(0, 24);
    const row = m => {
      const x = hitung('Bulan:' + m);
      return `<button type="button" class="nk-month" data-month="${m}"><span><b>${monthName(m)}</b><small>${x.list.length} transaksi</small></span><span><b>${rupiah(x.omzet)}</b>${semua ? `<small class="${warna(x.untung)}">untung <span class="rp">${rupiah(x.untung)}</span></small>` : `<small>kotor ${rupiah(x.kotor)}</small>`}</span></button>`;
    };
    content.innerHTML = [`<section class="stock-panel report-snapshot"><small>SNAPSHOT BULAN INI <span style="float:right">${bulanIni}</span></small>`,
      `<div class="periods"><button class="tab" onclick="this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active'));this.classList.add('active')">Ringkas (rb)</button><button class="tab active" onclick="this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('active'));this.classList.add('active')">Detail (.000)</button></div>`,
      `<div class="report-metrics"><div><small>${semua ? 'Penjualan bersih' : 'Omzet bersih'}</small><b>${rupiah(kini.omzet)}</b></div>`,
      `<div><small>${semua ? 'Untung bersih' : 'Omzet kotor'}</small><b${semua ? ` class="${warna(kini.untung)}"` : ''}>${rupiah(semua ? kini.untung : kini.kotor)}</b></div></div></section>`,
      `<div class="periods report-tabs"><button class="pill active" onclick="content.dataset.reportGroup='Dasar';renderReports()">Dasar · ${daftar.length}</button></div>`,
      `<div class="report-list-head"><h3 class="section-label">Laporan Dasar</h3><span>${daftar.length} LAPORAN</span></div>`,
      `<div class="report-list">${daftar.map((x, i) => `<button class="report-row" onclick="reportDetail('${x}')"><span class="report-icon">${['▣', '▥', '▤', '▧', '▱', '◈', '▦'][i % 7]}</span><span><b>${x}</b><small>${reportDescriptions[x] || 'Ringkasan dan analisis ' + x.toLowerCase()}</small></span><strong>›</strong></button>`).join('')}</div>`,
      months.length ? `<h3 class="nk-list-title">Riwayat per bulan</h3><div class="nk-months">${months.map(row).join('')}</div>` : ''].join('');
    content.querySelectorAll('[data-month]').forEach(b => b.onclick = () => { rptPeriod = 'Bulan:' + b.dataset.month; reportDetail(semua ? 'Untung-Rugi' : 'Penjualan'); });
  };
  // ===================== 3.2.0 Bagian 3: operasional tersambung ke kasir =====================
  // Harga eceran hanya satu sumber: p.price. Harga eceran lama di Harga Bertingkat yang berbeda dibuang sekali dan dicatat di riwayat.
  Object.entries(retailPricing || {}).forEach(([name, t]) => {
    if (!t || t.retail === undefined) return;
    const p = products.find(x => x.name === name);
    if (p && +t.retail > 0 && +t.retail !== +p.price) logActivity('Harga eceran disamakan', `${name}: ${rupiah(t.retail)} jadi ${rupiah(p.price)} (harga di Produk)`);
    delete t.retail;
  });
  // Harga dasar per barang: harga bertingkat & promo dari Operasional, lalu grosir dari Atur Harga (Mode Simpel).
  const readLS = (k, def) => { try { return JSON.parse(localStorage.getItem(k) || '') ?? def; } catch (e) { return def; } };
  function basePrice(p, qty) {
    let price = +p.price || 0;
    const tier = (typeof retailPricing === 'object' && retailPricing) ? retailPricing[p.name] : null;
    if (tier && +tier.wholesale > 0 && +tier.minQty > 0 && qty >= +tier.minQty) price = +tier.wholesale;
    else if (p.grosir && feat('grosir') && qty >= p.grosir.min) price = p.grosir.price;
    const today = localISO(new Date());
    const promo = (readLS('neko-promo-rules', []) || []).find(r => r && r.product === p.name && (!r.until || r.until >= today) && +r.discount > 0);
    if (promo) price = Math.round(price * (1 - Math.min(100, +promo.discount) / 100));
    return price;
  }
  // Satuan besar dari Operasional → Satuan & Timbangan, misal 1 dus = 24 pcs.
  const unitRule = p => { const r = (readLS('neko-unit-rules', {}) || {})[p.name]; return r && +r.factor > 1 && r.large ? r : null; };
  function bigBase(line) {
    const m = /^(.*) \(([^()]+)\)$/.exec(line.name || '');
    if (!m) return null;
    const p = products.find(x => x.name === m[1]), r = p && unitRule(p);
    return r && r.large === m[2] ? { p, factor: +r.factor, large: r.large } : null;
  }

  // Ekspor daftar pembelian ke CSV (sebelumnya tombol Ekspor belum tersambung).
  window.exportPurchases = () => {
    const rows = [['No', 'Supplier', 'Tanggal', 'Total'], ...purchases.map(p => [p.id, p.supplier, p.date, +p.total || 0])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(csvSel).join(';')).join('\n')], { type: 'text/csv' }));
    a.download = `NEKO-POS-pembelian-${localISO(new Date())}.csv`;
    a.click();
  };

  // ===================== 3.2.0 Bagian 1: keamanan aplikasi =====================
  // ----- PIN & kode pemulihan di-hash, dan teks dibersihkan, setiap kali data disimpan -----
  const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function recoveryMatches(r, input) {
    const c = cleanCode(input);
    if (!r || !c) return false;
    return r.code ? cleanCode(r.code) === c : secretMatches(c, r.codeHash);
  }
  const plainPin = v => v != null && v !== '' && !isPinHash(String(v));
  // Tanda < > " ` dibuang dan ' diganti ’ supaya nama dari form, impor, atau cadangan tidak bisa menyisipkan kode ke halaman.
  const strip = s => typeof s === 'string' ? s.replace(/[<>"`]/g, '').replace(/'/g, '’') : s;
  window.nekoBersih = strip;
  // Semua teks di dalam daftar dibersihkan, termasuk nomor dan tanggal, karena isinya bisa datang dari file cadangan.
  const bersihDalam = x => { if (x && typeof x === 'object') for (const k in x) { if (typeof x[k] !== 'string') bersihDalam(x[k]); else if (/[<>"`']/.test(x[k])) x[k] = strip(x[k]); } };
  function secureData() {
    const a = settingsData.authPins = settingsData.authPins || {};
    ['Owner', 'Kasir'].forEach(k => { if (plainPin(a[k])) { if (k === 'Owner') window.nekoOwnerPin = String(a[k]); a[k] = hashSecret(a[k]); } });
    (settingsData.employees || []).forEach(e => { if (plainPin(e.pin)) e.pin = hashSecret(e.pin); ['name', 'role', 'phone'].forEach(k => { e[k] = strip(e[k]); }); });
    const r = settingsData.recovery;
    if (r && r.code && r.saved) { r.codeHash = hashSecret(cleanCode(r.code)); delete r.code; }
    const p = settingsData.profile || {};
    ['brand', 'owner', 'businessType', 'address', 'phone', 'email'].forEach(k => { p[k] = strip(p[k]); });
    products.forEach(x => { x.name = strip(x.name); x.category = strip(x.category); x.unit = strip(x.unit); });
    (members || []).forEach(x => { x.name = strip(x.name); x.phone = strip(x.phone); x.type = strip(x.type); });
    [memberTypes, payables, receivables, suppliers, purchases, productions, productionSettings, stockAdjustments, stockTransfers, productRecipes, expenses, expenseDraft, serviceOrders, fashionVariantData,
      openBills, returnsLog, voidLog, cashShifts, activityLog, settingsData.discounts, settingsData.options, settingsData.memberCard, settingsData.servis, settingsData.consignments, settingsData.dapur, settingsData.closings].forEach(bersihDalam);
    // Harus sama dengan tulisan di barang dan jualan, yang tanda petiknya sudah diganti di atas.
    ['categories', 'payments', 'channels', 'branches'].forEach(k => { if (Array.isArray(settingsData[k])) settingsData[k] = settingsData[k].map(strip); });
    sales.forEach(s => { s.buyer = strip(s.buyer); s.member = strip(s.member); s.note = strip(s.note); (s.items || []).forEach(it => { it[0] = strip(it[0]); }); });
    // Resep yang dulu tersimpan tanpa bahan membuat menunya selalu habis: baris kosongnya dibuang.
    productRecipes.forEach(r => { r.items = (r.items || []).filter(it => it && it.name); });
    productRecipes = productRecipes.filter(r => r.items.length);
  }
  const baseSave320 = saveNekoData;
  // Simpan gagal karena memori penuh: pesan "berhasil" di langkah yang sama, sebelum atau sesudah simpan, diganti pesan jujur.
  // Pesan bertanda peringatan (ditolak, salah isi, TIDAK tersimpan) dibiarkan. baseSave300 tidak lewat sini: itu catatan dari server.
  const BELUM = 'Perubahan belum tersimpan karena memori penuh. Jangan tutup aplikasi dan jangan ulangi. Unduh cadangan, lalu hapus beberapa foto barang.';
  let simpanGagal = false, pesanBaik = false;
  // Dua putaran, karena form barang masih memberi pesan lewat setTimeout 0 sesudah simpan.
  const langkahSelesai = f => setTimeout(() => setTimeout(f));
  const baseNotify339 = notify;
  notify = function (message) {
    baseNotify339(message);
    pesanBaik = !toast.classList.contains('warn');
    if (pesanBaik && simpanGagal) { baseNotify339(BELUM); pesanBaik = false; }
    if (pesanBaik) langkahSelesai(() => { pesanBaik = false; });
  };
  saveNekoData = function () {
    try { secureData(); } catch (e) { console.warn('secureData', e); }
    baseSave320.apply(this, arguments);
    simpanGagal = window.nekoSaveFailed && !window.nekoDiganti;
    if (!simpanGagal) return;
    langkahSelesai(() => { simpanGagal = false; });
    if (pesanBaik) notify(BELUM);
  };
  // Jualan dari HP kasir: hanya kolom yang dikenal, teks dibersihkan, angka memang angka.
  // Nomor servisnya (servis) sengaja tidak dibawa: tiap HP punya SV-0001 sendiri, jadi bisa tertukar dengan servis HP ini.
  const cleanSale = s => {
    const o = {}, txt = v => strip(String(v ?? '')).slice(0, 200), num = v => (isFinite(+v) ? +v : 0);
    ['channel', 'date', 'payment', 'branch', 'member', 'buyer', 'note', 'detail', 'extraName', 'cashier', 'shift', 'queue', 'cupName', 'debtorPhone', 'tech'].forEach(k => { if (s[k] != null) o[k] = txt(s[k]); });
    ['timestamp', 'total', 'count', 'discount', 'tax', 'service', 'costTotal', 'subtotal', 'extraAmount', 'paid', 'change'].forEach(k => { if (s[k] != null) o[k] = num(s[k]); });
    o.id = String(s.id).replace(/[^\w-]/g, '').slice(0, 80);
    o.status = s.status === 'Kasbon' ? 'Kasbon' : 'Lunas';
    o.items = (Array.isArray(s.items) ? s.items : []).filter(Array.isArray).map(it => [txt(it[0]), num(it[1]), num(it[2]), txt(it[3])]);
    if (Array.isArray(s.itemCosts)) o.itemCosts = s.itemCosts.map(v => Math.max(0, num(v)));
    if (Array.isArray(s.modalBelum)) o.modalBelum = s.modalBelum.filter(Array.isArray).map(b => [num(b[0]), txt(b[1]), num(b[2])]).filter(b => o.items[b[0]] && b[2] > 0);
    if (s.partKosong === true) o.partKosong = true;
    if (Array.isArray(s.stockMoves)) o.stockMoves = s.stockMoves.filter(Array.isArray).map(m => [txt(m[0]), num(m[1])]); // dibaca cocokkanIsi, lalu diganti applySaleStock
    if (Array.isArray(s.split)) o.split = s.split.filter(Array.isArray).map(x => [txt(x[0]), num(x[1])]);
    if (o.split && Array.isArray(s.dpPays)) {
      o.dpPays = s.dpPays.filter(p => p && typeof p === 'object').map(p => ({ at: num(p.at), amount: num(p.amount), method: txt(p.method) }));
      o.dpCash = o.dpPays.reduce((a, p) => a + (isCash(p.method) ? p.amount : 0), 0);
    }
    return o;
  };
  // Data lama (dan data dari file cadangan yang baru dipulihkan) langsung diamankan saat aplikasi dibuka.
  try {
    sales.forEach(s => ['id', 'date', 'channel', 'payment', 'status', 'branch', 'extraName', 'cashier'].forEach(k => { if (s[k]) s[k] = strip(String(s[k])); }));
    products.forEach(p => ['type', 'sku', 'emoji'].forEach(k => { if (p[k]) p[k] = strip(String(p[k])); }));
    if (settingsData.paired && secretMatches('445566', settingsData.authPins.Kasir)) settingsData.authPins.Kasir = ''; // PIN bawaan yang terlanjur tersimpan di HP kasir
    secureData(); baseSave320(); } catch (e) { console.warn('secureData awal', e); }

  // ----- Modal yang baru diisi sesudah barangnya terjual -----
  // s.modalBelum = [[nomor baris, barang dasar, jumlah]]: bagian jualan yang modalnya belum ada waktu dijual. Terhapus begitu dibetulkan, jadi tidak bisa dua kali.
  const barang = n => products.find(p => p.name === n), bulat6 = q => Math.round(q * 1e6) / 1e6;
  // Barang dasar yang menentukan modal satu baris (eceran, dus, paket, menu resep). Aturannya sama dengan unitCost dan applyHpp.
  function modalParts(name, qty, dalam = 0, sale) {
    const e = ecerBase({ name }), big = bigBase({ name }), p = barang(name), isi = isiPaket(p, sale), lanjut = l => l.flatMap(([n, q]) => modalParts(n, q * qty, dalam + 1, sale));
    if (dalam > 5) return [[name, qty]];
    if (e) return lanjut([[e.name, 1 / e.ecer.isi]]);
    if (big) return lanjut([[big.p.name, big.factor]]);
    if (isi && isi.every(x => barang(x[0]))) return lanjut(isi);
    const r = p && feat('hpp') && productRecipes.find(x => x.product === name && x.items && x.items.length);
    return r ? lanjut(r.items.map(it => [it.name, it.qty])) : [[name, qty]];
  }
  const kosongModal = n => { const p = barang(n); return !!p && belumModal(p); };
  const barisBelum = items => items.flatMap((it, i) => modalParts(it[0], +it[1] || 0).filter(([n, q]) => q > 0 && kosongModal(n)).map(([n, q]) => [i, n, bulat6(q)]));
  // Jualan HP kasir bisa sampai sesudah modalnya diisi pemilik, dan HP versi lama tidak menandainya. modalDiisi = kapan modal barang itu pertama diisi.
  function tandaiKiriman(s) {
    cocokkanIsi(s);
    const n = s.items.length, baris = Array.isArray(s.itemCosts) && s.itemCosts.length === n ? s.itemCosts : n === 1 ? [+s.costTotal || 0] : null;
    const pernah = x => { const p = barang(x); return !!p && (belumModal(p) || !!p.modalDiisi); };
    const bagian = s.items.map(it => modalParts(it[0], +it[1] || 0, 0, s)), tahu = bagian.map(l => sumBy(l.filter(([x]) => !pernah(x)), ([x, q]) => (+barang(x)?.cost || 0) * q));
    // Modal yang tercatat tidak lebih dari modal bagian yang lain = barang ini terjual tanpa modal.
    const kurang = i => baris ? baris[i] <= Math.round(tahu[i]) : (+s.costTotal || 0) <= Math.round(sumBy(tahu, x => x));
    const belum = s.items.flatMap((it, i) => {
      const dari = (s.modalBelum || []).filter(b => b[0] === i);
      return (dari.length ? dari.flatMap(([, x, q]) => modalParts(x, q, 0, s)) : bagian[i].filter(([x]) => kosongModal(x) || (pernah(x) && kurang(i)))).filter(([x, q]) => q > 0 && (!barang(x) || kosongModal(x) || +barang(x).cost > 0)).map(([x, q]) => [i, x, bulat6(q)]);
    });
    delete s.modalBelum;
    if (!belum.length) return;
    if (!baris) s.itemCosts = modalBaris(s, new Map(s.items.map((it, i) => [it[0], Math.max(0, (unitCost(it[0]) || 0) - sumBy(belum.filter(b => b[0] === i), b => (+barang(b[1])?.cost || 0) * b[2]) / (+it[1] || 1))])));
    s.modalBelum = belum;
  }
  // Hitungan kalau modal barang di "harga" (nama → modal satuan) dipakai untuk jualan yang dulu belum ada modalnya. Belum mengubah apa pun.
  // s.modalPakai = [[nomor baris, barang, jumlah, modal]]: yang sudah dibetulkan. Dihitung lagi hanya untuk barang di "ulang", yaitu yang modalnya diubah lagi (salah ketik).
  function rencanaModal(harga, ulang = new Set()) {
    const r = { jual: [], lama: 0, baru: 0, qty: new Map() };
    sales.forEach(s => {
      const lagi = (s.modalPakai || []).filter(b => ulang.has(b[1])), kena = [...(s.modalBelum || []).filter(b => harga.has(b[1])), ...lagi];
      if (!kena.length) return;
      const tambah = s.items.map((it, i) => Math.round(sumBy(kena.filter(b => b[0] === i), b => harga.get(b[1]) * b[2])) - Math.round(sumBy(lagi.filter(b => b[0] === i), b => b[3] * b[2]))), rinci = modalBaris(s).map((c, i) => c + tambah[i]);
      const jadi = { ...s, costTotal: (+s.costTotal || 0) + sumBy(tambah, x => x), ...(s.items.length > 1 ? { itemCosts: rinci } : {}) }, a = barisJual(s), b = barisJual(jadi);
      const baris = [...new Set(kena.map(x => x[0]))], lama = sumBy(baris, i => a[i].v - a[i].c), baru = sumBy(baris, i => b[i].v - b[i].c);
      r.lama += lama; r.baru += baru; r.jual.push({ s, jadi, dulu: s.modalBelum, dulu2: s.modalPakai, sisa: (s.modalBelum || []).filter(x => !harga.has(x[1])), pakai: [...(s.modalPakai || []).filter(x => !ulang.has(x[1])), ...kena.map(([i, n, q]) => [i, n, q, harga.get(n)])], beda: lama !== baru });
      kena.forEach(([i, n, q]) => r.qty.set(n, (r.qty.get(n) || 0) + q * (+s.items[i][1] ? a[i].q / s.items[i][1] : 1)));
    });
    return r;
  }
  function pakaiModal(r) {
    r.jual.forEach(({ s, jadi, dulu, dulu2, sisa, pakai }) => {
      if (s.modalBelum !== dulu || s.modalPakai !== dulu2) return; // sudah dibetulkan
      s.costTotal = jadi.costTotal; if (s.items.length > 1) s.itemCosts = jadi.itemCosts;
      s.modalPakai = pakai;
      if (sisa.length) s.modalBelum = sisa; else delete s.modalBelum;
    });
  }
  const terjualModal = (r, n) => { const u = barang(n)?.unit; return `${jml(round3(r.qty.get(n) || 0))} ${u && u !== 'pcs' ? u + ' ' : ''}${n}`; };
  // siap = modalnya sudah ada, tinggal dipakai. hapus = barangnya sudah tidak ada, jadi modalnya harus diketik.
  function modalSusulan() {
    const nama = new Set(sales.flatMap(s => (s.modalBelum || []).map(b => b[1]))), siap = new Map(), hapus = [];
    nama.forEach(n => { if (!barang(n)) hapus.push(n); else if (!modalParts(n, 1).some(([x]) => kosongModal(x))) siap.set(n, unitCost(n) || 0); });
    return { siap, hapus };
  }
  const servisBelum = () => sales.filter(s => s.device && s.partKosong && s.status !== 'Void');
  // Catatan untuk pemilik, dipakai Beranda dan lonceng: [judul, isi, tombol, aksi].
  function catatanModal() {
    if (!isOwner() || paired()) return [];
    const { siap, hapus } = modalSusulan(), belum = siap.size ? rencanaModal(siap).jual.filter(x => x.beda).length : 0, servis = servisBelum().length;
    return [belum && [`Untung ${belum} jualan belum benar`, 'Barangnya terjual sebelum modalnya diisi', 'Betulkan', 'nekoBetulkanModal()'],
      servis && [`${servis} servis dari HP kasir belum ada modalnya`, 'Untung dan komisinya belum benar sampai modal suku cadangnya diisi', 'Isi', "nekoIsiModal('servis')"],
      hapus.length && [`${hapus.length} barang terjual tanpa modal`, 'Barangnya sudah dihapus atau berganti nama. Isi modalnya supaya untungnya benar', 'Isi', "nekoIsiModal('hapus')"], ...catatanTitipan(), ...catatanTutup(), ...catatanStok()].filter(Boolean);
  }
  window.nekoBetulkanModal = nama => {
    if (!isOwner() || paired() || (!nama && blockWrite())) return;
    const { siap } = modalSusulan();
    if (nama) [...siap.keys()].forEach(n => { if (!nama.includes(n)) siap.delete(n); });
    // Modal yang tadi dipakai untuk jualan lama sekarang diubah lagi: bisa jadi tadi salah ketik.
    const ulang = new Set();
    if (nama) sales.forEach(s => (s.modalPakai || []).forEach(b => { const kini = nama.includes(b[1]) ? unitCost(b[1]) || 0 : b[3]; if (kini !== b[3]) { ulang.add(b[1]); siap.set(b[1], kini); } }));
    if (!siap.size || (nama && document.getElementById('modal').classList.contains('open'))) return;
    const r = rencanaModal(siap, ulang), beres = () => { pakaiModal(r); saveNekoData(); if (activeModule === 'Dashboard') showWorkspace('Dashboard'); };
    if (!r.jual.some(x => x.beda)) { beres(); return; } // modalnya memang 0, atau jualannya sudah dibatalkan atau diretur semua
    const isi = [...siap.keys()].filter(n => r.qty.get(n) > 0), ubah = `dari ${rupiah(Math.round(r.lama))} menjadi ${rupiah(Math.round(r.baru))}`;
    const tanya = isi.length === 1 ? `Pakai modal ${rupiah(siap.get(isi[0]))} ini juga untuk ${terjualModal(r, isi[0])} yang sudah terjual?`
      : `Pakai modalnya juga untuk ${isi.length || siap.size} barang yang sudah terjual?\n${isi.slice(0, 5).map(n => `${terjualModal(r, n)}: modal ${rupiah(siap.get(n))}`).join('\n')}${isi.length > 5 ? `\n…dan ${isi.length - 5} lainnya` : ''}`;
    openThemedModal('Betulkan untung jualan lama?', '<div class="themed-form nk-yakin"><p></p><div class="modal-actions"><button type="button" class="soft-button">Tidak</button><button type="button" class="gradient-button">Ya</button></div></div>');
    const kotak = document.querySelector('#modal-options .nk-yakin'), [tidak, ya] = kotak.querySelectorAll('button');
    kotak.firstChild.textContent = `${tanya}\nUntungnya berubah ${ubah}.`;
    nekoTahanKetuk(); // ketukan kedua pada Simpan tidak boleh langsung menjawab pertanyaannya
    tidak.onclick = () => {
      closeModal();
      if (!ulang.size) { notify('Untung jualan lama belum dibetulkan. Bisa dibetulkan nanti dari Beranda.'); return; }
      // Harga belinya memang berubah: jualan lama tetap, dan tidak ditanyakan lagi.
      sales.forEach(s => { if (s.modalPakai) { s.modalPakai = s.modalPakai.filter(b => !ulang.has(b[1])); if (!s.modalPakai.length) delete s.modalPakai; } });
      saveNekoData(); notify('Untung jualan lama tidak diubah.');
    };
    ya.onclick = () => {
      if (!kotak.isConnected) return;
      closeModal(); kotak.remove();
      logActivity('Betulkan modal jualan', `${isi.slice(0, 5).map(n => `${terjualModal(r, n)} modal ${rupiah(siap.get(n))}`).join(', ')}${isi.length > 5 ? ` dan ${isi.length - 5} lainnya` : ''} · untung ${ubah}`);
      beres(); notify('Untung jualan lama sudah dibetulkan.');
    };
  };
  window.nekoIsiModal = jenis => {
    if (!isOwner() || paired()) return;
    const hapus = modalSusulan().hapus, semua = rencanaModal(new Map(hapus.map(n => [n, 0])));
    const baris = jenis === 'servis' ? servisBelum().map(s => ({ s, nama: `${s.items[0]?.[0] || 'Servis'}`, ket: `${s.date} · ${s.device} · biaya ${rupiah(s.total)}`, label: 'Modal suku cadang' }))
      : hapus.map(n => ({ n, nama: n, ket: `${terjualModal(semua, n)} terjual`, label: 'Modal per satuan' }));
    if (!baris.length) return;
    openThemedModal('Isi modal', `<form class="themed-form" id="mi-form"><p class="sb-muted">Yang belum tahu modalnya boleh dikosongkan. Isi 0 kalau memang tanpa modal.</p>${baris.map((b, i) => `<label>${esc(b.nama)}<small>${esc(b.ket)}</small><input name="item${i}" type="number" min="0" inputmode="numeric" placeholder="${b.label}"></label>`).join('')}<div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    const f = document.getElementById('mi-form');
    f.onsubmit = e => {
      e.preventDefault();
      if (blockWrite()) return;
      const isi = baris.map((b, i) => ({ ...b, v: f.elements['item' + i].value })).filter(b => b.v !== '').map(b => ({ ...b, v: Math.round(+b.v) }));
      if (!isi.length) { notify('Isi modalnya dulu.'); return; }
      if (isi.some(b => !(b.v >= 0 && b.v <= 1e9))) { notify('Modalnya tidak masuk akal. Periksa lagi angkanya.'); return; }
      if (!yakin(f, `Simpan modal ini?\n${isi.map(b => `${b.nama}: ${rupiah(b.v)}`).join('\n')}`)) return;
      isi.forEach(b => {
        if (b.s) { if (!b.s.partKosong) return; b.s.costTotal = b.v; delete b.s.partKosong; }
        else pakaiModal(rencanaModal(new Map([[b.n, b.v]])));
        logActivity('Betulkan modal jualan', `${b.nama}${b.s ? ` (${b.s.id})` : ''} · modal ${rupiah(b.v)}`);
      });
      saveNekoData(); closeModal(); notify('Modal disimpan.');
      if (activeModule === 'Dashboard') showWorkspace('Dashboard');
    };
  };
  // Semua jalan mengisi modal (form, impor, resep, produksi, titipan) berakhir di sini, jadi pertanyaannya cukup satu tempat.
  const modalTadi = new WeakMap();
  const modalBerubah = () => products.filter(p => { const kini = belumModal(p) ? null : +p.cost || 0, ada = modalTadi.has(p), tadi = modalTadi.get(p); modalTadi.set(p, kini); if (ada && tadi === null && kini !== null) p.modalDiisi = Date.now(); return ada && kini !== null && kini !== tadi; }).map(p => p.name);
  modalBerubah();
  const baseSave7 = saveNekoData;
  saveNekoData = function () {
    const nama = modalBerubah();
    baseSave7.apply(this, arguments);
    if (nama.length && isOwner() && sales.some(s => s.modalBelum || s.modalPakai)) langkahSelesai(() => nekoBetulkanModal(nama));
  };

  // ----- Kunci otomatis: setelah 6 jam tidak dipakai, harus masuk lagi dengan PIN -----
  const LOCK_MS = 6 * 3600000, ACTIVE_KEY = 'neko-last-active';
  let lastTouch = 0;
  const touch = () => { lastTouch = Date.now(); tulisLS(ACTIVE_KEY, String(lastTouch)); };
  ['click', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { if (Date.now() - lastTouch > 60000) touch(); }, true));
  function checkLock() {
    const last = +localStorage.getItem(ACTIVE_KEY) || 0;
    if (last && settingsData.account && localStorage.getItem(ROLE_SESSION_KEY) && Date.now() - last > LOCK_MS) {
      activeSession = { name: '', role: '' };
      localStorage.removeItem(ROLE_SESSION_KEY);
      closeModal();
      go('login');
      notify('Aplikasi terkunci karena lama tidak dipakai. Masukkan PIN lagi.');
    }
    touch();
  }
  // Pegawai yang dinonaktifkan langsung kembali ke layar masuk. Jualan yang tersimpan dan isi keranjang tidak disentuh.
  function kunciNonaktif() {
    const { name, role } = activeSession || {}, utama = ['Kasir', 'Kasir Utama'].includes(name) && settingsData.authPins?.Kasir;
    if (!name || role === 'Owner' || utama || !(settingsData.employees || []).some(e => e.name === name && e.role === role && e.active === false)) return false;
    logoutNow();
    notify('Akun pegawai ini sudah dinonaktifkan pemilik. Masuk dengan akun lain, isi keranjang masih ada.');
    return true;
  }
  ['click', 'submit'].forEach(ev => document.addEventListener(ev, e => { if (kunciNonaktif() || (belumMasuk() && (e.target.closest?.('#workspace') || (e.target.closest?.('#modal-options') && !JENDELA_MASUK.includes(document.getElementById('modal-title').textContent))))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkLock(); kunciNonaktif(); } });
  checkLock(); kunciNonaktif();
  // Cadangan yang dipulihkan harus berbentuk data NEKO POS: daftar memang daftar, angka memang angka.
  // Teks di dalamnya dibersihkan dan PIN di-hash oleh secureData() saat aplikasi dibuka ulang.
  window.validBackupData = d => {
    if (!d || typeof d !== 'object' || !d.settingsData || typeof d.settingsData !== 'object' || Array.isArray(d.settingsData)) return false;
    const lists = ['products', 'sales', 'expenses', 'receivables', 'members', 'purchases', 'openBills'];
    if (!Array.isArray(d.products) || lists.some(k => d[k] != null && !Array.isArray(d[k]))) return false;
    if (d.products.some(p => !p || typeof p.name !== 'string' || !isFinite(+p.price || 0) || !isFinite(+p.stock || 0))) return false;
    if ((d.sales || []).some(s => !s || !Array.isArray(s.items || []) || !isFinite(+s.total || 0))) return false;
    return true;
  };
  // ===================== 3.3.0 tahap 1: tombol kembali, profil, tutorial, form simpan, barcode =====================
  // ----- Tombol kembali: riwayat halaman, supaya "Buka" dari Atur Fitur kembali ke Atur Fitur -----
  const navModules = () => isSimple() ? groups().flatMap(g => g[2]) : ['Dashboard'];
  const history330 = [];
  let goingBack = false;
  function catatRiwayat(from, name) {
    if (activeModule !== name) return; // ditolak (hak akses)
    if (navModules().includes(name)) history330.length = 0;
    else if (!goingBack && from && from !== name) history330.push(from);
    goingBack = false;
    addBackBar();
  }
  function addBackBar() {
    if (navModules().includes(activeModule) || content.querySelector('.nk-backbar')) return;
    const has = [...content.querySelectorAll('.pos-back, .back-square, .nk-back, button')].some(b => b.matches('.pos-back, .back-square, .nk-back') || /^\s*[←‹]/.test(b.textContent));
    if (has) return;
    content.insertAdjacentHTML('afterbegin', `<div class="nk-backbar"><button type="button" class="nk-back" aria-label="Kembali">${nekoIcon('back')}<span>Kembali</span></button></div>`);
    content.querySelector('.nk-back').onclick = () => window.nekoHistoryBack();
  }
  // Tab Operasional dll. menggambar ulang isi tanpa lewat showWorkspace: pasang lagi tombol Kembali.
  new MutationObserver(addBackBar).observe(content, { childList: true });
  window.nekoHistoryBack = () => {
    if (navModules().includes(activeModule) && !history330.length) return false;
    const to = history330.pop() || 'Dashboard';
    goingBack = true;
    showWorkspace(to);
    return true;
  };

  // app.js memasang tombol inisial ke openProfile versi lama; arahkan ke versi terbaru (yang sudah dibungkus).
  { const po = document.getElementById('profile-open'); if (po) po.onclick = () => openProfile(); }

  // ----- Informasi aplikasi: ikon garis, tanpa "Pasang NEKO POS" -----
  document.querySelectorAll('[data-ico]').forEach(e => { e.outerHTML = nekoIcon(e.dataset.ico); });

  // ----- Profil: nomor HP, nama usaha, paket; kode pemulihan & langganan hanya untuk Owner -----
  const baseProfile330 = openProfile;
  openProfile = function () {
    baseProfile330.apply(this, arguments);
    const p = settingsData.profile, acc = settingsData.account, plan = window.nekoPlanInfo ? window.nekoPlanInfo() : null;
    const phone = acc?.phone ? String(acc.phone).replace(/^62/, '0').replace(/(\d{4})(\d{4})(\d+)/, '$1-$2-$3') : 'Belum ada akun';
    const rows = [
      ['user', 'Pengguna', currentUserName()],
      ['users', 'Peran', currentRole() || '–'],
      ['store', 'Nama usaha', p.brand || p.company || 'Belum diatur'],
      ['card', 'Nomor HP', phone],
      ['building', 'Jenis usaha', p.businessType || 'Belum diatur'],
      ['gift', 'Paket', plan ? plan.label : (acc ? 'Masa coba' : 'Coba dulu')],
    ];
    const quota = plan && plan.quota ? `<div class="profile-info-row"><i>${nekoIcon('chart')}</i><span><b>Transaksi bulan ini:</b><small>${plan.used.toLocaleString('id-ID')} / ${plan.quota.toLocaleString('id-ID')}</small></span></div><div class="profile-quota"><i style="width:${Math.min(100, plan.used / plan.quota * 100)}%"></i></div>` : '';
    document.getElementById('profile-info').innerHTML = rows.map(([ic, label, value]) => `<div class="profile-info-row"><i>${nekoIcon(ic)}</i><span><b>${label}:</b><small>${esc(value)}</small></span></div>`).join('') + quota;
    const owner = isOwner() && !!acc;
    const rec = document.getElementById('recovery-open');
    if (rec) rec.hidden = !owner;
    let sub = document.getElementById('plan-open');
    if (!sub && rec) { rec.insertAdjacentHTML('beforebegin', `<button class="recovery-open plan-open" id="plan-open" type="button">${nekoIcon('gift')}<span>Langganan / Paket</span></button>`); sub = document.getElementById('plan-open'); sub.onclick = () => { closeProfile(); openLangganan(); }; }
    if (sub) { sub.hidden = !owner; sub.querySelector('span').textContent = plan ? `Paket: ${plan.label}` : 'Langganan / Paket'; }
  };

  // ----- Tutorial ditulis ulang -----
  const TUTORIAL = [
    ['Beranda', 'Ringkasan usaha hari ini: omzet, untung, jumlah transaksi, dan pengingat penting seperti stok menipis atau kasbon yang belum dibayar.'],
    ['Jual', 'Ketuk barang untuk memasukkannya ke keranjang, atur jumlah, lalu pilih cara bayar. Struk bisa dicetak atau dikirim lewat WhatsApp.'],
    ['Barang', 'Tambah barang beserta harga jual, modal, stok, dan satuan. Barang banyak bisa diimpor sekaligus dari file Excel/CSV.'],
    ['Stok & belanja', 'Catat belanja ke grosir supaya stok bertambah otomatis, dan lakukan hitung stok untuk mencocokkan jumlah di rak.'],
    ['Catatan', 'Riwayat penjualan, kasbon, dan uang keluar. Ketuk satu catatan untuk melihat detail, mengubah data, atau mencetak ulang struk.'],
    ['Laporan', 'Pilih jenis laporan dan periodenya (hari, bulan, atau tanggal tertentu), lalu unduh sebagai file CSV bila perlu.'],
    ['Atur Fitur', 'Nyalakan hanya fitur yang dibutuhkan usahamu, misalnya kasbon, harga grosir, barcode, atau pegawai. Menu menyesuaikan otomatis.'],
    ['Keamanan & data', 'Setiap pengguna masuk dengan PIN. Simpan kode pemulihan PIN dan aktifkan cadangan online agar data aman bila HP hilang atau rusak.'],
  ];
  document.getElementById('profile-help').onclick = () => { closeProfile(); openThemedModal('Panduan Penggunaan NEKO POS', `<div class="themed-form tutorial-list">${TUTORIAL.map(([t, d], i) => `<div><b>${i + 1}. ${t}</b><p>${d}</p></div>`).join('')}<p class="sb-muted">Butuh bantuan? Buka Atur Fitur → Laporkan masalah, atau hubungi admin lewat WhatsApp.</p></div>`); };

  // ----- Form pengaturan: tombol Simpan tegas, tersimpan permanen, ada konfirmasi -----
  [['addOption', 'Opsi disimpan.'], ['addSettingItem', 'Tersimpan.'], ['addDiscount', 'Promo disimpan.']].forEach(([fn, msg]) => {
    const base = window[fn];
    if (typeof base !== 'function') return;
    window[fn] = function () { const before = JSON.stringify(settingsData); base.apply(this, arguments); if (JSON.stringify(settingsData) !== before) { saveNekoData(); notify(msg); } else if (fn !== 'addSettingItem' || !document.getElementById('setting-new')?.value.trim()) { const v = fn === 'addDiscount' && document.getElementById('discount-name').value.trim() && document.getElementById('discount-value'); notify(v && (v.value || v.validity.badInput) ? 'Diskon harus dari 1 sampai 100 persen.' : 'Isi dulu kolomnya.'); } };
  });
  addOption = window.addOption; addSettingItem = window.addSettingItem; addDiscount = window.addDiscount;
  window.deleteOption = i => { const o = settingsData.options[i]; if (!o || !confirm(`Hapus opsi "${o.name}"?`)) return; settingsData.options.splice(i, 1); saveNekoData(); settingsDetail('Template Opsi'); notify('Opsi dihapus.'); };
  const baseSettingsDetail330 = settingsDetail;
  settingsDetail = function (name) {
    baseSettingsDetail330.apply(this, arguments);
    content.querySelectorAll('.stock-add-product').forEach(b => { if (/^Simpan/.test(b.textContent.trim())) b.classList.add('nk-save'); });
    if (name === 'Template Opsi') {
      const rows = [...content.querySelectorAll('.detail-line')];
      rows.forEach((r, i) => r.insertAdjacentHTML('beforeend', `<button type="button" class="sb-chip del" onclick="deleteOption(${i})">Hapus</button>`));
      if (rows.length) rows[0].insertAdjacentHTML('beforebegin', '<h3 class="nk-list-title">Opsi tersimpan</h3>');
    }
  };

  // ----- Barcode: ubah, hapus, cari; juga di form barang -----
  window.filterBarcodeRows = q => { q = String(q || '').toLowerCase().trim(); document.querySelectorAll('.barcode-row').forEach(r => { r.hidden = !!q && !r.dataset.q.includes(q); }); };
  window.editBarcode = i => {
    const p = products[i];
    if (!p) return;
    const now = barcodeRegistry[p.name] || p.sku || '';
    const code = prompt(`Kode barcode untuk ${p.name}:`, now);
    if (code === null) return;
    const c = code.trim();
    if (!c) return window.deleteBarcode(i);
    if (products.some(x => x !== p && (barcodeRegistry[x.name] === c || x.sku === c))) { notify('Kode barcode sudah dipakai barang lain.'); return; }
    barcodeRegistry[p.name] = c; if (p.sku) p.sku = c;
    saveNekoData(); renderOperations(); notify('Barcode diperbarui.');
  };
  window.deleteBarcode = i => {
    const p = products[i];
    if (!p || !confirm(`Hapus barcode ${p.name}?`)) return;
    delete barcodeRegistry[p.name]; p.sku = '';
    saveNekoData(); renderOperations(); notify('Barcode dihapus.');
  };
  // Form barang = form dasar di app.js + barcode dan scan, jenis Jasa, dan foto dari kamera.
  const baseAddProduct = addProduct;
  addProduct = function (editIndex) {
    if (blockWrite()) return;
    const old = Number.isInteger(editIndex) ? products[editIndex] : null;
    if (!Number.isInteger(editIndex) && planNow().tier === 'Pemula' && products.length >= PEMULA_ITEMS) { planUpsell('Basic', `Lebih dari ${PEMULA_ITEMS} barang`); return; }
    const cari = () => document.getElementById('new-product-form'), sisa = cari();
    baseAddProduct(editIndex);
    const form = cari();
    if (!form || form === sisa) return; // ditolak (hak akses): form lama yang tersembunyi tidak disentuh
    // Simpan ditolak (nama dobel, angka salah): jangan menyentuh barang lain yang bernama sama.
    const had = new Set(products), tersimpan = () => { const p = products.find(x => x.name === strip(String(form.elements.name.value || '')).trim()); return p && (old ? p === old : !had.has(p)) ? p : null; };
    formBarcode(form, old, tersimpan);
    if (feat('jasa') || isJasa(old)) formJasa(form, old, tersimpan);
    formPaket(form, old);
    formKamera();
  };
  // Jenis Paket: isi, modal, dan stoknya diatur di sini. form.nekoPaket dipanggil saat Simpan: kolom tambahannya, atau null kalau ditolak.
  function formPaket(form, old) {
    const { type: sel, price, cost, stock, unit } = form.elements, label = el => el?.closest('label'), berisi = Array.isArray(old?.bundle), kosong = !berisi && old?.type === 'Paket', kunci = featureLock('varian');
    const isi = berisi ? old.bundle.map(([n, q]) => ({ n, q, lalu: q })) : [], boleh = p => !!p && p !== old && p.type !== 'Paket' && !Array.isArray(p.bundle) && !isJasa(p);
    const ajak = () => planUpsell('Pro', FEATURES.find(f => f[0] === 'varian')[1]);
    if (berisi) sel.value = 'Paket';
    label(sel).insertAdjacentHTML('afterend', `<div class="nk-isi" hidden><b>Isi paket</b><div class="nk-isi-baris"></div><p class="nk-isi-ket"></p><button type="button" class="nk-isi-tambah">${nekoIcon('plus')} Tambah barang</button>
      <div class="nk-isi-cari" hidden><input type="search" placeholder="Cari barang" aria-label="Cari barang untuk isi paket" autocomplete="off"><div></div></div></div>`);
    const kotak = label(sel).nextElementSibling, baris = kotak.querySelector('.nk-isi-baris'), ket = kotak.querySelector('.nk-isi-ket'), tambah = kotak.querySelector('.nk-isi-tambah'), cari = kotak.querySelector('.nk-isi-cari'), kataCari = cari.firstElementChild, hasil = cari.lastElementChild;
    label(stock).insertAdjacentHTML('afterend', '<label class="nk-cukup" hidden>Stok<output></output></label>');
    const cukup = label(stock).nextElementSibling;
    [price, cost, cukup.firstElementChild].forEach(el => label(el)?.insertAdjacentHTML('beforeend', '<small class="field-help nk-ket" hidden></small>'));
    const tulis = (el, teks) => { const k = label(el)?.querySelector('.nk-ket'); if (k) { k.textContent = teks; k.hidden = !teks; } };
    let hargaKetik = !!old, simpanStok = null, simpanModal = null, jenisLalu = sel.value;
    price.addEventListener('input', () => { hargaKetik = !!old || price.value !== ''; }); // dikosongkan lagi = belum diketik
    const data = () => isi.map(x => [x.n, x.q]);
    // Angka yang mengikuti isinya: harga satuan, modal, stok.
    function hitung() {
      const paket = sel.value === 'Paket', ada = paket && isi.length > 0, otomatis = paket && (ada || !kosong), satuan = Math.round(isi.reduce((a, x) => a + (+barang(x.n)?.price || 0) * x.q, 0));
      if (ada && !hargaKetik) price.value = satuan;
      tulis(price, ada ? `Kalau dibeli satu-satu ${rupiah(satuan)}. Harga paketnya boleh diubah.` : '');
      if (cost) {
        if (otomatis) {
          if (simpanModal === null) simpanModal = cost.value;
          const m = bundleCost({ bundle: data() }), belum = isi.filter(x => barang(x.n) && belumModal(barang(x.n))).map(x => x.n);
          cost.value = Math.round(m ?? old?.cost ?? 0);
          tulis(cost, belum.length ? `Otomatis dari isi paket. Modal ${belum.join(', ')} belum diisi.` : 'Otomatis dari isi paket.');
        } else if (simpanModal !== null) { cost.value = simpanModal; simpanModal = null; tulis(cost, ''); }
        cost.readOnly = otomatis;
      }
      label(stock).hidden = otomatis; cukup.hidden = !otomatis;
      if (otomatis) {
        if (simpanStok === null) simpanStok = berisi ? '' : stock.value;
        stock.value = JASA_STOCK;
        const c = cukupPaket(data());
        cukup.firstElementChild.textContent = ada ? `Cukup untuk ${jml(c.n)} paket` : 'Tambah isinya dulu';
        tulis(cukup.firstElementChild, c.nama ? `Otomatis. Yang paling sedikit: ${c.nama}.` : 'Otomatis dari isi paket.');
      } else if (simpanStok !== null && sel.value !== 'Jasa') { stock.value = simpanStok; simpanStok = null; }
      ket.textContent = !paket ? '' : kunci ? 'Mengubah isi paket ada di paket Pro.' : kosong && !ada ? 'Paket ini belum ada isinya, jadi stok barang isinya belum ikut berkurang waktu terjual. Tambah isinya di sini.' : ada ? '' : 'Pilih barang yang dijual dalam paket ini.';
      ket.hidden = !ket.textContent;
    }
    function gambar() {
      kotak.hidden = sel.value !== 'Paket';
      baris.innerHTML = isi.map((x, i) => { const p = barang(x.n), oke = boleh(p); return `<div class="nk-isi-item${oke ? '' : ' salah'}"><p>${esc(x.n)}<small>${oke ? `${rupiah(p.price)} · stok ${jml(stokTampil(p))}` : p ? 'Tidak bisa jadi isi paket. Buang dulu.' : 'Sudah dihapus dari daftar barang. Buang dulu.'}</small></p>${kunci ? `<b>${jml(x.q)}</b>` : !oke ? `<button type="button" class="nk-isi-buang" data-i="${i}">Buang</button>` : `<div class="nk-isi-qty"><button type="button" data-i="${i}" data-ubah="-1" aria-label="Kurangi ${esc(x.n)}">−</button><input type="number" step="any" min="0" value="${x.q}" data-i="${i}" aria-label="Jumlah ${esc(x.n)}"><button type="button" data-i="${i}" data-ubah="1" aria-label="Tambah ${esc(x.n)}">+</button></div>`}</div>`; }).join('');
      hitung();
    }
    const daftar = () => {
      const q = kataCari.value.trim().toLowerCase(), cocok = products.filter(p => boleh(p) && p.name.toLowerCase().includes(q));
      hasil.innerHTML = cocok.slice(0, 50).map(p => `<button type="button" data-p="${products.indexOf(p)}">${esc(p.name)}<small>${rupiah(p.price)} · stok ${jml(stokTampil(p))}</small></button>`).join('') + (cocok.length > 50 ? '<p>Ketik namanya untuk melihat yang lain.</p>' : '') || '<p>Barang tidak ditemukan.</p>';
    };
    baris.onclick = e => {
      const b = e.target.closest('button'), x = b && isi[b.dataset.i];
      if (!x) return;
      x.q = b.dataset.ubah ? round3(x.q + +b.dataset.ubah) : 0;
      if (x.q > 0) x.lalu = x.q; else isi.splice(b.dataset.i, 1);
      gambar();
    };
    baris.oninput = e => { const x = isi[e.target.dataset.i]; if (!x) return; x.q = round3(Math.max(0, +e.target.value || 0)); if (x.q) x.lalu = x.q; hitung(); };
    baris.addEventListener('change', e => { const i = e.target.dataset.i, x = isi[i]; if (!x) return; if (e.target.value === '') x.q = x.lalu; else if (!x.q) isi.splice(i, 1); gambar(); });
    tambah.onclick = () => { if (kunci) { ajak(); return; } cari.hidden = !cari.hidden; if (!cari.hidden) { kataCari.value = ''; daftar(); kataCari.focus(); } };
    kataCari.oninput = daftar;
    kataCari.onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); }; // Enter di pencarian tidak menyimpan form
    hasil.onclick = e => {
      const p = products[e.target.closest('button')?.dataset.p], x = p && isi.find(y => y.n === p.name);
      if (!p) return;
      if (x) x.q = x.lalu = round3(x.q + 1); else isi.push({ n: p.name, q: 1, lalu: 1 });
      cari.hidden = true; gambar();
    };
    sel.addEventListener('change', () => {
      if (sel.value === 'Paket' && kunci && !berisi && !kosong) { sel.value = jenisLalu; ajak(); return; }
      jenisLalu = sel.value;
      if (!old && sel.value === 'Paket' && unit.value === 'pcs') unit.value = 'paket'; else if (!old && sel.value !== 'Paket' && unit.value === 'paket') unit.value = 'pcs';
      gambar();
    });
    gambar();
    // Isi yang lama berlaku sampai sekarang, atau sampai jualan terakhirnya kalau waktu itu jam HP sedang maju. Jualan berikutnya mencatat isinya sendiri (catatIsi).
    const sampai = () => Math.max(Date.now(), ...(old.isiLama || []).map(x => x[0]), ...sales.filter(s => s.items.some(it => it[0] === old.name)).map(s => (+s.timestamp || 0) + 1));
    form.nekoPaket = () => {
      const tolak = teks => { notify(teks); return null; }, lama = isiBaru => ({ isiLama: [...(old.isiLama || []), [sampai(), berisi ? old.bundle : null]], bundle: isiBaru });
      if (sel.value !== 'Paket') return berisi ? lama(undefined) : {};
      if (kunci) { if (berisi) return { stock: JASA_STOCK, cost: old.cost }; if (kosong) return {}; ajak(); return null; }
      if (!isi.length) return kosong ? {} : tolak('Isi paketnya belum ada. Tambah minimal satu barang.');
      const buang = isi.find(x => !boleh(barang(x.n))), nol = isi.find(x => !(x.q > 0)), nama = strip(form.elements.name.value.trim());
      if (buang) return tolak(`${buang.n} tidak bisa jadi isi paket. Buang dulu.`);
      if (nol) return tolak(`Isi dulu jumlah ${nol.n}.`);
      const pemakai = old && products.find(p => p !== old && Array.isArray(p.bundle) && p.bundle.some(x => x[0] === old.name));
      if (pemakai) return tolak(`${old.name} jadi isi ${pemakai.name}, jadi tidak bisa dijadikan paket.`);
      if (productRecipes.some(r => (r.product === old?.name || r.product === nama) && r.items?.length)) return tolak(`${old?.name || nama} punya resep, jadi tidak bisa diberi isi paket. Pakai nama lain.`);
      const bundle = data(), isiTetap = { type: 'Paket', cost: bundleCost({ bundle }), stock: JASA_STOCK, minStock: 0, modalKosong: undefined, dihitung: old?.dihitung };
      if (berisi && JSON.stringify(bundle) === JSON.stringify(old.bundle)) return isiTetap;
      if (old && !berisi && !confirm(`Stok ${old.name} sendiri (${jml(old.stock)}) tidak dipakai lagi. Mulai sekarang stoknya dihitung dari barang isinya. Lanjut?`)) return null;
      return { ...isiTetap, ...(old ? lama(bundle) : { bundle }) };
    };
  }
  function formBarcode(form, old, tersimpan) {
    const code = old ? (barcodeRegistry[old.name] || old.sku || '') : '';
    form.querySelector('.modal-actions').insertAdjacentHTML('beforebegin', `<label>Barcode (opsional)<input name="barcode" inputmode="numeric" autocomplete="off" placeholder="Ketik atau scan kode di kemasan" value="${esc(code)}"><button type="button" class="soft-button nk-scan-btn">${nekoIcon('barcode')}<span>Scan pakai kamera</span></button></label>`);
    const input = form.barcode, btn = input.nextElementSibling;
    btn.onclick = async () => { btn.hidden = true; const hasil = await scanOnce('Scan barcode barang', btn); btn.hidden = false; if (hasil) input.value = hasil; };
    form.addEventListener('submit', () => setTimeout(() => {
      const p = tersimpan(), c = strip(String(input.value || '')).trim();
      if (!p) return;
      if (c && products.some(x => x !== p && (barcodeRegistry[x.name] === c || x.sku === c))) { notify('Barang tersimpan, tapi barcode sudah dipakai barang lain.'); return; }
      if (c) barcodeRegistry[p.name] = c; else { delete barcodeRegistry[p.name]; p.sku = ''; }
      saveNekoData();
    }, 0));
  }
  function formJasa(form, old, tersimpan) {
    const sel = form.querySelector('select[name=type]'), stockRow = form.querySelector('input[name=stock]').closest('.form-two');
    sel.insertAdjacentHTML('beforeend', `<option value="Jasa" ${isJasa(old) ? 'selected' : ''}>Jasa (tanpa stok)</option>`);
    const sync = () => { const j = sel.value === 'Jasa'; stockRow.hidden = j; if (j) { form.stock.value = JASA_STOCK; form.unit.value = 'jasa'; } else if (form.unit.value === 'jasa') form.unit.value = 'pcs'; };
    sel.addEventListener('change', sync); sync();
    form.addEventListener('submit', () => setTimeout(() => {
      const p = sel.value === 'Jasa' && tersimpan();
      if (p) { p.type = 'Produk Jadi'; p.unit = 'jasa'; p.stock = JASA_STOCK; p.minStock = 0; saveNekoData(); }
    }, 0), true);
  }
  function formKamera() {
    const input = document.getElementById('new-product-image'), preview = document.getElementById('new-product-preview');
    if (!input || !preview || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    input.closest('label').insertAdjacentHTML('afterend', `<div class="nk-snap"><button type="button" class="soft-button" id="nk-snap-open">Ambil foto pakai kamera</button>
      <video id="nk-snap-video" playsinline muted hidden style="width:100%;border-radius:14px;background:#000"></video>
      <button type="button" class="gradient-button" id="nk-snap-take" hidden>Jepret</button></div>`);
    const open = document.getElementById('nk-snap-open'), video = document.getElementById('nk-snap-video'), take = document.getElementById('nk-snap-take');
    let stream = null;
    const stop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.hidden = take.hidden = true; open.hidden = false; };
    // Form ditutup dengan cara apa pun: kamera ikut mati. closeModal hanya menyembunyikan form, isinya masih ada.
    const tutup = () => !document.body.contains(video) || !document.getElementById('modal').classList.contains('open');
    const watch = setInterval(() => { if (tutup()) { stop(); clearInterval(watch); } }, 500);
    open.onclick = async () => {
      open.hidden = true; // ketukan kedua tidak menyalakan kamera lagi
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        if (tutup()) { stop(); return; }
        video.srcObject = stream; video.hidden = take.hidden = false;
        await video.play();
      } catch (err) { stop(); notify('Kamera tidak bisa dibuka. Izinkan kamera untuk NEKO POS, atau pilih foto dari galeri.'); }
    };
    take.onclick = () => {
      if (!video.videoWidth) return;
      const scale = Math.min(1, 600 / Math.max(video.videoWidth, video.videoHeight)), c = document.createElement('canvas');
      c.width = Math.round(video.videoWidth * scale); c.height = Math.round(video.videoHeight * scale);
      c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
      preview.src = c.toDataURL('image/jpeg', 0.82);
      stop();
    };
  }
  // ===================== 3.3.0 tahap 3: paket langganan =====================
  // Paket dibaca dari server (diatur admin). Riset = gratis 30 hari dengan fitur Basic, Demo = semua fitur (Pro).
  // Paket habis = mode lihat saja: catatan, laporan, unduh CSV, dan cadangan tetap bisa; jualan dan ubah data tidak.
  const PLAN_PRICE = { Pemula: [10000, 99000], Basic: [19000, 190000], Pro: [39000, 390000] };
  const PEMULA_TRX = 500, PEMULA_ITEMS = 100, BASIC_STAFF = 1;
  const FEATURE_TIER = {
    kasbon: 'Pemula', hitung: 'Pemula', busuk: 'Pemula', bon: 'Pemula', malam: 'Pemula', opsi: 'Pemula', closing: 'Pemula',
    grosir: 'Basic', ecer: 'Basic', timbang: 'Basic', promo: 'Basic', jasa: 'Basic', barcode: 'Basic', expiry: 'Basic', consign: 'Basic',
    report: 'Basic', retur: 'Basic', supplier: 'Basic', hpp: 'Basic', ojol: 'Basic', staff: 'Basic',
    servis: 'Pro', varian: 'Pro', shift: 'Pro', target: 'Pro', cabang: 'Pro',
  };
  const PLAN_DETAIL = {
    Pemula: ['Jualan & struk (cetak / WA)', `Sampai ${PEMULA_TRX} transaksi per bulan`, `Sampai ${PEMULA_ITEMS} barang`, 'Kasbon & tagih lewat WA', 'Catat uang keluar', 'Laporan harian & bulanan', 'Cadangan online', '1 HP'],
    Basic: ['Semua fitur Pemula', 'Transaksi & barang tanpa batas', 'Harga grosir, eceran, timbangan', 'Diskon, promo & member', 'Jual jasa (pulsa, servis kecil)', 'Barcode & scan kamera', 'Pengingat kedaluwarsa', 'Belanja ke grosir, supplier & retur', '8 jenis laporan + unduh CSV', '1 akun kasir · 2 HP'],
    Pro: ['Semua fitur Basic', 'Servis & tanda terima (status, DP, garansi)', 'Varian & paket barang', 'Bayar 2 metode, harga per channel', 'Pegawai tanpa batas + hak akses', 'Shift kasir & selisih kas', 'Laporan per pegawai & riwayat aktivitas', 'Target penjualan & cabang', '4 HP'],
  };
  const tierRank = t => ['Pemula', 'Basic', 'Pro'].indexOf(t);

  // ID perangkat: Android ID dari aplikasi (di-hash), atau acak untuk browser. Dipakai server: satu HP sekali masa coba.
  let deviceId330 = localStorage.getItem('neko-device') || '';
  window.nekoDeviceId = () => deviceId330;
  (async () => {
    try {
      const h = window.flutter_inappwebview;
      const raw = h && h.callHandler ? await h.callHandler('deviceId') : null;
      if (raw) deviceId330 = 'a' + nekoSha256Hex('neko-pos:' + raw).slice(0, 40);
    } catch { /* bukan di aplikasi */ }
    if (!deviceId330) deviceId330 = 'w' + [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
    tulisLS('neko-device', deviceId330);
  })();

  // HP kasir yang dikeluarkan pemilik memakai nama paket ini, jadi terkunci seperti paket habis tapi pesannya lain.
  const KELUAR = 'HP dikeluarkan';
  const belumTerkirim = () => {
    const lama = new Set(settingsData.pairSent || []), n = sales.filter(s => s.id && !s.sent && !s.device && !lama.has(s.id)).length;
    return n ? `${n} jualan di HP ini belum terkirim ke pemilik.` : '';
  };
  const CARA_KIRIM = 'Jualannya tetap tersimpan di sini. Jangan hapus aplikasi atau datanya. Minta pemilik membuat kode sambung baru, lalu sambungkan lagi HP ini.';

  function planNow() {
    if (!settingsData.account) return { plan: 'Pro', tier: 'Pro', label: 'Coba dulu', demo: true };
    // Daftar tanpa kode saat kode wajib (misal offline): mode lihat saja sampai kode dimasukkan di Beranda.
    if (settingsData.signup?.needCode && !settingsData.paired) return { plan: 'Belum aktif', tier: 'Basic', expired: true, left: 0, needCode: true, label: 'Belum diaktivasi' };
    let p = settingsData.plan;
    const t = serverNow();
    if (p && p.trying && Date.parse(p.until) <= t) p = { ...p.base, tried: p.tried };
    if (!p || !p.plan) {
      // Belum tercatat di server: masa coba lokal.
      const left = trialLeft();
      p = { plan: 'Riset', until: new Date(t + left * 86400000).toISOString(), local: true };
    }
    const expired = !!p.until && Date.parse(p.until) <= t;
    const left = p.until ? Math.max(0, Math.ceil((Date.parse(p.until) - t) / 86400000)) : null;
    const tier = p.plan === 'Riset' ? 'Basic' : p.plan === 'Demo' ? 'Pro' : p.plan;
    const name = p.trying ? `Coba ${p.plan} (1 hari)` : p.plan === 'Riset' ? 'Riset (gratis)' : p.plan + (p.cycle ? ' · ' + p.cycle : '');
    return { ...p, tier, expired, left, label: p.plan === KELUAR ? KELUAR : expired ? `${name} · habis` : name };
  }
  const monthSales = () => { const m = today().slice(0, 7); return sales.filter(s => s.status !== 'Void' && saleDay(s).slice(0, 7) === m).length; };
  window.nekoPlanInfo = () => { const p = planNow(); return { ...p, quota: p.tier === 'Pemula' ? PEMULA_TRX : 0, used: monthSales() }; };
  const readOnly = () => planNow().expired;
  // Nama paket yang dibutuhkan fitur ini kalau paket aktif belum mencakupnya; '' kalau boleh.
  function featureLock(key) {
    // Dipanggil sebelum blok paket ini terpasang (saat aplikasi baru dibuka): anggap tidak terkunci, jangan crash.
    try {
      const need = FEATURE_TIER[key];
      if (!need) return '';
      return tierRank(planNow().tier) >= tierRank(need) ? '' : need;
    } catch { return ''; }
  }
  function featureRows(pro) {
    return FEATURES.filter(f => (FEATURE_TIER[f[0]] === 'Pro') === pro).sort((a, b) => preset().includes(b[0]) - preset().includes(a[0]) || tierRank(FEATURE_TIER[a[0]]) - tierRank(FEATURE_TIER[b[0]]))
      .map(([key, name, desc, icon, open]) => {
        const lock = featureLock(key);
        return `<div class="sb-feat${lock ? ' locked' : ''}"><span class="sb-ic">${nekoIcon(icon)}</span><p>${name}${preset().includes(key) ? '<em class="nk-fit">Cocok untuk usahamu</em>' : ''}<small>${desc}</small></p>${lock ? `<button type="button" class="sb-chip lock" data-lock="${key}">${nekoIcon('lock')}${lock}</button>` : open && feat(key) ? `<button type="button" class="sb-chip" data-open="${key}">Buka</button>` : ''}<button type="button" class="sb-sw ${feat(key) ? 'on' : ''}" role="switch" aria-checked="${feat(key)}" aria-label="${name}" data-feature="${key}"></button></div>`;
      }).join('');
  }
  function planUpsell(plan, what) {
    const p = planNow(), canTry = isOwner() && !!signupKey() && !(p.tried || []).includes(plan) && !p.trying;
    openThemedModal(`Ada di paket ${plan}`, `<div class="themed-form"><p>${esc(what)} termasuk paket <b>${plan}</b>. Paketmu sekarang: <b>${esc(p.label)}</b>.</p>
      ${isOwner() ? `<button type="button" class="gradient-button" id="up-see">Lihat paket</button>${canTry ? `<button type="button" class="sb-undo" id="up-try">Coba ${plan} gratis 1 hari</button>` : ''}` : '<p class="sb-muted">Minta pemilik toko untuk mengubah paket.</p>'}</div>`);
    const see = document.getElementById('up-see'); if (see) see.onclick = () => { closeModal(); openLangganan(); };
    const tr = document.getElementById('up-try'); if (tr) tr.onclick = () => tryPlan(plan);
  }
  window.planUpsell = planUpsell;

  // Hasil cek akun ke server: 'blocked', 'deleted', '' (normal), null (tidak jelas, misal server error).
  // Kapan terakhir server menjawab + batas offline dari admin. Di luar data toko, jadi tidak ikut backup.
  const ONLINE_KEY = 'neko-online-check';
  const onlineState = () => { try { return JSON.parse(localStorage.getItem(ONLINE_KEY)) || {}; } catch { return {}; } };
  const setOnline = patch => tulisLS(ONLINE_KEY, JSON.stringify({ ...onlineState(), ...patch }));
  const longText = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m >= 2880 ? `${Math.floor(m / 1440)} hari` : m >= 120 ? `${Math.floor(m / 60)} jam` : `${m} menit`; };
  // Sisa waktu sebelum terkunci (ms); null = tidak dibatasi; 0 = sudah lewat. Server yang mati tidak dihitung (lihat refreshPlan).
  function offlineLeft() {
    const o = onlineState(), limit = (+o.limit || 0) * 60000, now = Date.now();
    if (!limit || !settingsData.account || !signupKey()) return null;
    if (!o.at) { setOnline({ at: now, seen: now }); return limit; }
    // Jam HP pernah maju lalu dibetulkan: hitungan ikut jam yang benar, tidak mengunci.
    if (now < (o.seen || 0) - 10 * 60000) setOnline({ at: Math.min(o.at, now), seen: now });
    return Math.max(0, Math.min(o.at, now) + limit - now);
  }
  window.nekoOfflineLeft = offlineLeft;
  let jawabAkun = null; // jawaban jelas terakhir dari server, untuk pesan "Cek lagi"
  function accountGone(state) {
    if (state !== null) jawabAkun = state;
    if (state !== null && settingsData.account) {
      const s = settingsData.signup = settingsData.signup || {}, before = s.blocked ? 'blocked' : s.removed ? 'deleted' : '';
      if (state !== before) { s.blocked = state === 'blocked'; s.removed = state === 'deleted'; baseSave300(); }
    }
    syncLock();
  }
  // Akun diblokir/dihapus admin: layar kunci penuh. Backup tetap bisa diunduh supaya data toko tidak hilang.
  // shortcut: hanya berlaku setelah HP sempat menerima jawaban server; HP yang terus offline tetap bisa dipakai.
  function syncLock() {
    const s = settingsData.signup || {}, state = !settingsData.account ? '' : settingsData.paired?.blocked ? 'toko' : s.blocked ? 'blocked' : s.removed ? 'deleted' : !navigator.onLine && offlineLeft() === 0 ? 'offline' : ''; // internet menyala tapi server mati: tetap bisa jualan
    let el = document.getElementById('nk-lock');
    document.body.classList.toggle('nk-locked', !!state);
    if (!state) { if (el) { el.remove(); if (activeModule) showWorkspace(activeModule); } return; }
    if (el && el.dataset.state === state) return;
    if (!el) { el = document.createElement('div'); el.id = 'nk-lock'; document.body.appendChild(el); }
    el.dataset.state = state;
    const text = { blocked: ['Akun diblokir admin', 'Akun NEKO POS Anda telah diblokir admin, jadi aplikasi tidak bisa dipakai dulu.'],
      deleted: ['Akun dihapus admin', 'Akun NEKO POS Anda telah dihapus admin, jadi aplikasi tidak bisa dipakai lagi dengan akun ini.'],
      toko: ['Akun toko diblokir', 'Hubungi pemilik toko. Jualan di HP ini tetap aman.'],
      offline: ['Sambungkan internet sebentar', 'HP ini sudah terlalu lama tidak tersambung ke server NEKO POS (atau jam HP diubah). Nyalakan internet, lalu tekan Coba sambung.'] }[state];
    el.innerHTML = `<h2>${text[0]}</h2><p>${text[1]}</p>
      ${state === 'toko' ? '' : '<p>Catatan jualan di HP ini tidak dihapus. Unduh backup kalau perlu supaya datanya aman.</p>'}
      ${state === 'offline' || state === 'toko' ? '' : '<button type="button" class="nk-lock-main" onclick="chatAdminTrial()">Hubungi admin</button>'}
      ${state === 'deleted' ? '<button type="button" class="nk-lock-main" onclick="activationForm()">Daftar ulang (pakai kode aktivasi)</button>' : ''}
      <button type="button" class="${state === 'offline' || state === 'toko' ? 'nk-lock-main' : 'nk-lock-soft'}" onclick="nekoCheckAccount()">${state === 'offline' ? 'Coba sambung' : 'Cek lagi'}</button>
      <button type="button" class="nk-lock-soft" onclick="downloadDemoBackup()">Download Backup</button>`;
  }
  window.nekoCheckAccount = async () => {
    notify('Memeriksa ke server…');
    jawabAkun = null;
    if (settingsData.paired) {
      for (let i = 0; kasirBusy && i < 100; i++) await new Promise(r => setTimeout(r, 200)); // kiriman yang sedang jalan ditunggu dulu
      await kasirSync();
    } else await refreshPlan();
    syncLock();
    if (document.getElementById('nk-lock')) notify(jawabAkun === 'toko' ? 'Sudah dicek: akun toko masih diblokir. Hubungi pemilik toko.' : jawabAkun === 'blocked' ? 'Sudah dicek: akun ini masih diblokir admin dan tidak bisa dipakai.' : jawabAkun === 'deleted' ? 'Sudah dicek: akun ini sudah dihapus admin dan tidak bisa dipakai lagi.' : navigator.onLine ? 'Belum bisa tersambung ke server NEKO POS. Coba lagi sebentar.' : 'Internet HP belum menyala.');
  };
  // Angka "hari ini" di Beranda ikut berganti waktu tanggalnya ganti atau aplikasi dibuka lagi, asal tidak ada jendela atau isian yang terbuka.
  const segarkanBeranda = dibuka => {
    if (activeModule !== 'Dashboard' || (!dibuka && hariBeranda === today()) || belumMasuk() || !workspace.classList.contains('active')) return;
    if (document.querySelector('#modal.open, .profile-shade.open, .notification-shade.open, .drawer-shade.open, #nk-lock') || document.activeElement?.matches('input, textarea, select')) return;
    const y = window.scrollY;
    renderDashboard(); window.scrollTo(0, y);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) segarkanBeranda(true); });
  // Tiap 20 detik: catat jam terakhir dipakai, cek ke server sebelum batas habis, lalu kunci/buka.
  setInterval(() => {
    const o = onlineState(), now = Date.now();
    if (now > (o.seen || 0)) setOnline({ seen: now });
    serverNow(); // mencatat jam HP, supaya jam yang dibetulkan bisa dikenali
    if (+o.limit && navigator.onLine && now - (o.at || 0) > Math.min(+o.limit * 30000, 30 * 60000)) refreshPlan();
    syncLock();
    segarkanBeranda();
  }, 20000);
  syncLock();
  async function refreshPlan(again) {
    if (!settingsData.account || !navigator.onLine) return;
    try {
      // Masuk di HP baru: minta kunci akun lewat sesi cadangan, supaya paket dan HP kasir langsung jalan.
      if (!signupKey() && !paired() && myToken()) { const [c, k] = await cloudCall('POST', '/api/key', {}); if (c === 200 && k.key) setCloud({ signupPhone: settingsData.account.phone, signupKey: k.key }); }
      if (!signupKey()) return;
      const acc = settingsData.account, kunci = signupKey(), [code, res] = await cloudCall('POST', '/api/plan', { phone: acc.phone, key: kunci, device: window.nekoDeviceId(), app: appVersion() }, '');
      if (settingsData.account !== acc) return; // paket akun lama
      setOnline({ at: Date.now(), seen: Date.now() });
      if (code !== 200 && signupKey() && signupKey() !== kunci) { await refreshPlan(again); return; } // yang ditolak kunci akun yang sudah diganti
      // Nomor yang sama bisa sudah hidup lagi: kalau sesi masuk HP ini masih diterima server, yang mati hanya kunci akun lamanya.
      if ((res.badKey || res.deleted || res.erased) && !again && myToken()) {
        const [c, k] = await cloudCall('POST', '/api/key', {});
        if (c === 200 && k.key) { setCloud({ signupPhone: settingsData.account.phone, signupKey: k.key }); await refreshPlan(true); return; }
      }
      // Terkunci hanya kalau server menyatakan akunnya dihapus admin. Nomor tidak dikenal = database server dipulihkan dari cadangan lama.
      accountGone(code === 403 && res.blocked ? 'blocked' : code === 401 && res.deleted ? 'deleted' : code === 200 ? '' : null);
      if (code === 404 && res.erased) { serverErased(); return; }
      if (code === 404 && res.unknown && !again) {
        const p = settingsData.plan || {}, had = p.trying ? p.base || {} : p;
        if (!(await signUpAgain(`${had.plan || '-'} ${had.cycle || ''} s.d. ${String(had.until || '-').slice(0, 10)}`)).error) await refreshPlan(true);
        return;
      }
      if (code !== 200) return;
      noteServerTime(res);
      if (res.offlineLimit !== undefined) setOnline({ limit: +res.offlineLimit || 0 });
      // Setelah server dipulihkan, paket berbayar di HP tetap dipakai sampai admin mengatur paketnya lagi.
      const old = settingsData.plan, paid = old && old.trying ? old.base : old;
      if (settingsData.signup?.again && res.plan === 'Riset' && paid && tierRank(paid.plan) >= 0 && (!paid.until || Date.parse(paid.until) > serverNow())) { settingsData.plan = { ...paid, trying: false, base: null, tried: res.tried || [], checked: Date.now() }; baseSave300(); return; }
      const sig = x => JSON.stringify([x?.plan, x?.cycle, x?.until, !!x?.trying]), before = sig(settingsData.plan);
      settingsData.plan = { plan: res.plan, cycle: res.cycle, until: res.until, trying: !!res.trying, base: res.base || null, tried: res.tried || [], checked: Date.now() };
      baseSave300();
      if (before !== sig(settingsData.plan) && document.getElementById('workspace')?.classList.contains('active')) { decorate(); if (!content.querySelector('form, textarea')) showWorkspace(activeModule); } // isian yang sedang diketik tidak dibuang
    } catch { setOnline({ at: Date.now(), seen: Date.now() }); syncLock(); /* internet ada tapi server mati: pakai data terakhir, jangan mengunci */ }
  }
  setTimeout(refreshPlan, 2500);
  setInterval(() => refreshPlan(), 30 * 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - (settingsData.plan?.checked || 0) > 60000) refreshPlan(); });

  async function tryPlan(plan) {
    const [code, res] = await cloudCall('POST', '/api/plan/try', { phone: settingsData.account.phone, key: signupKey(), plan, device: window.nekoDeviceId() }, '').catch(() => [0, {}]);
    if (code !== 200) { notify(res.error || 'Belum bisa terhubung ke server. Coba lagi saat ada internet.'); return; }
    settingsData.plan = { plan: res.plan, cycle: res.cycle, until: res.until, trying: true, base: res.base, tried: res.tried || [], checked: Date.now() };
    baseSave300(); closeModal(); decorate(); showWorkspace(activeModule);
    notify(`Paket ${plan} aktif selama 1 hari. Selamat mencoba!`);
  }

  // ----- Mode lihat saja dan kuota paket Pemula -----
  const blockWrite = () => {
    if (!readOnly()) return false;
    const p = planNow();
    if (p.needCode) {
      openThemedModal('Akun belum diaktivasi', `<div class="themed-form"><p>Masukkan kode aktivasi dari admin NEKO POS dulu supaya bisa jualan dan mengubah data.</p><button type="button" class="gradient-button" id="ro-code">Masukkan kode aktivasi</button></div>`);
      document.getElementById('ro-code').onclick = () => { closeModal(); activationForm(); };
      return true;
    }
    if (p.plan === KELUAR) {
      const sisa = belumTerkirim();
      openThemedModal('HP ini sudah dikeluarkan', `<div class="themed-form"><p>Pemilik toko sudah mengeluarkan HP ini, jadi tidak bisa dipakai jualan. Catatan lama tetap bisa dibuka.</p>
        ${sisa ? `<p><b>${sisa}</b> ${CARA_KIRIM}</p>` : '<p class="sb-muted">Mau dipakai lagi? Minta pemilik membuat kode sambung baru.</p>'}<button type="button" class="gradient-button" id="ro-join">Masukkan kode sambung</button></div>`);
      document.getElementById('ro-join').onclick = () => { closeModal(); nekoJoinStore(); };
      return true;
    }
    openThemedModal('Paket sudah habis', `<div class="themed-form"><p>Paket <b>${esc(p.plan)}</b> sudah habis, jadi aplikasi masuk <b>mode lihat saja</b>. Catatan, laporan, unduh CSV, dan cadangan data tetap bisa dibuka.</p>
      ${isOwner() ? '<button type="button" class="gradient-button" id="ro-plan">Pilih paket langganan</button>' : '<p class="sb-muted">Minta pemilik toko untuk memperpanjang paket.</p>'}</div>`);
    const b = document.getElementById('ro-plan'); if (b) b.onclick = () => { closeModal(); openLangganan(); };
    return true;
  };
  // Mode lihat saja berlaku untuk semua formulir dan tombol yang mengubah data, bukan hanya jualan.
  // Yang tetap boleh: masuk, kode aktivasi, langganan, lapor masalah, buat PIN baru, sambung HP kasir, ambil catatan toko, unduh cadangan.
  const RO_OK_FORMS = ['join-form', 'role-login-form', 'ac-form', 'sub-form', 'rp-form', 'fp-form', 'ma-form', 'uc-form'];
  document.addEventListener('submit', e => {
    const f = e.target;
    if (!(f instanceof HTMLFormElement) || RO_OK_FORMS.includes(f.id) || !readOnly()) return;
    e.preventDefault(); e.stopImmediatePropagation(); blockWrite();
  }, true);
  // `required` menerima spasi. Isian wajib yang isinya spasi saja ditolak di sini, sebelum formulirnya bertanya atau menyimpan.
  document.addEventListener('submit', e => {
    const x = [...e.target.elements].find(x => x.required && /^(text|tel|textarea)$/.test(x.type) && !x.dataset.money && !x.dataset.jumlah && !x.value.trim());
    if (!x) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const label = (x.closest('label')?.firstChild?.textContent || x.placeholder || 'kolom ini').replace(/\(.*/, '').trim();
    notify(x.form.id === 'kb-form' ? 'Isi nama yang ngutang.' : `Isi ${label.charAt(0).toLowerCase() + label.slice(1)} dulu.`);
    x.focus();
  }, true);
  ['returnSale', 'deleteProduct', 'deleteExpense', 'deleteMember', 'deleteProduction', 'deleteBill', 'deleteStockAdjustment', 'deleteBarcode',
    'payLedger', 'setPaid', 'savePurchase', 'addPurchase', 'saveBarcode', 'saveCurrentBill', 'addStockAdjustment', 'toggleEmployee', 'setEmployeePin',
    'openCashShift', 'closeCashShift', 'addLedgerEntry', 'addSettingItem', 'removeSettingItem'].forEach(n => {
    const fn = window[n];
    if (typeof fn === 'function') window[n] = function () { if (blockWrite()) return; return fn.apply(this, arguments); };
  });
  const baseCheckout330 = checkout;
  checkout = function () {
    if (blockWrite()) return;
    const p = planNow();
    if (p.tier === 'Pemula') {
      const used = monthSales();
      if (used >= PEMULA_TRX) { planUpsell('Basic', `Lebih dari ${PEMULA_TRX} transaksi per bulan`); return; }
      const key = 'neko-quota-warn-' + today().slice(0, 7);
      if (used >= PEMULA_TRX * 0.8 && !localStorage.getItem(key)) { tulisLS(key, '1'); notify(`Transaksi bulan ini sudah ${used} dari ${PEMULA_TRX}. Paket Basic tanpa batas.`); }
    }
    // Bon bisa lebih besar dari stok tercatat (terjual di tempat lain). Pembeli tetap bisa bayar, tapi kasir harus tahu dulu.
    const kurang = stockShort(cartParts());
    if (kurang.length && !confirm(`Stok tercatat tidak cukup:\n${kurang.map(([n, q, ada]) => `${n}: perlu ${jml(round3(q))}, stok ${jml(round3(ada))}`).join('\n')}\n\nTetap lanjut bayar? Stoknya akan menjadi 0.`)) return;
    return baseCheckout330.apply(this, arguments);
  };
  if (typeof addEmployee === 'function') {
    const baseAddEmployee330 = addEmployee;
    addEmployee = function () {
      if (blockWrite()) return;
      const p = planNow(), n = (settingsData.employees || []).length;
      if (p.tier !== 'Pro' && n >= (p.tier === 'Basic' ? BASIC_STAFF : 0)) { planUpsell(p.tier === 'Basic' ? 'Pro' : 'Basic', p.tier === 'Basic' ? 'Lebih dari 1 akun kasir' : 'Akun kasir / pegawai'); return; }
      return baseAddEmployee330.apply(this, arguments);
    };
    window.addEmployee = addEmployee;
  }

  // ----- Catatan paket di Beranda (juga untuk kasir, tanpa tombol beli) -----
  function planBanner() {
    if (!settingsData.account) return '';
    const p = planNow(), owner = isOwner();
    if (p.needCode) return ''; // catatan "Akun belum diaktivasi" sudah tampil
    const btn = owner ? '<button type="button" class="sb-chip" onclick="openLangganan()">Paket</button>' : '';
    if (p.plan === KELUAR) return `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>HP ini sudah dikeluarkan pemilik toko<small>${belumTerkirim() ? `${belumTerkirim()} ${CARA_KIRIM}` : 'Minta kode sambung baru kalau mau dipakai lagi.'}</small></p></div>`;
    if (p.expired) return `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>Paket ${esc(p.plan)} sudah habis · mode lihat saja<small>${owner ? 'Catatan dan laporan tetap bisa dibuka. Pilih paket untuk jualan lagi.' : 'Minta pemilik toko memperpanjang paket.'}</small></p>${btn}</div>`;
    if (p.left != null && p.left <= 5) return `<div class="sb-note"><span class="sb-ic">${nekoIcon('gift')}</span><p>${esc(p.trying ? `Coba ${p.plan}` : 'Paket ' + p.plan)} tinggal ${p.left} hari<small>${owner ? 'Perpanjang supaya jualan tidak terhenti.' : 'Kabari pemilik toko.'}</small></p>${btn}</div>`;
    if (p.plan === 'Riset' || p.plan === 'Demo') return `<button type="button" class="sb-trial"${owner ? ' onclick="openLangganan()"' : ''}>${nekoIcon('gift')}${p.plan === 'Riset' ? 'Masa coba gratis' : 'Demo'} · sisa ${p.left} hari${owner ? ' ›' : ''}</button>`;
    if (p.tier === 'Pemula') { const used = monthSales(); if (used >= PEMULA_TRX * 0.8) return `<div class="sb-note${used >= PEMULA_TRX ? ' red' : ''}"><span class="sb-ic">${nekoIcon('chart')}</span><p>Transaksi bulan ini ${used} dari ${PEMULA_TRX}<small>Paket Basic tanpa batas transaksi.</small></p>${btn}</div>`; }
    return '';
  }
  const baseFeatures330 = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures330.apply(this, arguments);
    if (settingsData.account) {
      const p = planNow();
      content.insertAdjacentHTML('afterbegin', `<div class="sb-note${p.expired ? ' red' : ''}"><span class="sb-ic">${nekoIcon('gift')}</span><p>Paket: ${esc(p.label)}<small>${p.left != null && !p.expired ? `Sisa ${p.left} hari · ` : ''}Fitur bergembok ada di paket yang lebih tinggi.</small></p>${isOwner() ? '<button type="button" class="sb-chip" onclick="openLangganan()">Paket</button>' : ''}</div>`);
    }
    content.querySelectorAll('[data-lock]').forEach(b => b.onclick = () => planUpsell(b.textContent.trim(), FEATURES.find(f => f[0] === b.dataset.lock)[1]));
  };
  // Pengguna Mode Lengkap lama: fitur yang dulu ada di menu ☰ dinyalakan sekali supaya tidak hilang.
  (() => {
    const u = ui();
    if (u.mode !== 'full') return;
    ['report', 'promo', 'staff', 'retur', 'supplier', 'shift', 'target', 'kasbon'].forEach(k => { if (u.features[k] === undefined) u.features[k] = true; });
    u.mode = 'simple';
    baseSave300();
  })();

  // ----- Halaman paket -----
  const rp = n => 'Rp ' + n.toLocaleString('id-ID');
  let planCycle = 'Bulanan';
  window.openLangganan = () => {
    const p = planNow(), y = planCycle === 'Tahunan' ? 1 : 0;
    const card = name => {
      const price = PLAN_PRICE[name][y], current = !p.expired && !p.trying && p.plan === name;
      const canTry = !!settingsData.account && !!signupKey() && !(p.tried || []).includes(name) && !p.trying && tierRank(name) > tierRank(p.tier);
      return `<div class="nk-plan${name === 'Basic' ? ' best' : ''}"><div class="nk-plan-head"><b>${name}</b>${name === 'Basic' ? '<span>PALING PAS</span>' : ''}</div>
        <div class="nk-plan-price">${rp(price)}<small>/${y ? 'tahun' : 'bulan'}</small></div>${y ? `<small class="nk-save">Hemat ${rp(PLAN_PRICE[name][0] * 12 - price)} dibanding bulanan</small>` : ''}
        <details${name === 'Basic' ? ' open' : ''}><summary>Rincian fitur</summary><ul>${PLAN_DETAIL[name].map(x => `<li>${nekoIcon('check')}<span>${x}</span></li>`).join('')}</ul></details>
        ${current ? '<button type="button" class="sb-undo" disabled>Paket aktif</button>' : `<button type="button" class="gradient-button" data-sub="${name}">Langganan ${name}</button>`}
        ${canTry ? `<button type="button" class="sb-undo" data-try="${name}">Coba gratis 1 hari</button>` : ''}</div>`;
    };
    openThemedModal('Paket NEKO POS', `<div class="themed-form">
      ${settingsData.account ? `<div class="nk-mine${p.expired ? ' red' : ''}"><small>Paket Anda</small><b>${esc(p.label)}</b><span>${p.until ? (p.expired ? 'Habis sejak ' : 'Berlaku sampai ') + new Date(p.until).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Tanpa batas waktu'}</span></div>` : ''}
      <div class="sb-seg" role="radiogroup" aria-label="Lama langganan"><button type="button" data-cycle="Bulanan" class="${y ? '' : 'on'}">Bulanan</button><button type="button" data-cycle="Tahunan" class="${y ? 'on' : ''}">Tahunan</button></div>
      ${['Pemula', 'Basic', 'Pro'].map(card).join('')}
      <p class="sb-muted">Setelah formulir dikirim, admin membalas lewat WhatsApp dengan detail pembayaran, lalu paket diaktifkan.</p></div>`);
    document.querySelectorAll('[data-cycle]').forEach(b => b.onclick = () => { planCycle = b.dataset.cycle; openLangganan(); });
    document.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => subscribeForm(b.dataset.sub));
    document.querySelectorAll('[data-try]').forEach(b => b.onclick = () => tryPlan(b.dataset.try));
  };
  openLangganan = window.openLangganan;
  function subscribeForm(plan) {
    if (!settingsData.account) { notify('Buat akun dulu untuk berlangganan.'); return; }
    const acc = settingsData.account, prof = settingsData.profile;
    openThemedModal('Formulir Langganan', `<form class="themed-form" id="sub-form">
      <label>Paket<select name="plan">${['Pemula', 'Basic', 'Pro'].map(n => `<option ${n === plan ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Lama langganan<select name="cycle"><option ${planCycle === 'Bulanan' ? 'selected' : ''}>Bulanan</option><option ${planCycle === 'Tahunan' ? 'selected' : ''}>Tahunan</option></select></label>
      <label>Mau bayar lewat<select name="method"><option>Transfer bank</option><option>QRIS</option><option>DANA</option><option>GoPay</option><option>OVO</option></select></label>
      <label>Catatan (opsional)<input name="note" maxlength="120" placeholder="Contoh: minta struk pembayaran"></label>
      <div class="nk-sub-acc"><span>Nama usaha<b>${esc(prof.brand || '-')}</b></span><span>No. HP<b>${esc(acc.phone || '-')}</b></span><span>Pemilik<b>${esc(prof.owner || currentUserName() || '-')}</b></span></div>
      <p class="nk-total" id="sub-total"></p>
      <button class="gradient-button" type="submit">Kirim lewat WhatsApp</button>
      <p class="sb-muted">Detail pembayaran dikirim admin lewat balasan WhatsApp. Jangan transfer ke nomor/rekening dari pihak lain.</p></form>`);
    const form = document.getElementById('sub-form');
    const total = () => { const f = new FormData(form); document.getElementById('sub-total').textContent = `Total: ${rp(PLAN_PRICE[f.get('plan')][f.get('cycle') === 'Tahunan' ? 1 : 0])} / ${f.get('cycle') === 'Tahunan' ? 'tahun' : 'bulan'}`; };
    form.onchange = total; total();
    form.onsubmit = e => {
      e.preventDefault();
      const f = new FormData(form), pl = f.get('plan'), cy = f.get('cycle'), method = f.get('method'), note = String(f.get('note') || '').trim().slice(0, 120);
      const price = PLAN_PRICE[pl][cy === 'Tahunan' ? 1 : 0];
      const gone = !signupKey();
      if (gone && !confirm('Nomormu belum tercatat di server NEKO POS, jadi admin belum bisa mengaktifkan paket.\n\nDaftarkan nomor ini lagi? Yang dikirim: nama usaha, jenis usaha, No. HP, dan versi aplikasi.')) return;
      wa(`Halo admin NEKO POS, saya mau berlangganan.\n\nPaket: ${pl} (${cy}) - ${rp(price)}\nNama usaha: ${prof.brand || '-'}\nNo. HP akun: ${acc.phone || '-'}\nPemilik: ${prof.owner || currentUserName() || '-'}\nMau bayar lewat: ${method}${note ? `\nCatatan: ${note}` : ''}\nVersi aplikasi: ${appVersion()}\n\nMohon dikirim detail pembayarannya. Terima kasih.`, ADMIN_WA);
      closeModal();
      notify('Mengirim formulir…');
      (async () => {
        if (gone) {
          settingsData.consent = { ...(settingsData.consent || {}), privacy: Math.max(3, settingsData.consent?.privacy || 0) };
          const r = await signUpAgain();
          if (r.error) { notify('Permintaan belum tercatat di server. ' + r.error); if (r.needCode) activationForm(); return; }
        }
        const [code, res] = await cloudCall('POST', '/api/plan/request', { phone: acc.phone, key: signupKey(), plan: pl, cycle: cy, method, note }, '').catch(() => [0, {}]);
        notify(code === 200 ? 'Formulir dikirim. Tunggu balasan admin di WhatsApp.' : `Permintaan belum tercatat di server. ${res.error || 'Server belum bisa dihubungi.'} Kirim pesan WhatsApp-nya supaya admin tahu.`);
        if (gone) refreshPlan();
      })();
    };
  }
  // ===================== 3.3.0: jual jasa, riwayat laporan per tanggal/bulan =====================
  // Jasa = barang bersatuan 'jasa' (stok tidak dihitung, harga bisa diubah saat jual). Sudah dipakai paket barang bengkel/salon.
  const isJasa = p => !!p && p.unit === 'jasa';
  const JASA_STOCK = 999;

  RPT.push('Penjualan Jasa');
  reportDescriptions['Penjualan Jasa'] = 'Jasa yang terjual, terpisah dari barang';
  const baseBuild330 = buildReport;
  buildReport = function (name, r) {
    if (name !== 'Penjualan Jasa') return baseBuild330.apply(this, arguments);
    const rows = [];
    salesIn(r).forEach(s => (s.items || []).forEach(it => { if (isJasa(products.find(p => p.name === it[0]))) rows.push([saleDay(s), s.id, it[0], String(+it[1] || 0), /* teks: banyaknya, bukan uang */ Math.round(+it[2] || 0)]); }));
    const sum = rows.reduce((a, x) => a + x[4], 0);
    return { cards: [['Total jasa', rupiah(sum)], ['Jumlah jasa', rows.length]], head: ['Tanggal', 'No. transaksi', 'Jasa', 'Jumlah', 'Total'], rows,
      note: rows.length ? '' : 'Belum ada jasa terjual di periode ini. Tambah jasa di Barang → jenis "Jasa".' };
  };

  // ----- Periode laporan: pilih bulan atau rentang tanggal -----
  const basePeriodRange330 = periodRange;
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const monthName = ym => { const [y, m] = ym.split('-').map(Number); return `${BULAN[m - 1]} ${y}`; };
  const fmtDay = d => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  function rangeOf(p) {
    if (p.startsWith('Bulan:')) { const [y, m] = p.slice(6).split('-').map(Number); return [localISO(new Date(y, m - 1, 1)), localISO(new Date(y, m, 0))]; }
    if (p.startsWith('Rentang:')) return p.slice(8).split('..');
    return basePeriodRange330(p);
  }
  function periodLabel(p) {
    if (p.startsWith('Bulan:')) return monthName(p.slice(6));
    if (p.startsWith('Rentang:')) { const [a, b] = p.slice(8).split('..'); return a === b ? fmtDay(a) : `${fmtDay(a)} – ${fmtDay(b)}`; }
    return p;
  }
  // Bulan yang punya transaksi, terbaru dulu.
  const saleMonths = () => [...new Set([...sales.filter(s => s.status !== 'Void' || s.habis).map(s => saleDay(s)), ...expenses.map(x => dateISO(x.date))].filter(Boolean).map(d => d.slice(0, 7)))].sort().reverse();
  function pickPeriod(name) {
    const months = saleMonths(), t = today();
    openThemedModal('Pilih periode laporan', `<form class="themed-form" id="rp-form">
      <label>Per bulan<select name="month"><option value="">— pilih bulan —</option>${months.map(m => `<option value="${m}">${monthName(m)}</option>`).join('')}</select></label>
      <p class="sb-muted">atau rentang tanggal</p>
      <div class="form-two"><label>Dari<input name="from" type="date" max="${t}"></label><label>Sampai<input name="to" type="date" max="${t}"></label></div>
      <button class="gradient-button" type="submit">Tampilkan</button></form>`);
    const f = document.getElementById('rp-form');
    f.month.onchange = () => { if (f.month.value) { f.from.value = ''; f.to.value = ''; } };
    f.onsubmit = e => {
      e.preventDefault();
      if (f.month.value) rptPeriod = 'Bulan:' + f.month.value;
      else if (f.from.value) { const a = f.from.value, b = f.to.value || a; rptPeriod = 'Rentang:' + (a <= b ? `${a}..${b}` : `${b}..${a}`); }
      else { notify('Pilih bulan atau tanggal dulu.'); return; }
      closeModal(); reportDetail(name);
    };
  }
  periodRange = rangeOf;
  // ===================== 3.3.0 tahap 4: fitur paket Pro =====================
  const isPro = () => planNow().tier === 'Pro';
  const fmtDate = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const waTo = phone => { const d = normalizePhone(phone) || String(phone || '').replace(/\D/g, ''); return d.startsWith('0') ? '62' + d.slice(1) : d; };

  // Retur paket, eceran, dan satuan besar mengembalikan stok barang isinya. Catatan potongan ikut dikurangi supaya batal jualan tidak mengembalikan dua kali.
  const baseReturnStock = recordReturnStock;
  recordReturnStock = function (sale, items) {
    // Bahan resep dibagi menurut porsi yang belum diretur, jadi tepat sama dengan yang dipotong waktu dijual walau resepnya sudah diubah.
    // Retur versi lama tidak mengurangi catatan potongan bahan, jadi porsinya masih dihitung di sini.
    const butuh = {}, ada = {}, dulu = returnsLog.filter(r => r.saleId === sale.id).flatMap(r => r.items || []);
    // Paket yang dihapus sebelum isinya disimpan. Tidak ditebak kalau catatan potongannya bukan jumlah utuh: pernah diretur, atau terjual melebihi stok.
    if (!dulu.length && !sale.lebih && !(sale.isiPaket || []).some(x => !x[0]) && !(sale.items || []).some(it => stockParts(it[0], 1, sale).some(x => x[2]))) tebakIsi(sale, sale.stockMoves || []);
    (sale.stockMoves || []).forEach(([n, q]) => { ada[n] = (ada[n] || 0) + q; });
    (sale.items || []).forEach((it, i) => {
      const sisa = kenal => Math.max(0, (+it[1] || 0) - dulu.reduce((a, z) => a + (z.line === i && kenal(z) ? +z.qty || 0 : 0), 0));
      stockParts(it[0], 1, sale).forEach(([n, q, resep]) => { if (resep || n !== it[0]) butuh[n] = (butuh[n] || 0) + q * sisa(z => !resep || z.masak !== undefined); });
    });
    baseReturnStock.call(this, sale, (items || []).filter(it => !isiPaket(barang(it.name) || it, sale)));
    (items || []).forEach(it => {
      const line = { name: it.name }, e = ecerBase(line), big = bigBase(line), b = barang(it.name), isi = isiPaket(b || it, sale);
      const back = e ? [[e.name, it.qty / e.ecer.isi]] : big ? [[big.p.name, it.qty * big.factor]] : isi ? isi.map(([n, q]) => [n, q * it.qty]) : [];
      if (Array.isArray(b?.bundle)) b.stock = JASA_STOCK;
      back.forEach(([name, qty]) => {
        // Satu nota bisa punya beberapa potongan untuk barang yang sama (eceran dan paket).
        const p = products.find(x => x.name === name), ms = (sale.stockMoves || []).filter(x => x[0] === name);
        let sisa = round3(qty);
        ms.forEach(m => { const n = Math.min(sisa, m[1]); m[1] = round3(m[1] - n); sisa = round3(sisa - n); });
        if (p) tambahStok(p, ms.length ? round3(qty) - sisa : qty);
      });
    });
    const kembali = {}, terpakai = {};
    (items || []).forEach(it => {
      if (it.masak === undefined) return;
      const ke = it.masak === 0 ? kembali : terpakai;
      stockParts(it.name, +it.qty || 0, sale).forEach(([n, q, resep]) => { if (resep) ke[n] = (ke[n] || 0) + q; });
    });
    new Set([...Object.keys(kembali), ...Object.keys(terpakai)]).forEach(n => {
      const jatah = q => round3((ada[n] || 0) * (butuh[n] > 0 ? Math.min(1, q / butuh[n]) : 1)), p = products.find(x => x.name === n), naik = jatah(kembali[n] || 0);
      if (p) tambahStok(p, naik);
      // Yang sudah dimasak ikut keluar dari catatan: batal jualan sesudahnya tidak boleh mengembalikan bahannya. Dicatat di habis untuk hitungan titipan.
      const masak = jatah(terpakai[n] || 0);
      if (masak) (sale.habis = sale.habis || []).push([n, masak]);
      let lepas = jatah((kembali[n] || 0) + (terpakai[n] || 0));
      (sale.stockMoves || []).forEach(m => { if (m[0] !== n) return; const x = Math.min(m[1], lepas); m[1] = round3(m[1] - x); lepas = round3(lepas - x); });
    });
    applyHpp(); // porsi menu mengikuti bahannya
    products.forEach(p => { if (isJasa(p)) p.stock = JASA_STOCK; });
  };

  // ----- Bayar 2 metode (Pro) -----
  const baseRenderCheckout330 = renderCheckout;
  renderCheckout = function () {
    baseRenderCheckout330.apply(this, arguments);
    const at = document.querySelector('#module-content .checkout-member');
    if (!at) return;
    // Total berubah atau metode lain dipilih: pembagian lama tidak berlaku lagi.
    if (checkoutState.split && (checkoutState.split.reduce((a, x) => a + x[1], 0) !== checkoutGrand() || checkoutState.splitFor !== checkoutState.payment)) { checkoutState.split = null; notify('Bayar 2 metode dibatalkan karena tagihan berubah.'); }
    const s = checkoutState.split;
    at.insertAdjacentHTML('beforebegin', `<button type="button" class="nk-split" id="nk-split">${nekoIcon('wallet')}<span>${s ? `Bayar 2 metode: ${s.map(x => `${esc(x[0])} ${rupiah(x[1])}`).join(' + ')}` : 'Bayar 2 metode'}</span>${isPro() ? '' : nekoIcon('lock')}</button>`);
    document.getElementById('nk-split').onclick = () => {
      if (!isPro()) { planUpsell('Pro', 'Bayar 2 metode'); return; }
      const pays = (settingsData.payments || ['Tunai', 'QRIS', 'Transfer Bank']).filter(x => x !== 'Kasbon'), total = checkoutGrand();
      const opts = sel => pays.map(p => `<option ${p === sel ? 'selected' : ''}>${esc(p)}</option>`).join('');
      openThemedModal('Bayar 2 metode', `<form class="themed-form" id="split-form"><p>Total ${rupiah(total)}</p>
        <div class="form-two"><label>Metode 1<select name="m1">${opts(pays[0])}</select></label><label>Jumlah<input name="a1" type="number" inputmode="numeric" min="1" max="${total - 1}" value="${s ? s[0][1] : Math.round(total / 2)}" required></label></div>
        <div class="form-two"><label>Metode 2<select name="m2">${opts(pays[1] || pays[0])}</select></label><label>Sisanya<input name="a2" readonly></label></div>
        <button class="gradient-button" type="submit">Pakai</button>${s ? '<button type="button" class="sb-undo" id="split-off">Batalkan bayar 2 metode</button>' : ''}</form>`);
      const f = document.getElementById('split-form'), sync = () => { f.a2.value = rupiah(Math.max(0, total - (+f.a1.value || 0))); };
      f.a1.oninput = sync; sync();
      f.onsubmit = e => { e.preventDefault(); const a1 = Math.round(+f.a1.value || 0); if (a1 <= 0 || a1 >= total || f.m1.value === f.m2.value) { notify('Isi jumlah di bawah total dan pilih 2 metode berbeda.'); return; } checkoutState.split = [[f.m1.value, a1], [f.m2.value, total - a1]]; checkoutState.splitFor = checkoutState.payment; checkoutState.paid = total; closeModal(); renderCheckout(); };
      const off = document.getElementById('split-off'); if (off) off.onclick = () => { checkoutState.split = null; closeModal(); renderCheckout(); };
    };
  };

  // ----- Hak akses per pegawai (Pro) -----
  const PERMS = [['pos', 'Jual (kasir)'], ['sales', 'Catatan penjualan'], ['dashboard', 'Beranda & ringkasan'], ['products', 'Barang'], ['stock', 'Stok'], ['purchases', 'Belanja ke grosir'], ['expenses', 'Uang keluar'], ['reports', 'Laporan']];
  const baseRolePermission330 = rolePermission;
  rolePermission = function (role) {
    if (role === undefined && activeSession && activeSession.role !== 'Owner' && isPro()) {
      const e = (settingsData.employees || []).find(x => x.name === activeSession.name);
      if (e && Array.isArray(e.perms)) return e.perms;
    }
    return baseRolePermission330.apply(this, arguments);
  };
  function renderAkses() {
    const emps = settingsData.employees || [];
    content.innerHTML = `${panelTitle('Pegawai & Hak Akses', 'nekoHistoryBack()')}
      ${isPro() ? '' : `<div class="sb-note"><span class="sb-ic">${nekoIcon('lock')}</span><p>Hak akses per pegawai ada di paket Pro<small>Tanpa Pro, pegawai memakai hak akses bawaan perannya.</small></p><button type="button" class="sb-chip" onclick="planUpsell('Pro','Hak akses per pegawai')">Paket</button></div>`}
      ${emps.length ? emps.map((e, i) => { const cur = Array.isArray(e.perms) ? e.perms : baseRolePermission330(e.role); return `<div class="stock-panel"><h3>${esc(e.name)} <small class="sb-muted">${esc(e.role || 'Kasir')}</small></h3>
        <div class="nk-perms">${PERMS.map(([k, label]) => `<label><input type="checkbox" data-emp="${i}" data-perm="${k}" ${cur.includes(k) ? 'checked' : ''} ${isPro() ? '' : 'disabled'}> ${label}</label>`).join('')}</div></div>`; }).join('')
        : '<p class="sb-muted">Belum ada pegawai. Tambah di Pengaturan → Pegawai.</p>'}
      <h3 class="nk-list-title">Riwayat aktivitas</h3>
      <div class="stock-panel">${(activityLog || []).slice(0, 60).map(x => `<div class="detail-line"><span><b>${esc(x.action)}</b><small>${esc(x.date)} · ${esc(x.user)}</small><small>${esc(nekoNotaTeks(x.detail))}</small></span></div>`).join('') || '<p class="sb-muted">Aktivitas baru akan muncul di sini.</p>'}</div>`;
    content.querySelectorAll('[data-perm]').forEach(c => c.onchange = () => {
      const e = emps[+c.dataset.emp], set = new Set(Array.isArray(e.perms) ? e.perms : baseRolePermission330(e.role));
      if (c.checked) set.add(c.dataset.perm); else set.delete(c.dataset.perm);
      e.perms = [...set]; saveNekoData();
      if (typeof logActivity === 'function') logActivity('Ubah hak akses', `${e.name}: ${e.perms.join(', ') || 'tidak ada'}`);
      notify('Hak akses disimpan.');
    });
  }
  CUSTOM['Pegawai & Hak Akses'] = [renderAkses, 'settings'];

  // ----- Servis & tanda terima (Pro) -----
  const SV_STATUS = ['Diterima', 'Dikerjakan', 'Selesai', 'Diambil'];
  const svList = () => (settingsData.servis = settingsData.servis || []);
  const svMsg = o => `Halo ${o.customer}, ${settingsData.profile.brand || 'kami'} di sini.\nNota servis ${o.id}\nBarang: ${o.item}${o.serial ? ` (${o.serial})` : ''}\nKeluhan: ${o.issue || '-'}\nStatus: ${o.status}\nBiaya: ${rupiah(o.cost)}${o.dp ? `\nDP: ${rupiah(o.dp)} · Sisa: ${rupiah(Math.max(0, o.cost - o.dp))}` : ''}${o.status === 'Selesai' ? '\nBarang sudah bisa diambil.' : ''}${o.status === 'Diambil' && o.warranty ? `\nGaransi sampai ${fmtDate(o.takenAt + o.warranty * 86400000)}` : ''}\nTerima kasih.`;
  function renderServis() {
    const list = svList(), filter = content.dataset.sv || 'Aktif';
    const shown = list.filter(o => filter === 'Semua' || (filter === 'Aktif' ? o.status !== 'Diambil' : o.status === filter));
    content.innerHTML = `${panelTitle('Servis & Tanda Terima', 'nekoHistoryBack()')}
      <button type="button" class="main-action" id="sv-new">${nekoIcon('plus')} Terima servis baru</button>
      <div class="periods">${['Aktif', ...SV_STATUS, 'Semua'].map(x => `<button class="pill ${x === filter ? 'active' : ''}" data-svf="${x}">${x}</button>`).join('')}</div>
      ${shown.map(o => { const i = list.indexOf(o), next = SV_STATUS[SV_STATUS.indexOf(o.status) + 1]; return `<div class="stock-panel nk-sv"><div class="nk-sv-head"><b>${esc(o.id)} · ${esc(o.item)}</b><span class="nk-sv-st st-${SV_STATUS.indexOf(o.status)}">${o.status}</span></div>
        <small>${esc(o.customer)}${o.phone ? ' · ' + esc(o.phone) : ''} · ${fmtDate(o.created)}${o.tech ? ' · Teknisi: ' + esc(o.tech) : ''}</small>
        <p>${esc(o.issue || '-')}</p><small>Biaya ${rupiah(o.cost)}${o.dp ? ` · DP ${rupiah(o.dp)} · sisa ${rupiah(Math.max(0, o.cost - o.dp))}` : ''}${o.takenAt && o.warranty ? ` · Garansi s.d. ${fmtDate(o.takenAt + o.warranty * 86400000)}` : ''}</small>
        <div class="row-actions">${next ? `<button type="button" class="sb-chip primary" data-svn="${i}">Jadikan ${next}</button>` : ''}${o.phone ? `<button type="button" class="sb-chip" data-svwa="${i}">Kabari WA</button>` : ''}<button type="button" class="sb-chip" data-sve="${i}">Ubah</button></div></div>`; }).join('') || '<p class="sb-muted">Belum ada servis di daftar ini.</p>'}`;
    document.getElementById('sv-new').onclick = () => svForm();
    content.querySelectorAll('[data-svf]').forEach(b => b.onclick = () => { content.dataset.sv = b.dataset.svf; renderServis(); });
    content.querySelectorAll('[data-sve]').forEach(b => b.onclick = () => svForm(+b.dataset.sve));
    content.querySelectorAll('[data-svwa]').forEach(b => b.onclick = () => wa(svMsg(list[+b.dataset.svwa]), waTo(list[+b.dataset.svwa].phone)));
    content.querySelectorAll('[data-svn]').forEach(b => b.onclick = () => svNext(+b.dataset.svn));
  }
  function svNext(i) {
    if (blockWrite()) return;
    const o = svList()[i], next = SV_STATUS[SV_STATUS.indexOf(o.status) + 1];
    if (!next) return;
    if (next === 'Diambil') return svTake(o);
    if (!confirm(`Ubah status ${o.id} menjadi ${next}?`)) return;
    svSet(o, next);
  }
  const svPayOpts = sel => (settingsData.payments || ['Tunai']).filter(x => x !== 'Kasbon').map(p => `<option ${p === sel || (isCash(p) && isCash(sel)) ? 'selected' : ''}>${esc(p)}</option>`).join('');
  function svTake(o) {
    const cost = Math.max(0, Math.round(+o.cost || 0)), rest = cost - (+o.dp || 0);
    if (rest < 0) { notify('DP lebih besar dari biaya. Betulkan biayanya dulu lewat Ubah.'); return; }
    openThemedModal(`Barang diambil · ${esc(o.id)}`, `<form class="themed-form" id="sv-pay"><div class="detail-line"><span>Biaya</span><b>${rupiah(cost)}</b></div><div class="detail-line"><span>DP sudah dibayar</span><b>${rupiah(o.dp || 0)}</b></div>
      <p>Sisa yang dibayar sekarang: <b>${rupiah(rest)}</b></p>${rest ? `<label>Dibayar pakai<select name="method">${svPayOpts()}</select></label>` : ''}
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">${rest ? 'Sudah dibayar' : 'Sudah diambil'}</button></div></form>`);
    document.getElementById('sv-pay').onsubmit = e => { e.preventDefault(); if (o.status === 'Diambil') return; const m = new FormData(e.currentTarget).get('method') || 'Tunai'; closeModal(); svSet(o, 'Diambil', m); };
  }
  function svSet(o, next, method) {
    // Dibaca sebelum status berubah: DP servis versi lama hanya dikenali selama belum diambil.
    o.pays = svPays(o);
    o.status = next;
    if (next === 'Selesai') o.doneAt = Date.now();
    if (next === 'Diambil') {
      o.takenAt = Date.now();
      // Pelunasan dicatat sebagai penjualan senilai biaya penuh. Yang masuk laci hari ini hanya sisanya, karena DP sudah masuk saat diterima.
      const total = Math.max(0, Math.round(+o.cost || 0)), dp = +o.dp || 0, split = dp ? [...(total > dp ? [[method, total - dp]] : []), ['DP servis', dp]] : null;
      sales.unshift({ id: 'SRV-' + Date.now() + '-' + idTail(), channel: 'Servis', date: new Date().toLocaleString('id-ID'), timestamp: Date.now(), total, status: 'Lunas', payment: split ? split.map(x => x[0]).join(' + ') : method, count: 1, discount: 0, tax: 0, service: 0, costTotal: Math.max(0, +o.part || 0), ...(o.partKosong ? { partKosong: true } : {}), branch: settingsData.branches[0], member: '', items: [[`Servis: ${o.item}`, 1, total, o.id]], subtotal: total, paid: total, change: 0, note: dp ? `DP ${rupiah(dp)} sudah dibayar` : '', cashier: currentUserName() || '-', servis: o.id, tech: o.tech || '', ...(split ? { split, dpPays: o.pays.map(p => ({ ...p })), dpCash: o.pays.reduce((a, p) => a + (isCash(p.method) ? p.amount : 0), 0) } : {}) });
    }
    if (typeof logActivity === 'function') logActivity('Status servis', `${o.id}: ${next}`);
    saveNekoData(); renderServis();
    if (!window.nekoSaveFailed && o.phone && (next === 'Selesai' || next === 'Diambil') && confirm('Kabari pelanggan lewat WhatsApp?')) wa(svMsg(o), waTo(o.phone));
  }
  // Jualan yang sudah tercatat (dan mungkin sudah terkirim) hanya boleh diubah pemilik di HP pemilik.
  const svKunci = o => !!o && o.status === 'Diambil' && (!isOwner() || !!paired());
  const SV_KUNCI = 'Sudah tercatat sebagai jualan. Kalau salah, minta pemilik membatalkan jualannya, lalu catat ulang.';
  function svForm(i) {
    if (blockWrite()) return;
    const o = Number.isInteger(i) ? svList()[i] : null, kunci = svKunci(o) ? 'readonly' : '', taken = !!o && o.status === 'Diambil', lastPay = o && svPays(o).at(-1), techs = (settingsData.employees || []).map(e => e.name);
    openThemedModal(o ? `Ubah ${o.id}` : 'Terima servis baru', `<form class="themed-form" id="sv-form">
      <div class="form-two"><label>Nama pelanggan<input name="customer" required maxlength="40" value="${esc(o?.customer || '')}"></label><label>No. HP<input name="phone" inputmode="tel" maxlength="24" value="${esc(o?.phone || '')}"></label></div>
      <div class="form-two"><label>Barang / unit<input name="item" required maxlength="50" placeholder="Contoh: HP Samsung A12" value="${esc(o?.item || '')}"></label><label>No. seri / plat<input name="serial" maxlength="30" value="${esc(o?.serial || '')}"></label></div>
      <label>Keluhan<input name="issue" maxlength="120" value="${esc(o?.issue || '')}"></label>
      <div class="form-two"><label>Biaya total<input name="cost" type="number" min="0" inputmode="numeric" value="${+o?.cost || 0}" ${kunci}></label><label>DP dibayar<input name="dp" type="number" min="0" inputmode="numeric" value="${+o?.dp || 0}" ${taken ? 'readonly' : ''}></label></div>
      ${kunci ? `<p class="sb-muted">${SV_KUNCI}</p>` : taken ? '<p class="sb-muted">Sudah diambil: DP tidak bisa diubah. Kalau biayanya diubah, jualannya ikut berubah.</p>' : `<label>DP dibayar pakai<select name="dpMethod">${svPayOpts(lastPay ? lastPay.method : 'Tunai')}</select></label>`}
      <div class="form-two">${lihatModal() ? `<label>Modal suku cadang<input name="part" type="number" min="0" inputmode="numeric" value="${+o?.part || 0}"></label>` : paired() ? `<label>Modal suku cadang<input name="part" type="number" min="0" inputmode="numeric" placeholder="${o ? 'Kosong = tidak diubah' : 'Boleh kosong'}" ${kunci}></label>` : ''}<label>Garansi (hari)<input name="warranty" type="number" min="0" max="365" inputmode="numeric" value="${o ? +o.warranty || 0 : 7}"></label></div>${!o && paired() ? '<p class="sb-muted">Modal kosong = diisi pemilik nanti.</p>' : ''}
      <label>Teknisi<input name="tech" list="sv-techs" maxlength="30" value="${esc(o?.tech || '')}" ${kunci}><datalist id="sv-techs">${techs.map(t => `<option value="${esc(t)}">`).join('')}</datalist></label>
      <button class="gradient-button" type="submit">Simpan</button></form>`);
    const f = document.getElementById('sv-form');
    f.onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f)), raw = d.phone.trim();
      // Nomor lama yang tidak diubah tetap disimpan apa adanya, misalnya telepon rumah.
      const phone = normalizePhone(raw) || (raw && raw === String(o?.phone || '').trim() ? o.phone : '');
      if (raw && !phone) { notify('Nomor HP belum benar. Contoh: 0812 3456 7890'); f.phone.focus(); return; }
      const data = { customer: strip(d.customer.trim()), phone, item: strip(d.item.trim()), serial: strip(d.serial.trim()), issue: strip(d.issue.trim()), cost: Math.max(0, Math.round(+d.cost || 0)), dp: Math.max(0, Math.round(+d.dp || 0)), part: lihatModal() || d.part ? Math.max(0, Math.round(+d.part || 0)) : +o?.part || 0, warranty: Math.max(0, Math.round(+d.warranty || 0)), tech: strip(d.tech.trim()) };
      const terkunci = svKunci(o); // dibaca lagi: bisa saja diambil selagi formulir ini terbuka
      if (terkunci && (data.cost !== Math.max(0, Math.round(+o.cost || 0)) || data.part !== (+o.part || 0) || data.tech !== strip(o.tech || ''))) { notify(SV_KUNCI); return; }
      if (isOwner() || d.part) data.partKosong = undefined; else if (!o) data.partKosong = true;
      if (taken) data.dp = +o.dp || 0;
      if (data.dp > data.cost && (taken || data.cost > 0)) { notify('DP tidak boleh lebih besar dari biaya total.'); return; }
      const uang = [['Biaya', data.cost], ['DP', data.dp], ['Modal suku cadang', d.part && data.part]].filter(x => x[1]);
      if (uang.length && !yakin(f, `Simpan servis ${data.item} untuk ${data.customer}?\n${uang.map(([n, x]) => `${n} ${rupiah(x)}`).join('\n')}`)) return;
      const sale = taken && !terkunci && sales.find(s => s.servis === o.id && s.status !== 'Void');
      if (sale && data.cost !== +sale.total) {
        if (data.cost < (+sale.returned || 0)) { notify('Biaya tidak boleh lebih kecil dari yang sudah diretur.'); return; }
        const method = sale.split ? (sale.split.find(x => x[0] !== 'DP servis') || ['Tunai'])[0] : sale.payment, cut = sale.split ? data.dp : 0;
        if (sale.split) { sale.split = [...(data.cost > cut ? [[method, data.cost - cut]] : []), ['DP servis', cut]]; sale.payment = sale.split.map(x => x[0]).join(' + '); }
        sale.total = sale.subtotal = sale.paid = data.cost; sale.items[0][2] = data.cost;
        logActivity('Ubah biaya servis', `${o.id}: ${rupiah(o.cost)} jadi ${rupiah(data.cost)}`);
      }
      if (sale) { sale.costTotal = data.part; sale.tech = data.tech; if ('partKosong' in data) delete sale.partKosong; }
      if (!taken) {
        const pays = o ? svPays(o) : [], add = data.dp - pays.reduce((a, p) => a + p.amount, 0);
        if (add) pays.push({ at: Date.now(), amount: add, method: d.dpMethod || 'Tunai' });
        else if (pays.length && d.dpMethod) pays.at(-1).method = d.dpMethod; // salah pilih metode dibetulkan
        data.pays = pays;
      }
      if (o) Object.assign(o, data);
      else { const n = svList().length + 1; svList().unshift({ id: `SV-${String(n).padStart(4, '0')}`, status: 'Diterima', created: Date.now(), ...data }); }
      saveNekoData(); closeModal(); renderServis(); notify('Servis disimpan.');
      if (!window.nekoSaveFailed && !o && data.phone && confirm('Kirim tanda terima ke pelanggan lewat WhatsApp?')) wa(svMsg(svList()[0]), waTo(data.phone));
    };
  }
  CUSTOM['Servis'] = [renderServis, 'sales'];

  // ----- Varian & paket barang (Pro) -----
  function renderVarian() {
    const base = products.filter(p => !p.variantOf && !Array.isArray(p.bundle) && !isJasa(p));
    const groupsV = {}; products.forEach(p => { if (p.variantOf) (groupsV[p.variantOf] = groupsV[p.variantOf] || []).push(p); });
    const bundles = products.filter(p => Array.isArray(p.bundle) || p.type === 'Paket');
    content.innerHTML = `${panelTitle('Varian & Paket Barang', 'nekoHistoryBack()')}
      <div class="stock-panel"><h3>Buat varian</h3><p class="sb-muted">Contoh: Kaos → S, M, L. Setiap varian jadi barang sendiri dengan stok sendiri.</p>
        <form class="themed-form" id="var-form"><label>Barang induk<select name="base">${base.map(p => `<option>${esc(p.name)}</option>`).join('')}</select></label>
        <label>Pilihan (pisahkan dengan koma)<input name="vals" required placeholder="S, M, L, XL"></label><button class="gradient-button" type="submit">Simpan varian</button></form>
        ${Object.entries(groupsV).map(([b, vs]) => `<div class="detail-line"><span>${esc(b)}<small>${vs.map(v => esc(v.name.slice(b.length).trim())).join(', ')}</small></span></div>`).join('')}</div>
      <div class="stock-panel"><h3>Paket / bundel</h3><p class="sb-muted">Gabungan beberapa barang dengan satu harga. Stok barang isinya ikut berkurang saat paket terjual.</p>
        <button type="button" class="gradient-button nk-paket-baru" onclick="nekoPaketBaru()">Buat paket</button>
        ${bundles.map(b => `<button type="button" class="detail-line nk-paket-baris" onclick="addProduct(${products.indexOf(b)})"><span>${esc(b.name)}<small>${b.bundle ? b.bundle.map(([n, q]) => `${jml(q)}× ${esc(n)}`).join(', ') : 'Belum ada isinya'}</small></span><b>${rupiah(b.price)}</b></button>`).join('')}</div>
      <p class="sb-muted">Harga berbeda per channel (GoFood/Grab/Shopee) diatur lewat fitur Harga ojol; diskon per barang atau kategori lewat Diskon & member.</p>`;
    document.getElementById('var-form').onsubmit = e => {
      e.preventDefault();
      if (blockWrite()) return;
      const f = e.currentTarget, p = products.find(x => x.name === f.base.value);
      if (!p) return;
      const vals = [...new Set(f.vals.value.split(',').map(v => strip(v.trim())).filter(Boolean))];
      let made = 0;
      vals.forEach(v => { const name = `${p.name} ${v}`; if (products.some(x => x.name.toLowerCase() === name.toLowerCase())) return; products.push({ ...p, name, stock: 0, variantOf: p.name, bundle: undefined }); made++; });
      if (made) saveNekoData(); renderVarian(); notify(made ? `${made} varian dibuat. Isi stoknya di Hitung Stok.` : 'Varian sudah ada.');
    };
  }
  CUSTOM['Varian & Paket'] = [renderVarian, 'products'];
  window.nekoPaketBaru = () => nekoBarangBaru('Paket');
  window.nekoBarangBaru = jenis => { const lama = document.getElementById('new-product-form'); addProduct(); const f = document.getElementById('new-product-form'); if (!f || f === lama) return; f.elements.type.value = jenis; f.elements.type.dispatchEvent(new Event('change')); };
  // Form barang yang dibuka dari halaman ini kembali ke halaman ini sesudah disimpan atau dihapus.
  const baseRenderProducts = renderProducts;
  renderProducts = function () { applyHpp(); if (activeModule === 'Varian & Paket') CUSTOM['Varian & Paket'][0](); else if (activeModule === 'Operasional') renderOperations(); else baseRenderProducts.apply(this, arguments); };

  // ----- Laporan Pro: per pegawai dan servis -----
  RPT.push('Penjualan per Pegawai', 'Servis & Komisi');
  reportDescriptions['Penjualan per Pegawai'] = 'Siapa yang melayani, berapa transaksinya';
  reportDescriptions['Servis & Komisi'] = 'Servis per teknisi dan komisinya';
  const baseBuild330d = buildReport;
  buildReport = function (name, r) {
    if (name === 'Penjualan per Pegawai') {
      const g = groupBy(salesIn(r), s => s.cashier || 'Belum tercatat', saleGross), total = g.reduce((a, x) => a + x[1].v, 0);
      return { cards: g.slice(0, 4).map(([k, x]) => [k, rupiah(x.v)]), head: ['Pegawai', 'Transaksi', 'Total', 'Porsi'], rows: g.map(([k, x]) => [k, x.n, x.v, pct(x.v, total)]),
        note: 'Penjualan sebelum versi 3.3.0 belum mencatat nama pegawai.' };
    }
    if (name === 'Servis & Komisi') {
      // sisa = bagian yang tidak dibatalkan dan tidak diretur. Servis lama tanpa jualan dihitung penuh.
      const rate = +settingsData.servisKomisi || 0, sisaServis = s => s.status === 'Void' || (barisJual(s)[0]?.q === 0 && returOf(s).length) ? 0 : sisaRetur(s), sisa = new Map(sales.filter(s => s.servis).map(s => [s.servis, sisaServis(s)]));
      // Servis dari HP kasir dibaca dari jualannya: daftar servisnya tidak ada di HP ini. Hanya jualan servis yang punya tech.
      const kiriman = sales.filter(s => s.device && s.tech != null).map(s => ({ sale: s, tech: s.tech, cost: s.total, part: s.costTotal, takenAt: s.timestamp }));
      const bagian = o => o.sale ? sisaServis(o.sale) : sisa.get(o.id) ?? 1, biaya = o => Math.round((+o.cost || 0) * bagian(o)), done = [...svList(), ...kiriman].filter(o => o.takenAt && bagian(o) > 0 && inRange(localISO(new Date(o.takenAt)), r));
      const g = {}; done.forEach(o => { const k = o.tech || '-'; g[k] = g[k] || { n: 0, v: 0, m: 0 }; g[k].n++; g[k].v += biaya(o); g[k].m += Math.max(0, (+o.cost || 0) - (+o.part || 0)) * bagian(o); });
      // Dari komisi dan persennya, modal suku cadang bisa dihitung balik: hanya ditampilkan ke pemilik.
      const semua = lihatModal(), rows = Object.entries(g).map(([k, x]) => [k, x.n, x.v, ...(semua ? [Math.round(x.m * rate / 100)] : [])]);
      return { cards: [['Servis selesai diambil', done.length], ['Pendapatan servis', rupiah(sumBy(done, biaya))], ...(semua ? [['Komisi teknisi', jml(rate) + '% dari jasa']] : [])],
        head: ['Teknisi', 'Servis', 'Total', ...(semua ? ['Komisi'] : [])], rows, note: !semua ? '' : 'Komisi = persen × (biaya − modal suku cadang). Ubah persennya di halaman Servis.' };
    }
    return baseBuild330d.apply(this, arguments);
  };
  const PRO_RPT = ['Penjualan per Pegawai', 'Servis & Komisi'];
  // Persen komisi teknisi diatur di halaman Servis.
  const baseServis330 = CUSTOM['Servis'][0];
  CUSTOM['Servis'][0] = function () {
    baseServis330.apply(this, arguments);
    content.insertAdjacentHTML('beforeend', `<label class="nk-komisi">Komisi teknisi (% dari jasa)<input type="number" min="0" max="100" inputmode="numeric" id="sv-kom" value="${+settingsData.servisKomisi || 0}"></label>`);
    document.getElementById('sv-kom').onchange = e => { settingsData.servisKomisi = Math.min(100, Math.max(0, +e.target.value || 0)); saveNekoData(); notify('Komisi disimpan.'); };
  };
  renderServis = CUSTOM['Servis'][0];

  // Halaman Pro lewat Atur Fitur; tanpa Pro diarahkan ke paket.
  [['Servis', 'servis'], ['Varian & Paket', 'varian']].forEach(([page, key]) => {
    const base = CUSTOM[page][0];
    CUSTOM[page][0] = function () { if (featureLock(key)) { showWorkspace('Atur Fitur'); planUpsell('Pro', FEATURES.find(f => f[0] === key)[1]); return; } return base.apply(this, arguments); };
  });
  const baseFeatures330d = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures330d.apply(this, arguments);
    const tiles = content.querySelector('.sb-tiles');
    if (tiles && isOwner()) tiles.insertAdjacentHTML('beforeend', `<button type="button" onclick="showWorkspace('Pegawai & Hak Akses')">${nekoIcon('users')}<span>Pegawai &amp; hak akses</span></button>`);

  };
  // ===================== 3.3.0 tahap 5: HP kasir tambahan (multi-HP) =====================
  // Pemilik membuat kode sambung (10 menit). HP kasir memakai kode itu, lalu mengirim jualannya lewat server;
  // HP pemilik mengambil jualan itu dan mengirim daftar barang terbaru. Belum terkirim (offline) = antre di HP kasir.
  const paired = () => settingsData.paired && !settingsData.paired.revoked ? settingsData.paired : null;
  const catalogOf = () => ({
    products: products.map(p => ({ ...p, img: String(p.img || '').startsWith('data:') ? 'assets/logo.webp' : p.img })),
    features: { ...(ui().features || {}) }, payments: settingsData.payments, categories: settingsData.categories, channels: settingsData.channels,
    tax: settingsData.tax, service: settingsData.service, brand: settingsData.profile.brand,
    // Semua yang ikut menentukan harga. Data member (nama & nomor pelanggan) sengaja tidak dikirim.
    retail: retailPricing, promos: readLS('neko-promo-rules', []), units: readLS('neko-unit-rules', {}), discounts: settingsData.discounts || [], ojolPct: ui().ojolPct ?? 20, barcodes: barcodeRegistry,
  });
  // ----- Foto produk ke HP kasir lewat file. Disimpan terpisah: tidak ikut catatan toko, cadangan, atau sinkron. -----
  const FOTO_KASIR = 'neko-foto-kasir', JENIS_FOTO = 'foto-produk';
  // Hanya 5 huruf sidik nomor toko: cukup untuk mengenali toko lain, nomor HP-nya tidak bisa ditebak dari file.
  const tandaToko = hp => nekoSha256Hex('foto-produk|' + normalizePhone(hp)).slice(0, 5);
  let fotoRaw = null, fotoIsi = new Map();
  const bacaFoto = () => {
    const raw = localStorage.getItem(FOTO_KASIR) || '';
    if (raw !== fotoRaw) { fotoRaw = raw; let d = {}; try { d = JSON.parse(raw); } catch (e) {} fotoIsi = new Map(paired() && d.toko === tandaToko(paired().phone) && Array.isArray(d.foto) ? d.foto : []); }
    return fotoIsi;
  };
  window.nekoFotoKasir = nama => paired() ? bacaFoto().get(nama) : '';
  // Bukan HP kasir toko itu lagi: semua fotonya dibuang. Nama yang sudah tidak ada dibuang juga, supaya barang baru bernama sama tidak memakai foto lama.
  // shortcut: dua barang yang bertukar nama di antara dua sinkron tidak terbaca, sampai barang punya nomor tetap.
  const rapikanFoto = () => {
    if (!localStorage.getItem(FOTO_KASIR)) return;
    fotoRaw = null;
    const ada = new Set(products.map(p => p.name)), semua = [...bacaFoto()], sisa = semua.filter(([n]) => ada.has(n));
    if (!sisa.length) localStorage.removeItem(FOTO_KASIR);
    else if (sisa.length < semua.length) try { localStorage.setItem(FOTO_KASIR, JSON.stringify({ toko: tandaToko(paired().phone), foto: sisa })); } catch (e) { localStorage.removeItem(FOTO_KASIR); }
  };
  rapikanFoto();
  const muatGambar = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im.width && im.height ? im : null); im.onerror = () => ok(null); im.src = src; });
  async function buatFoto() {
    const foto = [];
    for (const p of products) {
      const im = fotoBarang(p) && await muatGambar(p.img);
      if (!im) continue;
      const c = document.createElement('canvas'), k = Math.min(1, 160 / Math.max(im.width, im.height)), x = c.getContext('2d');
      c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      foto.push([p.name, c.toDataURL('image/jpeg', 0.75)]);
    }
    return { app: 'NEKO POS', jenis: JENIS_FOTO, version: 1, toko: tandaToko(settingsData.account?.phone), foto };
  }
  async function kartuFoto() {
    const info = document.getElementById('foto-info'), tombol = document.getElementById('foto-kirim'), isi = await buatFoto(), n = isi.foto.length;
    info.textContent = n ? `Kirim foto produk ke HP kasir lewat WhatsApp. ${n} foto, sekitar ${Math.max(0.1, JSON.stringify(isi).length / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB. Di HP kasir: buka profil, lalu Pasang foto produk.` : 'Belum ada barang yang punya foto.';
    tombol.disabled = !n;
    tombol.onclick = async () => {
      const nama = String(settingsData.profile.brand || 'toko').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'toko';
      if (await unduhJson(`foto-produk-${nama}.json`, isi)) notify('File foto produk siap. Kirim ke HP kasir.');
    };
  }
  window.nekoPasangFoto = () => {
    const f = document.createElement('input');
    // Android hanya menyaring jenisnya, dan file dari WhatsApp sering tercatat octet-stream.
    f.type = 'file'; f.accept = 'application/*,text/*'; f.hidden = true; f.id = 'foto-file';
    document.getElementById('foto-file')?.remove(); document.body.appendChild(f);
    f.onchange = () => { const x = f.files[0]; f.remove(); if (x) pasangFoto(x); };
    f.click();
  };
  async function pasangFoto(file) {
    const tolak = m => notify(m + ' Tidak ada yang diubah.'), pr = paired();
    if (!pr) return;
    if (file.size > 10 * 1024 * 1024) return tolak('File terlalu besar untuk foto produk.');
    let b = null;
    try { b = JSON.parse(await file.text()); } catch (e) { return tolak('File ini rusak atau bukan file foto produk.'); }
    if (b?.app !== 'NEKO POS' || b.jenis !== JENIS_FOTO) return tolak('Ini bukan file foto produk. Minta pemilik menekan Kirim foto produk di halaman HP Kasir.');
    if (b.toko !== tandaToko(pr.phone)) return tolak('File foto ini milik toko lain.');
    const bentuk = Array.isArray(b.foto) && b.foto.length && b.foto.every(x => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' && typeof x[1] === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(x[1]));
    if (!bentuk) return tolak('Isi file foto ini rusak.');
    for (const x of b.foto) if (!await muatGambar(x[1])) return tolak('Ada foto yang rusak di file ini.');
    if (paired() !== pr) return; // dikeluarkan atau pindah toko selagi memeriksa
    const ada = new Set(products.map(p => p.name)), foto = b.foto.filter(x => ada.has(x[0]));
    if (!foto.length) return tolak('Tidak ada foto yang cocok dengan barang di HP ini. Sambungkan internet dulu supaya daftar barang terbaru masuk.');
    const semula = localStorage.getItem(FOTO_KASIR), UJI = 'neko-foto-uji';
    try {
      localStorage.setItem(FOTO_KASIR, JSON.stringify({ toko: b.toko, foto }));
      localStorage.setItem(UJI, 'x'.repeat(300000)); // harus tetap ada ruang untuk jualan
    } catch (e) {
      localStorage.removeItem(UJI); localStorage.removeItem(FOTO_KASIR);
      if (semula) try { localStorage.setItem(FOTO_KASIR, semula); } catch (x) {}
      return tolak('Memori HP tidak cukup untuk foto produk. Jualan tetap bisa seperti biasa.');
    }
    localStorage.removeItem(UJI);
    closeProfile();
    if (['POS/Kasir', 'Produk'].includes(activeModule) && !document.getElementById('modal').classList.contains('open')) showWorkspace(activeModule);
    notify(`${foto.length} foto produk terpasang.`);
  }
  // Sisa kasbon yang berasal dari HP kasir, dikirim balik kalau berubah. Tanda "ks" = yang terakhir diterima server; seen = pembayaran kasir yang sudah diproses.
  // Kasbon milik pemilik sendiri tidak pernah ikut, dan nama pembeli tidak dikirim.
  const kbSkip = new Set(), ofKasir = s => s.device && (s.payment === 'Kasbon' || s.status === 'Void' || +s.returned > 0); // yang dibatalkan dan diretur ikut, supaya laci HP kasir sama
  function kasbonChanges() {
    const out = [], byNote = new Map(receivables.map(r => [r.note, r]));
    const add = (o, id, r, gone) => {
      const x = { id, amount: r ? +r.amount || 0 : 0, paid: r ? +r.paid || 0 : 0, seen: +o.kseen || 0, void: gone }, sig = [x.amount, x.paid, x.seen, gone].join();
      if (o.ks !== sig && !kbSkip.has(id) && (o.ks || x.paid || x.seen || gone || (o.total !== undefined && x.amount !== +o.total))) out.push({ o, sig, x });
    };
    sales.filter(ofKasir).forEach(s => { const gone = s.status === 'Void', r = gone || s.payment === 'Kasbon' ? byNote.get('Kasbon ' + s.id) : { amount: s.total, paid: s.returned }; if (r || gone) add(s, s.id, r, gone); }); // bukan kasbon: paid = yang diretur
    receivables.filter(r => r.ref).forEach(r => add(r, r.ref, r, false));
    return out;
  }
  // ----- Uang dari HP kasir yang baru sampai sesudah ditutup -----
  // Tiap bagian masuk ke satu Tutup Malam (dan satu Tutup Shift) yang mencakup jamnya. Yang masih akan dihitung Tutup Malam berikutnya tidak disentuh.
  const shiftTutup = x => { const m = /^(\d+)\/(\d+)\/(\d+)\D+(\d+)\D(\d+)\D(\d+)/.exec(x.closedAt || ''); return x.closedMs || (m ? +new Date(m[3], m[2] - 1, m[1], m[4], m[5], m[6]) : 0); };
  function masukTutup(bagian, { since, lewat }) {
    const tutup = settingsData.closings || [], kena = new Set(), total = settingsData.susulan || {}, jualKena = new Set();
    // Catatan tutup versi lama tidak punya semua kolom: yang tidak ada dibiarkan tidak ada.
    const tambah = (o, k, n) => { if (typeof o[k] === 'number') o[k] += n; };
    bagian.forEach(({ jenis, at, tunai, nilai, sale }) => {
      if (!(at > 0)) return;
      let malam = null, ada = false;
      if (at < since || lewat(at)) tutup.forEach(c => { if (c.at > at && (!malam || c.at < malam.at)) malam = c; });
      // Tutup Malam yang pertama hanya mencakup 24 jam.
      if (malam && !tutup.some(c => c.at <= at) && at < malam.at - 24 * 3600000) malam = null;
      if (malam && (jenis === 'jual' || tunai)) {
        if (jenis === 'jual') { tambah(malam, 'omzet', nilai); tambah(malam, 'untung', nilai - Math.round(costOf(sale))); tambah(malam, 'pembeli', 1); tambah(malam, 'tunai', tunai); }
        tambah(malam, 'laci', tunai); kena.add(malam); ada = true;
      }
      const shift = tunai && cashShifts.find(x => x.status === 'Tutup' && (+x.startedAt || 0) <= at && at < shiftTutup(x));
      if (shift) { tambah(shift, 'difference', -tunai); kena.add(shift); ada = true; }
      if (!ada || (jenis === 'dp' && jualKena.has(sale))) return; // DP sudah termasuk di jumlah jualannya
      if (jenis === 'jual') jualKena.add(sale);
      total[jenis] = (+total[jenis] || 0) + nilai;
    });
    if (!kena.size) return;
    kena.forEach(o => { o.susul = 1; logActivity('Tutup dibetulkan', tutupBaris(o)); });
    settingsData.susulan = total;
  }
  function tutupBaris(o) {
    const malam = 'omzet' in o, d = new Date(malam ? o.at : shiftTutup(o)), selisih = malam ? o.dihitung == null || o.laci == null ? null : o.dihitung - o.laci - (+o.awal || 0) : o.difference;
    return `Tutup ${malam ? 'Malam' : 'Shift'} ${d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} jam ${d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} dibetulkan: ` + [malam && `terjual ${rupiah(o.omzet)}`,
      malam ? o.laci == null ? `jualan tunai ${rupiah(o.tunai)}` : `laci seharusnya ${rupiah(o.laci + (+o.awal || 0))}` : o.difference != null && `laci seharusnya ${rupiah(o.closingCash - o.difference)}`,
      selisih != null && `selisih ${selisih < 0 ? '− ' : ''}${rupiah(Math.abs(selisih))}`].filter(Boolean).join(', ');
  }
  // Jualan HP kasir berjam salah yang tidak tercakup tutup mana pun: Tutup Malam pertama hanya mencakup 24 jam. Hanya keterangan, tidak ikut hitungan apa pun.
  // shortcut: hanya jam sebelum HP kasir disambungkan yang dikenali; jam mundur sesudah itu tidak bisa dibedakan dari jualan lama yang benar.
  function belumTutup() {
    const l = sales.filter(s => s.jamMundur && s.status !== 'Void' && s.payment !== 'Kasbon'), tutup = settingsData.closings || [];
    if (!l.length || (ui().lastClose && !tutup.length)) return { l: [], tunai: 0, lain: 0 };
    const batas = Math.min(Date.now(), ...tutup.map(c => +c.at || 0)) - 24 * 3600000;
    const luar = l.filter(s => s.timestamp < batas && !cashShifts.some(x => (+x.startedAt || 0) <= s.timestamp && (x.status !== 'Tutup' || s.timestamp < shiftTutup(x))));
    const dp = s => (s.split || []).reduce((a, x) => a + (x[0] === 'DP servis' ? +x[1] || 0 : 0), 0); // DP dihitung pada hari diterima
    return luar.reduce((a, s) => {
      const uang = Math.max(0, saleGross(s) - dp(s)), tunai = Math.min(uang, Math.max(0, saleCash(s) - (+s.returned || 0)));
      return { l: a.l, tunai: a.tunai + tunai, lain: a.lain + uang - tunai };
    }, { l: luar, tunai: 0, lain: 0 });
  }
  window.nekoBelumTutup = () => {
    const { tunai, lain } = isOwner() && !settingsData.paired ? belumTutup() : { tunai: 0, lain: 0 };
    return tunai + lain ? `<div class="sb-card" id="m-luar"><h4>${nekoIcon('alert')}${rupiah(tunai + lain)} dari HP kasir belum masuk tutup mana pun</h4>
      ${tunai && lain ? `<div class="sb-line"><span>Tunai</span><b>${rupiah(tunai)}</b></div><div class="sb-line"><span>Bukan tunai</span><b>${rupiah(lain)}</b></div>` : ''}
      <div class="sb-line"><small>Jam HP kasir pernah salah. Uang${tunai && lain ? '' : tunai ? ' tunai' : ' bukan tunai'} ini tidak ikut angka di layar ini, jadi hitung terpisah.</small></div>
      <button type="button" class="soft-button" onclick="nekoSudahDihitung()">Sudah dihitung</button></div>` : '';
  };
  window.nekoSudahDihitung = () => {
    if (!isOwner() || paired() || blockWrite()) return;
    belumTutup().l.forEach(s => { delete s.jamMundur; });
    document.getElementById('m-luar')?.remove(); // isian laci di halaman ini tetap
    saveNekoData(); notify('Keterangan ditutup. Hitungan tidak berubah.');
  };
  const tutupSusul = () => [...(settingsData.closings || []), ...cashShifts].filter(o => o.susul);
  function catatanTutup() {
    const t = settingsData.susulan, l = t ? tutupSusul() : [];
    if (!l.length) return [];
    const isi = [['jual', 'Jualan'], ['kasbon', 'Bayar kasbon'], ['dp', 'DP servis']].filter(([k]) => +t[k]).map(([k, n]) => `${n} ${rupiah(+t[k])}`).join(', ');
    return [[`${isi} dari HP kasir baru sampai`, l.slice(-3).map(tutupBaris).join('. ') + (l.length > 3 ? `. Dan ${l.length - 3} catatan tutup lainnya` : ''), 'Mengerti', 'nekoSusulanDibaca()']];
  }
  window.nekoSusulanDibaca = () => {
    if (!isOwner() || paired() || blockWrite()) return;
    tutupSusul().forEach(o => { delete o.susul; });
    delete settingsData.susulan;
    saveNekoData(); notify('Keterangan ditutup. Rinciannya ada di riwayat aktivitas.');
    if (activeModule === 'Dashboard') showWorkspace('Dashboard');
  };
  // Daftar HP di sini bisa tertinggal: kodenya dipakai belakangan, atau aplikasi ditutup sebelum sempat dicek. Pemilik yang belum pernah membuka HP Kasir tidak pernah bertanya ke server.
  let ownerBusy = false, cekPair = true;
  const tungguKasir = () => (settingsData.pairDevices || []).length || Date.now() < (settingsData.pairTunggu || 0) || (cekPair && settingsData.pairLimit !== undefined);
  // Satu jalan masuk jualan dari HP lain, dipakai ownerSync dan file jualan pegawai. have = nomor yang sudah ada, dilewati. masuk = bagian untuk masukTutup.
  function terimaJualan(sale, device, have, masuk, lengkapi) {
    if (!sale || !sale.id) return false;
    sale = cleanSale(sale);
    if (!sale.id || have.has(sale.id)) return false;
    have.add(sale.id);
    // Barangnya bisa sudah diganti nama sejak dijual. Diganti sebelum stok, titipan, dan modal dihitung.
    [...sale.items.map(it => [it, 0]), ...(sale.modalBelum || []).map(b => [b, 1])].forEach(([o, k]) => { o[k] = namaKini(o[k], sale.timestamp); });
    sale.device = strip(String(device || 'HP kasir'));
    lengkapi(sale);
    tandaiKiriman(sale); tandaiTitipan(sale); sales.unshift(sale); applySaleStock(sale);
    masuk.push({ jenis: 'jual', at: sale.timestamp, tunai: saleCash(sale), nilai: saleNet(sale), sale }, ...(sale.dpPays || []).filter(p => isCash(p.method)).map(p => ({ jenis: 'dp', at: p.at, tunai: p.amount, nilai: p.amount, sale })));
    // Utang dari HP kasir harus muncul di daftar Kasbon pemilik.
    if (sale.payment === 'Kasbon') receivables.push({ name: sale.member || 'Tanpa nama', phone: normalizePhone(sale.debtorPhone || ''), amount: sale.total, paid: 0, due: '', note: 'Kasbon ' + sale.id, created: sale.timestamp || Date.now(), date: localISO(new Date(sale.timestamp || Date.now())) });
    return true;
  }
  // Kasbon yang dicatat tanpa jualan. Hasilnya nama yang ngutang, atau kosong kalau nomornya sudah ada.
  function terimaKasbon(p, device) {
    if (receivables.some(x => x.ref === p.saleId)) return '';
    const name = strip(String(p.name || 'Tanpa nama')).slice(0, 60);
    receivables.push({ ref: String(p.saleId), name, phone: normalizePhone(p.phone || ''), amount: +p.amount || 0, paid: 0, due: '', note: strip(String(p.note || '')), created: +p.at || Date.now(), date: localISO(new Date(+p.at || Date.now())), device });
    return name;
  }
  // File pegawai tidak membawa modal: diisi dari barang pemilik. Servis dan barang yang sudah dihapus ditandai "modal belum diisi", bukan 0.
  function isiModalFile(s) {
    if (s.payment === 'Kasbon') s.status = 'Kasbon'; // pembayarannya dicatat ulang oleh pemilik
    delete s.itemCosts; delete s.modalBelum; delete s.partKosong;
    s.costTotal = 0;
    if (s.channel === 'Servis') { s.partKosong = true; return; }
    s.costTotal = modalJual(s.items.map(([name, qty]) => ({ name, qty })));
    if (s.items.length > 1) s.itemCosts = modalBaris(s);
    const belum = [...barisBelum(s.items), ...s.items.flatMap((it, i) => it[1] > 0 && unitCost(it[0]) === undefined ? [[i, it[0], it[1]]] : [])];
    if (belum.length) s.modalBelum = belum;
  }
  // Jualan dari file pegawai ditambahkan ke catatan pemilik, tidak mengganti apa pun.
  function fileJualan(b) {
    const jendela = isi => openThemedModal('Pulihkan data', `<div class="themed-form">${isi}</div>`), mengerti = '<button type="button" class="gradient-button" onclick="closeModal()">Mengerti</button>';
    const tolak = t => jendela(`<p><b>Ini file jualan pegawai, bukan cadangan toko.</b></p><p>${t} Catatan di HP ini tidak berubah.</p>${mengerti}`);
    if (b.version !== 1) return tolak('File ini dibuat aplikasi yang lebih baru. Perbarui aplikasi, lalu pilih lagi filenya.');
    if (!settingsData.account || !isOwner() || settingsData.paired) return tolak('Hanya pemilik yang bisa memasukkan jualannya, di HP pemilik. Masuk dulu dengan PIN pemilik.');
    if (String(b.toko?.nomor || '') !== String(settingsData.account.phone)) return tolak(`Jualannya milik toko lain${b.toko?.nama ? `, ${esc(b.toko.nama)}` : ''}, jadi tidak bisa dimasukkan ke sini.`);
    if (window.nekoSaveFailed || nekoArsip.hilang) return tolak('Sebagian catatan di HP ini belum tersimpan atau belum terbaca, jadi jualannya bisa tercatat salah. Betulkan itu dulu, lalu pilih lagi filenya. Jangan hapus filenya.');
    if (blockWrite()) return;
    const isi = k => (Array.isArray(b[k]) ? b[k] : []).filter(x => x && typeof x === 'object'), hp = b.hpKasir ? `HP ${esc(b.hpKasir)}` : 'HP pemilik';
    const semua = isi('jualan').filter(s => s.id && s.status !== 'Void'), ada = new Set(sales.map(s => s.id)), baru = [];
    semua.forEach(mentah => { const s = cleanSale(mentah); if (s.id && !ada.has(s.id)) { ada.add(s.id); baru.push([mentah, s]); } });
    const kasbon = isi('kasbon').filter(k => k.ref && !k.jualan && +k.amount > 0 && !receivables.some(r => r.ref === k.ref)), cari = id => sales.find(s => s.id === id) || baru.find(x => x[1].id === id)?.[1];
    // Yang tidak dimasukkan sendiri, supaya tidak tercatat dua kali. Yang sudah dikerjakan pemilik hilang dari daftar.
    const waktu = t => +t > 0 ? new Date(+t).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '', baris = (judul, ket, nilai) => `<div class="detail-line"><span>${judul}<small>${ket}</small></span><b>${nilai}</b></div>`;
    const daftar = () => {
      const retur = isi('retur').filter(r => { const s = cari(r.saleId), l = isi('retur').filter(x => x.saleId === r.saleId); return s && s.status !== 'Void' && (+s.returned || 0) + 1 < sumBy(l, x => x.amount); });
      const batal = (Array.isArray(b.batal) ? b.batal : []).filter(id => cari(id)?.status !== 'Void');
      const bayar = isi('bayar').filter(p => !(p.id && (settingsData.pairPayIds || []).includes(p.id)) && !receivables.some(r => (r.pays || []).some(y => y.at === p.at && y.amount === p.amount)));
      const manual = isi('kasbon').filter(k => !k.ref && !k.jualan && !receivables.some(r => r.created === k.created && r.name === k.name));
      const bagian = (judul, ket, l) => l.length ? `<div class="stock-panel"><h3>${judul}</h3><p class="muted">${ket}</p>${l.join('')}</div>` : '';
      return bagian('Retur yang harus diulang', 'Buka jualannya di Catatan Penjualan, lalu ketuk Retur Item.', retur.map(r => baris(esc(nekoNota(r.saleId)), esc([waktu(r.at), ...(r.items || []).map(x => Array.isArray(x) ? `${jml(+x[1] || 0)} ${x[0]}` : `${jml(+x.qty || 0)} ${x.name}`)].filter(Boolean).join(' · ')), rupiah(+r.amount || 0))))
        + bagian('Bayar kasbon', 'Cocokkan dulu dengan uangnya. Yang belum ada, catat di halaman Kasbon.', bayar.map(p => baris(esc(p.name || 'Tanpa nama'), esc([waktu(p.at), p.method].filter(Boolean).join(' · ')), rupiah(+p.amount || 0))))
        + bagian('Kasbon tanpa jualan', 'Yang belum ada, catat di halaman Kasbon.', manual.map(k => baris(esc(k.name || 'Tanpa nama'), esc([waktu(k.created), k.note].filter(Boolean).join(' · ')), rupiah(+k.amount || 0))))
        + bagian('Dibatalkan pegawai', 'Tidak dimasukkan. Kalau masih tercatat di sini, batalkan dari Catatan Penjualan.', batal.map(id => baris(esc(nekoNota(id)), cari(id) ? 'Masih tercatat di sini' : 'Tidak ada di catatan ini', '')));
    };
    const jam = baru.map(x => +x[1].timestamp).filter(t => t > 0), jumlah = [baru.length && `${baru.length} jualan`, kasbon.length && `${kasbon.length} kasbon`].filter(Boolean).join(' dan ');
    jendela(`<p><b>Jualan dari ${hp}.</b> File dibuat ${esc(waktu(Date.parse(b.createdAt)))}.</p>
      <div class="stock-panel"><div class="detail-line"><span>Jualan di file</span><b>${semua.length}</b></div><div class="detail-line"><span>Sudah ada di catatan</span><b>${semua.length - baru.length}</b></div><div class="detail-line"><span>Akan ditambahkan</span><b>${baru.length}</b></div>
      ${kasbon.length ? `<div class="detail-line"><span>Kasbon tanpa jualan, ditambahkan</span><b>${kasbon.length}</b></div>` : ''}<div class="detail-line"><span>Total jualan yang ditambahkan</span><b>${rupiah(sumBy(baru, x => x[1].total))}</b></div></div>
      ${jumlah ? `<p class="sb-muted">${jam.length ? `Jualan ${waktu(Math.min(...jam))} sampai ${waktu(Math.max(...jam))}. ` : ''}Stok, titipan, dan kasbon ikut dihitung. Modalnya memakai modal barang sekarang. Catatan lain tidak diganti.</p>` : '<p>Tidak ada jualan baru. Semuanya sudah ada di catatan ini.</p>'}
      ${daftar()}${jumlah ? `<button type="button" class="gradient-button" id="fj-masuk">Masukkan ${jumlah}</button><button type="button" class="soft-button" onclick="closeModal()">Batal</button>` : mengerti}`);
    const tombol = document.getElementById('fj-masuk');
    if (tombol) tombol.onclick = () => {
      if (blockWrite()) return;
      applyHpp();
      const have = new Set(sales.map(s => s.id)), masuk = [], rentang = rentangMalam(); // dibaca sebelum jualannya ditambahkan
      const jadi = baru.sort((x, y) => x[1].timestamp - y[1].timestamp).filter(([mentah]) => terimaJualan(mentah, mentah.device || b.hpKasir || 'File pegawai', have, masuk, isiModalFile));
      const utang = kasbon.filter(k => terimaKasbon({ saleId: k.ref, name: k.name, phone: k.phone, amount: k.amount, note: k.note, at: k.created }, strip(String(b.hpKasir || 'File pegawai'))));
      masukTutup(masuk, rentang);
      settingsData.pairCatalogSig = ''; kbSkip.clear();
      const hasil = `${jadi.length} jualan ${rupiah(sumBy(jadi, x => x[1].total))}${utang.length ? ` dan ${utang.length} kasbon` : ''}`;
      logActivity('Jualan dari file pegawai', `${hasil} · ${b.hpKasir || 'HP pemilik'}`);
      saveNekoData();
      // Semua yang sebelumnya sudah tersimpan (dicek di atas), jadi membuka ulang membuang yang setengah masuk saja.
      if (window.nekoSaveFailed) { alert('Memori HP penuh, jadi jualannya BELUM masuk. Kecilkan atau hapus foto barang, lalu pilih lagi filenya.'); location.reload(); return; }
      showWorkspace(activeModule);
      const sisa = daftar();
      jendela(`<p><b>${hasil} sudah masuk ke catatan.</b></p>${sisa ? `<p>Yang di bawah ini tidak dimasukkan otomatis. Daftarnya bisa dilihat lagi dengan memilih file yang sama.</p>${sisa}` : ''}${mengerti}`);
    };
  }
  async function ownerSync(force) {
    if (paired() || !settingsData.account || !signupKey() || !navigator.onLine || ownerBusy) return null;
    if (!force && !tungguKasir()) return null;
    if (nekoArsip.hilang) return null; // jualan lama tidak terbaca: jualan HP kasir bisa tercatat dobel dan sisa kasbon salah. Antreannya tetap di server
    ownerBusy = true;
    const notify = m => { if (!belumMasuk()) window.notify(m); }; // nama dan jumlah kasbon tidak tampil di layar masuk
    try {
      const cat = catalogOf(), sig = nekoSha256Hex(JSON.stringify(cat));
      const body = { phone: settingsData.account.phone, key: signupKey(), since: settingsData.pairSeq || 0, sinceMark: settingsData.pairMark || '', paySince: settingsData.pairPaySeq || 0, payMark: settingsData.pairPayMark || '' };
      const states = kasbonChanges(), sendStates = states.slice(0, 500);
      if (sendStates.length) body.kasbon = sendStates.map(k => k.x);
      if (sig !== settingsData.pairCatalogSig) body.catalog = cat;
      if (typeof force === 'number') body.revoke = force;
      const acc = settingsData.account, [code, res] = await cloudCall('POST', '/api/pair/owner', body, '');
      if (code < 500) cekPair = false; // server sedang bermasalah: dicek lagi 2 menit kemudian
      if (code !== 200 || settingsData.account !== acc) return null; // jualan toko lama tidak boleh masuk ke akun pengganti
      if (body.catalog) settingsData.pairCatalogSig = sig;
      settingsData.pairDevices = res.devices || [];
      settingsData.pairLimit = res.limit || 1;
      let added = 0;
      if (res.kasbonAt !== undefined) {
        // Catatan sisa kasbon di server bukan lagi yang terakhir dikenal HP ini (dipulihkan): kirim semuanya lagi.
        if (res.kasbonWas !== (settingsData.pairKasbonAt || '')) [...sales.filter(ofKasir), ...receivables.filter(r => r.ref)].forEach(o => { o.ks = '?'; });
        const skip = new Set(res.kasbonSkip || []);
        sendStates.forEach(k => { if (skip.has(k.x.id)) kbSkip.add(k.x.id); else k.o.ks = k.sig; });
        settingsData.pairKasbonAt = res.kasbonAt;
      }
      const rentang = rentangMalam(), masuk = []; // dibaca sebelum jualannya ditambahkan
      const have = (res.sales || []).length ? new Set(sales.map(s => s.id)) : null;
      if (have) kbSkip.clear();
      (res.sales || []).forEach(({ seq, mark, device, sale }) => {
        // Nomor urut server boleh mundur (database dipulihkan), jadi selalu ikut yang terakhir diterima.
        settingsData.pairSeq = seq; settingsData.pairMark = mark || '';
        if (!terimaJualan(sale, device, have, masuk, s => {
          // Jamnya sebelum HP itu disambungkan = jam HP kasir salah. Dibaca belumTutup().
          const sambung = (res.devices || []).filter(d => strip(String(d.name || 'HP kasir')) === s.device).map(d => Date.parse(d.created));
          if (sambung.length && s.timestamp > 0 && sambung.every(t => s.timestamp < t)) s.jamMundur = 1;
        })) return;
        added++;
      });
      // Jualan datang per 500. Kalau masih ada sisanya, pembayaran menunggu supaya kasbonnya pasti sudah ada.
      const pays = (res.sales || []).length < 500 ? res.payments || [] : [];
      // shortcut: 5.000 nomor pembayaran terakhir diingat; naikkan kalau satu toko punya lebih banyak dalam 14 hari cadangan server.
      const done = new Set(settingsData.pairPayIds || []);
      pays.forEach(p => {
        settingsData.pairPaySeq = p.seq; settingsData.pairPayMark = p.mark || '';
        if (p.payId) { if (done.has(p.payId)) return; done.add(p.payId); }
        const amount = +p.amount || 0, from = strip(String(p.device || 'HP kasir'));
        if (p.debt) {
          const name = terimaKasbon(p, from);
          if (!name) return;
          logActivity('Kasbon', `${name} · ${rupiah(amount)} dari ${from}`); notify(`Kasbon baru dari ${from}: ${name} · ${rupiah(amount)}`);
          return;
        }
        const r = receivables.find(x => x.note === 'Kasbon ' + p.saleId || x.ref === p.saleId), o = sales.find(s => s.id === p.saleId) || r;
        if (o) o.kseen = (+o.kseen || 0) + amount;
        // old = dicatat sebelum pembayaran bisa terkirim. Bisa jadi sudah dicatat juga di HP ini, jadi hanya kekurangannya yang ditambahkan.
        const take = r ? Math.max(0, Math.min(p.old ? amount - (+r.paid || 0) : amount, (+r.amount || 0) - (+r.paid || 0))) : 0;
        if (take > 0) { const b = { at: +p.at || Date.now(), amount: take, method: strip(String(p.method || 'Tunai')) }; r.paid = (+r.paid || 0) + take; (r.pays = r.pays || []).push(b); settleKasbon(r); masuk.push({ jenis: 'kasbon', at: b.at, tunai: isCash(b.method) ? take : 0, nilai: take }); }
        // Kelebihannya tidak ditambahkan ke uang masuk: bisa jadi uang yang sama sudah dicatat di HP ini.
        const info = `${r ? r.name : p.saleId} · ${rupiah(amount)} dari ${from}`;
        if (p.old) { logActivity('Bayar kasbon', `${info} · dicatat sebelum pembaruan aplikasi, ditambahkan ${rupiah(take)}`); return; }
        const extra = take < amount ? ` · ${rupiah(amount - take)} tidak dicatat karena kasbon sudah ${r ? 'lunas' : 'dibatalkan'}, cek uangnya` : '';
        logActivity('Bayar kasbon', info + extra);
        notify(nekoNotaTeks(extra ? 'Cek kasbon ' + info + extra : 'Kasbon dibayar: ' + info));
      });
      settingsData.pairPayIds = [...done].slice(-5000);
      masukTutup(masuk, rentang);
      if ((res.sales || []).length === 500 || (res.payments || []).length === 500 || states.length > 500) setTimeout(() => ownerSync(), 1500);
      if (added) { settingsData.pairCatalogSig = ''; notify(`${added} jualan dari HP kasir masuk.`); }
      if (added || pays.length) saveNekoData(); else baseSave300();
      if ((added || pays.length) && ['Dashboard', 'Penjualan', 'HP Kasir', 'Kasbon'].includes(activeModule)) showWorkspace(activeModule);
      return res;
    } catch { return null; } finally { ownerBusy = false; }
  }
  setInterval(() => ownerSync(), 2 * 60000);
  setTimeout(() => ownerSync(), 4000);

  function renderHpKasir() {
    const devs = settingsData.pairDevices || [], limit = settingsData.pairLimit || ({ Pemula: 1, Basic: 2, Pro: 4 }[planNow().tier] || 1);
    content.innerHTML = `${panelTitle('HP Kasir', 'nekoHistoryBack()')}
      <div class="sb-note"><span class="sb-ic">${nekoIcon('users')}</span><p>${devs.length + 1} dari ${limit} HP dipakai<small>Termasuk HP pemilik. Pemula 1 HP, Basic 2 HP, Pro 4 HP.</small></p></div>
      ${!signupKey() ? '<p class="sb-muted">Akun belum tercatat di server. Sambungkan internet, lalu buka halaman ini lagi.</p>' : ''}
      <div class="stock-panel"><h3>Sambungkan HP kasir baru</h3>
        <form class="themed-form" id="pair-form"><label>Nama kasir<input name="name" required maxlength="30" placeholder="Contoh: Rina"></label><button class="gradient-button" type="submit">Buat kode sambung</button></form>
        <div id="pair-code"></div></div>
      <div class="stock-panel"><h3>Foto produk</h3><p class="muted" id="foto-info">Menghitung foto…</p><button type="button" class="main-action" id="foto-kirim" disabled>Kirim foto produk</button></div>
      <div class="stock-panel"><h3>HP yang tersambung</h3>${devs.map(d => `<div class="detail-line"><span>${esc(d.name || 'Kasir')}<small>Tersambung ${Date.parse(d.created) ? new Date(d.created).toLocaleDateString('id-ID', { dateStyle: 'short' }) : '-'} · sinkron ${d.last_seen && Date.parse(d.last_seen) ? new Date(d.last_seen).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '-'}</small></span><button type="button" class="sb-chip del" data-unpair="${d.id}">Keluarkan</button></div>`).join('') || '<p class="sb-muted">Belum ada HP kasir.</p>'}
        <button type="button" class="sb-undo sb-netral" id="pair-refresh">${nekoIcon('download')} Ambil jualan dari HP kasir sekarang</button></div>
      <p class="sb-muted">HP kasir hanya bisa jualan dan melihat catatan. Jualannya masuk ke HP ini otomatis setiap beberapa menit saat ada internet.</p>`;
    kartuFoto();
    document.getElementById('pair-form').onsubmit = async e => {
      e.preventDefault();
      if (blockWrite()) return;
      const [code, res] = await cloudCall('POST', '/api/pair/new', { phone: settingsData.account.phone, key: signupKey(), name: strip(e.currentTarget.name.value.trim()) }, '').catch(() => [0, {}]);
      const box = document.getElementById('pair-code');
      if (code !== 200) { if (res.limit) planUpsell(res.limit >= 2 ? 'Pro' : 'Basic', 'HP kasir tambahan'); else notify(res.error || 'Belum bisa terhubung ke server.'); return; }
      box.innerHTML = `<div class="nk-pair"><small>Kode sambung</small><b>${res.code.replace(/(\d{3})(\d{3})/, '$1 $2')}</b><span>Berlaku sampai ${new Date(res.expires).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} · sekali pakai</span>
        <ol><li>Pasang NEKO POS di HP kasir.</li><li>Pilih <b>Daftar</b>, lalu <b>Sambungkan HP ini ke toko</b>.</li><li>Masukkan kode ini dan buat PIN kasir.</li></ol></div>`;
      settingsData.pairDevices = settingsData.pairDevices || [];
      settingsData.pairTunggu = Date.now() + 13 * 60000; // kode berlaku 10 menit, ditambah satu putaran cek sesudahnya
      baseSave300();
      setTimeout(() => ownerSync(true).then(() => { if (activeModule === 'HP Kasir') renderHpKasir(); }), 60000);
    };
    content.querySelectorAll('[data-unpair]').forEach(b => b.onclick = async () => {
      if (!confirm('Keluarkan HP ini? HP itu tidak bisa jualan lagi untuk toko ini.')) return;
      for (let i = 0; ownerBusy && i < 60; i++) await new Promise(ok => setTimeout(ok, 500)); // sinkron otomatis sedang jalan: tanpa menunggu, perintah ini terlewat
      const r = await ownerSync(+b.dataset.unpair); renderHpKasir(); notify(r ? 'HP dikeluarkan.' : nekoArsip.hilang ? 'HP belum dikeluarkan. Buka Beranda dan perbaiki jualan lama dulu.' : 'HP belum dikeluarkan. Cek internet, lalu coba lagi.');
    });
    document.getElementById('pair-refresh').onclick = async () => { const r = await ownerSync(true); notify(r ? 'Sudah diperbarui.' : 'Belum bisa terhubung ke server.'); renderHpKasir(); };
  }
  CUSTOM['HP Kasir'] = [() => { renderHpKasir(); ownerSync(true).then(r => { if (r && activeModule === 'HP Kasir') renderHpKasir(); }); }, 'settings'];
  const baseFeatures330e = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures330e.apply(this, arguments);
    const tiles = content.querySelector('.sb-tiles');
    if (tiles && isOwner() && settingsData.account && !paired()) tiles.insertAdjacentHTML('beforeend', `<button type="button" onclick="showWorkspace('HP Kasir')">${nekoIcon('cart')}<span>HP kasir tambahan</span></button>`);
  };

  // ----- Printer struk Bluetooth/USB (struk.js), hanya di aplikasi Android -----
  if (window.nekoPrinter) {
    CUSTOM['Printer Struk'] = [() => window.nekoHalamanPrinter(), ['pos', 'sales']];
    const baseFeaturesPrinter = CUSTOM['Atur Fitur'][0];
    CUSTOM['Atur Fitur'][0] = function () {
      baseFeaturesPrinter.apply(this, arguments);
      content.querySelector('.sb-tiles')?.insertAdjacentHTML('beforeend', `<button type="button" onclick="showWorkspace('Printer Struk')">${nekoIcon('printer')}<span>Printer struk</span></button>`);
    };
    // Kasir tidak punya tombol Atur Fitur, jadi menunya ada di profil.
    document.getElementById('switch-account').insertAdjacentHTML('beforebegin', `<button class="recovery-open" id="printer-open" type="button">${nekoIcon('printer')}Printer struk</button>`);
    document.getElementById('printer-open').onclick = () => { closeProfile(); showWorkspace('Printer Struk'); };
    const baseProfilePrinter = openProfile;
    openProfile = function () { baseProfilePrinter.apply(this, arguments); document.getElementById('printer-open').hidden = !currentRole() || hasPermission('settings') || !izinCustom('Printer Struk'); };
  }

  // ----- Pengingat tutup kasir jam 23.00 (Pengingat.kt), hanya di aplikasi Android -----
  let pasangPengingat = () => {};
  if (window.nekoPengingat) {
    const JAM = 23, DITANYA = 'neko-izin-notif';
    // Jualan yang belum ditutup saat pengingat berikutnya, dengan hitungan Tutup Malam. Tutup shift juga dihitung sudah tutup.
    // jumlah 0 = ada, tetapi bukan semuanya dari hari itu, jadi angkanya tidak ditulis.
    function rencana() {
      if (!(settingsData.account || hpKasir()) || ui().features.pengingat === false || !(feat('malam') || feat('closing')) || !hasPermission('pos')) return null;
      const now = Date.now(), jam = new Date(now);
      jam.setHours(JAM, 0, 0, 0);
      if (jam <= now) jam.setDate(jam.getDate() + 1);
      const { dayAgo, since, lewat } = rentangMalam(), waktu = +jam;
      // Belum pernah tutup: Tutup Malam hanya mencakup 24 jam terakhir, dihitung dari saat pengingatnya muncul.
      const sejak = cashShifts.reduce((a, x) => { const t = x.status === 'Tutup' ? shiftTutup(x) : 0; return t <= now && t > a ? t : a; }, since === dayAgo ? waktu - 24 * 3600000 : since);
      const list = sales.filter(s => s.status !== 'Void' && (s.timestamp || 0) >= sejak && !lewat(s.timestamp)), hari = new Date(waktu).setHours(0, 0, 0, 0);
      return list.length ? { waktu, jumlah: list.every(s => s.timestamp >= hari) ? list.length : 0 } : null;
    }
    let antre, terpasang, tertunda = false;
    // Dijalankan terpisah sesudah catatan tersimpan. Gagal di sini tidak boleh mengganggu jualan.
    const pasang = () => {
      clearTimeout(antre);
      antre = setTimeout(async () => {
        try {
          if (belumMasuk()) return; // hak pemakainya belum diketahui: yang sudah terpasang dibiarkan
          const r = rencana() || { waktu: 0, jumlah: 0 }, kunci = r.waktu + '|' + r.jumlah;
          if (kunci === terpasang) return;
          await window.nekoPengingat.pasang(r.waktu, r.jumlah);
          terpasang = kunci;
        } catch (e) { console.warn('pengingat', e); }
      }, 300);
    };
    const minta = () => { try { return window.nekoPengingat.izin(true); } catch (e) { return false; } };
    // Izin Android ditanyakan sekali saja, sesudah dijelaskan, dan tidak menimpa jendela atau keranjang yang sedang dipakai.
    const tanya = async () => {
      try {
        if (belumMasuk() || !rencana() || localStorage.getItem(DITANYA) || await window.nekoPengingat.izin(false)) return;
        if (belumMasuk() || cart.length || document.getElementById('modal').classList.contains('open')) return;
        tulisLS(DITANYA, '1');
        openThemedModal('Pengingat tutup kasir', `<div class="themed-form"><p>NEKO POS bisa mengingatkan jam 23.00 kalau masih ada jualan yang belum ditutup.</p><p class="sb-muted">Notifikasinya hanya dari HP ini. Sesudah ini HP akan bertanya, pilih Izinkan.</p>
          <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Tidak usah</button><button type="button" class="gradient-button" id="ingat-ya">Lanjut</button></div></div>`);
        document.getElementById('ingat-ya').onclick = () => { closeModal(); minta(); };
      } catch (e) { console.warn('pengingat', e); }
    };
    // Notifikasi diketuk: buka Tutup Malam, atau sesudah PIN kalau aplikasinya terkunci.
    const bukaMalam = () => {
      tertunda = belumMasuk();
      if (tertunda) return;
      if (!hasPermission('pos')) return;
      closeModal(); closeProfile();
      showWorkspace('Tutup Malam');
    };
    window.nekoPengingatDiketuk = async () => {
      try { if (await window.nekoPengingat.tujuan()) { checkLock(); bukaMalam(); } } catch (e) { console.warn('pengingat', e); }
    };
    const baseSaveIngat = saveNekoData;
    saveNekoData = function () { baseSaveIngat.apply(this, arguments); pasang(); };
    const basePersistIngat = persistSession;
    persistSession = function () { basePersistIngat.apply(this, arguments); pasang(); if (tertunda) setTimeout(bukaMalam); else setTimeout(tanya, 1500); };
    const baseFeaturesIngat = CUSTOM['Atur Fitur'][0];
    CUSTOM['Atur Fitur'][0] = function () {
      baseFeaturesIngat.apply(this, arguments);
      const nyala = () => ui().features.pengingat !== false;
      content.querySelectorAll('.sb-sec')[1]?.insertAdjacentHTML('beforebegin', `<div class="sb-feat"><span class="sb-ic">${nekoIcon('bell')}</span><p>Pengingat tutup kasir<small id="ingat-ket">Notifikasi jam 23.00 kalau ada jualan yang belum ditutup. Perlu fitur Tutup malam atau Tutup kasir.</small></p><button type="button" class="sb-sw ${nyala() ? 'on' : ''}" role="switch" id="ingat-sakelar" aria-checked="${nyala()}" aria-label="Pengingat tutup kasir"></button></div>`);
      const b = document.getElementById('ingat-sakelar');
      if (!b) return;
      const ket = document.getElementById('ingat-ket');
      Promise.resolve().then(() => window.nekoPengingat.izin(false)).then(ok => { if (!ok && localStorage.getItem(DITANYA)) ket.textContent = 'Notifikasi NEKO POS belum diizinkan. Nyalakan di Pengaturan HP → Aplikasi → NEKO POS → Notifikasi.'; }).catch(() => {});
      b.onclick = () => {
        if (nyala()) ui().features.pengingat = false; else delete ui().features.pengingat; // ikut ke HP kasir lewat daftar fitur
        saveNekoData();
        b.classList.toggle('on', nyala()); b.setAttribute('aria-checked', nyala());
        notify(`Pengingat tutup kasir ${nyala() ? 'aktif' : 'dimatikan'}`);
        if (nyala()) tanya();
      };
    };
    pasangPengingat = pasang;
    pasang();
    window.nekoPengingatDiketuk();
    setTimeout(tanya, 4000);
  }

  // ----- Sisi HP kasir -----
  let extraTold = false;
  const applyCatalog = c => {
    if (!c || !Array.isArray(c.products)) return true;
    let ok = true;
    products = c.products;
    rapikanFoto();
    ['payments', 'categories', 'channels', 'tax', 'service'].forEach(k => { if (c[k] !== undefined) settingsData[k] = c[k]; });
    settingsData.payments = adaTunai(settingsData.payments); // pemilik versi lama bisa mengirim daftar tanpa Tunai
    if (c.features) { ui().features = c.features; pasangPengingat(); } // pemilik bisa mematikan pengingatnya
    if (c.brand) settingsData.profile.brand = c.brand;
    // Kiriman aplikasi pemilik versi lama tidak punya bagian ini: yang ada di HP kasir dibiarkan.
    if (c.retail) retailPricing = c.retail;
    if (Array.isArray(c.discounts)) settingsData.discounts = c.discounts.map(d => ({ name: strip(String(d.name || '')), value: +d.value || 0 }));
    if (c.ojolPct !== undefined) ui().ojolPct = +c.ojolPct || 0;
    // Memori penuh: yang lama tetap dipakai, dan katalog diminta lagi pada sinkron berikutnya.
    if (c.units && Array.isArray(c.promos)) ok = window.nekoApplyExtra(c.units, c.promos);
    if (!ok && !extraTold) { extraTold = true; notify('Satuan dan promo terbaru dari pemilik belum tersimpan karena memori HP penuh.'); }
    if (c.barcodes) {
      // Kode yang dipasang di HP kasir ini dipertahankan selama tidak bertabrakan dengan daftar pemilik.
      const used = new Set(Object.values(c.barcodes));
      barcodeRegistry = { ...Object.fromEntries(Object.entries(barcodeRegistry).filter(([, code]) => !used.has(code))), ...c.barcodes };
    }
    return ok;
  };
  const planFrom = p => p ? { plan: p.plan, cycle: p.cycle, until: p.until, trying: !!p.trying, base: p.base || null, tried: p.tried || [], checked: Date.now() } : settingsData.plan;
  let kasirBusy = false, lostTold = false;
  const newKasbonRef = () => 'KSB-' + Date.now() + '-' + idTail() + idTail();
  const mine = r => (r.pays || []).reduce((a, p) => a + Math.max(0, +p.amount || 0), 0);
  const kasbonSale = r => (/^Kasbon (\S+)( \(jualan dibatalkan\))?$/.exec(r.note || '') || [])[1];
  // Server kehilangan catatan yang dulu sudah diterimanya: semua dianggap belum terkirim. Yang dobel dibuang server dan HP pemilik.
  // Tanda "sent" ada di tiap jualan, jadi tidak ada batas jumlah. Versi lama mencatat paling banyak 3.000 nomor di pairSent: dipindah sekali di kasirSync.
  const markSent = ids => { const got = new Set(ids); if (got.size) sales.forEach(s => { if (got.has(s.id)) s.sent = 1; }); settingsData.pairSent = []; };
  const markUnsent = () => { settingsData.pairSent = []; sales.forEach(s => { delete s.sent; }); receivables.forEach(r => { delete r.sent; (r.pays || []).forEach(p => { delete p.sent; }); }); };
  // Kasbon di HP ini yang sisanya berubah di HP pemilik (dicicil, lunas, diretur, dibatalkan).
  function applyKasbon(list) {
    list.forEach(k => {
      const find = id => receivables.find(r => r.ref === id || r.note === 'Kasbon ' + id), id = find(k.id) || sales.some(s => s.id === k.id) ? k.id : String(k.id).replace(/-\d+$/, '');
      const r = find(id), s = sales.find(x => x.id === id);
      if (k.void) {
        if (s) s.status = 'Void';
        if (r) { if (mine(r) > 0) { r.amount = r.paid = mine(r); r.note += ' (jualan dibatalkan)'; } else receivables.splice(receivables.indexOf(r), 1); }
        return;
      }
      if (!r) { if (s && s.payment !== 'Kasbon' && s.status !== 'Void') s.returned = Math.min(+s.total || 0, +k.paid || 0); return; }
      // Pembayaran di HP ini yang belum diproses pemilik tetap dihitung.
      r.own = true; r.amount = +k.amount || 0; r.paid = Math.min(r.amount, (+k.paid || 0) + Math.max(0, mine(r) - (+k.seen || 0)));
      if (s && s.status !== 'Void') s.status = r.paid >= r.amount ? 'Lunas' : 'Kasbon';
    });
  }
  async function kasirSync() {
    const pr = paired();
    if (!pr || !navigator.onLine || kasirBusy) return;
    kasirBusy = true;
    try {
      markSent(settingsData.pairSent || []);
      const pending = sales.filter(s => s.id && !s.sent && !s.device).slice(0, 200);
      // Pembayaran kasbon yang belum diterima server. Server lama tidak membalas payIds, jadi tetap antre.
      const ids = new Set(sales.map(s => s.id));
      receivables.forEach(r => {
        const linked = ids.has(kasbonSale(r));
        if (!linked && !r.ref && !kasbonSale(r) && (+r.amount || 0) > (+r.paid || 0)) r.ref = newKasbonRef(); // dicatat manual sebelum versi ini
        // Versi lama hanya menyimpan jumlah terbayar tanpa rincian: disusulkan sebagai satu pembayaran, bukan uang laci.
        const old = (+r.paid || 0) - mine(r);
        if ((linked || r.ref) && !r.own && old > 0) (r.pays = r.pays || []).push({ at: r.created || Date.now(), amount: old, method: 'Sebelum pembaruan', old: true });
      });
      const newDebts = receivables.filter(r => r.ref && !r.sent).slice(0, 200), debts = newDebts.map(r => ({ id: r.ref, name: r.name, phone: r.phone, amount: r.amount, note: r.note, at: r.created }));
      const lastPay = receivables.flatMap(r => [[r.sent, r.ref], ...(r.pays || []).map(p => [p.sent, p.id])]).filter(x => x[0] && x[1]).sort((a, b) => b[0] - a[0])[0];
      const last = [sales.find(s => s.id && !s.device && s.sent)?.id, lastPay?.[1]].filter(Boolean);
      const unpaid = receivables.filter(r => r.ref || ids.has(kasbonSale(r))).flatMap(r => (r.pays || []).filter(p => !p.sent && p.amount > 0).map(p => [r, p])).slice(0, 200);
      unpaid.forEach(([, p]) => { p.id = p.id || nomorBayar(); });
      if (unpaid.length || debts.length) baseSave300(); // nomor disimpan sebelum dikirim, supaya kiriman ulang tidak dobel
      const payments = unpaid.map(([r, p]) => ({ id: p.id, saleId: r.ref || kasbonSale(r), amount: p.amount, method: p.method, at: p.at, old: p.old }));
      const [code, res] = await cloudCall('POST', '/api/pair/sync', { token: pr.token, sales: pending, debts, payments, last, kasbonSince: pr.kasbonAt || '', catalogAt: pr.catalogAt || '' }, '');
      if (settingsData.paired !== pr) return; // HP sudah disambungkan ulang atau berganti akun selagi menunggu
      // Hanya jawaban "diblokir" dari server yang mengunci. Jualannya tetap antre dan dikirim begitu blokirnya dibuka.
      if (code === 403 && res.blocked) { jawabAkun = 'toko'; if (!pr.blocked) { pr.blocked = true; baseSave300(); } syncLock(); return; }
      // 401 juga membuka: HP yang dikeluarkan atau tidak dikenal lagi harus bisa disambungkan ulang.
      if (pr.blocked && (code === 200 || code === 401)) { delete pr.blocked; baseSave300(); syncLock(); }
      if (code === 401 && res.revoked) { pr.revoked = true; rapikanFoto(); settingsData.plan = { plan: KELUAR, until: new Date(0).toISOString() }; baseSave300(); notify(`HP ini sudah dikeluarkan pemilik toko. ${belumTerkirim()}`.trim()); return; }
      if (code === 401 && res.unknown && !lostTold) { lostTold = true; notify('Server belum mengenal HP ini. Jualan tetap tersimpan di sini. Minta pemilik membuat kode sambung baru.'); }
      if (code !== 200) return;
      if (res.resend) markUnsent();
      markSent(res.ids || []);
      const got = new Set(res.payIds || []), t = Date.now();
      unpaid.forEach(([, p]) => { if (got.has(p.id)) p.sent = t; });
      newDebts.forEach(r => { if (got.has(r.ref)) r.sent = t; });
      if ((res.kasbon || []).length) {
        applyKasbon(res.kasbon); pr.kasbonAt = res.kasbonAt;
        if (activeModule === 'Kasbon' && !document.getElementById('modal').classList.contains('open')) setTimeout(() => showWorkspace('Kasbon'), 0);
      }
      if (res.catalog && applyCatalog(res.catalog)) pr.catalogAt = res.catalogAt;
      settingsData.plan = planFrom(res.plan);
      noteServerTime(res);
      baseSave300();
      if (res.catalog && activeModule === 'POS/Kasir' && !cart.length) showWorkspace('POS/Kasir');
    } catch { /* offline: jualan tetap antre */ } finally { kasirBusy = false; }
  }
  setInterval(kasirSync, 60000);
  setTimeout(kasirSync, 3000);
  window.addEventListener('online', () => { kasirSync(); ownerSync(); });
  // ----- Jualan melebihi stok, dan jualan yang baru sampai sesudah stoknya dihitung -----
  // s.lebih = [[barang dasar, kurangnya, sudah dicek]]. s.tanya = [[barang dasar, jumlah terjual, yang terpotong, jam hitung]], menunggu jawaban pemilik.
  // Barang yang dihitung lagi sesudah jualannya sampai tidak perlu ditanyakan: stoknya sudah angka hitungan baru.
  function tanyaAktif(s) { return (s.tanya || []).filter(t => barang(t[0])?.dihitung === t[3]); }
  const kembaliSemua = s => (s.items || []).every(it => returnedQty(s.id, it[0]) >= +it[1] - 0.002);
  function lebihAktif(s) { return s.lebih && s.status !== 'Void' && !kembaliSemua(s) ? s.lebih.filter(l => !l[2] && barang(l[0]) && !tanyaAktif(s).some(t => t[0] === l[0])) : []; }
  function jumlahDi(n, q) { const u = barang(n)?.unit; return jml(round3(q)) + (u && u !== 'pcs' ? ' ' + u : ''); }
  function jamDi(t) { const d = new Date(t), hari = localISO(d) === today() ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) + ' '; return hari + 'jam ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); }
  // Satu baris per barang, walaupun jualannya beberapa.
  function tanyaHitung() {
    const g = new Map();
    sales.forEach(s => { if (s.tanya) tanyaAktif(s).forEach(t => {
      const x = g.get(t[0]) || { n: t[0], qty: 0, potong: 0, at: t[3], dari: Infinity, sampai: 0, isi: [] };
      x.qty += t[1]; x.potong += t[2]; x.dari = Math.min(x.dari, s.timestamp); x.sampai = Math.max(x.sampai, s.timestamp); x.isi.push([s, t]); g.set(t[0], x);
    }); });
    return [...g.values()].map(x => ({ ...x, jam: jamDi(x.dari) + (jamDi(x.dari) === jamDi(x.sampai) ? '' : ' sampai ' + jamDi(x.sampai)) }));
  }
  function catatanStok() {
    const lebih = new Map(), tanya = tanyaHitung();
    sales.forEach(s => lebihAktif(s).forEach(([n, q]) => lebih.set(n, (lebih.get(n) || 0) + q)));
    const l = [...lebih];
    return [tanya.length && [tanya.length === 1 ? `${jumlahDi(tanya[0].n, tanya[0].qty)} ${tanya[0].n} terjual ${tanya[0].jam} baru sampai` : `${tanya.length} barang terjual sebelum stoknya dihitung, baru sampai`, `Stok sudah dihitung${tanya.length === 1 ? ' ' + jamDi(tanya[0].at) : ''}. Jawab satu pertanyaan supaya stoknya benar`, 'Jawab', 'nekoJawabHitung()'],
      l.length && [l.length === 1 ? `${l[0][0]} terjual ${jumlahDi(...l[0])} lebih banyak dari stok` : `${l.length} barang terjual lebih banyak dari stok`, l.length === 1 ? 'Cek barangnya' : `${l.slice(0, 5).map(x => `${x[0]} ${jumlahDi(...x)}`).join(', ')}${l.length > 5 ? `, dan ${l.length - 5} lainnya` : ''}. Cek barangnya`, 'Sudah dicek', 'nekoLebihDicek()']].filter(Boolean);
  }
  window.nekoLebihDicek = () => {
    if (!isOwner() || paired() || blockWrite()) return;
    sales.forEach(s => lebihAktif(s).forEach(l => { l[2] = 1; }));
    saveNekoData(); notify('Keterangan ditutup. Rinciannya tetap ada di jualannya.');
    if (activeModule === 'Dashboard') showWorkspace('Dashboard');
  };
  function jawabHitung(x, ya) {
    const p = barang(x.n), dulu = p && +p.stock || 0;
    x.isi.forEach(([s, t]) => {
      if (!tanyaAktif(s).includes(t)) return; // sudah dijawab, atau stoknya sudah dihitung lagi
      if (ya) {
        tambahStok(p, t[2]);
        // Barangnya memang keluar sebelum dihitung, jadi tidak ada yang kurang, dan batal atau retur nanti mengembalikan semuanya.
        let kurang = sumBy((s.lebih || []).filter(l => l[0] === x.n), l => l[1]);
        if (kurang) {
          kurang = round3(kurang - sumBy((s.short || []).filter(l => l[0] === x.n), l => l[1]));
          s.short = (s.short || []).filter(l => l[0] !== x.n); s.lebih = s.lebih.filter(l => l[0] !== x.n);
          const m = (s.stockMoves || []).find(l => l[0] === x.n);
          if (m && kurang > 0) m[1] = round3(m[1] + kurang);
        }
      }
      s.tanya = s.tanya.filter(z => z !== t);
      if (!s.tanya.length) delete s.tanya;
    });
    applyHpp();
    if (p) logActivity('Cek stok', `${jumlahDi(x.n, x.qty)} ${x.n} terjual ${x.jam} · ${ya ? `stok ${jml(dulu)} jadi ${jml(p.stock)}` : `stok tetap ${jml(dulu)}`}`);
    saveNekoData();
  }
  window.nekoJawabHitung = () => {
    if (!isOwner() || paired() || blockWrite()) return;
    const l = tanyaHitung();
    if (!l.length) { closeModal(); if (activeModule === 'Dashboard') showWorkspace('Dashboard'); return; }
    openThemedModal('Cek stok', `<div class="themed-form"><p>Jualan HP kasir ini baru sampai sesudah stoknya dihitung. Waktu dihitung, barangnya sudah tidak ada di rak?</p>
      ${l.map((x, i) => { const s = +barang(x.n).stock || 0; return `<div class="stock-panel"><b>${jumlahDi(x.n, x.qty)} ${esc(x.n)}</b><p class="sb-muted">Terjual ${x.jam}, stok dihitung ${jamDi(x.at)}</p><div class="modal-actions"><button type="button" class="soft-button" data-hitung="${i}">Tidak, tetap ${jml(s)}</button><button type="button" class="gradient-button" data-hitung="${i}" data-ya="1">Ya, jadi ${jml(round3(s + x.potong))}</button></div></div>`; }).join('')}</div>`);
    nekoTahanKetuk();
    document.querySelectorAll('#modal-options [data-hitung]').forEach(b => b.onclick = () => { jawabHitung(l[+b.dataset.hitung], !!b.dataset.ya); nekoJawabHitung(); notify('Stok sudah dicatat.'); });
  };
  // Jualan yang stoknya kurang dan belum dijawab: jumlah yang boleh kembali baru diketahui sesudah dijawab.
  const jawabDulu = s => {
    if (!s || !s.lebih || !tanyaAktif(s).some(t => s.lebih.some(l => l[0] === t[0]))) return false;
    if (isOwner()) nekoJawabHitung();
    notify(isOwner() ? 'Jawab dulu pertanyaan stok ini, lalu ulangi.' : 'Minta pemilik menjawab pertanyaan stok di Beranda dulu.');
    return true;
  };
  const baseReturn340 = openReturnForm;
  openReturnForm = function (id) { if (jawabDulu(sales.find(s => s.id === id))) return; return baseReturn340.apply(this, arguments); };

  function joinForm() {
    openThemedModal('Sambungkan HP ini ke toko', `<form class="themed-form" id="join-form" novalidate>
      <p class="sb-muted">Minta pemilik toko membuka Atur Fitur → HP kasir tambahan → Buat kode sambung.</p>
      <label>Kode sambung (6 angka)<input name="code" required inputmode="numeric" maxlength="7" autocomplete="one-time-code" placeholder="123 456"></label>
      <div class="form-two"><label>PIN kasir baru (6 angka)<input name="pin" required type="password" inputmode="numeric" minlength="6" maxlength="6" pattern="\\d{6}"></label><label>Ulangi PIN<input name="pin2" required type="password" inputmode="numeric" minlength="6" maxlength="6" pattern="\\d{6}"></label></div>
      <button class="gradient-button" type="submit">Sambungkan</button>
      ${settingsData.paired ? '<p class="sb-muted">Kalau tokonya sama seperti sebelumnya, jualan di HP ini tetap ada dan dikirim ulang ke pemilik.</p>' : settingsData.account ? '<p class="sb-muted">Data di HP ini akan diganti dengan data toko. Cadangkan dulu kalau masih perlu.</p>' : ''}</form>`);
    document.getElementById('join-form').onsubmit = async e => {
      e.preventDefault();
      const f = e.currentTarget;
      if (!/^\d{6}$/.test(f.code.value.replace(/\s/g, ''))) { notify('Isi kode sambung 6 angka.'); return; }
      if (!/^\d{6}$/.test(f.pin.value)) { notify('PIN kasir harus 6 angka.'); return; }
      if (f.pin.value !== f.pin2.value) { notify('PIN tidak sama.'); return; }
      if (pinMudah(f.pin.value)) { notify(PIN_MUDAH); return; }
      if (settingsData.account && !confirm(`${settingsData.paired ? 'Sambungkan lagi HP ini? Kalau tokonya sama, jualannya tetap ada. Kalau toko lain, semua data di HP ini diganti.' : 'Ganti semua data di HP ini dengan data toko?'}\n\n${catatanPindah()}`)) return;
      const kode = f.code.value, pinBaru = f.pin.value, pemilik = settingsData.account && !settingsData.paired; // formulir ini hilang kalau peringatan tampil
      if (!await jagaSalinan()) return;
      const aman = pemilik ? await amankanCatatan() : 'setuju';
      if (!aman) return;
      const [code, res] = await cloudCall('POST', '/api/pair/join', { code: kode, device: window.nekoDeviceId(), oldToken: settingsData.paired?.token }, '').catch(() => [0, {}]);
      if (code !== 200) { notify(res.error || 'Belum bisa terhubung ke server. Cek internet.'); return; }
      const random = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16)).join('');
      // Toko yang sama: jualan yang belum (atau tidak lagi) ada di server tidak boleh ikut terhapus.
      const same = settingsData.paired?.phone === res.phone, pegawai = same ? settingsData.paired.pegawai : !(pemilik && settingsData.account.phone === res.phone);
      // HP kasir baru tahu tokonya berbeda sesudah kode diterima. Sambungan lamanya masih berlaku untuk mengirim sisanya.
      if (!same && settingsData.account && !await (pemilik ? masihAman(aman) : amankanCatatan())) { notify('Tidak jadi. Catatan di HP ini tetap ada. Kode sambung tadi sudah terpakai.'); return; }
      resetCart();
      if (same) markUnsent();
      else {
      const tokoSendiri = settingsData.account?.phone === res.phone;
      nekoArsip.lepas(); kosongkanToko(tokoSendiri);
      if (!tokoSendiri) { notificationReadIds = new Set(); localStorage.removeItem('neko-notification-read'); }
      if (window.resetExtraData) resetExtraData();
      }
      // Sesi dan kunci akun pemilik tidak boleh tertinggal: HP kasir tidak boleh menimpa cadangan online toko.
      localStorage.removeItem(CLOUD_KEY); cloudSisa = null; buangSalinan(); window.nekoOwnerPin = '';
      settingsData.account = { phone: res.phone, createdAt: new Date().toISOString(), paired: true };
      settingsData.authPins = { Owner: hashSecret(random) };
      settingsData.employees = [{ name: res.name || 'Kasir', role: 'Kasir', pin: hashSecret(pinBaru), active: true }];
      settingsData.recovery = { saved: true };
      settingsData.consent = { ...(settingsData.consent || {}), privacy: 3, cloudAsked: true, cloud: false };
      settingsData.paired = { token: res.token, phone: res.phone, name: res.name, brand: res.brand, catalogAt: res.catalogAt, ...(pegawai ? { pegawai: true } : {}) };
      if (!same) settingsData.pairSent = [];
      settingsData.signup = {}; // tanda dihapus/diblokir milik akun lama di HP ini
      settingsData.profile.brand = res.brand || settingsData.profile.brand;
      if (!applyCatalog(res.catalog)) settingsData.paired.catalogAt = '';
      settingsData.plan = planFrom(res.plan);
      saveBills(); closeModal();
      document.getElementById('nk-lock')?.remove(); document.body.classList.remove('nk-locked');
      if (!same && !window.nekoSaveFailed) nekoArsip.bersih(true);
      go('login');
      const ph = document.getElementById('login-phone'); if (ph) ph.value = '0' + String(res.phone).slice(2);
      notify('HP tersambung. Masuk dengan nomor HP toko dan PIN kasir tadi.');
    };
  }
  window.nekoJoinStore = joinForm;
  ['register', 'login'].forEach(id => {
    const s = document.getElementById(id);
    if (s && !s.querySelector('.nk-join')) s.insertAdjacentHTML('beforeend', `<button type="button" class="nk-join" onclick="nekoJoinStore()">${nekoIcon('cart')}Sambungkan HP ini ke toko (HP kasir)</button>`);
  });
  // ===================== 3.3.4: barcode, Operasional, Belanja ke Grosir =====================
  // Operasional: tab kamera & tab barcode lama dipindah ke halaman "Barcode barang" supaya tidak dobel.
  ['Scan Barcode Kamera', 'Barcode'].forEach(t => { const i = operationTabs.indexOf(t); if (i >= 0) operationTabs.splice(i, 1); });
  const feature334 = key => FEATURES.find(f => f[0] === key);
  { const b = feature334('barcode'); if (b) { b[1] = 'Barcode barang'; b[2] = 'Pasang kode barcode ke barang pakai kamera atau ketik'; b[4] = () => showWorkspace('Barcode Barang'); } }
  { const s = feature334('scan'); if (s) { s[1] = 'Scan barcode di kasir'; s[2] = 'Arahkan kamera ke barang, langsung masuk keranjang'; s[4] = () => { showWorkspace('POS/Kasir'); openScan(); }; } }

  // Satu kali scan pakai kamera. Hasil: kode, atau null kalau dibatalkan / HP tidak bisa.
  // host: tempat kamera ditampilkan di dalam form yang sedang terbuka (form barang ada di pop-up, jangan ditimpa).
  function scanOnce(title, host) {
    return new Promise(resolve => {
      if (!('BarcodeDetector' in window) || !navigator.mediaDevices) { notify('HP ini belum bisa scan lewat kamera. Ketik kodenya saja.'); resolve(null); return; }
      const html = `<div class="nk-scanbox"><video class="sb-scan" playsinline muted></video>
        <p class="sb-muted">Arahkan kamera ke barcode di kemasan.</p><button type="button" class="soft-button nk-scan-cancel">Batal</button></div>`;
      let box;
      if (host) { host.insertAdjacentHTML('afterend', html); box = host.nextElementSibling; }
      else { openThemedModal(title || 'Scan barcode', `<div class="themed-form">${html}</div>`); box = document.querySelector('#modal .nk-scanbox'); }
      const video = box.querySelector('video');
      let stream = null, done = false;
      const finish = code => {
        if (done) return; done = true;
        if (stream) stream.getTracks().forEach(t => t.stop());
        clearInterval(watch);
        if (host) box.remove(); else closeModal();
        resolve(code);
      };
      // Ditutup dengan cara apa pun (seret, tombol kembali): kamera ikut mati.
      const watch = setInterval(() => { if (!document.body.contains(video) || !document.getElementById('modal').classList.contains('open')) finish(null); }, 400);
      box.querySelector('.nk-scan-cancel').onclick = () => finish(null);
      (async () => {
        try {
          const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'] });
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
          if (done) { stream.getTracks().forEach(t => t.stop()); return; }
          video.srcObject = stream; await video.play();
          const loop = async () => {
            if (done) return;
            try { const code = ((await det.detect(video))[0] || {}).rawValue; if (code) { if (navigator.vibrate) navigator.vibrate(60); finish(String(code)); return; } } catch {}
            requestAnimationFrame(loop);
          };
          loop();
        } catch { notify('Kamera tidak bisa dibuka. Izinkan kamera, atau ketik kodenya.'); finish(null); }
      })();
    });
  }
  window.nekoScanOnce = scanOnce;

  const codeUsedBy = (code, except) => products.find(x => x.name !== except && (barcodeRegistry[x.name] === code || x.sku === code));
  function setBarcode(name, code) {
    code = String(code || '').trim();
    if (!code) return false;
    const other = codeUsedBy(code, name);
    if (other) { notify(`Kode ini sudah dipakai ${other.name}.`); return false; }
    barcodeRegistry[name] = code; saveNekoData(); notify(`Barcode ${name} disimpan.`);
    return true;
  }

  // ----- Halaman Barcode barang: pasang kode lewat kamera (utama) atau ketik (opsional) -----
  let barcodeQuery = '';
  function renderBarcodePage() {
    const list = products.filter(p => p.type !== 'Bahan Baku');
    const done = list.filter(p => barcodeRegistry[p.name] || p.sku).length;
    content.innerHTML = `${panelTitle('Barcode barang', 'nekoHistoryBack()')}
      <div class="sb-note"><span class="sb-ic">${nekoIcon('barcode')}</span><p>${done} dari ${list.length} barang sudah punya barcode<small>Pasang sekali, berikutnya di kasir tinggal scan.</small></p></div>
      <button type="button" class="main-action nk-wide" id="bc-find">${nekoIcon('barcode')}<span>Scan untuk cek barang</span></button>
      <input class="searchbox" id="bc-q" placeholder="Cari nama barang atau kode" value="${esc(barcodeQuery)}">
      <div class="stock-panel" id="bc-rows">${list.map(p => {
        const i = products.indexOf(p), code = barcodeRegistry[p.name] || p.sku || '';
        return `<div class="detail-line bc-row" data-q="${esc((p.name + ' ' + code).toLowerCase())}"><span><b>${esc(p.name)}</b><small>${code ? esc(code) : 'Belum ada barcode'}</small></span>
          <span class="row-actions"><button type="button" class="sb-chip primary" data-scan="${i}">Scan</button><button type="button" class="sb-chip" data-type="${i}">Ketik</button>${code ? `<button type="button" class="sb-chip" data-del="${i}">Hapus</button>` : ''}</span></div>`;
      }).join('') || '<p class="sb-muted">Belum ada barang.</p>'}</div>`;
    const filter = () => { const q = barcodeQuery.toLowerCase().trim(); content.querySelectorAll('.bc-row').forEach(r => { r.hidden = !!q && !r.dataset.q.includes(q); }); };
    document.getElementById('bc-q').oninput = e => { barcodeQuery = e.target.value; filter(); };
    filter();
    content.querySelectorAll('[data-scan]').forEach(b => b.onclick = async () => {
      const p = products[+b.dataset.scan], code = await scanOnce(`Scan barcode ${p.name}`);
      if (code && setBarcode(p.name, code)) renderBarcodePage();
    });
    content.querySelectorAll('[data-type]').forEach(b => b.onclick = () => {
      const p = products[+b.dataset.type];
      openThemedModal(`Barcode ${p.name}`, `<form class="themed-form" id="bc-form"><label>Kode barcode<input name="code" inputmode="numeric" autocomplete="off" required value="${esc(barcodeRegistry[p.name] || p.sku || '')}" placeholder="Angka di bawah garis barcode"></label><button class="gradient-button">Simpan</button></form>`);
      document.getElementById('bc-form').onsubmit = e => { e.preventDefault(); if (setBarcode(p.name, e.target.code.value)) { closeModal(); renderBarcodePage(); } };
    });
    content.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      const p = products[+b.dataset.del];
      if (!confirm(`Hapus barcode ${p.name}?`)) return;
      delete barcodeRegistry[p.name]; if (p.sku) p.sku = ''; saveNekoData(); renderBarcodePage();
    });
    document.getElementById('bc-find').onclick = async () => {
      const code = await scanOnce('Scan untuk cek barang');
      if (!code) return;
      const p = codeUsedBy(code, null);
      if (p) openThemedModal(p.name, `<div class="themed-form"><p>Kode <b>${esc(code)}</b></p><p>Harga ${rupiah(p.price)} · ${isJasa(p) ? 'Jasa' : `Stok ${jml(stokTampil(p))} ${esc(p.unit || '')}`}</p></div>`);
      else { barcodeQuery = ''; notify(`Kode ${code} belum dipasang. Tekan "Scan" di barang yang sesuai.`); }
    };
  }
  CUSTOM['Barcode Barang'] = [renderBarcodePage, 'products'];

  // ----- Belanja ke Grosir: kartu bisa dibuka, diubah, dihapus -----
  const basePurchaseCard334 = purchaseCard;
  purchaseCard = function (p) {
    const i = purchases.indexOf(p);
    return basePurchaseCard334.apply(this, arguments).replace('<div class="record-card">', `<div class="record-card tap" role="button" tabindex="0" onclick="purchaseDetail(${i})">`);
  };
  window.purchaseDetail = i => {
    const p = purchases[i];
    if (!p) return;
    const items = p.items || [];
    openThemedModal('Detail belanja', `<div class="themed-form"><p><b>${esc(p.supplier)}</b><br><small>${esc(p.id)} · ${esc(p.date)}</small></p>
      ${items.map(x => `<div class="detail-line"><span>${esc(x.name)} × ${jml(x.qty)}<small>${rupiah(x.cost)} / satuan</small></span><b>${rupiah(Math.round(x.qty * x.cost))}</b></div>`).join('') || '<p class="sb-muted">Rincian barang tidak tersimpan (catatan lama).</p>'}
      <div class="grand"><span>Total</span><span>${rupiah(p.total)}</span></div>
      <div class="modal-actions"><button type="button" class="soft-button" id="pd-del">Hapus</button><button type="button" class="gradient-button" id="pd-edit">Ubah</button></div></div>`);
    document.getElementById('pd-edit').onclick = () => purchaseEdit(i);
    document.getElementById('pd-del').onclick = () => {
      if (!confirm('Hapus catatan belanja ini? Stok barangnya ikut dikurangi lagi.')) return;
      items.forEach(x => { const prod = products.find(y => y.name === x.name); if (prod) potongStok(prod, +x.qty || 0); });
      purchases.splice(i, 1); logActivity('Hapus pembelian', `${p.supplier} · ${rupiah(p.total)}`); saveNekoData(); closeModal(); notify('Catatan belanja dihapus.'); renderPurchases();
    };
  };
  function purchaseEdit(i) {
    const p = purchases[i], items = p.items || [];
    openThemedModal('Ubah belanja', `<form class="themed-form" id="pe-form"><label>Supplier<input name="supplier" required value="${esc(p.supplier)}"></label>
      ${items.map((x, k) => `<div class="stock-panel"><b>${esc(x.name)}</b><div class="form-two"><label>Jumlah<input name="qty${k}" type="number" min="0" step="any" inputmode="decimal" value="${+x.qty || 0}" required></label><label>Harga satuan<input name="cost${k}" type="number" min="0" value="${+x.cost || 0}" required></label></div></div>`).join('')}
      ${items.length ? '<small class="sb-muted">Isi jumlah 0 untuk membuang barang dari catatan. Stok ikut disesuaikan.</small>' : `<label>Total<input name="total" type="number" min="0" value="${+p.total || 0}" required></label>`}
      <button class="gradient-button">Simpan perubahan</button></form>`);
    document.getElementById('pe-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      p.supplier = String(f.get('supplier')).trim() || p.supplier;
      if (items.length) {
        items.forEach((x, k) => {
          const qty = Math.max(0, +f.get('qty' + k) || 0), prod = products.find(y => y.name === x.name);
          if (prod) geserStok(prod, x, x.kurang, qty - (+x.qty || 0));
          x.qty = qty; x.cost = Math.max(0, +f.get('cost' + k) || 0);
        });
        p.items = items.filter(x => x.qty > 0);
        p.total = Math.round(p.items.reduce((a, x) => a + x.qty * x.cost, 0));
      } else p.total = Math.max(0, +f.get('total') || 0);
      if (!p.supplier) return;
      logActivity('Ubah pembelian', `${p.supplier} · ${rupiah(p.total)}`); saveNekoData(); closeModal(); notify('Belanja diperbarui, stok ikut disesuaikan.'); renderPurchases();
    };
  }
  // ----- Jualan lama (arsip) tidak terbaca -----
  // Yang diambil dari server atau file hanya jualan yang tidak ada di HP ini; catatan lain tidak disentuh.
  function arsipForm() {
    openThemedModal('Jualan lama tidak terbaca', `<div class="themed-form">
      <p>${nekoArsip.meta.jumlah.toLocaleString('id-ID')} jualan lama tidak bisa dibuka di HP ini. Jualan baru tetap bisa dicatat, tetapi laporan belum lengkap. Cadangan online dihentikan dulu supaya isi server tidak tertimpa.</p>
      <button type="button" class="gradient-button" id="ar-lagi">Coba buka lagi</button>
      ${myToken() ? '<button type="button" class="soft-button" id="ar-server">Ambil dari server</button>' : ''}
      <label>Atau pilih file cadangan<input type="file" id="ar-file" accept="application/*,text/*"></label>
      <button type="button" class="soft-button" id="ar-tanpa">Lanjut tanpa jualan lama</button></div>`);
    const pasang = d => {
      if (!validBackupData(d)) { notify('Isinya bukan cadangan NEKO POS.'); return; }
      const acc = d.settingsData.account?.createdAt;
      if (acc && acc !== settingsData.account?.createdAt) { notify('Cadangan ini milik akun lain.'); return; }
      const ada = new Set(sales.map(s => s.id)), tambah = (d.sales || []).filter(s => s.id && !ada.has(s.id)), kurang = nekoArsip.meta.jumlah - tambah.length;
      if (!tambah.length) { notify('Jualan lama tidak ada di cadangan ini.'); return; }
      if (kurang > 0 && !confirm(`Hanya ${tambah.length} dari ${nekoArsip.meta.jumlah} jualan lama yang ada di cadangan ini. ${kurang} jualan tidak akan kembali. Pakai cadangan ini?`)) return;
      simpanTanpaArsip(tambah, `${tambah.length} jualan lama dikembalikan.`);
    };
    const simpanTanpaArsip = async (tambah, pesan) => {
      const layar = layarGanti(), dulu = localStorage.getItem('neko-pos-demo-v2');
      try {
        // Ada catatan baru selama arsip ditulis: diulang, supaya catatan itu ikut.
        for (let foto, isi; ;) {
          foto = JSON.stringify(collectNekoData());
          isi = await nekoArsip.untukGanti({ ...JSON.parse(foto), sales: [...JSON.parse(foto).sales, ...tambah] });
          if (foto === JSON.stringify(collectNekoData())) { localStorage.setItem('neko-pos-demo-v2', JSON.stringify(isi)); break; }
        }
        kunciGanti();
      } catch (e) { localStorage.setItem('neko-pos-demo-v2', dulu); notify('Memori HP tidak cukup untuk jualan lama.'); return; } finally { if (!window.nekoDiganti) layar.remove(); }
      alert(pesan); location.reload();
    };
    document.getElementById('ar-lagi').onclick = () => location.reload();
    const srv = document.getElementById('ar-server');
    if (srv) srv.onclick = async () => {
      const [code, res] = await cloudCall('GET', '/api/backup').catch(() => [0, {}]);
      if (code !== 200) { notify('Belum bisa mengambil dari server. Coba lagi nanti.'); return; }
      pasang(res.backup && res.backup.data);
    };
    document.getElementById('ar-file').onchange = async e => {
      if (e.target.files[0]?.size > 40 * 1024 * 1024) { notify('File terlalu besar untuk cadangan NEKO POS (maks. 40 MB).'); return; }
      let b = null; try { b = JSON.parse(await e.target.files[0].text()); } catch (x) { /* bukan JSON */ }
      pasang(b && b.data);
    };
    document.getElementById('ar-tanpa').onclick = () => { if (confirm('Jualan lama tidak akan kembali dan tidak lagi ada di laporan. Cadangan online berjalan lagi dan menggantikan isi server. Yakin?')) simpanTanpaArsip([], 'Aplikasi berjalan tanpa jualan lama.'); };
  }
  // Kartu di Beranda, bukan jendela: jendela bisa tertimpa jendela lain dan tidak terlihat lagi.
  function kartuArsip() {
    content.insertAdjacentHTML('afterbegin', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('alert')}</span><p>Jualan lama tidak terbaca<small>${nekoArsip.meta.jumlah.toLocaleString('id-ID')} jualan lama tidak ikut dihitung di sini. Cadangan online berhenti dulu.</small></p><button type="button" class="sb-chip" id="ar-buka">Perbaiki</button></div>`);
    document.getElementById('ar-buka').onclick = arsipForm;
  }
  nekoArsip.bersih();
  // ----- Isi keranjang yang belum dibayar tetap ada sesudah aplikasi tertutup -----
  // Disimpan di luar catatan toko, jadi tidak ikut cadangan atau HP lain.
  const KERANJANG = 'neko-keranjang', akunIni = () => settingsData.account?.createdAt || '';
  let membayar = false;
  function simpanKeranjang(bayar) {
    if (window.nekoDiganti || (membayar && !bayar)) return;
    try {
      if (!cart.length) localStorage.removeItem(KERANJANG);
      else localStorage.setItem(KERANJANG, JSON.stringify({ ...billFields(), buyer: checkoutState.buyer || '', id: activeBillId, akun: akunIni(), bayar }));
    } catch (e) { localStorage.removeItem(KERANJANG); } // memori penuh: lebih baik tidak ada daripada isi yang basi
  }
  window.nekoSimpanKeranjang = () => simpanKeranjang();
  const baseResetKeranjang = resetCart;
  resetCart = function () { baseResetKeranjang.apply(this, arguments); simpanKeranjang(); };
  try {
    const k = JSON.parse(localStorage.getItem(KERANJANG) || 'null');
    if (k) {
      const isi = k.akun !== akunIni() || sales.some(s => s.id === k.bayar) ? [] : (k.items || []).filter(x => +x.qty > 0 && (products.some(p => p.name === x.name) || ecerBase(x) || bigBase(x)) && stockParts(x.name, 1).every(([n]) => products.some(p => p.name === n)));
      if (isi.length) loadBill({ ...k, items: isi, id: openBills.some(b => b.id === k.id) ? k.id : null });
      simpanKeranjang();
    }
  } catch (e) { localStorage.removeItem(KERANJANG); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) simpanKeranjang(); });
  window.addEventListener('pagehide', () => simpanKeranjang());

  // ----- Ketukan kedua yang cepat tidak menembus jendela yang baru tertutup -----
  // Hanya ketukan di tempat yang sama, jadi menambah barang lain dengan cepat tetap terhitung.
  let tutupPada = -1e9, ketuk = [0, 0], ketukTutup = [0, 0];
  ['modal', 'profile-shade', 'notification-shade'].forEach(id => {
    const el = document.getElementById(id);
    if (el) new MutationObserver(ms => { if (!el.classList.contains('open') && ms.some(m => /\bopen\b/.test(m.oldValue))) nekoTahanKetuk(); }).observe(el, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  });
  window.nekoTahanKetuk = (titik = ketuk) => { tutupPada = performance.now(); ketukTutup = titik; };
  // Begitu juga ketukan kedua yang jatuh pada tombol lain di titik yang sama, karena jendela atau halamannya baru berganti.
  // Tombol yang sama di halaman yang sama (walau digambar ulang) tetap jalan, jadi mengetuk satu barang berkali-kali tetap terhitung.
  let ketukPada = -1e9, ketukNama = '';
  const namaTombol = el => { const t = el.closest('button,a,label,input,select,textarea,summary,[onclick]') || el, ciri = [...t.attributes].filter(a => !/^(class|style|disabled|checked|selected|value|aria-.*)$/.test(a.name)).map(a => a.name + '=' + a.value).join(), jendela = document.getElementById('modal').classList.contains('open') ? document.getElementById('modal-title').textContent : ''; return [activeModule, jendela, t.tagName, ciri].join('|') + (/onclick|data-|id=/.test(ciri) || !t.matches('button,a,label') ? '' : t.textContent.replace(/[\d.,]/g, '')); };
  const dekat = (e, titik) => Math.hypot(e.clientX - titik[0], e.clientY - titik[1]) < 30;
  const tembus = e => (e.timeStamp - tutupPada < 400 && dekat(e, ketukTutup))
    // Di bawah 30 ms bukan ketukan jari, tetapi klik lanjutan browser dari label ke kolomnya.
    || (e.timeStamp - ketukPada < 600 && e.timeStamp - ketukPada > 30 && dekat(e, ketuk) && namaTombol(e.target) !== ketukNama);
  // mousedown ikut ditahan supaya kolom dan pilihan di jendela baru tidak ikut terbuka.
  ['mousedown', 'click'].forEach(jenis => window.addEventListener(jenis, e => {
    if (!e.isTrusted || !e.detail) return; // tombol papan ketik bukan ketukan
    if (tembus(e)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (jenis === 'mousedown') return;
    ketuk = [e.clientX, e.clientY]; tutupPada = -1e9; // sudah mengetuk tempat lain: ketukan berikutnya memang disengaja
    ketukPada = e.timeStamp; ketukNama = namaTombol(e.target);
  }, true));

  // ----- Saat aplikasi dibuka -----
  // 3.3.0: dijalankan paling akhir, setelah semua fitur terpasang (sebelumnya Beranda crash: FEATURE_TIER belum ada).
  // Sudah punya akun: langsung masuk (atau ke halaman Masuk setelah logout), tidak daftar ulang.
  if (settingsData.account) {
    if (currentRole()) showWorkspace(currentRole() === 'Kasir' ? 'POS/Kasir' : 'Dashboard');
    else go('login');
    // Pengingat jualan: shortcut: hanya saat aplikasi dibuka, notifikasi HP terjadwal butuh plugin native.
    if (new Date().getHours() >= 12 && !sales.some(s => s.status !== 'Void' && saleDay(s) === today()))
      setTimeout(() => { if (!belumMasuk()) notify('Belum ada jualan dicatat hari ini. Jangan lupa catat ya!'); }, 1200);
  } else decorate();

  // ----- Catatan uang dan stok hanya di HP pemilik -----
  // HP kasir hanya mengirim jualan, kasbon, dan pembayarannya. Catatan lain tidak sampai ke pemilik, jadi ditolak saat dibuka dan saat disimpan. Paling luar, sesudah semua pembungkus lain.
  const CATAT_DI_PEMILIK = 'Tidak bisa di HP kasir. Catat ini di HP pemilik, supaya hitungannya sama.';
  const tolakKasir = (kata = CATAT_DI_PEMILIK) => hpKasir() && (notify(kata), true);
  const diPemilik = fn => function () { if (tolakKasir()) return; return fn.apply(this, arguments); };
  ['expenseForm', 'editExpense', 'deleteExpense', 'addPurchase', 'savePurchase', 'nekoBayarTitipan', 'addStockAdjustment', 'editStockAdjustment', 'deleteStockAdjustment',
    'productionForm', 'deleteProduction', 'addProduct', 'deleteProduct', 'importProducts', 'nekoDeleteLot'].forEach(n => { window[n] = diPemilik(window[n]); });
  consignForm = diPemilik(consignForm); busukForm = diPemilik(busukForm); purchaseEdit = diPemilik(purchaseEdit);
  // Hutang toko ditolak, piutang tetap bisa karena ikut terkirim sebagai kasbon.
  ['addLedgerEntry', 'payLedger'].forEach(n => {
    const asli = window[n];
    window[n] = function (type) {
      if (type === 'payable' && tolakKasir()) return;
      asli.apply(this, arguments);
      if (type === 'payable') document.querySelector('#ledger-form, #ledger-pay-form')?.setAttribute('data-hutang', '');
    };
  });
  // Uang dapur: catatan lama hanya terlihat di formulirnya, jadi formulirnya tetap dibuka tanpa isian dan tombol.
  window.dapurForm = () => {
    if (tolakKasir() && !(isOwner() && dapurList().length)) return;
    dapurForm();
    if (hpKasir()) document.querySelectorAll('#dp-form > label, #dp-form > .quick-pay, #dp-form > .modal-actions, #dp-form [data-dp-batal]').forEach(e => e.remove());
  };
  // Pulihkan dari file ditolak: yang belum terkirim bisa tidak sampai ke pemilik. Kembalikan catatan sebelum pemulihan tetap bisa.
  const PULIH_DI_PEMILIK = 'Tidak bisa di HP kasir. Catatan toko ada di HP pemilik.';
  const asliForm = restoreForm, asliFile = pulihkanFile;
  pulihkanFile = window.nekoPulihkanFile = function () { if (!tolakKasir(PULIH_DI_PEMILIK)) asliFile.apply(this, arguments); };
  restoreForm = () => {
    if (tolakKasir(PULIH_DI_PEMILIK) && !localStorage.getItem('neko-pos-lama')) return;
    asliForm();
    if (!hpKasir()) return;
    document.getElementById('rs-file').closest('label').remove(); document.getElementById('rs-go').remove();
    document.querySelector('#modal-options .sb-muted').textContent = PULIH_DI_PEMILIK;
  };
  const tolakAcara = pilihan => e => { if (e.target.closest?.(pilihan) && tolakKasir()) { e.preventDefault(); e.stopImmediatePropagation(); } };
  const FORM_HALAMAN = '#transfer-form, #lot-form, #recipe-form, #fashion-variant-form, #var-form';
  document.addEventListener('submit', tolakAcara(FORM_HALAMAN + ', #expense-form, #ee-form, #pe-form, #consign-form, #busuk-form, #stock-form, #production-form, #new-product-form, #dp-form, [data-hutang]'), true);
  document.addEventListener('click', tolakAcara('[data-settle], #pd-del, #pk-add, #im-save, [data-dp-batal]'), true);
  // Formulir yang langsung tampil di halaman diganti kalimatnya, supaya tidak diisi dulu.
  const tanpaForm = fn => function () { fn.apply(this, arguments); if (hpKasir()) content.querySelectorAll(FORM_HALAMAN).forEach(f => { f.outerHTML = `<p class="muted">${CATAT_DI_PEMILIK}</p>`; }); };
  const operasional = tanpaForm(renderOperations);
  renderOperations = function () {
    let supplier = [];
    if (opsSendiri && operationTab === 'Hutang & Piutang') { operationTab = 'Supplier'; operasional(); supplier = [...content.querySelectorAll('.stock-panel')]; operationTab = 'Hutang & Piutang'; }
    operasional.apply(this, arguments);
    const f = hpKasir() && document.getElementById('restore-file');
    if (f) { f.previousElementSibling.textContent = PULIH_DI_PEMILIK; f.nextElementSibling.remove(); f.remove(); }
    if (operationTab === 'Tutup Kasir & Ekspor') {
      const wadah = document.createElement('div');
      content.querySelector('.stock-panel').after(wadah);
      renderMalam(wadah);
    }
    if (!opsSendiri || activeModule !== 'Operasional') return;
    content.querySelector('.operation-menu-grid')?.remove();
    if (operationTab === 'Khusus Toko') [...content.querySelectorAll('.stock-panel')].slice(1).forEach(el => el.remove()); // resep selalu yang pertama
    content.append(...supplier);
    document.getElementById('module-title').textContent = TITLES().Operasional;
  };
  CUSTOM['Varian & Paket'][0] = tanpaForm(CUSTOM['Varian & Paket'][0]);
  CUSTOM['Paket Barang'][0] = () => { if (hpKasir()) content.innerHTML = `<p class="muted">${CATAT_DI_PEMILIK}</p>`; else renderPaket(); };
})();

// ----- Tablet (lebar >= 900): keranjang selalu tampil di samping menu Jual -----
(() => {
  const wide = matchMedia('(min-width: 900px)');
  const esc = escapeRoleHtml;
  const key = x => x.name + '|' + (x.note || '');
  // Isi keranjang terakhir yang digambar: barang yang baru bertambah digulir sampai terlihat. sideTap = tombol + atau - ditekan, gulirannya dibiarkan.
  let drawn = new Map(), sideTap = false;
  // Dipanggil di akhir renderPOS. top = posisi gulir daftar sebelum layarnya digambar ulang.
  window.nekoKeranjangSamping = top => {
    if (!wide.matches) return;
    const content = document.getElementById('module-content');
    const bar = content.querySelector('.cartbar');
    if (!bar) return;
    const count = jumlahItem();
    const lines = cart.map((x, i) => `<div class="side-cart-line"><div><b>${esc(x.name)}</b>${isiPaket(x.name)}<small>${rupiah(Math.round(x.price))}</small>${x.note ? `<small class="side-cart-note">${esc(x.note)}</small>` : ''}</div>
      <div class="side-cart-qty"><button type="button" data-side-qty="${i}" data-d="-1" aria-label="Kurangi">−</button><span>${jml(x.qty)}</span><button type="button" data-side-qty="${i}" data-d="1" aria-label="Tambah">+</button></div></div>`).join('');
    // Totalnya sama dengan yang dibayar: diskon, pajak, service, dan biaya lain ikut, dan ditulis kalau ada.
    const bon = openBills.find(b => b.id === activeBillId), diskon = checkoutDiscount(), tambahan = checkoutGrand() - checkoutTaxBase();
    content.insertAdjacentHTML('beforeend', `<aside class="side-cart"><h3>Keranjang <small>${jml(count)} item</small></h3>${bon ? `<p class="side-cart-bon">Bon: ${esc(billName(bon))}</p>` : ''}
      <div class="side-cart-list">${lines || '<p class="muted">Pencet foto produk untuk menambah pesanan.</p>'}</div>
      ${diskon ? `<div class="side-cart-sub"><span>Diskon</span><span>−${rupiah(diskon)}</span></div>` : ''}${tambahan ? `<div class="side-cart-sub"><span>Pajak, service, biaya lain</span><span>+${rupiah(tambahan)}</span></div>` : ''}
      <div class="side-cart-total"><span>Total</span><b>${rupiah(checkoutGrand())}</b></div>
      <button type="button" class="side-cart-pay" ${cart.length ? '' : 'disabled'}>Bayar</button><div class="side-cart-extra"></div></aside>`);
    const aside = content.querySelector('.side-cart'), list = aside.querySelector('.side-cart-list');
    // Bill tetap tombol aslinya (handler dan aturan tampilnya ikut), lalu bar bawah tidak dipakai lagi.
    const bill = bar.querySelector('.bill-open-button');
    if (bill) aside.querySelector('.side-cart-extra').appendChild(bill);
    bar.remove();
    // Dikembalikan setelah tombol bill terpasang, karena tinggi daftarnya baru pas di sini.
    list.scrollTop = top;
    const grown = sideTap ? null : list.children[cart.findIndex(x => x.qty > (drawn.get(key(x)) || 0))];
    if (grown) {
      const a = list.getBoundingClientRect(), b = grown.getBoundingClientRect();
      list.scrollTop += b.bottom > a.bottom ? b.bottom - a.bottom : Math.min(0, b.top - a.top);
    }
    drawn = new Map(cart.map(x => [key(x), x.qty])); sideTap = false;
    aside.querySelector('.side-cart-pay').onclick = () => openCart();
    aside.querySelectorAll('[data-side-qty]').forEach(b => b.onclick = () => {
      const x = cart[+b.dataset.sideQty];
      if (!x || (+b.dataset.d < 0 && ketukSisa())) return;
      const next = round3dp(x.qty + +b.dataset.d);
      if (+b.dataset.d > 0 && !nekoStokCukup(x.name, +b.dataset.d)) return;
      if (next <= 0) dropLine(+b.dataset.sideQty); else x.qty = next;
      if (+b.dataset.d > 0) cartBeep();
      sideTap = true; renderPOS();
    });
  };
  // Kasir yang membuka aplikasi langsung ke layar Jual: layarnya sudah digambar sebelum keranjang samping ini ada.
  nekoKeranjangSamping(0);
  // Isi keranjang disimpan tiap kali layarnya digambar ulang (paling luar, sesudah semua pembungkus lain).
  ['renderPOS', 'openCart', 'renderCheckout'].forEach(n => { const asli = window[n]; window[n] = function () { asli.apply(this, arguments); nekoSimpanKeranjang(); }; });
  // Tablet diputar: gambar ulang layar Jual supaya keranjang muncul/hilang sesuai lebar baru.
  wide.addEventListener('change', () => {
    if (activeModule === 'POS/Kasir' && !document.getElementById('workspace').classList.contains('pos-step-mode')) renderPOS();
  });
})();
