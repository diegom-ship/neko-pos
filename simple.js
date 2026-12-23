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
  const openOps = tab => { operationTab = tab; showWorkspace('Operasional'); };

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
    ['timbang', 'Jual per kg / seharga', 'Ketik beratnya, atau "seharga Rp 5.000"', 'leaf', null],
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

  const kind = () => businessKind();
  const thirdLabel = () => kind() === 'food' ? 'Menu' : kind() === 'service' ? 'Layanan' : 'Barang';
  const when = (key, name) => feat(key) ? [name] : [];
  const groups = () => [
    ['Beranda', 'home', ['Dashboard']],
    ['Jual', 'cart', ['POS/Kasir', ...when('bon', 'Bon Terbuka'), ...when('malam', 'Tutup Malam')]],
    [thirdLabel(), kind() === 'food' ? 'bowl' : 'box', ['Produk', ...when('hpp', 'Modal per Menu'), 'Pengaturan Stok', 'Pembelian']],
    ['Catatan', 'book', ['Penjualan', ...when('kasbon', 'Kasbon'), 'Pengeluaran', 'Laporan']],
  ];
  const TITLES = () => ({ Dashboard: 'Beranda', 'POS/Kasir': 'Jual', Produk: thirdLabel(), 'Pengaturan Stok': 'Hitung Stok', Pembelian: 'Belanja ke Grosir', Penjualan: 'Catatan Penjualan', Pengeluaran: 'Uang Keluar', Laporan: 'Laporan', 'Atur Fitur': 'Atur Fitur', 'Titipan Barang': 'Titipan Barang', 'Bon Terbuka': 'Bon', 'Tutup Malam': 'Tutup Malam', Kasbon: 'Kasbon', 'Modal per Menu': 'Modal per menu', 'Atur Harga': 'Atur Harga' });
  const PERM = { Dashboard: 'dashboard', 'POS/Kasir': 'pos', Produk: 'products', 'Pengaturan Stok': 'stock', Pembelian: 'purchases', Penjualan: 'sales', Pengeluaran: 'expenses', Laporan: 'reports' };
  const visibleModule = m => CUSTOM[m] ? hasPermission(CUSTOM[m][1]) : hasPermission(PERM[m] || 'settings') && (!businessMenus() || businessMenus().includes(m));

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
    if (simple && activeModule === 'POS/Kasir' && kind() !== 'food') posChannel = 'Toko (Offline)';
    const gs = groups().map(([label, icon, mods]) => [label, icon, mods.filter(visibleModule)]).filter(g => g[2].length);
    nav.innerHTML = simple ? gs.map(([label, icon, mods]) => `<button type="button" class="${mods.includes(activeModule) ? 'on' : ''}" data-go-module="${mods[0]}">${nekoIcon(icon)}<span>${label}</span></button>`).join('') : '';
    nav.style.gridTemplateColumns = `repeat(${gs.length},1fr)`;
    const group = gs.find(g => g[2].includes(activeModule));
    subnav.innerHTML = simple && group && group[2].length > 1 ? group[2].map(m => `<button type="button" class="pill ${m === activeModule ? 'active' : ''}" data-go-module="${m}">${TITLES()[m]}</button>`).join('') : '';
    [nav, subnav].forEach(el => el.querySelectorAll('[data-go-module]').forEach(b => b.onclick = () => showWorkspace(b.dataset.goModule)));
  }

  // [tampilkan, izin]
  const CUSTOM = { 'Atur Fitur': [renderFeatures, 'settings'], 'Titipan Barang': [renderConsign, 'settings'], Kasbon: [renderKasbon, 'pos'], 'Bon Terbuka': [renderBon, 'pos'], 'Tutup Malam': [renderMalam, 'pos'], 'Modal per Menu': [renderHpp, 'products'], 'Atur Harga': [renderHarga, 'products'] };
  const baseShow = showWorkspace;
  showWorkspace = function (name = 'Dashboard') {
    if (CUSTOM[name]) {
      if (!requirePermission(CUSTOM[name][1])) return;
      activeModule = name;
      document.getElementById('workspace').classList.remove('pos-step-mode');
      document.getElementById('drawer-shade').classList.remove('open');
      screens.forEach(s => s.classList.toggle('active', s.id === 'workspace'));
      document.getElementById('module-title').textContent = name;
      document.getElementById('module-subtitle').textContent = settingsData.profile.brand || '';
      CUSTOM[name][0]();
      decorate();
      window.scrollTo(0, 0);
      return;
    }
    baseShow(name);
    decorate();
  };

  // ----- Beranda -----
  const today = () => localISO(new Date());
  const saleDay = s => s.timestamp ? localISO(new Date(s.timestamp)) : dateISO(s.date);
  const soldSince = (name, fromTs) => sales.filter(s => s.status !== 'Void' && (s.timestamp || 0) >= fromTs)
    .reduce((n, s) => n + (s.items || []).filter(it => it[0] === name).reduce((a, it) => a + (+it[1] || 0), 0), 0);

  function berandaNotes() {
    const notes = [];
    const todaySales = sales.filter(s => s.status !== 'Void' && saleDay(s) === today());
    if (!todaySales.length && new Date().getHours() >= 12) notes.push(['warn', 'alert', 'Belum ada jualan dicatat hari ini', 'Jangan lupa catat setiap ada pembeli', 'Jual', "showWorkspace('POS/Kasir')"]);
    if (feat('stockAlert')) products.filter(p => p.type !== 'Paket' && (+p.stock || 0) <= (+p.minStock || 5)).slice(0, 3)
      .forEach(p => notes.push(['warn', 'box', `${esc(p.name)} tinggal ${+p.stock || 0} ${esc(p.unit || '')}`, 'Saatnya belanja lagi', 'Belanja', "showWorkspace('Pembelian')"]));
    if (feat('expiry')) {
      const lots = JSON.parse(localStorage.getItem('neko-inventory-lots') || '[]');
      lots.filter(l => l.expiry && (+l.qty || 0) > 0).forEach(l => {
        const days = Math.ceil((new Date(l.expiry + 'T23:59:59') - new Date()) / 86400000);
        if (days <= 3) notes.push(['red', 'clock', `${esc(l.product)} ${days < 0 ? 'sudah kedaluwarsa' : days === 0 ? 'kedaluwarsa hari ini' : `kedaluwarsa ${days} hari lagi`}`, `${+l.qty} barang · jual diskon atau tarik dari rak`, 'Lihat', "openOpsTab('Stok & Kedaluwarsa')"]);
      });
    }
    if (feat('consign')) {
      const due = consignRows().filter(r => !r.c.settled && r.sold > 0);
      if (due.length) notes.push(['red', 'gift', 'Uang titipan yang harus disetor', `${due.length} penitip · ${rupiah(due.reduce((a, r) => a + r.due, 0))}`, 'Lihat', "showWorkspace('Titipan Barang')"]);
    }
    if (feat('kasbon')) {
      const debt = kasbonPeople();
      if (debt.length) notes.push(['warn', 'book', 'Kasbon belum dibayar', `${debt.length} orang · ${rupiah(debt.reduce((a, d) => a + d.left, 0))}`, 'Tagih', "showWorkspace('Kasbon')"]);
    }
    if (feat('bon') && openBills.length) notes.push(['warn', 'note', `${openBills.length} bon belum dibayar`, 'Pelanggan yang masih nongkrong', 'Lihat', "showWorkspace('Bon Terbuka')"]);
    if (feat('malam') && (new Date().getHours() >= 21 || new Date().getHours() < 5)) notes.push(['good', 'moon', 'Sudah mau tutup?', 'Rekap malam ini, setor penitip, hitung laci', 'Tutup', "showWorkspace('Tutup Malam')"]);
    const weekAgo = Date.now() - 7 * 86400000, counts = {};
    sales.filter(s => s.status !== 'Void' && (s.timestamp || 0) >= weekAgo).forEach(s => (s.items || []).forEach(it => counts[it[0]] = (counts[it[0]] || 0) + (+it[1] || 0)));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (top) notes.push(['good', 'trend', `Paling laku: ${esc(top[0])}`, `${top[1]} terjual 7 hari terakhir`, '', '']);
    return notes;
  }
  window.openOpsTab = openOps;

  function renderBeranda() {
    const list = sales.filter(s => s.status !== 'Void' && saleDay(s) === today());
    const omzet = list.reduce((a, s) => a + saleNet(s), 0);
    const modal = list.reduce((a, s) => a + (+s.costTotal || 0), 0);
    const keluar = expenses.filter(x => dateISO(x.date) === today()).reduce((a, x) => a + (+x.amount || 0), 0);
    const untung = omzet - modal - keluar;

    const food = kind() === 'food';
    const notes = berandaNotes();
    const tiles = FEATURES.filter(f => f[4] && feat(f[0]));
    content.innerHTML = `<p class="sb-hello">Selamat ${salam()} 👋</p>
      <div class="sb-hero"><small>Untung hari ini</small><div class="sb-big">${rupiah(untung)}</div><div class="sb-sub">Terjual ${rupiah(omzet)} · ${list.length} kali jualan${keluar ? ` · uang keluar ${rupiah(keluar)}` : ''}</div></div>
      <button type="button" class="sb-jual" onclick="showWorkspace('POS/Kasir')">${nekoIcon('plus')}${food ? 'CATAT PESANAN' : 'JUAL'}</button>
      <h3 class="sb-h">Perlu diperhatikan</h3>
      ${notes.length ? notes.map(([tone, icon, title, sub, btn, act]) => `<div class="sb-note ${tone}"><span class="sb-ic">${nekoIcon(icon)}</span><p>${title}<small>${sub}</small></p>${btn ? `<button type="button" class="sb-chip" onclick="${act}">${btn}</button>` : ''}</div>`).join('') : `<div class="sb-note good"><span class="sb-ic">${nekoIcon('trend')}</span><p>Semua aman<small>Tidak ada yang perlu diperhatikan</small></p></div>`}
      ${tiles.length ? `<h3 class="sb-h">Fitur tambahan</h3><div class="sb-tiles">${tiles.map(f => `<button type="button" data-feature="${f[0]}">${nekoIcon(f[3])}<span>${f[1]}</span></button>`).join('')}</div>` : ''}`;
    content.querySelectorAll('[data-feature]').forEach(b => b.onclick = () => FEATURES.find(f => f[0] === b.dataset.feature)[4]());
  }
  const baseDash = renderDashboard;
  renderDashboard = function () { if (isSimple()) renderBeranda(); else baseDash(); };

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
        <button type="button" onclick="operationTab='Retur &amp; Void';showWorkspace('Operasional')">${nekoIcon('layers')}<span>Operasional</span></button>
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
  function consignRows() {
    return (settingsData.consignments || []).map(c => {
      const sold = Math.min(+c.qty || 0, soldSince(c.product, c.created || 0));
      return { c, sold, left: (+c.qty || 0) - sold, due: sold * (+c.setor || 0) };
    });
  }
  function renderConsign() {
    const rows = consignRows();
    const open = rows.filter(r => !r.c.settled), done = rows.filter(r => r.c.settled).slice(-5).reverse();
    const card = r => `<div class="sb-consign ${r.c.settled ? 'done' : ''}"><div><b>${esc(r.c.product)}</b><small>Penitip: ${esc(r.c.owner)} · ${esc(r.c.date)}</small></div>
      <div class="sb-consign-nums"><span>Titip<b>${r.c.qty}</b></span><span>Laku<b>${r.sold}</b></span><span>Sisa<b>${r.left}</b></span><span>Setor<b>${rupiah(r.due)}</b></span></div>
      ${r.c.settled ? '<small>Sudah disetor</small>' : `<button type="button" class="sb-chip" data-settle="${r.c.id}">Setor &amp; selesai</button>`}</div>`;
    content.innerHTML = `<p class="sb-muted">Barang titipan (kue, gorengan, dll.) dijual di kasir seperti biasa. Di sini kelihatan berapa yang laku dan berapa uang yang harus disetor ke penitip.</p>
      <button type="button" class="sb-jual sb-jual-soft" id="consign-add">${nekoIcon('plus')}Terima titipan</button>
      ${open.length ? open.map(card).join('') : '<p class="sb-muted">Belum ada titipan berjalan.</p>'}
      ${done.length ? `<div class="sb-sec">SELESAI</div>${done.map(card).join('')}` : ''}`;
    document.getElementById('consign-add').onclick = consignForm;
    content.querySelectorAll('[data-settle]').forEach(b => b.onclick = () => {
      const r = rows.find(x => x.c.id === b.dataset.settle);
      if (!confirm(`Setor ${rupiah(r.due)} ke ${r.c.owner}? Sisa ${r.left} barang dikembalikan dan dihapus dari stok.`)) return;
      const p = products.find(x => x.name === r.c.product);
      if (p) p.stock = Math.max(0, (+p.stock || 0) - r.left);
      Object.assign(r.c, { settled: true, paidOut: r.due, settledAt: Date.now() });
      saveNekoData(); renderConsign(); notify('Titipan selesai dicatat.');
    });
  }
  function consignForm() {
    openThemedModal('Terima Titipan', `<form id="consign-form" class="themed-form">
      <label>Nama penitip<input name="owner" required maxlength="40" placeholder="Contoh: Bu Ani"></label>
      <label>Nama barang<input name="product" required maxlength="40" placeholder="Contoh: Kue lapis"></label>
      <div class="form-two"><label>Jumlah titip<input name="qty" type="number" min="1" inputmode="numeric" required></label><label>Harga setor / pcs<input name="setor" type="number" min="0" inputmode="numeric" required></label></div>
      <label>Harga jual / pcs<input name="price" type="number" min="0" inputmode="numeric" required></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button" type="submit">Simpan</button></div></form>`);
    document.getElementById('consign-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), name = String(f.get('product')).trim(), qty = +f.get('qty'), setor = +f.get('setor'), price = +f.get('price');
      if (!name || qty < 1) return;
      if (price < setor && !confirm('Harga jual lebih kecil dari harga setor, jadi rugi. Tetap simpan?')) return;
      let p = products.find(x => x.name.toLowerCase() === name.toLowerCase());
      if (p) Object.assign(p, { stock: (+p.stock || 0) + qty, cost: setor, price });
      else products.push(p = { name, type: 'Produk Jadi', price, cost: setor, stock: qty, unit: 'pcs', category: 'Titipan', img: 'assets/logo.webp', minStock: 0 });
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
  const PRESET = { sembako: ['kasbon', 'grosir', 'ecer'], sayur: ['timbang', 'busuk', 'kasbon'], warung: ['bon', 'kasbon', 'hpp', 'ojol'], coffee: ['opsi', 'hpp', 'ojol'], warkop: ['bon', 'kasbon', 'ecer', 'consign'], angkringan: ['hitung', 'consign', 'malam', 'kasbon'], jasa: [], lain: [] };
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
  const COFFEE_RECIPES = [['Es Kopi Susu Aren', [['Biji kopi', 18], ['Susu', 150], ['Gula aren', 20], ['Cup + sedotan', 1]]], ['Americano', [['Biji kopi', 18], ['Cup + sedotan', 1]]]];
  const RETAIL_STARTER = ['Beras Premium 5kg', 'Minyak Goreng 1L', 'Gula Pasir 1kg', 'Air Mineral'];
  const isStarter = () => !products.length || isStarterFoodCatalog() || products.every(p => p.starter || RETAIL_STARTER.includes(p.name));

  const baseApplyType = applyBusinessTypeSettings;
  applyBusinessTypeSettings = function (type) {
    baseApplyType.apply(this, arguments);
    const u = ui(), k = usaha();
    if (STARTER[k] && isStarter()) {
      products = STARTER[k].map(([name, price, cost, unit, category, emoji]) => ({ name, type: category === 'Bahan Baku' ? 'Bahan Baku' : 'Produk Jadi', price, cost, stock: category === 'Bahan Baku' ? (unit === 'pcs' ? 100 : 2000) : unit === 'jasa' ? 999 : unit === 'kg' ? 20 : 50, unit, category, emoji, img: 'assets/logo.webp', minStock: category === 'Bahan Baku' ? (unit === 'pcs' ? 10 : 300) : 5, starter: true }));
      productRecipes = k !== 'coffee' ? [] : COFFEE_RECIPES.map(([product, items]) => ({ product, items: items.map(([name, qty]) => ({ name, qty })) }));
    } else if (!STARTER[k] && kind() !== 'food' && products.length && products.every(p => p.starter)) products = starterCatalogFor(kind());
    if (k === 'sembako' && isStarter() && !products.some(p => p.ecer)) products.push({ name: 'Kopi sachet (renceng)', type: 'Produk Jadi', price: 13000, cost: 11000, stock: 10, unit: 'renceng', category: 'Makanan & Minuman', img: 'assets/logo.webp', minStock: 2, starter: true, ecer: { unit: 'sachet', isi: 10, price: 1500 }, grosir: { min: 5, price: 12500 } });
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
  function reprice() {
    cart.forEach(line => {
      if (line.fixed) return; // harga jasa yang diketik saat jual
      const big = bigBase(line);
      if (big) { line.price = Math.round(basePrice(big.p, line.qty * big.factor) * big.factor); return; }
      const e = ecerBase(line), p = e ? null : productOf(line);
      if (!e && !p) return;
      let price = e ? e.ecer.price : basePrice(p, line.qty);
      if (line.amount) { line.price = Math.round(line.amount / line.qty); return; } // "seharga Rp": total harus pas
      price += +line.extra || 0;
      if (isOjol()) price = Math.ceil(price * (1 + (ui().ojolPct ?? 20) / 100) / 500) * 500;
      line.price = price;
    });
  }
  const basePosTotal = posTotal;
  // Total keranjang selalu memakai harga terbaru (grosir, promo, ojol), bukan harga saat barang pertama masuk.
  posTotal = function (lines) { if (!lines || lines === cart) reprice(); return Math.round(basePosTotal.apply(this, arguments)); };

  function pushLine(p, line) {
    const used = cart.filter(x => x.name === p.name || x.name === p.name + ECER).reduce((a, x) => a + (x.name.endsWith(ECER) ? x.qty / p.ecer.isi : x.qty), 0);
    const need = line.name.endsWith(ECER) ? line.qty / p.ecer.isi : line.qty;
    if (used + need > (+p.stock || 0) + 1e-9) return notify('Jumlah melebihi stok tersedia.');
    const same = cart.find(x => x.name === line.name && (x.note || '') === (line.note || ''));
    if (same) { same.qty = round3(same.qty + line.qty); if (line.amount) same.amount += line.amount; }
    else cart.push({ price: p.price, note: '', unit: p.unit || 'pcs', ...line });
    closeModal();
    notify(line.name + ' ditambahkan');
    renderPOS();
  }
  const WEIGHT = /^(kg|ons|gram|gr|g|liter|ltr|l)$/i;
  const isDrink = p => p.type !== 'Bahan Baku' && /minum|kopi|coffee|teh|latte|matcha|susu/i.test(`${p.category} ${p.name}`);
  const baseAdd = addCart;
  addCart = function (name) {
    const p = products.find(x => x.name === name);
    if (!p || (+p.stock || 0) <= 0) return baseAdd(name);
    if (feat('opsi') && isDrink(p)) return askOpsi(p);
    if (feat('timbang') && WEIGHT.test(p.unit || '')) return askWeight(p);
    if (feat('ecer') && p.ecer) return askEcer(p);
    baseAdd(name);
  };
  const baseQty = updateCartQty;
  updateCartQty = function (i, delta) {
    const x = cart[i], e = x && ecerBase(x);
    if (!e) return baseQty(i, delta);
    const next = x.qty + delta;
    if (next <= 0) cart.splice(i, 1); else x.qty = next;
    openCart();
  };
  const baseOpenCart = openCart;
  openCart = function () {
    reprice();
    baseOpenCart.apply(this, arguments);
    if (feat('bon')) content.querySelectorAll('[onclick*="saveCurrentBill"]').forEach(b => b.innerHTML = nekoIcon('receipt') + (activeBillId ? ' Simpan ke bon' : ' Simpan jadi bon'));
  };

  function askEcer(p) {
    openThemedModal(esc(p.name), `<div class="themed-form sb-pick">
      <button type="button" class="sb-pick-btn" data-ecer="0"><b>1 ${esc(p.unit || 'pcs')}</b><small>${rupiah(p.price)}</small></button>
      <button type="button" class="sb-pick-btn" data-ecer="1"><b>1 ${esc(p.ecer.unit)} (eceran)</b><small>${rupiah(p.ecer.price)} · isi ${p.ecer.isi} per ${esc(p.unit || 'pcs')}</small></button></div>`);
    document.querySelectorAll('[data-ecer]').forEach(b => b.onclick = () => {
      if (b.dataset.ecer === '1') pushLine(p, { name: p.name + ECER, qty: 1, unit: p.ecer.unit, price: p.ecer.price });
      else { closeModal(); baseAdd(p.name); }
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
    const paint = () => { prev.textContent = (+val.value || 0) > 0 ? `${String(qty()).replace('.', ',')} ${p.unit} = ${rupiah(Math.round(qty() * p.price))}` : `Harga ${rupiah(p.price)} per ${p.unit}`; };
    const setMode = m => {
      mode = m;
      document.querySelectorAll('[data-wmode]').forEach(b => b.classList.toggle('on', b.dataset.wmode === m));
      document.getElementById('w-label').textContent = m === 'berat' ? `Berat dalam ${p.unit}` : 'Pembeli minta seharga (Rp)';
      document.getElementById('w-chips').innerHTML = (m === 'berat' ? chips : [2000, 5000, 10000, 20000]).map(c => `<button type="button" data-chip="${c}">${m === 'berat' ? String(c).replace('.', ',') + ' ' + u : rupiah(c)}</button>`).join('');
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
  function applyHpp() {
    if (!feat('hpp')) return;
    productRecipes.forEach(r => {
      const p = products.find(x => x.name === r.product);
      if (!p || !r.items || !r.items.length) return;
      p.cost = Math.round(recipeCost(r));
      p.stock = Math.min(...r.items.map(it => Math.floor((+(products.find(m => m.name === it.name) || {}).stock || 0) / (it.qty || 1))));
    });
  }
  const baseStock = applySaleStock;
  applySaleStock = function (sale) {
    baseStock.apply(this, arguments);
    // Potongan eceran & bahan resep dicatat di jualan, supaya "Batalkan jualan" bisa mengembalikannya persis.
    const moves = [];
    const take = (p, qty) => { const left = Math.max(0, round3(p.stock - qty)); moves.push([p.name, round3(p.stock - left)]); p.stock = left; };
    (sale.items || []).forEach(it => {
      const e = it[0].endsWith(ECER) && products.find(p => p.name === it[0].slice(0, -ECER.length) && p.ecer);
      if (e) take(e, (+it[1] || 0) / e.ecer.isi);
      const r = feat('hpp') && productRecipes.find(x => x.product === it[0]);
      if (r) r.items.forEach(b => { const m = products.find(x => x.name === b.name); if (m) take(m, b.qty * (+it[1] || 0)); });
    });
    if (moves.length) sale.stockMoves = moves;
    applyHpp();
  };
  const baseMake = makeSale;
  makeSale = function () {
    applyHpp();
    const s = baseMake.apply(this, arguments);
    s.items.forEach(it => it[2] = Math.round(it[2]));
    s.costTotal = Math.round(s.costTotal + cart.reduce((a, x) => { const e = ecerBase(x); return a + (e ? (+e.cost || 0) / e.ecer.isi * x.qty : 0); }, 0));
    s.buyer = (checkoutState.buyer || '').trim();
    if (feat('opsi')) {
      s.queue = 'A' + (sales.filter(x => x.queue && saleDay(x) === today()).length + 1);
      s.cupName = s.buyer;
    }
    return s;
  };
  const baseReceipt = renderReceipt;
  renderReceipt = function (sale) {
    baseReceipt.apply(this, arguments);
    const paper = content.querySelector('.receipt-paper');
    if (sale && sale.queue && paper) paper.insertAdjacentHTML('afterbegin', `<div class="sb-ticket"><b>${sale.queue}</b><span>${esc(sale.cupName || 'Pesanan')}<small>${(sale.items || []).map(it => `${esc(it[0])}${it[3] ? ' (' + esc(it[3]) + ')' : ''}`).join(', ')}</small></span></div>`);
  };
  const baseReceiptText = receiptText;
  receiptText = function (s) { return (s && s.queue ? `ANTREAN ${s.queue}${s.cupName ? ' · ' + s.cupName : ''}\n` : '') + (s && s.buyer ? `Pembeli: ${s.buyer}\n` : '') + baseReceiptText.apply(this, arguments); };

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
      <label class="checkout-field">No. WA (untuk tagih, boleh kosong)<input id="kb-phone" inputmode="tel" maxlength="16" placeholder="0812..." value="${esc(checkoutState.debtorPhone || '')}"></label></div>`);
    const nm = document.getElementById('kb-name'), ph = document.getElementById('kb-phone');
    nm.oninput = () => { checkoutState.debtor = nm.value; const d = kasbonPeople().find(x => x.name.toLowerCase() === nm.value.trim().toLowerCase()); if (d && d.phone && !ph.value) { ph.value = '0' + d.phone.slice(2); checkoutState.debtorPhone = ph.value; } };
    ph.oninput = () => checkoutState.debtorPhone = ph.value;
  }
  const basePay = completePayment;
  completePayment = function () {
    reprice();
    if (checkoutState.payment !== 'Kasbon') return basePay.apply(this, arguments);
    const name = (checkoutState.debtor || checkoutState.buyer || '').trim();
    if (!name) { notify('Isi nama yang ngutang.'); document.getElementById('kb-name')?.focus(); return; }
    const phone = checkoutState.debtorPhone ? normalizePhone(checkoutState.debtorPhone) : '';
    if (checkoutState.debtorPhone && !phone) { notify('Nomor WA belum benar. Contoh: 0812 3456 7890'); return; }
    const sale = makeSale('Kasbon', 'Kasbon');
    sale.member = name;
    sales.unshift(sale);
    applySaleStock(sale);
    receivables.push({ name, phone, amount: sale.total, paid: 0, due: '', note: 'Kasbon ' + sale.id, created: Date.now(), date: localISO(new Date()) });
    logActivity('Kasbon', `${name} · ${rupiah(sale.total)}`);
    if (activeBillId) openBills = openBills.filter(b => b.id !== activeBillId);
    lastReceipt = sale; cart = []; activeBillId = null;
    checkoutState = { payment: 'Tunai', memberId: '', promo: 0, extraName: '', extraAmount: 0, paid: 0, detail: '', orderNote: '' };
    saveBills();
    renderReceipt(sale);
    notify(`Kasbon ${name} dicatat: ${rupiah(sale.total)}`);
  };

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
    openThemedModal('Bayar kasbon · ' + esc(d.name), `<form class="themed-form" id="kb-pay"><p>Sisa kasbon <b>${rupiah(d.left)}</b></p><label>Dibayar<input name="amount" type="number" min="1" max="${d.left}" value="${d.left}" inputmode="numeric" required></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('kb-pay').onsubmit = e => {
      e.preventDefault();
      let n = Math.min(d.left, +new FormData(e.currentTarget).get('amount') || 0);
      if (n <= 0) return;
      logActivity('Bayar kasbon', `${d.name} · ${rupiah(n)}`);
      d.rows.forEach(i => { const r = receivables[i], take = Math.min(n, (+r.amount || 0) - (+r.paid || 0)); r.paid = (+r.paid || 0) + take; n -= take; });
      saveNekoData(); closeModal(); renderKasbon(); notify('Pembayaran kasbon dicatat.');
    };
  }
  function kasbonForm() {
    openThemedModal('Catat kasbon', `<form class="themed-form" id="kb-form"><label>Nama<input name="name" required maxlength="40" placeholder="Contoh: Mas Rudi"></label>
      <label>Jumlah (Rp)<input name="amount" type="number" min="1" inputmode="numeric" required></label><label>No. WA (boleh kosong)<input name="phone" inputmode="tel" maxlength="16"></label><label>Catatan<input name="note" maxlength="60" placeholder="Contoh: rokok 1 bungkus"></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('kb-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), phone = f.get('phone') ? normalizePhone(f.get('phone')) : '';
      if (f.get('phone') && !phone) return notify('Nomor WA belum benar.');
      receivables.push({ name: String(f.get('name')).trim(), phone, amount: +f.get('amount'), paid: 0, due: '', note: String(f.get('note') || ''), created: Date.now(), date: localISO(new Date()) });
      saveNekoData(); closeModal(); renderKasbon(); notify('Kasbon dicatat.');
    };
  }

  // ----- Bon meja / nama -----
  let bonLabel = '';
  const baseSaveBill = saveCurrentBill;
  // Bill selalu bernama: nama pembeli (atau meja) diminta dulu, lalu jadi judul bill dan Customer di struk.
  saveCurrentBill = function () {
    if (!cart.length) return baseSaveBill.apply(this, arguments);
    const old = activeBillId && openBills.find(b => b.id === activeBillId);
    const finish = label => {
      const id = activeBillId, before = new Set(openBills.map(b => b.id));
      const buyer = isMeja(label) ? (checkoutState.buyer || (old && old.buyer) || '').trim() : label;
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
    const summary = items => items.map(x => `${String(x.qty).replace('.', ',')} ${esc(x.name)}`).join(' · ');
    const debt = feat('kasbon') ? kasbonPeople().slice(0, 3) : [];
    content.innerHTML = `<p class="sb-muted">Pelanggan pesan berkali-kali, bayar sekali saat pulang.</p>
      <button type="button" class="sb-jual sb-jual-soft" id="bon-new">${nekoIcon('plus')}Bon baru</button>
      ${openBills.map(b => `<div class="sb-bon"><span class="sb-av">${isMeja(b.label) ? `<small>MEJA</small>${esc(b.label.replace(/\D/g, ''))}` : esc(initials(b.label || 'Bon'))}</span><p>${esc(b.label || b.id)}<small>${billBuyer(b) && billBuyer(b) !== b.label ? 'Pembeli: ' + esc(billBuyer(b)) + ' · ' : ''}${summary(b.items)}</small></p><b>${rupiah(posTotal(b.items))}<small>${b.started ? ago(b.started) : ''}</small></b>
        <div class="sb-bon-act"><button type="button" class="sb-chip" data-rename="${esc(b.id)}">Ubah nama</button><button type="button" class="sb-chip primary" data-bill="${esc(b.id)}">Buka &amp; bayar</button></div></div>`).join('') || '<p class="sb-muted">Belum ada bon terbuka.</p>'}
      ${debt.length ? `<div class="sb-sec">KASBON LANGGANAN</div>${debt.map(d => `<button type="button" class="sb-bon kasbon" data-go-kasbon><span class="sb-av">${esc(initials(d.name))}</span><p>${esc(d.name)}<small>${d.rows.length} catatan</small></p><b>${rupiah(d.left)}</b></button>`).join('')}` : ''}`;
    document.getElementById('bon-new').onclick = () => askBonLabel(label => {
      if (cart.length && !activeBillId && !confirm('Keranjang sekarang akan dikosongkan. Lanjut?')) return;
      cart = []; activeBillId = null; bonLabel = label;
      showWorkspace('POS/Kasir');
      notify(`Bon ${label}: pilih pesanan, lalu Simpan jadi bon di keranjang.`);
    });
    content.querySelectorAll('[data-bill]').forEach(b => b.onclick = () => { activeModule = 'POS/Kasir'; openBill(b.dataset.bill); decorate(); });
    content.querySelectorAll('[data-rename]').forEach(b => b.onclick = () => renameBill(b.dataset.rename, renderBon));
    content.querySelectorAll('[data-go-kasbon]').forEach(b => b.onclick = () => showWorkspace('Kasbon'));
  }

  // ----- Hitung cepat (angkringan) -----
  const basePOS = renderPOS;
  renderPOS = function () {
    applyHpp();
    basePOS.apply(this, arguments);
    reprice();
    if (feat('hitung') && activeModule === 'POS/Kasir') renderHitung();
  };
  function renderHitung() {
    posView = 'catalog';
    const list = products.filter(p => p.type !== 'Bahan Baku');
    const count = name => cart.filter(x => x.name === name).reduce((a, x) => a + x.qty, 0);
    const paint = () => {
      list.forEach((p, i) => { const n = count(p.name), el = content.querySelector(`[data-tile="${i}"]`); el.classList.toggle('on', n > 0); el.querySelector('.n').textContent = n || ''; });
      const qty = cart.reduce((a, x) => a + x.qty, 0);
      document.getElementById('h-total').textContent = rupiah(posTotal());
      document.getElementById('h-info').textContent = qty ? `${qty} barang dipilih · tahan untuk kurangi` : 'Ketuk = tambah 1 · tahan = kurangi 1';
    };
    content.innerHTML = `<div class="sb-tiles3">${list.map((p, i) => `<button type="button" class="sb-tile" data-tile="${i}" ${(+p.stock || 0) <= 0 ? 'disabled' : ''}><span class="n"></span><span class="emo">${p.emoji ? esc(p.emoji) : `<img src="${esc(p.img || 'assets/logo.webp')}" alt="">`}</span><b>${esc(p.name)}</b><small>${rupiah(p.price)}</small></button>`).join('') || '<p class="sb-muted">Belum ada barang. Tambahkan di menu Barang.</p>'}</div>
      <p class="sb-muted sb-center" id="h-info"></p>
      <div class="sb-hbar"><div><small>Total</small><b id="h-total"></b></div><button type="button" class="soft-button" id="h-reset">Ulang</button><button type="button" class="gradient-button" id="h-pay">BAYAR</button></div>`;
    list.forEach((p, i) => {
      const el = content.querySelector(`[data-tile="${i}"]`);
      let timer = null, held = false;
      el.onpointerdown = () => { held = false; timer = setTimeout(() => { held = true; const line = cart.find(x => x.name === p.name); if (line) { line.qty -= 1; if (line.qty <= 0) cart.splice(cart.indexOf(line), 1); paint(); } }, 450); };
      el.onpointerup = el.onpointerleave = () => clearTimeout(timer);
      el.oncontextmenu = e => e.preventDefault();
      el.onclick = () => {
        if (held) return;
        if (count(p.name) + 1 > (+p.stock || 0)) return notify(`${p.name} tinggal ${+p.stock || 0}`);
        const line = cart.find(x => x.name === p.name && !x.note);
        if (line) line.qty += 1; else cart.push({ name: p.name, price: p.price, qty: 1, note: '', unit: p.unit || 'pcs' });
        reprice(); paint();
      };
    });
    document.getElementById('h-reset').onclick = () => { cart = []; paint(); };
    document.getElementById('h-pay').onclick = () => checkout();
    paint();
  }

  // ----- Tutup malam -----
  function renderMalam() {
    const u = ui(), since = Math.max(u.lastClose || 0, Date.now() - 24 * 3600000);
    const list = sales.filter(s => s.status !== 'Void' && (s.timestamp || 0) >= since);
    const omzet = list.reduce((a, s) => a + saleNet(s), 0), modal = Math.round(list.reduce((a, s) => a + costOf(s), 0));
    // Uang retur dikembalikan dari laci, jadi tidak ikut dihitung sebagai uang tunai.
    const cash = list.filter(s => s.payment === 'Tunai').reduce((a, s) => a + Math.max(0, (+s.total || 0) - (+s.returned || 0)), 0);
    const hhmm = ts => new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const range = list.length ? `${hhmm(Math.min(...list.map(s => s.timestamp)))}–${hhmm(Math.max(...list.map(s => s.timestamp)))}` : '';
    const rows = consignRows().filter(r => !r.c.settled);
    const owners = {};
    rows.forEach(r => (owners[r.c.owner] = owners[r.c.owner] || []).push(r));
    const setor = rows.reduce((a, r) => a + r.due, 0), dapur = dapurSince(since);
    content.innerHTML = `<div class="sb-night">
      <div class="sb-hero"><small>Untung malam ini</small><div class="sb-big">${rupiah(omzet - modal)}</div><div class="sb-sub">Terjual ${rupiah(omzet)} · ${list.length} pembeli${range ? ' · ' + range : ''}</div></div>
      ${rows.length ? `<div class="sb-card"><h4>${nekoIcon('gift')}Setor ke penitip</h4>${Object.entries(owners).map(([o, rs]) => `<div class="sb-line"><span>${esc(o)}<small>${rs.map(r => `${esc(r.c.product)} laku ${r.sold} dari ${r.c.qty}`).join(' · ')}</small></span><b>${rupiah(rs.reduce((a, r) => a + r.due, 0))}</b></div>`).join('')}
        <div class="sb-line total"><span>Total setoran</span><b>${rupiah(setor)}</b></div></div>
        <div class="sb-card"><h4>${nekoIcon('trash')}Sisa tidak laku</h4><div class="sb-line"><span>${rows.filter(r => r.left > 0).map(r => `${esc(r.c.product)} ${r.left}`).join(' · ') || 'Habis semua'}</span><small class="sb-tag">dikembalikan</small></div></div>` : ''}
      <div class="sb-card"><h4>${nekoIcon('wallet')}Uang di laci</h4>
        <div class="sb-line"><span>Jualan tunai</span><b>${rupiah(cash)}</b></div>
        <label class="sb-line"><span>Modal awal di laci</span><input id="m-awal" type="number" min="0" inputmode="numeric" value="${+u.drawerStart || 0}"></label>
        ${setor ? `<div class="sb-line"><span>Diambil untuk setor penitip</span><b>− ${rupiah(setor)}</b></div>` : ''}
        ${dapur ? `<div class="sb-line"><span>Diambil untuk uang dapur</span><b>− ${rupiah(dapur)}</b></div>` : ''}
        <label class="sb-line"><span>Uang dihitung</span><input id="m-hitung" type="number" min="0" inputmode="numeric" placeholder="Hitung uangnya"></label>
        <div class="sb-line"><span>Selisih</span><b id="m-selisih">-</b></div></div>
      <button type="button" class="sb-jual" id="m-done">SELESAI &amp; KIRIM REKAP KE WA</button></div>`;
    const awal = document.getElementById('m-awal'), hit = document.getElementById('m-hitung'), sel = document.getElementById('m-selisih');
    // Uang laci yang seharusnya ada setelah setoran penitip dibayar dari laci.
    const diff = () => (+hit.value || 0) - (cash + (+awal.value || 0) - setor - dapur);
    const paint = () => { if (hit.value === '') { sel.textContent = '-'; sel.className = ''; return; } const d = diff(); sel.textContent = (d < 0 ? '− ' : d > 0 ? '+ ' : '') + rupiah(Math.abs(d)); sel.className = d < 0 ? 'neg' : 'pos'; };
    awal.oninput = hit.oninput = paint;
    document.getElementById('m-done').onclick = () => {
      if (hit.value === '' && !confirm('Uang laci belum dihitung. Tetap tutup?')) return;
      if (rows.length && !confirm(`Setor ${rupiah(setor)} ke penitip dan kembalikan sisa barang titipan?`)) return;
      rows.forEach(r => {
        const p = products.find(x => x.name === r.c.product);
        if (p) p.stock = Math.max(0, (+p.stock || 0) - r.left);
        Object.assign(r.c, { settled: true, paidOut: r.due, settledAt: Date.now() });
      });
      const rec = { at: Date.now(), omzet, untung: omzet - modal, pembeli: list.length, tunai: cash, awal: +awal.value || 0, dihitung: hit.value === '' ? null : +hit.value, setor };
      (settingsData.closings = settingsData.closings || []).push(rec);
      u.lastClose = rec.at; u.drawerStart = rec.awal;
      saveNekoData();
      const text = [`Rekap ${settingsData.profile.brand || ''} ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}`, `Terjual: ${rupiah(omzet)} (${list.length} pembeli)`, `Untung: ${rupiah(omzet - modal)}`,
        ...Object.entries(owners).map(([o, rs]) => `Setor ${o}: ${rupiah(rs.reduce((a, r) => a + r.due, 0))}`), hit.value === '' ? '' : `Laci: ${rupiah(+hit.value)} (selisih ${rupiah(diff())})`].filter(Boolean).join('\n');
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
      notify('Tutup malam dicatat. Istirahat dulu ya!');
      showWorkspace('Dashboard');
    };
  }

  // ----- Modal per menu (resep) -----
  function renderHpp() {
    applyHpp();
    const withRecipe = productRecipes.filter(r => r.items && r.items.length && products.some(p => p.name === r.product));
    const portions = {};
    withRecipe.forEach(r => r.items.forEach(it => { const m = products.find(x => x.name === it.name); if (m) portions[it.name] = Math.min(portions[it.name] ?? Infinity, Math.floor((+m.stock || 0) / (it.qty || 1))); }));
    const warn = Object.entries(portions).filter(([, n]) => n <= 15).map(([name, n]) => { const m = products.find(x => x.name === name); return `<div class="sb-note warn"><span class="sb-ic">${nekoIcon('alert')}</span><p>${esc(name)} tinggal ${+m.stock} ${esc(m.unit)}<small>cukup ±${n} porsi lagi</small></p><button type="button" class="sb-chip" onclick="showWorkspace('Pembelian')">Belanja</button></div>`; }).join('');
    const card = (p, lines) => {
      const cost = Math.round(+p.cost || 0), pct = p.price ? Math.max(0, Math.min(100, Math.round(cost / p.price * 100))) : 0;
      return `<div class="sb-hpp"><div class="sb-hpp-top"><span class="emo">${esc(p.emoji || '🍽️')}</span><b>${esc(p.name)}<small>Harga jual ${rupiah(p.price)}</small></b></div>${lines}
        <div class="sb-bar"><i style="width:${pct}%"></i></div><div class="sb-sum"><span>Modal<b>${rupiah(cost)}</b></span><span class="good">Untung<b>${rupiah(p.price - cost)}</b></span><span class="${100 - pct >= 50 ? 'good' : ''}">Margin<b>${100 - pct}%</b></span></div></div>`;
    };
    content.innerHTML = `<p class="sb-muted">Isi harga beli bahan sekali saja di menu ${esc(thirdLabel())} (jenis Bahan Baku). Modal per cup/porsi dihitung otomatis, dan bahan berkurang sendiri tiap menu terjual.</p>${warn}
      ${withRecipe.map(r => { const p = products.find(x => x.name === r.product); return card(p, r.items.map(it => { const m = products.find(x => x.name === it.name) || {}; return `<div class="sb-line"><span>${esc(it.name)} ${it.qty} ${esc(m.unit || '')}</span><b>${rupiah(Math.round((+m.cost || 0) * it.qty))}</b></div>`; }).join('')); }).join('') || '<p class="sb-muted">Belum ada resep.</p>'}
      <button type="button" class="sb-jual sb-jual-soft" onclick="openOpsTab('Khusus Toko')">${nekoIcon('edit')}Atur resep &amp; bahan</button>`;
  }

  // Form resep di Operasional → Khusus Toko hanya dibuat untuk toko makanan; kalau fitur resep dinyalakan di jenis toko lain, form resep ditambahkan di atasnya.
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
      if (feat('grosir')) { const min = +f.get('gmin'), price = +f.get('gprice'); if (min >= 2 && price > 0) p.grosir = { min, price }; else delete p.grosir; }
      if (feat('ecer')) { const unit = String(f.get('eunit') || '').trim(), isi = +f.get('eisi'), price = +f.get('eprice'); if (unit && isi >= 2 && price > 0) p.ecer = { unit, isi, price }; else delete p.ecer; }
      saveNekoData(); closeModal(); renderHarga(); notify('Harga disimpan.');
    };
  }

  // ----- Barang busuk dan harga ojol -----
  function busukForm() {
    const list = products.filter(p => p.type !== 'Bahan Baku' && (+p.stock || 0) > 0);
    openThemedModal('Catat barang busuk / rusak', `<form class="themed-form" id="busuk-form"><label>Barang<select name="product">${list.map(p => `<option>${esc(p.name)}</option>`).join('')}</select></label>
      <label>Jumlah dibuang<input name="qty" type="number" step="any" min="0" inputmode="decimal" required></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('busuk-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), p = products.find(x => x.name === f.get('product')), qty = round3(+f.get('qty') || 0);
      if (!p || qty <= 0) return;
      if (qty > (+p.stock || 0)) return notify(`Stok ${p.name} cuma ${p.stock}.`);
      p.stock = round3(p.stock - qty);
      const amount = Math.round((+p.cost || 0) * qty);
      expenses.unshift({ id: 'EXP-BSK-' + String(Date.now()).slice(-6), name: `Barang busuk: ${p.name} ${qty} ${p.unit || ''}`.trim(), vendor: 'Barang busuk / rusak', method: '-', date: localISO(new Date()), branch: settingsData.branches[0], category: 'Barang Rusak', amount, items: [], note: '' });
      logActivity('Barang busuk', `${p.name} ${qty} · ${rupiah(amount)}`);
      saveNekoData(); closeModal(); notify(`Dicatat. Rugi ${rupiah(amount)} masuk ke uang keluar.`);
      if (activeModule === 'Dashboard') showWorkspace('Dashboard');
    };
  }
  function ojolForm() {
    openThemedModal('Harga ojol', `<form class="themed-form" id="ojol-form"><p class="sb-muted">Kalau pesanan lewat GoFood, GrabFood, atau ShopeeFood, harga tiap menu otomatis dinaikkan supaya potongan komisi tidak memakan untung.</p>
      <label>Naik berapa persen?<input name="pct" type="number" min="0" max="100" inputmode="numeric" value="${ui().ojolPct ?? 20}"></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('ojol-form').onsubmit = e => { e.preventDefault(); ui().ojolPct = Math.max(0, Math.min(100, +new FormData(e.currentTarget).get('pct') || 0)); saveNekoData(); closeModal(); notify('Harga ojol disimpan.'); };
  }

  // ===================== 2.3.2: hasil uji di HP =====================
  // ----- Nama pembeli pada tagihan (bill) -----
  const isMeja = label => /^meja\s*\d+$/i.test(label || '');
  const billBuyer = b => b.buyer || (b.label && !isMeja(b.label) ? b.label : '');
  const baseOpenBill = openBill;
  openBill = function (id) {
    const bill = openBills.find(x => x.id === id);
    baseOpenBill.apply(this, arguments);
    checkoutState.buyer = bill ? billBuyer(bill) : '';
  };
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
      card.querySelector('header b').textContent = b.label || billBuyer(b) || b.id;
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
    if (open('modal')) { closeModal(); return true; }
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
    if (activeModule !== 'Dashboard') { showWorkspace('Dashboard'); return true; }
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
      <p class="sb-muted">Kalau lupa PIN, kode ini dipakai untuk membuat PIN baru. Simpan baik-baik, jangan beri tahu orang lain.</p>
      <div class="sb-code">${r.code}</div>
      <button type="button" class="gradient-button" id="rc-wa">${nekoIcon('share')} Kirim ke WA saya</button>
      <button type="button" class="soft-button" id="rc-ok">Sudah saya simpan</button></div>`);
    document.getElementById('rc-wa').onclick = () => wa(`Kode pemulihan PIN NEKO POS (${settingsData.profile.brand}): ${r.code}\nSimpan pesan ini. Jangan bagikan ke orang lain.`, settingsData.account.phone);
    document.getElementById('rc-ok').onclick = () => { r.saved = true; saveNekoData(); closeModal(); notify('Kode pemulihan tersimpan.'); };
  }
  let recoveryAsked = false;
  const maybeRecovery = () => {
    const r = recovery();
    if (!r || r.saved || recoveryAsked || !isOwner() || document.getElementById('modal').classList.contains('open')) return;
    recoveryAsked = true;
    setTimeout(showRecovery, 600);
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
      settingsData.authPins = { ...(settingsData.authPins || {}), Owner: pin };
      window.nekoOwnerPin = pin;
      r.fails = 0; r.lockUntil = 0;
      saveNekoData(); closeModal();
      notify('PIN baru tersimpan. Silakan masuk.');
    };
  });

  // ----- Batalkan jualan yang salah ketik -----
  const baseVoid = voidSale;
  voidSale = function (i) {
    const s = sales[i];
    if (!s || s.status === 'Void') return baseVoid.apply(this, arguments);
    // shortcut: voidSale lama bertanya sendiri dengan kata "Void"; pertanyaannya ditukar sebentar ke bahasa warung.
    const ask = window.confirm;
    window.confirm = () => ask(`Batalkan jualan ${rupiah(s.total)}?\n${(s.items || []).map(x => `${x[1]} ${x[0]}`).join(', ')}\n\nStok dikembalikan dan jualan ini tidak dihitung lagi.`);
    try { baseVoid.apply(this, arguments); } finally { window.confirm = ask; }
    if (s.status !== 'Void') return;
    (s.stockMoves || []).forEach(([name, qty]) => { const p = products.find(x => x.name === name); if (p) p.stock = round3((+p.stock || 0) + qty); });
    const r = receivables.find(x => x.note === 'Kasbon ' + s.id);
    if (r) { if (+r.paid > 0) { r.amount = +r.paid; r.note += ' (jualan dibatalkan)'; } else receivables.splice(receivables.indexOf(r), 1); }
    applyHpp();
    saveNekoData();
    if (isSimple()) showWorkspace('Penjualan');
    notify('Jualan dibatalkan. Stok sudah dikembalikan.');
  };
  const undoButton = i => hasPermission('operations') ? `<button type="button" class="sb-undo" onclick="voidSale(${i})">${nekoIcon('back')} Salah ketik? Batalkan jualan ini</button>` : '';
  const baseReceipt240 = renderReceipt;
  renderReceipt = function (sale) {
    baseReceipt240.apply(this, arguments);
    const i = sales.indexOf(sale);
    if (isSimple() && i >= 0 && sale.status !== 'Void') content.insertAdjacentHTML('beforeend', undoButton(i));
  };
  const baseDetail = saleDetail;
  saleDetail = function (i) {
    baseDetail.apply(this, arguments);
    if (!isSimple()) return;
    const old = content.querySelector('[onclick^="voidSale"]');
    if (old) old.remove();
    if (sales[i] && sales[i].status !== 'Void') content.insertAdjacentHTML('beforeend', undoButton(i));
    else content.insertAdjacentHTML('afterbegin', '<div class="sb-note red"><p>Jualan ini sudah dibatalkan<small>Tidak dihitung di untung dan laporan.</small></p></div>');
  };

  // ----- Pulihkan cadangan dari file -----
  function restoreForm() {
    openThemedModal('Pulihkan data', `<div class="themed-form">
      <p class="sb-muted">Pilih file cadangan NEKO POS (.json) yang dulu kamu simpan. Semua catatan di HP ini akan <b>diganti</b> isi cadangan.</p>
      <label>File cadangan<input type="file" id="rs-file" accept=".json,application/json"></label>
      <button type="button" class="gradient-button" id="rs-go">Pulihkan</button></div>`);
    document.getElementById('rs-go').onclick = () => {
      const file = document.getElementById('rs-file').files[0];
      if (!file) { notify('Pilih file cadangan dulu.'); return; }
      if (file.size > 8 * 1024 * 1024) { notify('File terlalu besar untuk cadangan NEKO POS (maks. 8 MB).'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        let b;
        try { b = JSON.parse(reader.result); } catch (e) { b = null; }
        const d = b && b.data;
        if (!validBackupData(d)) { notify('File ini bukan cadangan NEKO POS.'); return; }
        const when = b.createdAt ? new Date(b.createdAt).toLocaleString('id-ID') : 'tanggal tidak diketahui';
        if (!confirm(`Pulihkan cadangan "${d.settingsData.profile?.brand || 'tanpa nama'}" (${when})?\n${(d.sales || []).length} jualan, ${d.products.length} barang.\n\nCatatan di HP ini sekarang akan diganti.`)) return;
        localStorage.setItem('neko-pos-demo-v2', JSON.stringify(d));
        localStorage.setItem('neko-pos-open-bills', JSON.stringify(d.openBills || []));
        localStorage.removeItem(ROLE_SESSION_KEY);
        alert('Data dipulihkan. Masuk lagi dengan PIN yang dipakai waktu cadangan dibuat.');
        location.reload();
      };
      reader.readAsText(file);
    };
  }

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
  window.openPrivacy = async () => {
    let html = '<p>Kebijakan privasi tidak bisa dibuka.</p>';
    try { html = new DOMParser().parseFromString(await (await fetch('privasi.html')).text(), 'text/html').getElementById('privasi').innerHTML; } catch (e) { /* tetap tampilkan pesan */ }
    openThemedModal('Kebijakan Privasi', `<div class="themed-form sb-privacy">${html}</div>`);
  };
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
      <button type="button" class="sb-jual" id="pk-add">TAMBAHKAN</button>`;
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
  const dapurSince = ts => sumBy(dapurList().filter(x => x.created >= ts), x => x.amount);
  const dapurOn = day => sumBy(dapurList().filter(x => x.date === day), x => x.amount);
  const dapurMonth = () => sumBy(dapurList().filter(x => (x.date || '').startsWith(monthISO())), x => x.amount);
  function dapurForm() {
    openThemedModal('Ambil uang dapur', `<form class="themed-form" id="dp-form">
      <p class="sb-muted">Uang warung yang dipakai untuk keperluan rumah. Dicatat terpisah supaya untung warung tetap kelihatan jujur.</p>
      <label>Jumlah<input name="amount" type="number" min="1" inputmode="numeric" required placeholder="Contoh: 50000"></label>
      <div class="quick-pay">${['Belanja dapur', 'Uang sekolah', 'Listrik rumah', 'Lainnya'].map(x => `<button type="button" data-dp="${x}">${x}</button>`).join('')}</div>
      <label>Untuk apa<input name="note" maxlength="40" value="Belanja dapur"></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    const f = document.getElementById('dp-form');
    f.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { f.note.value = b.dataset.dp; });
    f.onsubmit = e => {
      e.preventDefault();
      const amount = Math.round(+f.amount.value || 0);
      if (amount <= 0) { notify('Isi jumlah uangnya.'); return; }
      dapurList().unshift({ amount, note: f.note.value.trim() || 'Uang dapur', date: today(), created: Date.now() });
      saveNekoData(); closeModal(); notify(`Uang dapur ${rupiah(amount)} dicatat.`);
      if (activeModule === 'Dashboard') showWorkspace('Dashboard');
    };
  }
  window.dapurForm = dapurForm;

  // ----- Ringkasan harian lewat WA -----
  function dailySummary() {
    const d = today(), list = sales.filter(s => s.status !== 'Void' && saleDay(s) === d);
    const omzet = sumBy(list, s => saleNet(s)), modal = sumBy(list, s => s.costTotal);
    const keluar = sumBy(expenses.filter(x => dateISO(x.date) === d), x => x.amount);
    const counts = {};
    list.forEach(s => (s.items || []).forEach(it => counts[it[0]] = (counts[it[0]] || 0) + (+it[1] || 0)));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, q]) => `${n} (${String(q).replace('.', ',')})`).join(', ');
    const low = products.filter(p => p.type !== 'Bahan Baku' && p.unit !== 'jasa' && (+p.stock || 0) <= (+p.minStock || 0)).slice(0, 5).map(p => p.name).join(', ');
    const debt = kasbonPeople(), dp = dapurOn(d);
    return [`*Ringkasan ${settingsData.profile.brand || 'warung'}*`, new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), '',
      ...[`Terjual: ${rupiah(omzet)} (${list.length} kali jualan)`, `Untung: ${rupiah(omzet - modal - keluar)}`,
        keluar && `Uang keluar: ${rupiah(keluar)}`, dp && `Uang dapur: ${rupiah(dp)}`,
        debt.length && `Kasbon belum dibayar: ${rupiah(sumBy(debt, x => x.left))} (${debt.length} orang)`,
        top && `Paling laku: ${top}`, low && `Stok menipis: ${low}`].filter(Boolean), '', '_dari NEKO POS_'].join('\n');
  }

  // ----- Tambahan di Beranda -----
  const baseDash240 = renderDashboard;
  renderDashboard = function () {
    baseDash240.apply(this, arguments);
    if (!isSimple()) return;
    const d = today(), dp = dapurOn(d), month = dapurMonth();
    const mList = sales.filter(s => s.status !== 'Void' && (saleDay(s) || '').startsWith(monthISO()));
    const mUntung = sumBy(mList, s => saleNet(s) - (+s.costTotal || 0)) - sumBy(expenses.filter(x => (dateISO(x.date) || '').startsWith(monthISO())), x => x.amount);
    const hero = content.querySelector('.sb-hero');
    if (hero) hero.insertAdjacentHTML('afterend', `<div class="sb-dapur"><span>${nekoIcon('home')}Uang dapur hari ini <b>${rupiah(dp)}</b></span><button type="button" class="sb-chip" onclick="dapurForm()">Ambil</button></div>`);
    const h = content.querySelector('.sb-h');
    if (h && month > 0 && month > mUntung) h.insertAdjacentHTML('afterend', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('alert')}</span><p>Uang dapur melebihi untung<small>Bulan ini diambil ${rupiah(month)}, untung ${rupiah(Math.max(0, mUntung))}. Modal warung bisa berkurang.</small></p></div>`);
    if (h && products.length < 15 && !ui().packSeen && packFor().length && isOwner()) h.insertAdjacentHTML('afterend', `<div class="sb-note"><span class="sb-ic">${nekoIcon('box')}</span><p>Tambah barang lebih cepat<small>Pilih dari ${packFor().length} barang yang biasa dijual</small></p><button type="button" class="sb-chip" onclick="showWorkspace('Paket Barang')">Pilih</button></div>`);
    content.insertAdjacentHTML('beforeend', `<button type="button" class="sb-jual sb-jual-soft" id="sum-wa">${nekoIcon('share')}Kirim ringkasan hari ini ke WA</button>`);
    document.getElementById('sum-wa').onclick = () => wa(dailySummary());
  };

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
  const baseShow240 = showWorkspace;
  showWorkspace = function () { baseShow240.apply(this, arguments); maybeRecovery(); };
  // ===================== 3.0.0: cadangan online ke server laptop =====================
  // Alamat server dibaca dari Netlify, jadi alamat tunnel boleh berganti tanpa update aplikasi.
  const CLOUD_CFG = 'https://diegom-ship.github.io/neko-pos/server.json';
  const CLOUD_KEY = 'neko-cloud';   // {phone, token, pinSig, lastBackup, usageSig} — di luar data, jadi tidak ikut cadangan
  let cloudBase = localStorage.getItem('neko-cloud-base') || '';
  const cloudState = () => { try { return JSON.parse(localStorage.getItem(CLOUD_KEY) || '{}'); } catch (e) { return {}; } };
  const setCloud = patch => localStorage.setItem(CLOUD_KEY, JSON.stringify({ ...cloudState(), ...patch }));
  const cloudOn = () => !!(settingsData.account && settingsData.consent && settingsData.consent.cloud);
  const myToken = () => { const c = cloudState(); return settingsData.account && c.phone === settingsData.account.phone ? c.token : ''; };
  // AbortSignal.timeout tidak ada di WebView Android lama, jadi batas waktu dibuat sendiri.
  const timeout = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
  async function cloudCall(method, url, body, token = myToken()) {
    if (!cloudBase) await loadCloudBase();
    if (!cloudBase) throw new Error('Alamat server belum didapat. Cek internet, atau server laptop belum dinyalakan.');
    let res;
    try { res = await fetch(cloudBase + url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: timeout(15000) }); }
    catch (e) {
      // Alamat lama (tunnel sudah diganti)? Ambil alamat terbaru sekali lagi untuk percobaan berikutnya.
      cloudBase = ''; loadCloudBase();
      throw new Error('Server tidak bisa dihubungi. Mungkin laptop server mati atau internet putus.');
    }
    const data = await res.json().catch(() => ({}));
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
    const d = JSON.parse(localStorage.getItem('neko-pos-demo-v2') || '{}');
    if (d.settingsData) { d.settingsData = { ...d.settingsData, authPins: {}, recovery: undefined, employees: (d.settingsData.employees || []).map(e => ({ ...e, pin: '' })) }; }
    return d;
  };

  // Waktu daftar (untuk ukuran riset "daftar < 3 menit").
  let regStart = 0;
  document.getElementById('reg-brand')?.addEventListener('focus', () => { regStart = regStart || Date.now(); });

  let syncing = false, syncTimer = 0;
  async function syncNow() {
    if (!cloudOn() || syncing || !navigator.onLine) return;
    syncing = true;
    try {
      // PIN di HP sudah di-hash; PIN asli hanya diketahui sesaat setelah pemilik mengetiknya (daftar/masuk/konfirmasi).
      const acc = settingsData.account, stored = String((settingsData.authPins || {}).Owner || ''), pin = window.nekoOwnerPin || (isPinHash(stored) ? '' : stored);
      if (!myToken() && !pin) throw new Error('Masukkan PIN pemilik sekali untuk menyambungkan cadangan online (Atur Fitur → Cadangan online).');
      if (!myToken()) {
        const [code, res] = await cloudCall('POST', '/api/register', { phone: acc.phone, pin, device: deviceName(), brand: settingsData.profile.brand, type: settingsData.profile.businessType, regSeconds: acc.regSeconds, appVersion: appVersion() }, '');
        if (code === 409) { settingsData.consent.cloud = false; saveNekoData(); notify('Nomor ini sudah punya cadangan online dengan PIN lain. Keluar lalu masuk dengan PIN itu.'); return; }
        if (code !== 200) throw new Error(res.error || `Server menolak pendaftaran (kode ${code}).`);
        setCloud({ phone: acc.phone, token: res.token, pinSig: await sha(pin) });
      }
      const sig = await sha(pin);
      if (cloudState().pinSig !== sig && /^\d{6}$/.test(pin)) {
        const [code] = await cloudCall('POST', '/api/pin', { pin });
        if (code === 200) setCloud({ pinSig: sig });
      }
      const [code, bres] = await cloudCall('PUT', '/api/backup', { data: cloudData() });
      if (code === 403) throw new Error(bres.error || 'Akun diblokir admin.');
      if (code === 401) { setCloud({ token: '' }); throw new Error('Sesi habis, akan daftar ulang otomatis.'); }
      if (code !== 200) throw new Error(`Cadangan ditolak server (kode ${code}).`);
      setCloud({ lastBackup: Date.now(), lastError: '' });
      const d = today(), usage = { day: d, sales: sales.filter(s => s.status !== 'Void' && saleDay(s) === d).length, products: products.length, mode: isSimple() ? 'simple' : 'full',
        features: Object.keys(ui().features || {}).filter(feat), version: appVersion(), device: (navigator.userAgent.match(/\(([^)]*Android[^)]*)\)/) || [])[1] || navigator.platform };
      const usig = JSON.stringify(usage);
      if (cloudState().usageSig !== usig) { const [c2] = await cloudCall('POST', '/api/usage', usage); if (c2 === 200) setCloud({ usageSig: usig }); }
    } catch (e) {
      // Jualan tetap jalan; alasannya disimpan supaya kelihatan di Atur Fitur → Cadangan online.
      setCloud({ lastError: String((e && e.message) || e).slice(0, 160), lastErrorAt: Date.now() });
    } finally { syncing = false; }
  }
  const scheduleSync = () => { if (!cloudOn()) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 20000); };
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
  const pinLock = () => { try { return JSON.parse(localStorage.getItem(PIN_LOCK_KEY)) || { n: 0, until: 0 }; } catch { return { n: 0, until: 0 }; } };
  const lockFor15 = () => localStorage.setItem(PIN_LOCK_KEY, JSON.stringify({ n: 0, until: Date.now() + 15 * 60000 }));
  const pinFail = () => { const l = pinLock(); if (++l.n >= 5) lockFor15(); else localStorage.setItem(PIN_LOCK_KEY, JSON.stringify(l)); };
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
    if (okLocal) { localStorage.removeItem(PIN_LOCK_KEY); return; }
    if (local && pin) pinFail();
    if (!phone || !/^\d{6}$/.test(pin)) return;
    if (!local && acc && !confirm(`HP ini berisi catatan "${settingsData.profile.brand}". Masuk akun lain akan mengganti catatan itu. Lanjut?`)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    notify('Mengecek ke server…');
    let code, res;
    try { [code, res] = await cloudCall('POST', '/api/login', { phone, pin, device: deviceName() }, ''); } catch (err) { notify(local ? 'PIN salah. Coba lagi.' : 'Tidak bisa menghubungi server. Cek internet, lalu coba lagi.'); return; }
    if (code === 429) lockFor15();
    if (code !== 200) { notify(res.error || 'PIN salah.'); return; }
    localStorage.removeItem(PIN_LOCK_KEY);
    setCloud({ phone, token: res.token, pinSig: await sha(pin) });
    if (local) {
      // PIN direset admin: pakai PIN baru di HP ini, catatan HP tetap.
      settingsData.authPins = { ...(settingsData.authPins || {}), Owner: pin };
      settingsData.consent = { ...(settingsData.consent || {}), cloud: true };
      baseSave300();
      submitLogin();
      return;
    }
    const d = res.backup && res.backup.data;
    const data = d && Array.isArray(d.products) ? d : { products: [], sales: [], settingsData: { profile: { brand: res.profile.brand, owner: res.profile.brand, businessType: res.profile.type, phone } } };
    data.settingsData = { ...data.settingsData, account: { ...(data.settingsData.account || {}), phone, createdAt: (data.settingsData.account || {}).createdAt || new Date().toISOString() },
      authPins: { Owner: pin, Kasir: '' }, consent: { ...(data.settingsData.consent || {}), privacy: 1, cloud: true, at: new Date().toISOString() } };
    localStorage.setItem('neko-pos-demo-v2', JSON.stringify(data));
    localStorage.setItem('neko-pos-open-bills', JSON.stringify(data.openBills || []));
    localStorage.removeItem(ROLE_SESSION_KEY);
    alert(`Berhasil. Catatan "${res.profile.brand}" sudah dipindah ke HP ini. Masuk sekali lagi dengan PIN-mu.`);
    location.reload();
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#login-submit')) cloudLogin(e); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'login-pin') cloudLogin(e); }, true);

  // Tawaran cadangan online untuk akun yang belum memilih (sekali per pembukaan aplikasi).
  let cloudAsked = false;
  function offerCloud() {
    if (!settingsData.account || !isOwner() || cloudAsked || settingsData.consent?.cloudAsked || document.getElementById('modal').classList.contains('open')) return;
    if (!settingsData.recovery?.saved) return;   // tunggu kode pemulihan disimpan dulu
    cloudAsked = true;
    setTimeout(() => cloudForm(true), 800);
  }
  function cloudForm(first) {
    const on = cloudOn(), c = cloudState();
    openThemedModal('Cadangan online', `<div class="themed-form">
      <p>Catatanmu dicadangkan otomatis ke server NEKO POS. Kalau HP hilang atau rusak, cukup masuk di HP baru dengan No. HP dan PIN.</p>
      <p class="sb-muted">Yang dikirim: nama &amp; jenis usaha, No. HP, PIN (diacak), salinan catatan (tanpa PIN), dan ringkasan pemakaian harian untuk riset. Tidak dijual atau dibagikan. Bisa dimatikan dan dihapus kapan saja.</p>
      ${on ? `<p><b>Status:</b> aktif${c.lastBackup ? ` · terakhir tersimpan ${new Date(c.lastBackup).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}` : ' · belum pernah tersimpan'}</p>
        ${c.lastError && (c.lastErrorAt || 0) > (c.lastBackup || 0) ? `<div class="sb-note red"><p>Belum tersambung<small>${esc(c.lastError)}</small></p></div>` : ''}` : ''}
      <button type="button" class="gradient-button" id="cl-yes">${on ? 'Cadangkan sekarang' : 'Ya, aktifkan'}</button>
      <button type="button" class="soft-button" id="cl-no">${on ? 'Matikan' : first ? 'Nanti saja' : 'Tutup'}</button>
      ${on || myToken() || signupKey() ? '<button type="button" class="sb-undo" id="cl-del">Hapus data saya di server</button>' : ''}
      <p class="sb-muted"><button type="button" class="text-link" onclick="openPrivacy()">Baca Kebijakan Privasi</button></p></div>`);
    const consent = settingsData.consent = settingsData.consent || {};
    consent.cloudAsked = true;
    document.getElementById('cl-yes').onclick = () => { if (!window.nekoOwnerPin && !myToken()) { askOwnerPin('Konfirmasi PIN', () => cloudForm(first)); return; } consent.cloud = true; consent.cloudAt = new Date().toISOString(); baseSave300(); closeModal(); notify('Cadangan online aktif.'); syncNow().then(() => { const s = cloudState(); notify(s.lastError && (s.lastErrorAt || 0) > (s.lastBackup || 0) ? 'Belum tersambung: ' + s.lastError : 'Cadangan online tersimpan.'); }); };
    document.getElementById('cl-no').onclick = () => { if (on) { consent.cloud = false; notify('Cadangan online dimatikan. Data lama di server tetap ada sampai kamu hapus.'); } baseSave300(); closeModal(); };
    const del = document.getElementById('cl-del');
    if (del) del.onclick = async () => {
      // Dengan cadangan online: wajib PIN (server ikut menghapus data pendaftaran). Tanpa itu: cukup kunci pendaftaran di HP ini.
      const token = myToken(), pin = token ? prompt('Masukkan PIN untuk menghapus semua datamu di server:') : (confirm('Hapus data pendaftaranmu (nama usaha, jenis, No. HP) di server NEKO POS?') ? 'ok' : '');
      if (!pin) return;
      try {
        const [code, res] = token ? await cloudCall('POST', '/api/delete', { pin }) : await cloudCall('POST', '/api/signup/delete', { phone: settingsData.account.phone, key: signupKey() }, '');
        if (code !== 200) { notify(res.error || 'Gagal menghapus.'); return; }
        // Setelah dihapus, pendataan tidak dikirim ulang untuk akun ini.
        settingsData.signup = { for: settingsData.account.createdAt, deleted: true };
        consent.cloud = false; setCloud({ token: '', lastBackup: 0, pinSig: '', signupKey: '' }); baseSave300(); closeModal();
        notify('Data di server sudah dihapus. Catatan di HP ini tetap ada.');
      } catch (e) { notify('Tidak bisa menghubungi server. Coba lagi nanti.'); }
    };
  }
  window.cloudForm = cloudForm;
  const baseShow300 = showWorkspace;
  showWorkspace = function () { baseShow300.apply(this, arguments); offerCloud(); };
  const baseFeatures300 = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures300.apply(this, arguments);
    const tiles = content.querySelector('.sb-tiles');
    if (tiles && isOwner()) {
      tiles.insertAdjacentHTML('afterbegin', `<button type="button" id="ft-cloud">${nekoIcon('globe')}<span>Cadangan online${cloudOn() ? ' · aktif' : ''}</span></button>`);
      document.getElementById('ft-cloud').onclick = () => cloudForm(false);
    }
  };
  // ===================== 3.0.0: Bengkel & scan barcode (Fase 7 bagian teknis) =====================
  PRESET.bengkel = ['kasbon', 'stockAlert'];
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
            addCart(p.name);
            // Barang eceran/timbang/opsi membuka pilihan sendiri: scan berhenti di sini.
            if (document.getElementById('modal-title').textContent !== 'Scan barcode') { stop(); return; }
            if (navigator.vibrate) navigator.vibrate(60);
            msg.textContent = `✓ ${p.name} masuk keranjang · total ${String(cart.reduce((a, x) => a + (+x.qty || 0), 0)).replace('.', ',')} barang`;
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
  const basePOS307 = renderPOS;
  renderPOS = function () {
    basePOS307.apply(this, arguments);
    const search = isSimple() && feat('scan') && document.getElementById('pos-search');
    if (search && !document.getElementById('sc-open')) {
      search.insertAdjacentHTML('afterend', `<button type="button" class="sb-jual sb-jual-soft" id="sc-open">${nekoIcon('barcode')}Scan barcode</button>`);
      document.getElementById('sc-open').onclick = openScan;
    }
  };
  // ===================== 3.0.3: masa coba gratis =====================
  // shortcut: masa coba hanya pengingat, fitur tidak dikunci karena belum ada cara bayar; kunci setelah harga diputuskan dari hasil riset.
  const TRIAL_DAYS = 30;
  // Hari masa coba memakai jam server (selisih terakhir yang diketahui) dan tanggal daftar di server, jadi tidak bisa diakali dengan mengubah jam HP. Offline: pakai selisih terakhir.
  const deviceName = () => ((navigator.userAgent.match(/\(([^)]*Android[^)]*)\)/) || [])[1] || navigator.platform || "").replace(/; wv/, "").slice(0, 80);
  const serverNow = () => Date.now() + (+localStorage.getItem('neko-time-offset') || 0);
  function noteServerTime(res) {
    const t = Date.parse(res && res.now);
    if (t) localStorage.setItem('neko-time-offset', String(t - Date.now()));
    const a = settingsData.account;
    if (a && res && res.created && a.serverCreated !== res.created) { a.serverCreated = res.created; baseSave300(); }
  }
  const trialDay = () => { const a = settingsData.account, c = a && Math.min(Date.parse(a.createdAt) || Infinity, Date.parse(a.serverCreated) || Infinity); return c && c !== Infinity ? Math.floor((serverNow() - c) / 86400000) + 1 : 0; };
  const trialLeft = () => TRIAL_DAYS - trialDay() + 1;
  const chatAdmin = () => wa(`Halo admin NEKO POS, masa coba gratis saya ${trialLeft() > 0 ? `tinggal ${trialLeft()} hari` : 'sudah selesai'}. Saya mau lanjut pakai.\nUsaha: ${settingsData.profile.brand}`, ADMIN_WA);
  window.chatAdminTrial = chatAdmin;
  const baseDash303 = renderDashboard;
  renderDashboard = function () {
    baseDash303.apply(this, arguments);
    // 3.3.0: catatan masa coba digantikan catatan paket (planBanner), yang juga tampil untuk kasir.
  };
  const baseFeatures303 = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures303.apply(this, arguments);
  };
  // ===================== 3.0.4: pendataan pengguna (wajib, data minimal) =====================
  // Saat daftar, nama & jenis usaha, No. HP, lama daftar, dan versi dikirim ke admin. Tanpa PIN, tanpa catatan jualan.
  const signupKey = () => { const c = cloudState(); return settingsData.account && c.signupPhone === settingsData.account.phone ? c.signupKey : ''; };
  // Akun lama setuju dengan kebijakan versi sebelumnya; Cadangan online sudah mencakup data ini.
  const signupConsent = () => (settingsData.consent?.privacy || 0) >= 3 || !!settingsData.consent?.cloud;
  const signupDue = () => !!settingsData.account && signupConsent() && settingsData.signup?.for !== settingsData.account.createdAt;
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
  const baseShow304 = showWorkspace;
  showWorkspace = function () { baseShow304.apply(this, arguments); askNewConsent(); };
  // Aplikasi yang dibuka dengan sesi tersimpan langsung ke Beranda tanpa lewat showWorkspace di atas.
  setTimeout(() => { if (document.querySelector('#workspace.active')) askNewConsent(); }, 2500);
  // ===================== 3.1.0: langganan & kode pemulihan terlindung PIN =====================
  // Kode pemulihan sama kuatnya dengan PIN, jadi untuk melihatnya lagi harus memasukkan PIN pemilik dulu.
  let pinFails = 0, pinLockUntil = 0;
  function askOwnerPin(title, done) {
    if (pinLockUntil > Date.now()) { notify(`Terlalu banyak salah. Coba lagi ${Math.ceil((pinLockUntil - Date.now()) / 60000)} menit lagi.`); return; }
    openThemedModal(title, `<form class="themed-form" id="op-form"><label>Masukkan PIN pemilik<input name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" required></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Lanjut</button></div></form>`);
    const f = document.getElementById('op-form');
    setTimeout(() => f.pin.focus(), 50);
    f.onsubmit = e => {
      e.preventDefault();
      if (!secretMatches(f.pin.value, (settingsData.authPins || {}).Owner)) {
        if (++pinFails >= 5) { pinFails = 0; pinLockUntil = Date.now() + 5 * 60000; closeModal(); notify('PIN salah 5 kali. Coba lagi 5 menit lagi.'); return; }
        notify(`PIN salah. Sisa ${5 - pinFails} kali coba.`); f.pin.value = ''; return;
      }
      pinFails = 0; window.nekoOwnerPin = f.pin.value; closeModal(); done();
    };
  }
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
    try { const [code, res] = await cloudCall('GET', '/api/config', null, ''); if (code === 200) { ok = true; localStorage.setItem('neko-activation', res.activation ? '1' : '0'); noteServerTime(res); } } catch (e) { /* offline: pakai status terakhir */ }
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
  let activating = false;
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
    if (!activationCached()) { submitRegistration(); return; }
    const codeInput = document.getElementById('reg-code'), code = codeInput.value.trim();
    if (!code) { notify('Masukkan kode aktivasi dari admin NEKO POS.'); codeInput.hidden = false; codeInput.focus(); return; }
    if (settingsData.account && !confirm(`HP ini sudah punya akun "${settingsData.profile.brand}". Daftar baru akan menghapus semua catatan lama. Lanjutkan?`)) return;
    activating = true;
    const phone = normalizePhone(document.getElementById('reg-phone').value);
    try {
      notify('Memeriksa kode aktivasi…');
      const [status, res] = await cloudCall('POST', '/api/signup', { device: window.nekoDeviceId(), phone, brand: document.getElementById('reg-brand').value.trim(), type: regType === 'Lainnya' ? document.getElementById('reg-type-other').value.trim() : regType, code, appVersion: appVersion(), regSeconds: regStart ? Math.round((Date.now() - regStart) / 1000) : undefined }, '');
      if (status !== 200) { notify(res.error || 'Kode aktivasi tidak bisa diperiksa.'); return; }
      if (res.key) setCloud({ signupPhone: phone, signupKey: res.key });
      const confirmBefore = window.confirm;
      window.confirm = () => true; // sudah ditanyakan di atas
      try { submitRegistration(); } finally { window.confirm = confirmBefore; }
      if (settingsData.account && settingsData.account.phone === phone) { settingsData.signup = { for: settingsData.account.createdAt, at: Date.now() }; codeInput.value = ''; saveNekoData(); refreshPlan(); }
    } catch (err) {
      notify('Aktivasi butuh internet dan server NEKO POS yang menyala. Coba lagi sebentar.');
    } finally { activating = false; }
  }, true);

  // Pendaftaran yang terlanjur dibuat tanpa kode (misal saat offline) diminta kodenya di Beranda.
  function activationForm() {
    openThemedModal('Aktivasi akun', `<form class="themed-form" id="ac-form"><p>Pendaftaran NEKO POS sekarang memakai kode aktivasi dari admin.</p>
      <label>Kode aktivasi<input name="code" autocapitalize="characters" placeholder="Contoh: AB2C-7XYZ" required></label>
      <button class="gradient-button">Aktifkan</button><button type="button" class="soft-button" onclick="chatAdminTrial()">Minta kode ke admin</button></form>`);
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
  const baseDash311 = renderDashboard;
  renderDashboard = function () {
    baseDash311.apply(this, arguments);
    const s = settingsData.signup, h = content.querySelector('.sb-h');
    if (!isSimple() || !h || !s) return;
    if (s.blocked) h.insertAdjacentHTML('afterend', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>Akun diblokir admin<small>Catatan di HP tetap bisa dipakai, tapi layanan online dihentikan. Hubungi admin.</small></p><button type="button" class="sb-chip" onclick="chatAdminTrial()">Chat</button></div>`);
    else if (s.removed) h.insertAdjacentHTML('afterend', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>Akun dihapus admin<small>Catatan di HP tetap bisa dipakai, tapi layanan online sudah berhenti. Hubungi admin.</small></p><button type="button" class="sb-chip" onclick="chatAdminTrial()">Hubungi</button></div>`);
    else if ((() => { const left = offlineLeft(), lim = (+onlineState().limit || 0) * 60000; return left !== null && left > 0 && left < lim * 0.3; })()) h.insertAdjacentHTML('afterend', `<div class="sb-note warn"><span class="sb-ic">${nekoIcon('alert')}</span><p>Sambungkan internet sebentar<small>Aplikasi terkunci dalam ${longText(offlineLeft())} kalau belum tersambung ke server.</small></p><button type="button" class="sb-chip" onclick="nekoCheckAccount()">Sambung</button></div>`);
    else if (s.needCode) h.insertAdjacentHTML('afterend', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>Akun belum diaktivasi<small>Masukkan kode aktivasi dari admin NEKO POS.</small></p><button type="button" class="sb-chip" onclick="activationForm()">Aktivasi</button></div>`);
  };
  // ===================== 3.2.0 Bagian 4: form & tampilan =====================
  // ----- Kolom uang bertitik ribuan saat diketik (18000 -> 18.000); kode tetap membaca angka polos -----
  const valueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const NOT_MONEY = /%|persen|stok|stock|qty|minimal|isi satuan|berat|gram|pin\b|kode/i;
  const IS_MONEY = /harga|modal|hpp|nominal|\(rp\)|\brp\b|bayar|uang|biaya|target|setor|price|cost|amount|paid|awal|hitung|retail|wholesale|grosir|eceran/i;
  const toRaw = v => {
    if (typeof v === 'number') return isFinite(v) ? String(Math.round(v)) : '';
    const s = String(v ?? '').trim();
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) return s.replace(/\./g, '');
    if (/^-?\d+([.,]\d+)?$/.test(s)) return String(Math.round(parseFloat(s.replace(',', '.'))));
    return s.replace(/\D/g, '');
  };
  const withDots = raw => raw ? String(raw).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
  const isMoneyInput = el => {
    if (el.type !== 'number' || el.dataset.money || el.id === 'w-val') return false;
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
    Object.defineProperty(el, 'value', { configurable: true, get() { return valueDesc.get.call(this).replace(/\./g, ''); }, set(v) { valueDesc.set.call(this, withDots(toRaw(v))); } });
    valueDesc.set.call(el, withDots(raw));
  }
  const scanMoney = root => root.querySelectorAll && root.querySelectorAll('input[type="number"]').forEach(el => { if (isMoneyInput(el)) moneyify(el); });
  // Dijalankan sebelum oninput bawaan form, jadi handler lama langsung menerima angka polos lewat .value.
  document.addEventListener('input', e => {
    const el = e.target;
    if (!el.dataset || !el.dataset.money) return;
    const before = valueDesc.get.call(el), caret = el.selectionStart || 0;
    const digitsBefore = before.slice(0, caret).replace(/\D/g, '').length;
    const next = withDots(before.replace(/\D/g, '').replace(/^0+(?=\d)/, ''));
    valueDesc.set.call(el, next);
    let pos = 0, seen = 0;
    while (pos < next.length && seen < digitsBefore) { if (/\d/.test(next[pos])) seen++; pos++; }
    try { el.setSelectionRange(pos, pos); } catch (err) { /* beberapa keyboard tidak mendukung */ }
  }, true);
  // Kolom uang yang sudah terisi (0, 200.000, dst.) terseleksi saat disentuh, jadi ketikan menggantikan isi lama, bukan menyambung.
  document.addEventListener('focusin', e => { const el = e.target; if (el.dataset && el.dataset.money) setTimeout(() => { if (document.activeElement === el) el.select(); }); }, true);
  // FormData membaca isi kolom apa adanya (dengan titik); kolom uang diganti angka polos.
  const BaseFormData = window.FormData;
  window.FormData = function (form, ...rest) {
    const fd = new BaseFormData(form, ...rest);
    if (form && form.querySelectorAll) form.querySelectorAll('[data-money][name]').forEach(el => fd.set(el.name, el.value));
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
      if (l.dataset.help || !l.querySelector('input,select,textarea')) return;
      l.dataset.help = '1';
      const t = labelText(l), hit = HELP.find(([re]) => re.test(t));
      if (hit) l.insertAdjacentHTML('beforeend', `<small class="field-help">${hit[1]}</small>`);
    });
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return;
    if (n.matches('input[type="number"]')) { if (isMoneyInput(n)) moneyify(n); } else scanMoney(n);
    addHelp(n.matches('label') ? n.parentElement || n : n);
  }))).observe(document.body, { childList: true, subtree: true });
  scanMoney(document); addHelp(document);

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
  const numOf = v => { const s = String(v ?? '').trim(); if (/^\d{1,3}(\.\d{3})+$/.test(s)) return +s.replace(/\./g, ''); const n = parseFloat(s.replace(/[^\d,.-]/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  window.importProducts = () => {
    openThemedModal('Import produk', `<div class="themed-form">
      <p class="sb-muted">Isi daftar barang di Excel atau Google Sheets dengan kolom <b>Nama, Harga Jual, Modal, Stok, Satuan, Kategori</b>, lalu simpan sebagai <b>CSV</b>. Barang yang namanya sudah ada akan diperbarui.</p>
      <button type="button" class="soft-button" id="im-tpl">${nekoIcon('download')} Unduh contoh file</button>
      <label>File CSV<input type="file" id="im-file" accept=".csv,text/csv"></label>
      <div id="im-prev"></div></div>`);
    document.getElementById('im-tpl').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿Nama;Harga Jual;Modal;Stok;Satuan;Kategori\nBeras 5 kg;78000;65000;20;sak;Sembako\nMie instan goreng;3500;2900;40;bungkus;Makanan & Minuman\n'], { type: 'text/csv' }));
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
        const ci = { name: col(/^nama/), price: col(/harga( jual)?$|^harga jual/), cost: col(/modal|hpp/), stock: col(/stok|stock/), unit: col(/satuan|unit/), cat: col(/kategori|category/) };
        if (ci.name < 0 || ci.price < 0) { notify('Kolom "Nama" dan "Harga Jual" wajib ada di baris pertama.'); return; }
        const items = rows.slice(0, 2000).map(x => ({ name: cleanText(x[ci.name]).slice(0, 60), price: Math.round(numOf(x[ci.price])), cost: ci.cost >= 0 ? Math.round(numOf(x[ci.cost])) : 0, stock: ci.stock >= 0 ? numOf(x[ci.stock]) : 0, unit: ci.unit >= 0 ? cleanText(x[ci.unit]).slice(0, 15) || 'pcs' : 'pcs', category: ci.cat >= 0 ? cleanText(x[ci.cat]).slice(0, 40) || 'Lainnya' : 'Lainnya' })).filter(x => x.name && x.price >= 0);
        if (!items.length) { notify('Tidak ada baris barang yang bisa dibaca.'); return; }
        const has = n => products.find(p => p.name.toLowerCase() === n.toLowerCase());
        const upd = items.filter(x => has(x.name)).length;
        document.getElementById('im-prev').innerHTML = `<p><b>${items.length} barang</b> terbaca: ${items.length - upd} baru, ${upd} diperbarui.</p>
          <div class="sb-pack">${items.slice(0, 5).map(x => `<div class="sb-pack-row"><p>${esc(x.name)}<small>${rupiah(x.price)} · modal ${rupiah(x.cost)} · stok ${x.stock} ${esc(x.unit)}</small></p></div>`).join('')}${items.length > 5 ? `<p class="sb-muted">…dan ${items.length - 5} lainnya</p>` : ''}</div>
          <button type="button" class="gradient-button" id="im-save">Simpan ${items.length} barang</button>`;
        document.getElementById('im-save').onclick = () => {
          items.forEach(x => { const p = has(x.name); if (p) Object.assign(p, { price: x.price, cost: x.cost, stock: x.stock, unit: x.unit, category: x.category }); else products.push({ ...x, type: 'Produk Jadi', img: 'assets/logo.webp', minStock: 3 }); });
          saveNekoData(); closeModal(); notify(`${items.length} barang tersimpan.`);
          if (typeof renderProducts === 'function' && activeModule === 'Produk') showWorkspace('Produk');
        };
      };
      r.readAsText(file);
    };
  };

  // ----- Pilihan channel kasir: disembunyikan di Mode Simpel, harga ojol punya tombol sendiri -----
  const basePOS320 = renderPOS;
  renderPOS = function () {
    if (isSimple() && /ojol/i.test(posChannel || '') && !feat('ojol')) posChannel = settingsData.channels[0];
    basePOS320.apply(this, arguments);
    const search = isSimple() && feat('ojol') && document.getElementById('pos-search');
    if (search && !document.getElementById('ojol-toggle')) {
      const on = /gofood|grab|shopee|ojol|gojek/i.test(posChannel || '');
      search.insertAdjacentHTML('afterend', `<button type="button" class="sb-ojol${on ? ' on' : ''}" id="ojol-toggle">${nekoIcon('globe')}Harga ojol: <b>${on ? 'NYALA' : 'mati'}</b></button>`);
      document.getElementById('ojol-toggle').onclick = () => { posChannel = on ? settingsData.channels[0] : 'Ojol'; renderPOS(); notify(on ? 'Harga normal.' : 'Harga ojol aktif untuk pesanan ini.'); };
    }
  };

  // ----- Ketuk untuk mengedit: penjualan (pembeli, metode bayar, catatan), uang keluar, kasbon -----
  window.editSale = i => {
    const s = sales[i];
    if (!s) return;
    // Kasir tidak boleh mengubah jualan yang sudah tercatat (bisa dipakai menutupi selisih laci).
    if (currentRole() === 'Kasir') { notify('Hanya pemilik yang bisa mengubah data penjualan.'); return; }
    const locked = s.status === 'Void' || s.payment === 'Kasbon';
    const pays = [...new Set([...(settingsData.payments || []), 'Lainnya', s.payment])];
    openThemedModal('Ubah data penjualan', `<form class="themed-form" id="es-form">
      <label>Nama pembeli<input name="buyer" maxlength="30" value="${esc(s.buyer || '')}"></label>
      <label>Metode pembayaran<select name="payment" ${locked ? 'disabled' : ''}>${pays.map(p => `<option ${p === s.payment ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
      ${locked ? '<p class="sb-muted">Metode bayar jualan kasbon/dibatalkan tidak bisa diubah.</p>' : ''}
      <label>Catatan<input name="note" maxlength="80" value="${esc(s.note || '')}"></label>
      <p class="sb-muted">Barang atau jumlah salah? Pakai <b>Batalkan jualan</b>, lalu catat ulang supaya stok dan untung tetap benar.</p>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('es-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      s.buyer = cleanText(f.get('buyer')).slice(0, 30);
      if (!locked) s.payment = String(f.get('payment'));
      s.note = cleanText(f.get('note')).slice(0, 80);
      logActivity('Ubah penjualan', s.id);
      saveNekoData(); closeModal(); notify('Data penjualan diperbarui.'); saleDetail(i);
    };
  };
  const baseDetail320 = saleDetail;
  saleDetail = function (i) {
    baseDetail320.apply(this, arguments);
    const s = sales[i];
    if (!s) return;
    if (s.note) content.querySelector('.card')?.insertAdjacentHTML('beforeend', `<div class="detail-line"><span>Catatan</span><b>${esc(s.note)}</b></div>`);
    if (currentRole() !== 'Kasir') content.querySelector('h2')?.insertAdjacentHTML('afterend', `<button type="button" class="sb-chip edit-chip" onclick="editSale(${i})">${nekoIcon('edit')} Ubah data</button>`);
  };
  window.editExpense = id => {
    const x = expenses.find(e => e.id === id);
    if (!x) return;
    openThemedModal('Ubah uang keluar', `<form class="themed-form" id="ee-form">
      <label>Nama item<input name="name" maxlength="60" required value="${esc(x.name || '')}"></label>
      <label>Kategori<input name="category" maxlength="40" value="${esc(x.category || '')}"></label>
      <label>Nominal (Rp)<input name="amount" type="number" min="0" required value="${+x.amount || 0}"></label>
      <label>Penerima / Vendor<input name="vendor" maxlength="60" value="${esc(x.vendor || '')}"></label>
      <label>Tanggal<input name="date" type="date" value="${esc(dateISO(x.date) || '')}"></label>
      <label>Catatan<input name="note" maxlength="80" value="${esc(x.note || '')}"></label>
      <div class="modal-actions"><button type="button" class="soft-button" onclick="closeModal()">Batal</button><button class="gradient-button">Simpan</button></div></form>`);
    document.getElementById('ee-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), amount = Math.round(+f.get('amount') || 0);
      if (amount <= 0) { notify('Nominal harus lebih dari 0.'); return; }
      Object.assign(x, { name: cleanText(f.get('name')), category: cleanText(f.get('category')) || x.category, amount, vendor: cleanText(f.get('vendor')), note: cleanText(f.get('note')) });
      if (f.get('date')) x.date = String(f.get('date'));
      if (Array.isArray(x.items) && x.items.length === 1) x.items[0].amount = amount;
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
        <label>No. WA (boleh kosong)<input name="phone" type="tel" inputmode="numeric" maxlength="15" value="${d.phone ? '0' + esc(d.phone.slice(2)) : ''}"></label>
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
  const expensesIn = r => expenses.filter(x => inRange(dateISO(x.date), r));
  const saleGross = s => Math.max(0, (+s.total || 0) - (+s.returned || 0));
  const costOf = s => (+s.costTotal || 0) * Math.max(0, 1 - (+s.returned || 0) / (+s.total || 1));
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
  const groupBy = (list, key, val) => { const m = {}; list.forEach(x => { const k = key(x) || '-'; m[k] = m[k] || { n: 0, v: 0 }; m[k].n++; m[k].v += val(x); }); return Object.entries(m).sort((a, b) => b[1].v - a[1].v); };

  function buildReport(name, r) {
    const list = salesIn(r);
    const total = list.reduce((a, s) => a + saleGross(s), 0);
    switch (name) {
      case 'Penjualan':
        return { cards: [['Total penjualan', rupiah(total)], ['Transaksi', list.length], ['Rata-rata', rupiah(list.length ? Math.round(total / list.length) : 0)], ['Diskon diberikan', rupiah(list.reduce((a, s) => a + (+s.discount || 0), 0))]],
          head: ['Tanggal', 'No. transaksi', 'Pembeli', 'Metode', 'Status', 'Total'],
          rows: list.map(s => [s.date, s.id, s.buyer || s.member || '-', s.payment, s.status, saleGross(s)]) };
      case 'Produk Terlaris': {
        const m = {};
        list.forEach(s => (s.items || []).forEach(it => {
          const p = products.find(x => x.name === it[0]); m[it[0]] = m[it[0]] || { q: 0, v: 0, c: 0 };
          m[it[0]].q += +it[1] || 0; m[it[0]].v += +it[2] || 0; m[it[0]].c += (p ? +p.cost || 0 : 0) * (+it[1] || 0);
        }));
        const rows = Object.entries(m).sort((a, b) => b[1].q - a[1].q);
        return { cards: [['Jenis barang terjual', rows.length], ['Total terjual', rows.reduce((a, x) => a + x[1].q, 0)]],
          head: ['Produk', 'Terjual', 'Penjualan', 'Perkiraan untung'], rows: rows.map(([n, x]) => [n, +x.q.toFixed(3), Math.round(x.v), Math.round(x.v - x.c)]) };
      }
      case 'Metode Pembayaran': {
        const g = groupBy(list, s => s.payment, saleGross);
        return { cards: g.slice(0, 4).map(([k, x]) => [k, rupiah(x.v)]), head: ['Metode', 'Transaksi', 'Total', 'Porsi'], rows: g.map(([k, x]) => [k, x.n, x.v, pct(x.v, total)]) };
      }
      case 'Penjualan per Channel': {
        const g = groupBy(list, s => s.channel, saleGross);
        return { cards: g.slice(0, 4).map(([k, x]) => [k, rupiah(x.v)]), head: ['Channel', 'Transaksi', 'Total', 'Porsi'], rows: g.map(([k, x]) => [k, x.n, x.v, pct(x.v, total)]) };
      }
      case 'Untung-Rugi': {
        const net = list.reduce((a, s) => a + saleNet(s), 0), modal = Math.round(list.reduce((a, s) => a + costOf(s), 0)), keluar = expensesIn(r).reduce((a, x) => a + (+x.amount || 0), 0);
        const tax = list.reduce((a, s) => a + (+s.tax || 0), 0), untung = net - modal - keluar;
        const dapur = (settingsData.dapur || []).filter(x => inRange(x.date, r)).reduce((a, x) => a + (+x.amount || 0), 0);
        return { cards: [['Untung bersih', rupiah(untung)], ['Penjualan bersih', rupiah(net)], ['Modal barang', rupiah(modal)], ['Pengeluaran', rupiah(keluar)]],
          head: ['Pos', 'Jumlah'], rows: [['Penjualan bersih (tanpa pajak, setelah retur)', net], ['Modal barang terjual (HPP)', -modal], ['Laba kotor', net - modal], ['Pengeluaran', -keluar], ['Untung bersih', untung], ['Info: pajak terkumpul (untuk disetor)', tax], ['Info: uang diambil untuk dapur', dapur]] };
      }
      case 'Pengeluaran': {
        const ex = expensesIn(r), sum = ex.reduce((a, x) => a + (+x.amount || 0), 0), g = groupBy(ex, x => x.category, x => +x.amount || 0);
        return { cards: [['Total pengeluaran', rupiah(sum)], ...g.slice(0, 3).map(([k, x]) => [k, rupiah(x.v)])], head: ['Tanggal', 'Nama', 'Kategori', 'Nominal'],
          rows: ex.map(x => [dateISO(x.date) || x.date, x.name, x.category, +x.amount || 0]) };
      }
      case 'Pajak & Service': {
        const days = {};
        list.forEach(s => { const d = saleDay(s); days[d] = days[d] || { n: 0, t: 0, sv: 0 }; days[d].n++; days[d].t += +s.tax || 0; days[d].sv += +s.service || 0; });
        const tax = list.reduce((a, s) => a + (+s.tax || 0), 0), sv = list.reduce((a, s) => a + (+s.service || 0), 0);
        return { cards: [['Pajak terkumpul', rupiah(tax)], ['Service charge', rupiah(sv)], ['Pajak sekarang', (+settingsData.tax || 0) + '%'], ['Service sekarang', (+settingsData.service || 0) + '%']],
          head: ['Tanggal', 'Transaksi', 'Pajak', 'Service'], rows: Object.entries(days).sort().reverse().map(([d, x]) => [d, x.n, x.t, x.sv]),
          note: +settingsData.tax || +settingsData.service ? '' : 'Pajak dan service charge sedang 0%. Atur di Pengaturan → Pajak & Service Charge.' };
      }
      case 'Stok Barang': {
        const ps = products.filter(p => p.unit !== 'jasa' && !p.bundle), nilai = ps.reduce((a, p) => a + (+p.stock || 0) * (+p.cost || 0), 0);
        const status = p => (+p.stock || 0) <= 0 ? 'Habis' : (+p.stock || 0) <= (+p.minStock || 0) ? 'Menipis' : 'Aman';
        return { cards: [['Jenis barang', ps.length], ['Nilai stok (modal)', rupiah(Math.round(nilai))], ['Menipis/habis', ps.filter(p => status(p) !== 'Aman').length]],
          head: ['Produk', 'Stok', 'Satuan', 'Modal', 'Nilai stok', 'Status'], rows: ps.map(p => [p.name, +(+p.stock || 0).toFixed(3), p.unit || '', +p.cost || 0, Math.round((+p.stock || 0) * (+p.cost || 0)), status(p)]),
          note: 'Stok tidak mengikuti periode: yang tampil adalah sisa stok saat ini.' };
      }
    }
    return { cards: [], head: [], rows: [] };
  }
  const isMoneyCol = h => /total|penjualan|untung|nominal|pajak|service|modal|nilai|jumlah/i.test(h);
  reportDetail = function (name) {
    if (!RPT.includes(name)) name = RPT[0];
    const r = periodRange(rptPeriod), rep = buildReport(name, r);
    content.innerHTML = `${panelTitle(name, 'renderReports()')}
      <div class="periods rpt-periods">${PERIODS.map(p => `<button class="pill ${p === rptPeriod ? 'active' : ''}" data-rp="${p}">${p}</button>`).join('')}</div>
      <div class="rpt-cards">${rep.cards.map(([k, v]) => `<div class="rpt-card"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>
      ${rep.note ? `<p class="sb-muted">${esc(rep.note)}</p>` : ''}
      <div class="rpt-table-wrap"><table class="rpt-table"><thead><tr>${rep.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rep.rows.map(row => `<tr>${row.map((c, i) => `<td class="${typeof c === 'number' && isMoneyCol(rep.head[i]) ? 'num' : ''}">${typeof c === 'number' && isMoneyCol(rep.head[i]) ? rupiah(c) : esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${rep.head.length || 1}">Belum ada data di periode ini.</td></tr>`}</tbody></table></div>
      <button type="button" class="main-action" id="rpt-csv">${nekoIcon('download')} Unduh CSV (${rep.rows.length} baris)</button>`;
    content.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { rptPeriod = b.dataset.rp; reportDetail(name); });
    document.getElementById('rpt-csv').onclick = () => {
      const q = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
      const lines = [[`Laporan ${name}`], [`Periode: ${rptPeriod} (${r[0] === '0000-00-00' ? 'semua' : r[0] + ' s/d ' + r[1]})`], [`Usaha: ${settingsData.profile.brand || '-'}`], [], rep.head, ...rep.rows];
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + lines.map(l => l.map(q).join(';')).join('\n')], { type: 'text/csv' }));
      a.download = `NEKO-POS-${name.replace(/[^a-z0-9]+/gi, '-')}-${localISO(new Date())}.csv`;
      a.click();
    };
  };
  // Ringkasan di atas halaman Laporan: bulan berjalan sungguhan (sebelumnya tertulis tetap "DES 2026" dan memakai semua waktu).
  const baseReports320 = renderReports;
  renderReports = function () {
    if (!reportGroups[content.dataset.reportGroup]) delete content.dataset.reportGroup;
    baseReports320.apply(this, arguments);
    const r = periodRange('Bulan ini'), list = salesIn(r), net = list.reduce((a, s) => a + saleNet(s), 0);
    const untung = net - Math.round(list.reduce((a, s) => a + costOf(s), 0)) - expensesIn(r).reduce((a, x) => a + (+x.amount || 0), 0);
    const snap = content.querySelector('.report-snapshot');
    if (snap) {
      snap.querySelector('small span') && (snap.querySelector('small span').textContent = new Date().toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }).toUpperCase());
      const b = snap.querySelectorAll('.report-metrics b');
      if (b[0]) b[0].textContent = rupiah(net);
      if (b[1]) { b[1].textContent = rupiah(untung); b[1].className = untung >= 0 ? 'green' : 'negative'; }
      const sm = snap.querySelectorAll('.report-metrics small');
      if (sm[0]) sm[0].textContent = 'Penjualan bersih';
      if (sm[1]) sm[1].textContent = 'Untung bersih';
    }
  };
  // ===================== 3.2.0 Bagian 3: operasional tersambung ke kasir =====================
  // Harga dasar per barang: harga bertingkat & promo dari Operasional, lalu grosir dari Atur Harga (Mode Simpel).
  const readLS = (k, def) => { try { return JSON.parse(localStorage.getItem(k) || '') ?? def; } catch (e) { return def; } };
  function basePrice(p, qty) {
    let price = +p.price || 0;
    const tier = (typeof retailPricing === 'object' && retailPricing) ? retailPricing[p.name] : null;
    if (tier && +tier.retail > 0) price = +tier.retail;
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
  const baseAdd320 = addCart;
  addCart = function (name) {
    const p = products.find(x => x.name === name), r = p && unitRule(p);
    if (!r) return baseAdd320.apply(this, arguments);
    openThemedModal(esc(p.name), `<div class="themed-form sb-pick">
      <button type="button" class="sb-pick-btn" data-big="0"><b>1 ${esc(p.unit || r.base || 'pcs')}</b><small>${rupiah(basePrice(p, 1))}</small></button>
      <button type="button" class="sb-pick-btn" data-big="1"><b>1 ${esc(r.large)}</b><small>isi ${+r.factor} ${esc(r.base || p.unit || 'pcs')} · ${rupiah(basePrice(p, +r.factor) * +r.factor)}</small></button></div>`);
    document.querySelectorAll('[data-big]').forEach(b => b.onclick = () => {
      closeModal();
      if (b.dataset.big !== '1') return baseAdd320(name);
      const lineName = `${p.name} (${r.large})`, used = cart.reduce((a, x) => a + (x.name === p.name ? +x.qty : x.name === lineName ? +x.qty * +r.factor : 0), 0);
      if (used + +r.factor > (+p.stock || 0) + 1e-9) { notify('Jumlah melebihi stok tersedia.'); return; }
      const same = cart.find(x => x.name === lineName);
      if (same) same.qty += 1; else cart.push({ name: lineName, qty: 1, unit: r.large, price: basePrice(p, +r.factor) * +r.factor, note: '' });
      notify(lineName + ' ditambahkan'); renderPOS();
    });
  };
  const baseQty320 = updateCartQty;
  updateCartQty = function (i, delta) {
    const x = cart[i], big = x && bigBase(x);
    if (!big) return baseQty320.apply(this, arguments);
    const next = x.qty + delta;
    if (delta > 0 && (next * big.factor) > (+big.p.stock || 0) + 1e-9) { notify('Jumlah melebihi stok tersedia.'); return; }
    if (next <= 0) cart.splice(i, 1); else x.qty = next;
    openCart();
  };
  const baseStock320 = applySaleStock;
  applySaleStock = function (sale) {
    baseStock320.apply(this, arguments);
    (sale.items || []).forEach(it => {
      const big = bigBase({ name: it[0] });
      if (!big) return;
      const qty = (+it[1] || 0) * big.factor, left = Math.max(0, round3((+big.p.stock || 0) - qty));
      (sale.stockMoves = sale.stockMoves || []).push([big.p.name, round3((+big.p.stock || 0) - left)]);
      big.p.stock = left;
    });
  };
  const baseMake320 = makeSale;
  makeSale = function () {
    const s = baseMake320.apply(this, arguments);
    s.costTotal = Math.round((+s.costTotal || 0) + cart.reduce((a, x) => { const big = bigBase(x); return a + (big ? (+big.p.cost || 0) * big.factor * x.qty : 0); }, 0));
    return s;
  };

  // Ekspor daftar pembelian ke CSV (sebelumnya tombol Ekspor belum tersambung).
  window.exportPurchases = () => {
    const q = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = [['No', 'Supplier', 'Tanggal', 'Total'], ...purchases.map(p => [p.id, p.supplier, p.date, +p.total || 0])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(q).join(';')).join('\n')], { type: 'text/csv' }));
    a.download = `NEKO-POS-pembelian-${localISO(new Date())}.csv`;
    a.click();
  };

  // Pengingat kedaluwarsa juga di Dashboard Mode Lengkap.
  const baseDash320 = renderDashboard;
  renderDashboard = function () {
    baseDash320.apply(this, arguments);
    if (isSimple()) return;
    const soon = localISO(new Date(Date.now() + 7 * 86400000)), today = localISO(new Date());
    const lots = (readLS('neko-inventory-lots', []) || []).filter(l => l && l.expiry && l.expiry <= soon && +l.qty > 0);
    if (!lots.length) return;
    content.insertAdjacentHTML('afterbegin', `<div class="sb-note red" style="margin-bottom:12px"><span class="sb-ic">${nekoIcon('alert')}</span><p>Barang hampir/sudah kedaluwarsa<small>${lots.slice(0, 4).map(l => `${esc(l.product)} (${l.expiry < today ? 'lewat' : l.expiry})`).join(' · ')}${lots.length > 4 ? ` · +${lots.length - 4} lagi` : ''}</small></p></div>`);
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
  function secureData() {
    const a = settingsData.authPins = settingsData.authPins || {};
    ['Owner', 'Kasir'].forEach(k => { if (plainPin(a[k])) { if (k === 'Owner') window.nekoOwnerPin = String(a[k]); a[k] = hashSecret(a[k]); } });
    (settingsData.employees || []).forEach(e => { if (plainPin(e.pin)) e.pin = hashSecret(e.pin); e.name = strip(e.name); });
    const r = settingsData.recovery;
    if (r && r.code && r.saved) { r.codeHash = hashSecret(cleanCode(r.code)); delete r.code; }
    const p = settingsData.profile || {};
    ['brand', 'owner', 'businessType', 'address'].forEach(k => { p[k] = strip(p[k]); });
    products.forEach(x => { x.name = strip(x.name); x.category = strip(x.category); x.unit = strip(x.unit); });
    (members || []).forEach(x => { x.name = strip(x.name); });
    receivables.forEach(x => { x.name = strip(x.name); x.note = strip(x.note); });
    expenses.forEach(x => { x.name = strip(x.name); x.category = strip(x.category); x.vendor = strip(x.vendor); x.note = strip(x.note); });
    sales.forEach(s => { s.buyer = strip(s.buyer); s.member = strip(s.member); s.note = strip(s.note); (s.items || []).forEach(it => { it[0] = strip(it[0]); }); });
    openBills.forEach(b => { b.label = strip(b.label); b.buyer = strip(b.buyer); (b.items || []).forEach(it => { it.name = strip(it.name); }); });
  }
  const baseSave320 = saveNekoData;
  saveNekoData = function () { try { secureData(); } catch (e) { console.warn('secureData', e); } return baseSave320.apply(this, arguments); };
  // Data lama (dan data dari file cadangan yang baru dipulihkan) langsung diamankan saat aplikasi dibuka.
  try { secureData(); baseSave320(); } catch (e) { console.warn('secureData awal', e); }

  // ----- Kunci otomatis: setelah 6 jam tidak dipakai, harus masuk lagi dengan PIN -----
  const LOCK_MS = 6 * 3600000, ACTIVE_KEY = 'neko-last-active';
  let lastTouch = 0;
  const touch = () => { lastTouch = Date.now(); localStorage.setItem(ACTIVE_KEY, String(lastTouch)); };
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
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkLock(); });
  checkLock();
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
  panelTitle = (title, back) => `<div class="stock-page-title"><button type="button" class="back-square" aria-label="Kembali" onclick="${back}">${nekoIcon('back')}</button><h2>${title}</h2></div>`;
  const navModules = () => isSimple() ? groups().flatMap(g => g[2]) : ['Dashboard'];
  const history330 = [];
  let goingBack = false;
  const baseShow330 = showWorkspace;
  showWorkspace = function (name = 'Dashboard') {
    const from = activeModule;
    baseShow330.apply(this, arguments);
    if (activeModule !== name) return; // ditolak (hak akses)
    if (navModules().includes(name)) history330.length = 0;
    else if (!goingBack && from && from !== name) history330.push(from);
    goingBack = false;
    addBackBar();
  };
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
  document.getElementById('profile-help').onclick = () => openThemedModal('Panduan Penggunaan NEKO POS', `<div class="themed-form tutorial-list">${TUTORIAL.map(([t, d], i) => `<div><b>${i + 1}. ${t}</b><p>${d}</p></div>`).join('')}<p class="sb-muted">Butuh bantuan? Buka Atur Fitur → Laporkan masalah, atau hubungi admin lewat WhatsApp.</p></div>`);

  // ----- Form pengaturan: tombol Simpan tegas, tersimpan permanen, ada konfirmasi -----
  [['addOption', 'Opsi disimpan.'], ['addSettingItem', 'Tersimpan.'], ['addDiscount', 'Promo disimpan.']].forEach(([fn, msg]) => {
    const base = window[fn];
    if (typeof base !== 'function') return;
    window[fn] = function () { const before = JSON.stringify(settingsData); base.apply(this, arguments); if (JSON.stringify(settingsData) !== before) { saveNekoData(); notify(msg); } else notify('Isi dulu kolomnya.'); };
  });
  addOption = window.addOption; addSettingItem = window.addSettingItem; addDiscount = window.addDiscount;
  window.deleteOption = i => { const o = settingsData.options[i]; if (!o || !confirm(`Hapus opsi "${o.name}"?`)) return; settingsData.options.splice(i, 1); saveNekoData(); settingsDetail('Template Opsi'); notify('Opsi dihapus.'); };
  const baseSettingsDetail330 = settingsDetail;
  settingsDetail = function (name) {
    baseSettingsDetail330.apply(this, arguments);
    content.querySelectorAll('.stock-add-product').forEach(b => { if (/^Simpan/.test(b.textContent.trim())) b.classList.add('nk-save'); });
    if (name === 'Template Opsi') {
      const rows = [...content.querySelectorAll('.detail-line')];
      rows.forEach((r, i) => r.insertAdjacentHTML('beforeend', `<button type="button" class="edit-chip del" onclick="deleteOption(${i})">Hapus</button>`));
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
  const baseAddProduct330 = addProduct;
  addProduct = function (editIndex) {
    baseAddProduct330.apply(this, arguments);
    const form = document.getElementById('new-product-form');
    if (!form) return;
    const old = Number.isInteger(editIndex) ? products[editIndex] : null, oldName = old?.name;
    const code = old ? (barcodeRegistry[old.name] || old.sku || '') : '';
    const submit = form.querySelector('button[type=submit], .gradient-button, button:last-of-type');
    (submit || form.lastElementChild).insertAdjacentHTML('beforebegin', `<label>Barcode (opsional)<input name="barcode" inputmode="numeric" autocomplete="off" placeholder="Ketik atau scan kode di kemasan" value="${esc(code)}"></label>`);
    form.addEventListener('submit', () => setTimeout(() => {
      const name = String(new FormData(form).get('name') || '').trim(), c = String(form.barcode.value || '').trim();
      const p = products.find(x => x.name === name);
      if (!p) return;
      if (oldName && oldName !== name && barcodeRegistry[oldName]) { barcodeRegistry[name] = barcodeRegistry[oldName]; delete barcodeRegistry[oldName]; }
      if (c && products.some(x => x !== p && (barcodeRegistry[x.name] === c || x.sku === c))) { notify('Barang tersimpan, tapi barcode sudah dipakai barang lain.'); return; }
      if (c) barcodeRegistry[name] = c; else { delete barcodeRegistry[name]; p.sku = ''; }
      saveNekoData();
    }, 0));
  };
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
    localStorage.setItem('neko-device', deviceId330);
  })();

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
    return { ...p, tier, expired, left, label: expired ? `${name} · habis` : name };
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
    return FEATURES.filter(f => (FEATURE_TIER[f[0]] === 'Pro') === pro).sort((a, b) => tierRank(FEATURE_TIER[a[0]]) - tierRank(FEATURE_TIER[b[0]]))
      .map(([key, name, desc, icon, open]) => {
        const lock = featureLock(key);
        return `<div class="sb-feat${lock ? ' locked' : ''}"><span class="sb-ic">${nekoIcon(icon)}</span><p>${name}<small>${desc}</small></p>${lock ? `<button type="button" class="sb-chip lock" data-lock="${key}">${nekoIcon('lock')}${lock}</button>` : open && feat(key) ? `<button type="button" class="sb-chip" data-open="${key}">Buka</button>` : ''}<button type="button" class="sb-sw ${feat(key) ? 'on' : ''}" role="switch" aria-checked="${feat(key)}" aria-label="${name}" data-feature="${key}"></button></div>`;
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
  const setOnline = patch => localStorage.setItem(ONLINE_KEY, JSON.stringify({ ...onlineState(), ...patch }));
  const longText = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m >= 2880 ? `${Math.floor(m / 1440)} hari` : m >= 120 ? `${Math.floor(m / 60)} jam` : `${m} menit`; };
  // Sisa waktu sebelum terkunci (ms); null = tidak dibatasi; 0 = sudah lewat atau jam HP dimundurkan.
  function offlineLeft() {
    const o = onlineState(), limit = (+o.limit || 0) * 60000, now = Date.now();
    if (!limit || !settingsData.account || !signupKey()) return null;
    if (!o.at) { setOnline({ at: now, seen: now }); return limit; }
    if (now < (o.seen || 0) - 10 * 60000) return 0;
    return Math.max(0, o.at + limit - now);
  }
  window.nekoOfflineLeft = offlineLeft;
  function accountGone(state) {
    if (state !== null) setOnline({ at: Date.now(), seen: Date.now() });
    if (state !== null && settingsData.account) {
      const s = settingsData.signup = settingsData.signup || {}, before = s.blocked ? 'blocked' : s.removed ? 'deleted' : '';
      if (state !== before) { s.blocked = state === 'blocked'; s.removed = state === 'deleted'; baseSave300(); }
    }
    syncLock();
  }
  // Akun diblokir/dihapus admin: layar kunci penuh. Backup tetap bisa diunduh supaya data toko tidak hilang.
  // shortcut: hanya berlaku setelah HP sempat menerima jawaban server; HP yang terus offline tetap bisa dipakai.
  function syncLock() {
    const s = settingsData.signup || {}, state = !settingsData.account ? '' : s.blocked ? 'blocked' : s.removed ? 'deleted' : offlineLeft() === 0 ? 'offline' : '';
    let el = document.getElementById('nk-lock');
    document.body.classList.toggle('nk-locked', !!state);
    if (!state) { if (el) { el.remove(); if (activeModule) showWorkspace(activeModule); } return; }
    if (el && el.dataset.state === state) return;
    if (!el) { el = document.createElement('div'); el.id = 'nk-lock'; document.body.appendChild(el); }
    el.dataset.state = state;
    const text = { blocked: ['Akun diblokir admin', 'Akun NEKO POS Anda telah diblokir admin, jadi aplikasi tidak bisa dipakai dulu.'],
      deleted: ['Akun dihapus admin', 'Akun NEKO POS Anda telah dihapus admin, jadi aplikasi tidak bisa dipakai lagi dengan akun ini.'],
      offline: ['Sambungkan internet sebentar', 'HP ini sudah terlalu lama tidak tersambung ke server NEKO POS (atau jam HP diubah). Nyalakan internet, lalu tekan Coba sambung.'] }[state];
    el.innerHTML = `<h2>${text[0]}</h2><p>${text[1]}</p>
      <p>Catatan jualan di HP ini tidak dihapus. Unduh backup kalau perlu supaya datanya aman.</p>
      ${state === 'offline' ? '' : '<button type="button" class="nk-lock-main" onclick="chatAdminTrial()">Hubungi admin</button>'}
      ${state === 'deleted' ? '<button type="button" class="nk-lock-main" onclick="activationForm()">Daftar ulang (pakai kode aktivasi)</button>' : ''}
      <button type="button" class="${state === 'offline' ? 'nk-lock-main' : 'nk-lock-soft'}" onclick="nekoCheckAccount()">${state === 'offline' ? 'Coba sambung' : 'Cek lagi'}</button>
      <button type="button" class="nk-lock-soft" onclick="downloadDemoBackup()">Download Backup</button>`;
  }
  window.nekoCheckAccount = async () => {
    notify('Memeriksa ke server…');
    await refreshPlan(); syncLock();
    if (document.getElementById('nk-lock')) notify(navigator.onLine ? 'Belum bisa tersambung ke server NEKO POS. Coba lagi sebentar.' : 'Internet HP belum menyala.');
  };
  // Tiap 20 detik: catat jam terakhir dipakai, cek ke server sebelum batas habis, lalu kunci/buka.
  setInterval(() => {
    const o = onlineState(), now = Date.now();
    if (now > (o.seen || 0)) setOnline({ seen: now });
    if (+o.limit && navigator.onLine && now - (o.at || 0) > Math.min(+o.limit * 30000, 30 * 60000)) refreshPlan();
    syncLock();
  }, 20000);
  syncLock();
  async function refreshPlan() {
    if (!settingsData.account || !signupKey() || !navigator.onLine) return;
    try {
      const [code, res] = await cloudCall('POST', '/api/plan', { phone: settingsData.account.phone, key: signupKey(), device: window.nekoDeviceId() }, '');
      accountGone(code === 403 && res.blocked ? 'blocked' : code === 401 ? 'deleted' : code === 200 ? '' : null);
      if (code !== 200) return;
      noteServerTime(res);
      if (res.offlineLimit !== undefined) setOnline({ limit: +res.offlineLimit || 0 });
      const sig = x => JSON.stringify([x?.plan, x?.cycle, x?.until, !!x?.trying]), before = sig(settingsData.plan);
      settingsData.plan = { plan: res.plan, cycle: res.cycle, until: res.until, trying: !!res.trying, base: res.base || null, tried: res.tried || [], checked: Date.now() };
      baseSave300();
      if (before !== sig(settingsData.plan) && document.getElementById('workspace')?.classList.contains('active')) { decorate(); showWorkspace(activeModule); }
    } catch { /* offline: pakai data terakhir */ }
  }
  setTimeout(refreshPlan, 2500);
  setInterval(refreshPlan, 30 * 60000);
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
    openThemedModal('Paket sudah habis', `<div class="themed-form"><p>Paket <b>${esc(p.plan)}</b> sudah habis, jadi aplikasi masuk <b>mode lihat saja</b>. Catatan, laporan, unduh CSV, dan cadangan data tetap bisa dibuka.</p>
      ${isOwner() ? '<button type="button" class="gradient-button" id="ro-plan">Pilih paket langganan</button>' : '<p class="sb-muted">Minta pemilik toko untuk memperpanjang paket.</p>'}</div>`);
    const b = document.getElementById('ro-plan'); if (b) b.onclick = () => { closeModal(); openLangganan(); };
    return true;
  };
  // Mode lihat saja berlaku untuk semua formulir dan tombol yang mengubah data, bukan hanya jualan.
  // Yang tetap boleh: masuk, kode aktivasi, langganan, lapor masalah, buat PIN baru, sambung HP kasir.
  const RO_OK_FORMS = ['join-form', 'role-login-form', 'ac-form', 'sub-form', 'rp-form', 'fp-form'];
  document.addEventListener('submit', e => {
    const f = e.target;
    if (!(f instanceof HTMLFormElement) || RO_OK_FORMS.includes(f.id) || !readOnly()) return;
    e.preventDefault(); e.stopImmediatePropagation(); blockWrite();
  }, true);
  ['voidSale', 'returnSale', 'deleteProduct', 'deleteExpense', 'deleteMember', 'deleteProduction', 'deleteBill', 'deleteStockAdjustment', 'deleteBarcode',
    'payLedger', 'setPaid', 'savePurchase', 'addPurchase', 'saveBarcode', 'saveCurrentBill', 'addStockAdjustment', 'toggleEmployee', 'setEmployeePin',
    'openCashShift', 'closeCashShift', 'addLedgerEntry', 'addSettingItem', 'removeSettingItem'].forEach(n => {
    const fn = window[n];
    if (typeof fn === 'function') window[n] = function () { if (blockWrite()) return; return fn.apply(this, arguments); };
  });
  const baseAddCart330 = addCart;
  addCart = function () { if (blockWrite()) return; return baseAddCart330.apply(this, arguments); };
  const baseCheckout330 = checkout;
  checkout = function () {
    if (blockWrite()) return;
    const p = planNow();
    if (p.tier === 'Pemula') {
      const used = monthSales();
      if (used >= PEMULA_TRX) { planUpsell('Basic', `Lebih dari ${PEMULA_TRX} transaksi per bulan`); return; }
      const key = 'neko-quota-warn-' + today().slice(0, 7);
      if (used >= PEMULA_TRX * 0.8 && !localStorage.getItem(key)) { localStorage.setItem(key, '1'); notify(`Transaksi bulan ini sudah ${used} dari ${PEMULA_TRX}. Paket Basic tanpa batas.`); }
    }
    return baseCheckout330.apply(this, arguments);
  };
  const baseAddProduct330b = addProduct;
  addProduct = function (editIndex) {
    if (blockWrite()) return;
    if (!Number.isInteger(editIndex) && planNow().tier === 'Pemula' && products.length >= PEMULA_ITEMS) { planUpsell('Basic', `Lebih dari ${PEMULA_ITEMS} barang`); return; }
    return baseAddProduct330b.apply(this, arguments);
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
    if (p.expired) return `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>Paket ${esc(p.plan)} sudah habis · mode lihat saja<small>${owner ? 'Catatan dan laporan tetap bisa dibuka. Pilih paket untuk jualan lagi.' : 'Minta pemilik toko memperpanjang paket.'}</small></p>${btn}</div>`;
    if (p.left != null && p.left <= 5) return `<div class="sb-note"><span class="sb-ic">${nekoIcon('gift')}</span><p>${esc(p.trying ? `Coba ${p.plan}` : 'Paket ' + p.plan)} tinggal ${p.left} hari<small>${owner ? 'Perpanjang supaya jualan tidak terhenti.' : 'Kabari pemilik toko.'}</small></p>${btn}</div>`;
    if (p.plan === 'Riset' || p.plan === 'Demo') return `<button type="button" class="sb-trial"${owner ? ' onclick="openLangganan()"' : ''}>${nekoIcon('gift')}${p.plan === 'Riset' ? 'Masa coba gratis' : 'Demo'} · sisa ${p.left} hari${owner ? ' ›' : ''}</button>`;
    if (p.tier === 'Pemula') { const used = monthSales(); if (used >= PEMULA_TRX * 0.8) return `<div class="sb-note${used >= PEMULA_TRX ? ' red' : ''}"><span class="sb-ic">${nekoIcon('chart')}</span><p>Transaksi bulan ini ${used} dari ${PEMULA_TRX}<small>Paket Basic tanpa batas transaksi.</small></p>${btn}</div>`; }
    return '';
  }
  const baseDash330 = renderDashboard;
  renderDashboard = function () {
    baseDash330.apply(this, arguments);
    const html = planBanner(), at = content.querySelector('.sb-hello') || content.querySelector('.sb-h');
    if (html && at) at.insertAdjacentHTML('afterend', html);
  };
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
      if (signupKey()) cloudCall('POST', '/api/plan/request', { phone: acc.phone, key: signupKey(), plan: pl, cycle: cy, method, note }, '').catch(() => {});
      wa(`Halo admin NEKO POS, saya mau berlangganan.\n\nPaket: ${pl} (${cy}) - ${rp(price)}\nNama usaha: ${prof.brand || '-'}\nNo. HP akun: ${acc.phone || '-'}\nPemilik: ${prof.owner || currentUserName() || '-'}\nMau bayar lewat: ${method}${note ? `\nCatatan: ${note}` : ''}\nVersi aplikasi: ${appVersion()}\n\nMohon dikirim detail pembayarannya. Terima kasih.`, ADMIN_WA);
      closeModal();
      notify('Formulir dikirim. Tunggu balasan admin di WhatsApp.');
    };
  }
  // ===================== 3.3.0: jual jasa, riwayat laporan per tanggal/bulan =====================
  // Jasa = barang bersatuan 'jasa' (stok tidak dihitung, harga bisa diubah saat jual). Sudah dipakai paket barang bengkel/salon.
  const isJasa = p => !!p && p.unit === 'jasa';
  const JASA_STOCK = 999;
  const baseAddProduct330c = addProduct;
  addProduct = function (editIndex) {
    baseAddProduct330c.apply(this, arguments);
    const form = document.getElementById('new-product-form');
    if (!form || !feat('jasa')) return;
    const old = Number.isInteger(editIndex) ? products[editIndex] : null, sel = form.querySelector('select[name=type]');
    sel.insertAdjacentHTML('beforeend', `<option value="Jasa" ${isJasa(old) ? 'selected' : ''}>Jasa (tanpa stok)</option>`);
    const stockRow = form.querySelector('input[name=stock]').closest('.form-two');
    const sync = () => { const j = sel.value === 'Jasa'; stockRow.hidden = j; if (j) { form.stock.value = JASA_STOCK; form.unit.value = 'jasa'; } else if (form.unit.value === 'jasa') form.unit.value = 'pcs'; };
    sel.addEventListener('change', sync); sync();
    form.addEventListener('submit', () => setTimeout(() => {
      if (sel.value !== 'Jasa') return;
      const p = products.find(x => x.name === String(form.name.value || '').trim());
      if (p) { p.type = 'Produk Jadi'; p.unit = 'jasa'; p.stock = JASA_STOCK; p.minStock = 0; saveNekoData(); }
    }, 0), true);
  };
  const baseAddCart330c = addCart;
  addCart = function (name) {
    const p = products.find(x => x.name === name);
    if (!isJasa(p) || !feat('jasa') || readOnly()) return baseAddCart330c.apply(this, arguments);
    openThemedModal(esc(p.name), `<form class="themed-form" id="jasa-form"><label>Harga jasa<input name="price" type="number" inputmode="numeric" min="0" value="${+p.price || 0}" required></label><label>Catatan (opsional)<input name="note" maxlength="60" placeholder="Contoh: nomor HP pelanggan"></label><button class="gradient-button" type="submit">Masukkan ke keranjang</button></form>`);
    const f = document.getElementById('jasa-form');
    f.price.select();
    f.onsubmit = e => {
      e.preventDefault();
      cart.push({ name: p.name, price: Math.max(0, Math.round(+f.price.value || 0)), qty: 1, note: strip(f.note.value.trim()), unit: 'jasa', fixed: true });
      closeModal(); notify(p.name + ' ditambahkan ke keranjang'); renderPOS();
    };
  };
  const baseStock330c = applySaleStock;
  applySaleStock = function () { baseStock330c.apply(this, arguments); products.forEach(p => { if (isJasa(p)) p.stock = JASA_STOCK; }); };

  RPT.push('Penjualan Jasa');
  reportDescriptions['Penjualan Jasa'] = 'Jasa yang terjual, terpisah dari barang';
  const baseBuild330 = buildReport;
  buildReport = function (name, r) {
    if (name !== 'Penjualan Jasa') return baseBuild330.apply(this, arguments);
    const rows = [];
    salesIn(r).forEach(s => (s.items || []).forEach(it => { if (isJasa(products.find(p => p.name === it[0]))) rows.push([saleDay(s), s.id, it[0], +it[1] || 0, Math.round(+it[2] || 0)]); }));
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
  const saleMonths = () => [...new Set([...sales.filter(s => s.status !== 'Void').map(s => saleDay(s)), ...expenses.map(x => dateISO(x.date))].filter(Boolean).map(d => d.slice(0, 7)))].sort().reverse();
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
  const baseDetail330 = reportDetail;
  reportDetail = function (name) {
    baseDetail330.apply(this, arguments);
    const pills = content.querySelector('.rpt-periods');
    if (!pills) return;
    const custom = !PERIODS.includes(rptPeriod);
    pills.insertAdjacentHTML('beforeend', `<button class="pill ${custom ? 'active' : ''}" id="rp-pick">${custom ? esc(periodLabel(rptPeriod)) : 'Pilih tanggal / bulan'}</button>`);
    document.getElementById('rp-pick').onclick = () => pickPeriod(name);
    // Label periode di file CSV ikut periode yang dipilih.
    const csv = document.getElementById('rpt-csv'), r = rangeOf(rptPeriod), real = rptPeriod;
    if (csv && custom) { const base = csv.onclick; csv.onclick = () => { rptPeriod = periodLabel(real); try { base(); } finally { rptPeriod = real; } }; }
    if (csv && custom) csv.title = `${r[0]} s/d ${r[1]}`;
  };
  // Riwayat per bulan di halaman Laporan: ketuk satu bulan untuk membuka Untung-Rugi bulan itu.
  const baseReports330 = renderReports;
  renderReports = function () {
    reportGroups.Dasar = RPT.filter(x => x !== 'Penjualan Jasa' || feat('jasa'));
    baseReports330.apply(this, arguments);
    const months = saleMonths().slice(0, 24);
    if (!months.length) return;
    const row = m => {
      const r = rangeOf('Bulan:' + m), list = salesIn(r), net = list.reduce((a, s) => a + saleNet(s), 0);
      const untung = net - Math.round(list.reduce((a, s) => a + costOf(s), 0)) - expensesIn(r).reduce((a, x) => a + (+x.amount || 0), 0);
      return `<button type="button" class="nk-month" data-month="${m}"><span><b>${monthName(m)}</b><small>${list.length} transaksi</small></span><span><b>${rupiah(net)}</b><small class="${untung >= 0 ? 'green' : 'negative'}">untung ${rupiah(untung)}</small></span></button>`;
    };
    content.insertAdjacentHTML('beforeend', `<h3 class="nk-list-title">Riwayat per bulan</h3><div class="nk-months">${months.map(row).join('')}</div>`);
    content.querySelectorAll('[data-month]').forEach(b => b.onclick = () => { rptPeriod = 'Bulan:' + b.dataset.month; reportDetail('Untung-Rugi'); });
  };
  // ===================== 3.3.0 tahap 4: fitur paket Pro =====================
  const isPro = () => planNow().tier === 'Pro';
  const fmtDate = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const waTo = phone => { const d = String(phone || '').replace(/\D/g, ''); return d.startsWith('0') ? '62' + d.slice(1) : d; };

  // ----- Kasir pencatat & riwayat aktivitas pada setiap jualan -----
  const baseMakeSale330 = makeSale;
  makeSale = function () {
    const sale = baseMakeSale330.apply(this, arguments);
    sale.cashier = currentUserName() || currentRole() || '-';
    if (typeof activeShiftId !== 'undefined' && activeShiftId) sale.shift = activeShiftId;
    if (checkoutState.split) { sale.split = checkoutState.split; sale.payment = checkoutState.split.map(x => x[0]).join(' + '); }
    return sale;
  };
  const baseStock330d = applySaleStock;
  applySaleStock = function (sale) {
    baseStock330d.apply(this, arguments);
    // Paket/bundel: stok barang isinya ikut berkurang.
    (sale.items || []).forEach(it => {
      const b = products.find(p => p.name === it[0] && Array.isArray(p.bundle));
      if (!b) return;
      b.stock = JASA_STOCK;
      b.bundle.forEach(([name, qty]) => { const p = products.find(x => x.name === name); if (p) p.stock = Math.max(0, round3((+p.stock || 0) - qty * (+it[1] || 0))); });
    });
    if (typeof logActivity === 'function') logActivity('Penjualan', `${sale.id} · ${rupiah(+sale.total || 0)} · ${sale.payment || ''}`);
    checkoutState.split = null;
  };

  // ----- Bayar 2 metode (Pro) -----
  const baseRenderCheckout330 = renderCheckout;
  renderCheckout = function () {
    baseRenderCheckout330.apply(this, arguments);
    const at = document.querySelector('#module-content .checkout-member');
    if (!at) return;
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
      f.onsubmit = e => { e.preventDefault(); const a1 = Math.round(+f.a1.value || 0); if (a1 <= 0 || a1 >= total || f.m1.value === f.m2.value) { notify('Isi jumlah di bawah total dan pilih 2 metode berbeda.'); return; } checkoutState.split = [[f.m1.value, a1], [f.m2.value, total - a1]]; checkoutState.paid = total; closeModal(); renderCheckout(); };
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
      <div class="stock-panel">${(activityLog || []).slice(0, 60).map(x => `<div class="detail-line"><span><b>${esc(x.action)}</b><small>${esc(x.date)} · ${esc(x.user)}</small><small>${esc(x.detail)}</small></span></div>`).join('') || '<p class="sb-muted">Aktivitas baru akan muncul di sini.</p>'}</div>`;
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
        <div class="row-actions">${next ? `<button type="button" class="edit-chip" data-svn="${i}">Jadikan ${next}</button>` : ''}${o.phone ? `<button type="button" class="edit-chip" data-svwa="${i}">Kabari WA</button>` : ''}<button type="button" class="edit-chip" data-sve="${i}">Ubah</button></div></div>`; }).join('') || '<p class="sb-muted">Belum ada servis di daftar ini.</p>'}`;
    document.getElementById('sv-new').onclick = () => svForm();
    content.querySelectorAll('[data-svf]').forEach(b => b.onclick = () => { content.dataset.sv = b.dataset.svf; renderServis(); });
    content.querySelectorAll('[data-sve]').forEach(b => b.onclick = () => svForm(+b.dataset.sve));
    content.querySelectorAll('[data-svwa]').forEach(b => b.onclick = () => wa(svMsg(list[+b.dataset.svwa]), waTo(list[+b.dataset.svwa].phone)));
    content.querySelectorAll('[data-svn]').forEach(b => b.onclick = () => svNext(+b.dataset.svn));
  }
  function svNext(i) {
    if (blockWrite()) return;
    const o = svList()[i], next = SV_STATUS[SV_STATUS.indexOf(o.status) + 1];
    if (!next || !confirm(`Ubah status ${o.id} menjadi ${next}?`)) return;
    o.status = next;
    if (next === 'Selesai') o.doneAt = Date.now();
    if (next === 'Diambil') {
      o.takenAt = Date.now();
      // Pelunasan dicatat sebagai penjualan, supaya masuk laporan dan untung-rugi.
      const total = Math.max(0, Math.round(+o.cost || 0));
      sales.unshift({ id: 'SRV-' + Date.now(), channel: 'Servis', date: new Date().toLocaleString('id-ID'), timestamp: Date.now(), total, status: 'Lunas', payment: o.pay || 'Tunai', count: 1, discount: 0, tax: 0, service: 0, costTotal: Math.max(0, +o.part || 0), branch: settingsData.branches[0], member: '', items: [[`Servis: ${o.item}`, 1, total, o.id]], subtotal: total, paid: total, change: 0, note: o.dp ? `DP ${rupiah(o.dp)} sudah dibayar` : '', cashier: currentUserName() || '-', servis: o.id, tech: o.tech || '' });
    }
    if (typeof logActivity === 'function') logActivity('Status servis', `${o.id}: ${next}`);
    saveNekoData(); renderServis();
    if (o.phone && (next === 'Selesai' || next === 'Diambil') && confirm('Kabari pelanggan lewat WhatsApp?')) wa(svMsg(o), waTo(o.phone));
  }
  function svForm(i) {
    if (blockWrite()) return;
    const o = Number.isInteger(i) ? svList()[i] : null, techs = (settingsData.employees || []).map(e => e.name);
    openThemedModal(o ? `Ubah ${o.id}` : 'Terima servis baru', `<form class="themed-form" id="sv-form">
      <div class="form-two"><label>Nama pelanggan<input name="customer" required maxlength="40" value="${esc(o?.customer || '')}"></label><label>No. HP<input name="phone" inputmode="tel" maxlength="16" value="${esc(o?.phone || '')}"></label></div>
      <div class="form-two"><label>Barang / unit<input name="item" required maxlength="50" placeholder="Contoh: HP Samsung A12" value="${esc(o?.item || '')}"></label><label>No. seri / plat<input name="serial" maxlength="30" value="${esc(o?.serial || '')}"></label></div>
      <label>Keluhan<input name="issue" maxlength="120" value="${esc(o?.issue || '')}"></label>
      <div class="form-two"><label>Biaya total<input name="cost" type="number" min="0" inputmode="numeric" value="${+o?.cost || 0}"></label><label>DP dibayar<input name="dp" type="number" min="0" inputmode="numeric" value="${+o?.dp || 0}"></label></div>
      <div class="form-two"><label>Modal suku cadang<input name="part" type="number" min="0" inputmode="numeric" value="${+o?.part || 0}"></label><label>Garansi (hari)<input name="warranty" type="number" min="0" max="365" inputmode="numeric" value="${o ? +o.warranty || 0 : 7}"></label></div>
      <label>Teknisi<input name="tech" list="sv-techs" maxlength="30" value="${esc(o?.tech || '')}"><datalist id="sv-techs">${techs.map(t => `<option value="${esc(t)}">`).join('')}</datalist></label>
      <button class="gradient-button" type="submit">Simpan</button></form>`);
    const f = document.getElementById('sv-form');
    f.onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      const data = { customer: strip(d.customer.trim()), phone: d.phone.replace(/[^\d+]/g, ''), item: strip(d.item.trim()), serial: strip(d.serial.trim()), issue: strip(d.issue.trim()), cost: Math.max(0, Math.round(+d.cost || 0)), dp: Math.max(0, Math.round(+d.dp || 0)), part: Math.max(0, Math.round(+d.part || 0)), warranty: Math.max(0, Math.round(+d.warranty || 0)), tech: strip(d.tech.trim()) };
      if (o) Object.assign(o, data);
      else { const n = svList().length + 1; svList().unshift({ id: `SV-${String(n).padStart(4, '0')}`, status: 'Diterima', created: Date.now(), ...data }); }
      saveNekoData(); closeModal(); renderServis(); notify('Servis disimpan.');
      if (!o && data.phone && confirm('Kirim tanda terima ke pelanggan lewat WhatsApp?')) wa(svMsg(svList()[0]), waTo(data.phone));
    };
  }
  CUSTOM['Servis'] = [renderServis, 'sales'];

  // ----- Varian & paket barang (Pro) -----
  function renderVarian() {
    const base = products.filter(p => !p.variantOf && !Array.isArray(p.bundle) && !isJasa(p));
    const groupsV = {}; products.forEach(p => { if (p.variantOf) (groupsV[p.variantOf] = groupsV[p.variantOf] || []).push(p); });
    const bundles = products.filter(p => Array.isArray(p.bundle));
    content.innerHTML = `${panelTitle('Varian & Paket Barang', 'nekoHistoryBack()')}
      <div class="stock-panel"><h3>Buat varian</h3><p class="sb-muted">Contoh: Kaos → S, M, L. Setiap varian jadi barang sendiri dengan stok sendiri.</p>
        <form class="themed-form" id="var-form"><label>Barang induk<select name="base">${base.map(p => `<option>${esc(p.name)}</option>`).join('')}</select></label>
        <label>Pilihan (pisahkan dengan koma)<input name="vals" required placeholder="S, M, L, XL"></label><button class="gradient-button" type="submit">Simpan varian</button></form>
        ${Object.entries(groupsV).map(([b, vs]) => `<div class="detail-line"><span>${esc(b)}<small>${vs.map(v => esc(v.name.slice(b.length).trim())).join(', ')}</small></span></div>`).join('')}</div>
      <div class="stock-panel"><h3>Paket / bundel</h3><p class="sb-muted">Gabungan beberapa barang dengan satu harga. Stok barang isinya ikut berkurang saat paket terjual.</p>
        <form class="themed-form" id="bun-form"><div class="form-two"><label>Nama paket<input name="name" required maxlength="50" placeholder="Paket hemat A"></label><label>Harga paket<input name="price" type="number" min="0" inputmode="numeric" required></label></div>
        <div id="bun-rows">${bunRow()}</div><button type="button" class="sb-undo" id="bun-add">${nekoIcon('plus')} Tambah isi</button><button class="gradient-button" type="submit">Simpan paket</button></form>
        ${bundles.map(b => `<div class="detail-line"><span>${esc(b.name)}<small>${b.bundle.map(([n, q]) => `${q}× ${esc(n)}`).join(', ')}</small></span><b>${rupiah(b.price)}</b></div>`).join('')}</div>
      <p class="sb-muted">Harga berbeda per channel (GoFood/Grab/Shopee) diatur lewat fitur Harga ojol; diskon per barang atau kategori lewat Diskon & member.</p>`;
    document.getElementById('bun-add').onclick = () => document.getElementById('bun-rows').insertAdjacentHTML('beforeend', bunRow());
    document.getElementById('var-form').onsubmit = e => {
      e.preventDefault();
      if (blockWrite()) return;
      const f = e.currentTarget, p = products.find(x => x.name === f.base.value);
      if (!p) return;
      const vals = [...new Set(f.vals.value.split(',').map(v => strip(v.trim())).filter(Boolean))];
      let made = 0;
      vals.forEach(v => { const name = `${p.name} ${v}`; if (products.some(x => x.name.toLowerCase() === name.toLowerCase())) return; products.push({ ...p, name, stock: 0, variantOf: p.name, bundle: undefined }); made++; });
      saveNekoData(); renderVarian(); notify(made ? `${made} varian dibuat. Isi stoknya di Hitung Stok.` : 'Varian sudah ada.');
    };
    document.getElementById('bun-form').onsubmit = e => {
      e.preventDefault();
      if (blockWrite()) return;
      const f = e.currentTarget, name = strip(f.name.value.trim());
      const items = [...f.querySelectorAll('.bun-row')].map(r => [r.querySelector('select').value, Math.max(0, +r.querySelector('input').value || 0)]).filter(x => x[0] && x[1] > 0);
      if (!items.length) { notify('Pilih isi paketnya dulu.'); return; }
      if (products.some(x => x.name.toLowerCase() === name.toLowerCase())) { notify('Nama sudah dipakai barang lain.'); return; }
      const cost = items.reduce((a, [n, q]) => a + (+products.find(p => p.name === n)?.cost || 0) * q, 0);
      products.push({ name, type: 'Paket', price: Math.round(+f.price.value || 0), cost, stock: JASA_STOCK, minStock: 0, unit: 'paket', category: 'Paket', img: 'assets/logo.webp', bundle: items });
      saveNekoData(); renderVarian(); notify('Paket disimpan.');
    };
  }
  const bunRow = () => `<div class="form-two bun-row"><label>Isi<select>${products.filter(p => !Array.isArray(p.bundle) && !isJasa(p)).map(p => `<option>${esc(p.name)}</option>`).join('')}</select></label><label>Jumlah<input type="number" min="0" step="any" value="1"></label></div>`;
  CUSTOM['Varian & Paket'] = [renderVarian, 'products'];
  // Stok paket tidak dihitung sendiri: yang dicek stok barang isinya.
  const baseAddCart330d = addCart;
  addCart = function (name) {
    const b = products.find(p => p.name === name && Array.isArray(p.bundle));
    if (b && !readOnly()) {
      const inCart = (cart.find(x => x.name === name)?.qty || 0) + 1;
      const short = b.bundle.find(([n, q]) => (+products.find(p => p.name === n)?.stock || 0) < q * inCart);
      if (short) { notify(`Stok ${short[0]} tidak cukup untuk paket ini.`); return; }
      b.stock = JASA_STOCK;
    }
    return baseAddCart330d.apply(this, arguments);
  };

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
      const rate = +settingsData.servisKomisi || 0, done = svList().filter(o => o.takenAt && inRange(localISO(new Date(o.takenAt)), r));
      const g = {}; done.forEach(o => { const k = o.tech || '-'; g[k] = g[k] || { n: 0, v: 0, m: 0 }; g[k].n++; g[k].v += +o.cost || 0; g[k].m += Math.max(0, (+o.cost || 0) - (+o.part || 0)); });
      const rows = Object.entries(g).map(([k, x]) => [k, x.n, x.v, Math.round(x.m * rate / 100)]);
      return { cards: [['Servis selesai diambil', done.length], ['Pendapatan servis', rupiah(done.reduce((a, o) => a + (+o.cost || 0), 0))], ['Komisi teknisi', rate + '% dari jasa']],
        head: ['Teknisi', 'Servis', 'Total', 'Komisi'], rows, note: 'Komisi = persen × (biaya − modal suku cadang). Ubah persennya di halaman Servis.' };
    }
    return baseBuild330d.apply(this, arguments);
  };
  const PRO_RPT = ['Penjualan per Pegawai', 'Servis & Komisi'];
  const baseDetail330d = reportDetail;
  reportDetail = function (name) {
    if (PRO_RPT.includes(name) && !isPro()) { planUpsell('Pro', name); return; }
    baseDetail330d.apply(this, arguments);
  };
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
  });
  let ownerBusy = false;
  async function ownerSync(force) {
    if (paired() || !settingsData.account || !signupKey() || !navigator.onLine || ownerBusy) return null;
    if (!force && !(settingsData.pairDevices || []).length) return null;
    ownerBusy = true;
    try {
      const cat = catalogOf(), sig = nekoSha256Hex(JSON.stringify(cat));
      const body = { phone: settingsData.account.phone, key: signupKey(), since: settingsData.pairSeq || 0 };
      if (sig !== settingsData.pairCatalogSig) body.catalog = cat;
      if (typeof force === 'number') body.revoke = force;
      const [code, res] = await cloudCall('POST', '/api/pair/owner', body, '');
      if (code !== 200) return null;
      if (body.catalog) settingsData.pairCatalogSig = sig;
      settingsData.pairDevices = res.devices || [];
      settingsData.pairLimit = res.limit || 1;
      let added = 0;
      (res.sales || []).forEach(({ seq, device, sale }) => {
        settingsData.pairSeq = Math.max(settingsData.pairSeq || 0, seq);
        if (!sale || !sale.id || sales.some(s => s.id === sale.id)) return;
        sale.device = device || 'HP kasir';
        sales.unshift(sale); applySaleStock(sale); added++;
      });
      if (added) { settingsData.pairCatalogSig = ''; notify(`${added} jualan dari HP kasir masuk.`); }
      baseSave300();
      if (added && ['Dashboard', 'Penjualan', 'HP Kasir'].includes(activeModule)) showWorkspace(activeModule);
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
      <div class="stock-panel"><h3>HP yang tersambung</h3>${devs.map(d => `<div class="detail-line"><span>${esc(d.name || 'Kasir')}<small>Tersambung ${esc(String(d.created).slice(0, 10))} · sinkron ${esc(String(d.last_seen || '-').slice(0, 16).replace('T', ' '))}</small></span><button type="button" class="edit-chip del" data-unpair="${d.id}">Keluarkan</button></div>`).join('') || '<p class="sb-muted">Belum ada HP kasir.</p>'}
        <button type="button" class="sb-undo" id="pair-refresh">${nekoIcon('download')} Ambil jualan dari HP kasir sekarang</button></div>
      <p class="sb-muted">HP kasir hanya bisa jualan dan melihat catatan. Jualannya masuk ke HP ini otomatis setiap beberapa menit saat ada internet.</p>`;
    document.getElementById('pair-form').onsubmit = async e => {
      e.preventDefault();
      if (blockWrite()) return;
      const [code, res] = await cloudCall('POST', '/api/pair/new', { phone: settingsData.account.phone, key: signupKey(), name: strip(e.currentTarget.name.value.trim()) }, '').catch(() => [0, {}]);
      const box = document.getElementById('pair-code');
      if (code !== 200) { if (res.limit) planUpsell(res.limit >= 2 ? 'Pro' : 'Basic', 'HP kasir tambahan'); else notify(res.error || 'Belum bisa terhubung ke server.'); return; }
      box.innerHTML = `<div class="nk-pair"><small>Kode sambung</small><b>${res.code.replace(/(\d{3})(\d{3})/, '$1 $2')}</b><span>Berlaku sampai ${new Date(res.expires).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} · sekali pakai</span>
        <ol><li>Pasang NEKO POS di HP kasir.</li><li>Pilih <b>Daftar</b>, lalu <b>Sambungkan HP ini ke toko</b>.</li><li>Masukkan kode ini dan buat PIN kasir.</li></ol></div>`;
      settingsData.pairDevices = settingsData.pairDevices || [];
      setTimeout(() => ownerSync(true).then(() => { if (activeModule === 'HP Kasir') renderHpKasir(); }), 60000);
    };
    content.querySelectorAll('[data-unpair]').forEach(b => b.onclick = async () => {
      if (!confirm('Keluarkan HP ini? HP itu tidak bisa jualan lagi untuk toko ini.')) return;
      await ownerSync(+b.dataset.unpair); renderHpKasir(); notify('HP dikeluarkan.');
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

  // ----- Sisi HP kasir -----
  const applyCatalog = c => {
    if (!c || !Array.isArray(c.products)) return;
    products = c.products;
    ['payments', 'categories', 'channels', 'tax', 'service'].forEach(k => { if (c[k] !== undefined) settingsData[k] = c[k]; });
    if (c.features) ui().features = c.features;
    if (c.brand) settingsData.profile.brand = c.brand;
  };
  const planFrom = p => p ? { plan: p.plan, cycle: p.cycle, until: p.until, trying: !!p.trying, base: p.base || null, tried: p.tried || [], checked: Date.now() } : settingsData.plan;
  let kasirBusy = false;
  async function kasirSync() {
    const pr = paired();
    if (!pr || !navigator.onLine || kasirBusy) return;
    kasirBusy = true;
    try {
      const sent = new Set(settingsData.pairSent || []), pending = sales.filter(s => s.id && !sent.has(s.id) && !s.device).slice(0, 200);
      const [code, res] = await cloudCall('POST', '/api/pair/sync', { token: pr.token, sales: pending, catalogAt: pr.catalogAt || '' }, '');
      if (code === 401 && res.revoked) { pr.revoked = true; settingsData.plan = { plan: 'HP dikeluarkan', until: new Date(0).toISOString() }; baseSave300(); notify('HP ini sudah dikeluarkan pemilik toko.'); return; }
      if (code !== 200) return;
      (res.ids || []).forEach(id => sent.add(id));
      settingsData.pairSent = [...sent].slice(-3000);
      if (res.catalog) { applyCatalog(res.catalog); pr.catalogAt = res.catalogAt; }
      settingsData.plan = planFrom(res.plan);
      noteServerTime(res);
      baseSave300();
      if (res.catalog && activeModule === 'POS/Kasir' && !cart.length) showWorkspace('POS/Kasir');
    } catch { /* offline: jualan tetap antre */ } finally { kasirBusy = false; }
  }
  setInterval(kasirSync, 60000);
  setTimeout(kasirSync, 3000);
  window.addEventListener('online', () => { kasirSync(); ownerSync(); });
  // Jualan baru langsung dicoba kirim.
  const baseStock330e = applySaleStock;
  applySaleStock = function () { const r = baseStock330e.apply(this, arguments); if (paired()) setTimeout(kasirSync, 500); return r; };

  function joinForm() {
    openThemedModal('Sambungkan HP ini ke toko', `<form class="themed-form" id="join-form">
      <p class="sb-muted">Minta pemilik toko membuka Atur Fitur → HP kasir tambahan → Buat kode sambung.</p>
      <label>Kode sambung (6 angka)<input name="code" required inputmode="numeric" maxlength="7" autocomplete="one-time-code" placeholder="123 456"></label>
      <div class="form-two"><label>PIN kasir baru<input name="pin" required type="password" inputmode="numeric" minlength="6" maxlength="6" pattern="\\d{6}"></label><label>Ulangi PIN<input name="pin2" required type="password" inputmode="numeric" minlength="6" maxlength="6" pattern="\\d{6}"></label></div>
      <button class="gradient-button" type="submit">Sambungkan</button>
      ${settingsData.account ? '<p class="sb-muted">Data di HP ini akan diganti dengan data toko. Cadangkan dulu kalau masih perlu.</p>' : ''}</form>`);
    document.getElementById('join-form').onsubmit = async e => {
      e.preventDefault();
      const f = e.currentTarget;
      if (f.pin.value !== f.pin2.value) { notify('PIN tidak sama.'); return; }
      if (settingsData.account && !confirm('Ganti semua data di HP ini dengan data toko?')) return;
      const [code, res] = await cloudCall('POST', '/api/pair/join', { code: f.code.value, device: window.nekoDeviceId() }, '').catch(() => [0, {}]);
      if (code !== 200) { notify(res.error || 'Belum bisa terhubung ke server. Cek internet.'); return; }
      const random = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16)).join('');
      sales = []; purchases = []; expenses = []; openBills = []; receivables = []; activityLog = []; cart = []; products = [];
      settingsData.account = { phone: res.phone, createdAt: new Date().toISOString(), paired: true };
      settingsData.authPins = { Owner: hashSecret(random) };
      settingsData.employees = [{ name: res.name || 'Kasir', role: 'Kasir', pin: hashSecret(f.pin.value), active: true }];
      settingsData.recovery = { saved: true };
      settingsData.consent = { ...(settingsData.consent || {}), privacy: 3, cloudAsked: true };
      settingsData.paired = { token: res.token, phone: res.phone, name: res.name, brand: res.brand, catalogAt: res.catalogAt };
      settingsData.pairSent = [];
      settingsData.profile.brand = res.brand || settingsData.profile.brand;
      applyCatalog(res.catalog);
      settingsData.plan = planFrom(res.plan);
      saveNekoData(); closeModal();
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
      const watch = setInterval(() => { if (!document.body.contains(video) || !document.getElementById('modal').classList.contains('open') && !host) finish(null); }, 400);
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
      if (p) openThemedModal(p.name, `<div class="themed-form"><p>Kode <b>${esc(code)}</b></p><p>Harga ${rupiah(p.price)} · Stok ${esc(p.stock)} ${esc(p.unit || '')}</p></div>`);
      else { barcodeQuery = ''; notify(`Kode ${code} belum dipasang. Tekan "Scan" di barang yang sesuai.`); }
    };
  }
  CUSTOM['Barcode Barang'] = [renderBarcodePage, 'products'];

  // Form barang: tombol Scan di samping kolom barcode (mengetik tetap bisa).
  const baseAddProduct334 = addProduct;
  addProduct = function () {
    baseAddProduct334.apply(this, arguments);
    const input = document.querySelector('#new-product-form input[name="barcode"]');
    if (!input || input.nextElementSibling?.classList.contains('nk-scan-btn')) return;
    input.insertAdjacentHTML('afterend', `<button type="button" class="soft-button nk-scan-btn">${nekoIcon('barcode')}<span>Scan pakai kamera</span></button>`);
    const btn = input.nextElementSibling;
    btn.onclick = async () => { btn.hidden = true; const code = await scanOnce('Scan barcode barang', btn); btn.hidden = false; if (code) input.value = code; };
  };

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
      ${items.map(x => `<div class="detail-line"><span>${esc(x.name)} × ${esc(x.qty)}<small>${rupiah(x.cost)} / satuan</small></span><b>${rupiah(x.qty * x.cost)}</b></div>`).join('') || '<p class="sb-muted">Rincian barang tidak tersimpan (catatan lama).</p>'}
      <div class="grand"><span>Total</span><span>${rupiah(p.total)}</span></div>
      <div class="modal-actions"><button type="button" class="soft-button" id="pd-del">Hapus</button><button type="button" class="gradient-button" id="pd-edit">Ubah</button></div></div>`);
    document.getElementById('pd-edit').onclick = () => purchaseEdit(i);
    document.getElementById('pd-del').onclick = () => {
      if (!confirm('Hapus catatan belanja ini? Stok barangnya ikut dikurangi lagi.')) return;
      items.forEach(x => { const prod = products.find(y => y.name === x.name); if (prod) prod.stock = Math.max(0, (+prod.stock || 0) - (+x.qty || 0)); });
      purchases.splice(i, 1); logActivity('Hapus pembelian', `${p.supplier} · ${rupiah(p.total)}`); saveNekoData(); closeModal(); notify('Catatan belanja dihapus.'); renderPurchases();
    };
  };
  function purchaseEdit(i) {
    const p = purchases[i], items = p.items || [];
    openThemedModal('Ubah belanja', `<form class="themed-form" id="pe-form"><label>Supplier<input name="supplier" required value="${esc(p.supplier)}"></label>
      ${items.map((x, k) => `<div class="stock-panel"><b>${esc(x.name)}</b><div class="form-two"><label>Jumlah<input name="qty${k}" type="number" min="0" value="${+x.qty || 0}" required></label><label>Harga satuan<input name="cost${k}" type="number" min="0" value="${+x.cost || 0}" required></label></div></div>`).join('')}
      ${items.length ? '<small class="sb-muted">Isi jumlah 0 untuk membuang barang dari catatan. Stok ikut disesuaikan.</small>' : `<label>Total<input name="total" type="number" min="0" value="${+p.total || 0}" required></label>`}
      <button class="gradient-button">Simpan perubahan</button></form>`);
    document.getElementById('pe-form').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      p.supplier = String(f.get('supplier')).trim() || p.supplier;
      if (items.length) {
        items.forEach((x, k) => {
          const qty = Math.max(0, +f.get('qty' + k) || 0), prod = products.find(y => y.name === x.name);
          if (prod) prod.stock = Math.max(0, (+prod.stock || 0) + qty - (+x.qty || 0));
          x.qty = qty; x.cost = Math.max(0, +f.get('cost' + k) || 0);
        });
        p.items = items.filter(x => x.qty > 0);
        p.total = p.items.reduce((a, x) => a + x.qty * x.cost, 0);
      } else p.total = Math.max(0, +f.get('total') || 0);
      if (!p.supplier) return;
      logActivity('Ubah pembelian', `${p.supplier} · ${rupiah(p.total)}`); saveNekoData(); closeModal(); notify('Belanja diperbarui, stok ikut disesuaikan.'); renderPurchases();
    };
  }
  // ----- Saat aplikasi dibuka -----
  // 3.3.0: dijalankan paling akhir, setelah semua fitur terpasang (sebelumnya Beranda crash: FEATURE_TIER belum ada).
  // Sudah punya akun: langsung masuk (atau ke halaman Masuk setelah logout), tidak daftar ulang.
  if (new URLSearchParams(location.search).get('demo') !== '1' && settingsData.account) {
    if (localStorage.getItem(ROLE_SESSION_KEY)) showWorkspace(currentRole() === 'Kasir' ? 'POS/Kasir' : 'Dashboard');
    else go('login');
    // Pengingat jualan: shortcut: hanya saat aplikasi dibuka, notifikasi HP terjadwal butuh plugin native.
    if (new Date().getHours() >= 12 && !sales.some(s => s.status !== 'Void' && saleDay(s) === today()))
      setTimeout(() => notify('Belum ada jualan dicatat hari ini. Jangan lupa catat ya!'), 1200);
  } else decorate();

  // ----- Foto produk langsung dari kamera -----
  const baseAddProduct335 = addProduct;
  addProduct = function () {
    baseAddProduct335.apply(this, arguments);
    const input = document.getElementById('new-product-image'), preview = document.getElementById('new-product-preview');
    if (!input || !preview || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    input.closest('label').insertAdjacentHTML('afterend', `<div class="nk-snap"><button type="button" class="soft-button" id="nk-snap-open">Ambil foto pakai kamera</button>
      <video id="nk-snap-video" playsinline muted hidden style="width:100%;border-radius:14px;background:#000"></video>
      <button type="button" class="gradient-button" id="nk-snap-take" hidden>Jepret</button></div>`);
    const open = document.getElementById('nk-snap-open'), video = document.getElementById('nk-snap-video'), take = document.getElementById('nk-snap-take');
    let stream = null;
    const stop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.hidden = take.hidden = true; open.hidden = false; };
    // Form ditutup dengan cara apa pun: kamera ikut mati.
    const watch = setInterval(() => { if (!document.body.contains(video)) { stop(); clearInterval(watch); } }, 500);
    open.onclick = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        video.srcObject = stream; video.hidden = take.hidden = false; open.hidden = true;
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
  };
})();

