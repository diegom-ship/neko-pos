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
  const isSimple = () => ui().mode !== 'full';
  const feat = key => !!ui().features[key];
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
    const omzet = list.reduce((a, s) => a + Math.max(0, (+s.total || 0) - (+s.returned || 0)), 0);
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
    content.innerHTML = `<div class="sb-seg" role="radiogroup" aria-label="Mode tampilan"><button type="button" data-mode="simple" class="${isSimple() ? 'on' : ''}">Simpel</button><button type="button" data-mode="full" class="${isSimple() ? '' : 'on'}">Lengkap</button></div>
      <p class="sb-muted">${isSimple() ? 'Simpel: 4 tombol di bawah, cukup untuk warung.' : 'Lengkap: semua menu NEKO POS lewat tombol ☰.'}</p>
      <div class="sb-seg" role="radiogroup" aria-label="Ukuran huruf"><button type="button" data-font="normal" class="${u.fontBig ? '' : 'on'}">Huruf normal</button><button type="button" data-font="big" class="${u.fontBig ? 'on' : ''}">Huruf besar</button></div>
      <div class="sb-seg" role="radiogroup" aria-label="Warna layar"><button type="button" data-dark="0" class="${u.dark ? '' : 'on'}">Layar terang</button><button type="button" data-dark="1" class="${u.dark ? 'on' : ''}">Layar gelap</button></div>
      <div class="sb-sec">FITUR</div>
      ${[...FEATURES].sort((a, b) => preset().includes(b[0]) - preset().includes(a[0])).map(([key, name, desc, icon, open]) => `<div class="sb-feat"><span class="sb-ic">${nekoIcon(icon)}</span><p>${name}<small>${desc}</small></p>${open && feat(key) ? `<button type="button" class="sb-chip" data-open="${key}">Buka</button>` : ''}<button type="button" class="sb-sw ${feat(key) ? 'on' : ''}" role="switch" aria-checked="${feat(key)}" aria-label="${name}" data-feature="${key}"></button></div>`).join('')}
      <div class="sb-sec">LAINNYA</div>
      <div class="sb-tiles">
        <button type="button" onclick="showWorkspace('Pengaturan')">${nekoIcon('settings')}<span>Profil &amp; pengaturan toko</span></button>
        <button type="button" onclick="showWorkspace('Operasional')">${nekoIcon('layers')}<span>Operasional</span></button>
        <button type="button" onclick="downloadDemoBackup()">${nekoIcon('download')}<span>Cadangkan data</span></button>
      </div>`;
    const save = () => { saveNekoData(); showWorkspace('Atur Fitur'); };
    content.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { u.mode = b.dataset.mode; save(); notify(u.mode === 'full' ? 'Mode Lengkap aktif. Semua menu ada di tombol ☰.' : 'Mode Simpel aktif.'); });
    content.querySelectorAll('[data-font]').forEach(b => b.onclick = () => { u.fontBig = b.dataset.font === 'big'; save(); });
    content.querySelectorAll('[data-dark]').forEach(b => b.onclick = () => { u.dark = b.dataset.dark === '1'; save(); });
    // Sakelar berubah di tempat: tidak menggambar ulang halaman, jadi posisi gulir tidak lompat ke atas.
    content.querySelectorAll('.sb-sw').forEach(b => b.onclick = () => {
      const key = b.dataset.feature, on = !feat(key), f = FEATURES.find(x => x[0] === key);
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
      const e = ecerBase(line), p = e ? null : productOf(line);
      if (!e && !p) return;
      let price = e ? e.ecer.price : (p.grosir && feat('grosir') && line.qty >= p.grosir.min ? p.grosir.price : p.price);
      if (line.amount) { line.price = Math.round(line.amount / line.qty); return; } // "seharga Rp": total harus pas
      price += +line.extra || 0;
      if (isOjol()) price = Math.ceil(price * (1 + (ui().ojolPct ?? 20) / 100) / 500) * 500;
      line.price = price;
    });
  }
  const basePosTotal = posTotal;
  posTotal = function () { return Math.round(basePosTotal.apply(this, arguments)); };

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
    const omzet = list.reduce((a, s) => a + (+s.total || 0), 0), modal = list.reduce((a, s) => a + (+s.costTotal || 0), 0);
    const cash = list.filter(s => s.payment === 'Tunai').reduce((a, s) => a + (+s.total || 0), 0);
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

  // ----- Saat aplikasi dibuka -----
  // Sudah punya akun: langsung masuk (atau ke halaman Masuk setelah logout), tidak daftar ulang.
  if (new URLSearchParams(location.search).get('demo') !== '1' && settingsData.account) {
    if (localStorage.getItem(ROLE_SESSION_KEY)) showWorkspace(currentRole() === 'Kasir' ? 'POS/Kasir' : 'Dashboard');
    else go('login');
    // Pengingat jualan: shortcut: hanya saat aplikasi dibuka, notifikasi HP terjadwal butuh plugin native.
    if (new Date().getHours() >= 12 && !sales.some(s => s.status !== 'Void' && saleDay(s) === today()))
      setTimeout(() => notify('Belum ada jualan dicatat hari ini. Jangan lupa catat ya!'), 1200);
  } else decorate();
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
    const back = [...content.querySelectorAll('.pos-back, button')].find(b => b.offsetParent && (b.classList.contains('pos-back') || /^\s*[←‹]/.test(b.textContent)));
    if (back) { back.click(); return true; }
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
  const isOwner = () => !activeSession || !activeSession.role || activeSession.role === 'Owner';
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
      if (clean(f.get('code')) !== clean(r.code)) {
        r.fails = (r.fails || 0) + 1;
        if (r.fails >= 5) { r.fails = 0; r.lockUntil = Date.now() + 10 * 60000; saveNekoData(); closeModal(); notify('Kode salah 5 kali. Coba lagi 10 menit lagi.'); return; }
        saveNekoData(); notify(`Kode pemulihan salah. Sisa ${5 - r.fails} kali coba.`); return;
      }
      if (!/^\d{6}$/.test(pin)) { notify('PIN harus 6 angka.'); return; }
      if (/^(\d)\1{5}$/.test(pin) || pin === '123456') { notify('PIN terlalu mudah ditebak. Pakai angka lain.'); return; }
      if (pin !== pin2) { notify('Ulangi PIN belum sama.'); return; }
      settingsData.authPins = { ...(settingsData.authPins || {}), Owner: pin };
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
      const reader = new FileReader();
      reader.onload = () => {
        let b;
        try { b = JSON.parse(reader.result); } catch (e) { b = null; }
        const d = b && b.data;
        if (!d || !Array.isArray(d.products) || !d.settingsData || typeof d.settingsData !== 'object') { notify('File ini bukan cadangan NEKO POS.'); return; }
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
    const omzet = sumBy(list, s => Math.max(0, (+s.total || 0) - (+s.returned || 0))), modal = sumBy(list, s => s.costTotal);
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
    const mUntung = sumBy(mList, s => Math.max(0, (+s.total || 0) - (+s.returned || 0)) - (+s.costTotal || 0)) - sumBy(expenses.filter(x => (dateISO(x.date) || '').startsWith(monthISO())), x => x.amount);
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
      const acc = settingsData.account, pin = String((settingsData.authPins || {}).Owner || '');
      if (!myToken()) {
        const [code, res] = await cloudCall('POST', '/api/register', { phone: acc.phone, pin, brand: settingsData.profile.brand, type: settingsData.profile.businessType, regSeconds: acc.regSeconds, appVersion: appVersion() }, '');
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
  async function cloudLogin(e) {
    const phone = normalizePhone(document.getElementById('login-phone').value), pin = document.getElementById('login-pin').value;
    const acc = settingsData.account, local = acc && acc.phone === phone;
    if (local && pin === String((settingsData.authPins || {}).Owner)) return;   // PIN lokal benar: cara lama
    if (local && (settingsData.employees || []).some(x => x.pin && String(x.pin) === pin)) return;
    if (local && settingsData.authPins?.Kasir && pin === String(settingsData.authPins.Kasir)) return;
    if (!phone || !/^\d{6}$/.test(pin)) return;
    if (!local && acc && !confirm(`HP ini berisi catatan "${settingsData.profile.brand}". Masuk akun lain akan mengganti catatan itu. Lanjut?`)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    notify('Mengecek ke server…');
    let code, res;
    try { [code, res] = await cloudCall('POST', '/api/login', { phone, pin }, ''); } catch (err) { notify(local ? 'PIN salah. Coba lagi.' : 'Tidak bisa menghubungi server. Cek internet, lalu coba lagi.'); return; }
    if (code !== 200) { notify(res.error || 'PIN salah.'); return; }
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
    document.getElementById('cl-yes').onclick = () => { consent.cloud = true; consent.cloudAt = new Date().toISOString(); baseSave300(); closeModal(); notify('Cadangan online aktif.'); syncNow().then(() => { const s = cloudState(); notify(s.lastError && (s.lastErrorAt || 0) > (s.lastBackup || 0) ? 'Belum tersambung: ' + s.lastError : 'Cadangan online tersimpan.'); }); };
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
  const trialDay = () => { const c = settingsData.account && Date.parse(settingsData.account.createdAt); return c ? Math.floor((Date.now() - c) / 86400000) + 1 : 0; };
  const trialLeft = () => TRIAL_DAYS - trialDay() + 1;
  const chatAdmin = () => wa(`Halo admin NEKO POS, masa coba gratis saya ${trialLeft() > 0 ? `tinggal ${trialLeft()} hari` : 'sudah selesai'}. Saya mau lanjut pakai.\nUsaha: ${settingsData.profile.brand}`, ADMIN_WA);
  window.chatAdminTrial = chatAdmin;
  const baseDash303 = renderDashboard;
  renderDashboard = function () {
    baseDash303.apply(this, arguments);
    if (!isSimple() || !settingsData.account || !isOwner()) return;
    const left = trialLeft(), hello = content.querySelector('.sb-hello'), h = content.querySelector('.sb-h');
    if (left > 7 && hello) hello.insertAdjacentHTML('afterend', `<button type="button" class="sb-trial" onclick="openLangganan()">${nekoIcon('gift')}Masa coba gratis · sisa ${left} hari ›</button>`);
    else if (h) h.insertAdjacentHTML('afterend', left > 0
      ? `<div class="sb-note"><span class="sb-ic">${nekoIcon('gift')}</span><p>Masa coba gratis tinggal ${left} hari<small>Mau lanjut setelahnya? Kabari admin, ada harga khusus Anggota Perintis.</small></p><button type="button" class="sb-chip" onclick="openLangganan()">Lihat paket</button></div>`
      : `<div class="sb-note red"><span class="sb-ic">${nekoIcon('gift')}</span><p>Masa coba gratis sudah selesai<small>Semua fitur tetap jalan. Terima kasih sudah ikut mencoba! Kabari admin untuk lanjut.</small></p><button type="button" class="sb-chip" onclick="openLangganan()">Lihat paket</button></div>`);
  };
  const baseFeatures303 = CUSTOM['Atur Fitur'][0];
  CUSTOM['Atur Fitur'][0] = function () {
    baseFeatures303.apply(this, arguments);
    if (!settingsData.account) return;
    const left = trialLeft();
    content.insertAdjacentHTML('afterbegin', `<div class="sb-note${left > 0 ? '' : ' red'}"><span class="sb-ic">${nekoIcon('gift')}</span><p>${left > 0 ? `Masa coba gratis: hari ke-${trialDay()} dari ${TRIAL_DAYS}` : 'Masa coba gratis sudah selesai'}<small>${left > 0 ? `Sisa ${left} hari. Semua fitur terbuka selama masa coba.` : 'Semua fitur tetap jalan. Kabari admin untuk lanjut.'}</small></p></div>`);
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
      const [code, res] = await cloudCall('POST', '/api/signup', { phone: acc.phone, brand: settingsData.profile.brand, type: settingsData.profile.businessType, regSeconds: acc.regSeconds, appVersion: appVersion(), key: signupKey() || undefined }, '');
      // Server minta kode aktivasi atau nomor diblokir: dicatat supaya Beranda menampilkannya, dan tidak dikirim ulang terus.
      if (code === 403) { settingsData.signup = { for: acc.createdAt, needCode: !!res.needCode, blocked: !!res.blocked }; baseSave300(); return; }
      if (code !== 200) return;
      if (res.key) setCloud({ signupPhone: acc.phone, signupKey: res.key });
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
      if (f.pin.value !== String((settingsData.authPins || {}).Owner)) {
        if (++pinFails >= 5) { pinFails = 0; pinLockUntil = Date.now() + 5 * 60000; closeModal(); notify('PIN salah 5 kali. Coba lagi 5 menit lagi.'); return; }
        notify(`PIN salah. Sisa ${5 - pinFails} kali coba.`); f.pin.value = ''; return;
      }
      pinFails = 0; closeModal(); done();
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
    try { const [code, res] = await cloudCall('GET', '/api/config', null, ''); if (code === 200) localStorage.setItem('neko-activation', res.activation ? '1' : '0'); } catch (e) { /* offline: pakai status terakhir */ }
    const need = activationCached();
    ['reg-code', 'reg-code-label'].forEach(id => { const el = document.getElementById(id); if (el) el.hidden = !need; });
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
    if (!(e.target.closest && e.target.closest('#register-submit')) || !activationCached() || !regFormValid()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (activating) return;
    const codeInput = document.getElementById('reg-code'), code = codeInput.value.trim();
    if (!code) { notify('Masukkan kode aktivasi dari admin NEKO POS.'); codeInput.hidden = false; codeInput.focus(); return; }
    if (settingsData.account && !confirm(`HP ini sudah punya akun "${settingsData.profile.brand}". Daftar baru akan menghapus semua catatan lama. Lanjutkan?`)) return;
    activating = true;
    const phone = normalizePhone(document.getElementById('reg-phone').value);
    try {
      notify('Memeriksa kode aktivasi…');
      const [status, res] = await cloudCall('POST', '/api/signup', { phone, brand: document.getElementById('reg-brand').value.trim(), type: regType === 'Lainnya' ? document.getElementById('reg-type-other').value.trim() : regType, code, appVersion: appVersion() }, '');
      if (status !== 200) { notify(res.error || 'Kode aktivasi tidak bisa diperiksa.'); return; }
      if (res.key) setCloud({ signupPhone: phone, signupKey: res.key });
      const confirmBefore = window.confirm;
      window.confirm = () => true; // sudah ditanyakan di atas
      try { submitRegistration(); } finally { window.confirm = confirmBefore; }
      if (settingsData.account && settingsData.account.phone === phone) { settingsData.signup = { for: settingsData.account.createdAt, at: Date.now() }; codeInput.value = ''; saveNekoData(); }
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
        const [code, res] = await cloudCall('POST', '/api/signup', { phone: acc.phone, brand: settingsData.profile.brand, type: settingsData.profile.businessType, regSeconds: acc.regSeconds, appVersion: appVersion(), code: e.target.code.value }, '');
        if (code !== 200) { notify(res.error || 'Kode tidak bisa diperiksa.'); return; }
        if (res.key) setCloud({ signupPhone: acc.phone, signupKey: res.key });
        settingsData.signup = { for: acc.createdAt, at: Date.now() }; baseSave300(); closeModal(); notify('Akun sudah aktif. Terima kasih!');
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
    else if (s.needCode) h.insertAdjacentHTML('afterend', `<div class="sb-note red"><span class="sb-ic">${nekoIcon('lock')}</span><p>Akun belum diaktivasi<small>Masukkan kode aktivasi dari admin NEKO POS.</small></p><button type="button" class="sb-chip" onclick="activationForm()">Aktivasi</button></div>`);
  };
})();