// ----- Tablet (lebar >= 900): keranjang selalu tampil di samping menu Jual -----
(() => {
  const wide = matchMedia('(min-width: 900px)');
  const esc = escapeRoleHtml;
  const basePOS = renderPOS;
  renderPOS = function () {
    basePOS.apply(this, arguments);
    if (!wide.matches) return;
    const content = document.getElementById('module-content');
    const bar = content.querySelector('.cartbar');
    if (!bar) return;
    const count = cart.reduce((a, x) => a + x.qty, 0);
    const lines = cart.map((x, i) => `<div class="side-cart-line"><div><b>${esc(x.name)}</b><small>${rupiah(x.price)}</small></div>
      <div class="side-cart-qty"><button type="button" data-side-qty="${i}" data-d="-1" aria-label="Kurangi">−</button><span>${x.qty}</span><button type="button" data-side-qty="${i}" data-d="1" aria-label="Tambah">+</button></div></div>`).join('');
    content.insertAdjacentHTML('beforeend', `<aside class="side-cart"><h3>Keranjang <small>${count} item</small></h3>
      <div class="side-cart-list">${lines || '<p class="muted">Ketuk + di menu untuk menambah pesanan.</p>'}</div>
      <div class="side-cart-total"><span>Total</span><b>${rupiah(posTotal())}</b></div>
      <button type="button" class="side-cart-pay" ${cart.length ? '' : 'disabled'}>Bayar</button><div class="side-cart-extra"></div></aside>`);
    const aside = content.querySelector('.side-cart');
    // Bill tetap tombol aslinya (handler dan aturan tampilnya ikut), lalu bar bawah tidak dipakai lagi.
    const bill = bar.querySelector('.bill-open-button');
    if (bill) aside.querySelector('.side-cart-extra').appendChild(bill);
    bar.remove();
    aside.querySelector('.side-cart-pay').onclick = () => openCart();
    aside.querySelectorAll('[data-side-qty]').forEach(b => b.onclick = () => {
      const x = cart[+b.dataset.sideQty];
      if (!x) return;
      const p = products.find(y => y.name === x.name);
      const next = x.qty + +b.dataset.d;
      if (p && next > p.stock) { notify('Jumlah melebihi stok tersedia.'); return; }
      if (next <= 0) cart.splice(+b.dataset.sideQty, 1); else x.qty = next;
      renderPOS();
    });
  };
  // Tablet diputar: gambar ulang layar Jual supaya keranjang muncul/hilang sesuai lebar baru.
  wide.addEventListener('change', () => {
    if (activeModule === 'POS/Kasir' && !document.getElementById('workspace').classList.contains('pos-step-mode')) renderPOS();
  });
})();
