/* NEKO POS - UMKM Expansion Pack
   Fitur tambahan demo lokal. Seluruh data disimpan di localStorage perangkat ini. */
(function(){
  const extraTabs=['Stok & Kedaluwarsa','Satuan & Timbangan','Harga & Promo','Tutup Kasir & Ekspor','Scan Barcode Kamera'];
  extraTabs.forEach(t=>{if(!operationTabs.includes(t))operationTabs.push(t)});
  let inventoryLots=bacaLS('neko-inventory-lots',[]);
  let unitRules=bacaLS('neko-unit-rules',{});
  let promoRules=bacaLS('neko-promo-rules',[]);
  const KUNCI_EXTRA=['neko-inventory-lots','neko-unit-rules','neko-promo-rules'];
  // Tersimpan semua (bersama data utama kalau ada simpanUtama), atau isi lama dikembalikan semua. Hasilnya true/false.
  function tulisExtra(simpanUtama){
    const lama=KUNCI_EXTRA.map(k=>localStorage.getItem(k));let ok=true;
    try{writeExtra({lots:inventoryLots,units:unitRules,promos:promoRules});if(simpanUtama){simpanUtama();ok=!window.nekoSaveFailed}}catch(e){ok=false}
    if(ok)return true;
    // Dihapus dulu baru ditulis: ruangnya lega lagi, jadi isi lama pasti muat.
    const ubah=KUNCI_EXTRA.map((k,i)=>[k,lama[i]]).filter(([k,v])=>localStorage.getItem(k)!==v);
    ubah.forEach(([k])=>localStorage.removeItem(k));ubah.forEach(([k,v])=>{if(v!==null)localStorage.setItem(k,v)});
    ({lots:inventoryLots,units:unitRules,promos:promoRules}=readExtra());
    return false;
  }
  // batal: mengembalikan data di layar yang ikut berubah (stok, harga, nama) kalau memori penuh.
  function persistExtra(batal){
    if(tulisExtra(()=>saveNekoData()))return true;
    if(batal)batal();
    notify('Perubahan TIDAK tersimpan karena memori penuh. Unduh cadangan dan hapus beberapa foto barang, lalu coba lagi.');
    return false;
  }
  // Dipanggil saat daftar akun baru: aturan & stok per batch akun lama tidak ikut.
  window.nekoRenameExtra=(from,to,batal)=>{inventoryLots.forEach(l=>{if(l.product===from)l.product=to});promoRules.forEach(r=>{if(r.product===from)r.product=to});if(unitRules[from]){unitRules[to]=unitRules[from];delete unitRules[from]}return persistExtra(batal)};
  // HP kasir: satuan & promo dari HP pemilik.
  window.nekoApplyExtra=(units,promos)=>{unitRules=units;promoRules=promos;return tulisExtra()};
  window.resetExtraData=()=>{inventoryLots=[];unitRules={};promoRules=[];KUNCI_EXTRA.forEach(k=>localStorage.removeItem(k))};
  function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function dateLabel(v){if(!v)return 'Tidak diatur';return new Date(v+'T00:00:00').toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}
  function expiryState(date){if(!date)return 'Tanpa tanggal';const days=hariLagi(date);return days<0?'Kedaluwarsa':days===0?'Kedaluwarsa hari ini':days<=30?'Segera kedaluwarsa':'Aman'}
  // Satu hitungan untuk layar dan cetakan Tutup Kasir. Retur sudah dikurangi: bagian tunai dulu, sama seperti uang yang dikembalikan.
  function closeSummary(){
    const today=localISO(new Date()),list=sales.filter(s=>s.status!=='Void'&&dateISO(s.date)===today),by={},add=(k,v)=>{by[k]=(by[k]||0)+v};
    let sum=0,kasbon=0,lunas=0;
    list.forEach(s=>{
      let back=+s.returned||0;sum+=(+s.total||0)-back;
      if(s.payment==='Kasbon'){const r=receivables.find(x=>x.note==='Kasbon '+s.id),left=r?Math.max(0,(+r.amount||0)-(+r.paid||0)):0;kasbon+=left;lunas+=Math.max(0,(+s.total||0)-back-left);return}
      (Array.isArray(s.split)?s.split:[[s.payment||'Lainnya',+s.total||0]]).slice().sort((a,b)=>isCash(b[0])-isCash(a[0])).forEach(([m,v])=>{const cut=Math.min(back,+v||0);back-=cut;add(isCash(m)?'Tunai':/transfer/i.test(m)?'Transfer bank':m,(+v||0)-cut)});
    });
    const {Tunai:cash=0,QRIS:qris=0,'Transfer bank':transfer=0,...other}=by;
    const rows=[['Transfer bank',transfer],...Object.entries(other).filter(x=>x[1]),['Kasbon (belum dibayar)',kasbon],...(lunas?[['Kasbon hari ini yang sudah dibayar',lunas]]:[]),['Pengeluaran tercatat',pengeluaranTampil().filter(x=>dateISO(x.date)===today).reduce((a,x)=>a+(+x.amount||0),0)]];
    return {sum,cash,qris,rows,count:list.length};
  }
  const originalRenderOperations=renderOperations;
  renderOperations=function(){
    if(!extraTabs.includes(operationTab)){originalRenderOperations();return;}
    const tabs=visibleOperationTabs();
    let body='';
    if(operationTab==='Stok & Kedaluwarsa'){
      const low=products.filter(stokTipis);
      const lots=inventoryLots.slice().sort((a,b)=>(a.expiry||'9999').localeCompare(b.expiry||'9999'));
      body=`<div class="stock-panel"><h3>Stok Minimum & Restock</h3><p class="muted">Atur batas stok minimum per produk. Produk di bawah batas akan ditandai untuk restock.</p>${products.map((p,i)=>Array.isArray(p.bundle)||p.unit==='jasa'?'':`<div class="detail-line"><span><b>${escapeHtml(p.name)}</b><small>Stok saat ini: ${jml(p.stock)} ${escapeHtml(p.unit||'unit')} · Batas: ${jml(p.minStock??5)}</small></span><button class="action-button" onclick="window.nekoSetMinStock(${i})">Atur batas</button></div>`).join('')}<div class="notice">${low.length?`Perlu restock: ${low.map(p=>escapeHtml(p.name)).join(', ')}`:'Semua stok berada di atas batas minimum.'}</div></div>
      <div class="stock-panel"><h3>Batch & Tanggal Kedaluwarsa</h3><p class="muted">Catat batch pembelian. Daftar diurutkan FEFO: yang paling dekat kedaluwarsa ditampilkan lebih dahulu.</p><form id="lot-form" class="themed-form"><label>Produk<select name="product">${products.map(p=>`<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`).join('')}</select></label><div class="form-two"><label>Jumlah batch<input name="qty" type="number" min="0.001" step="0.001" required></label><label>Tanggal kedaluwarsa<input name="expiry" type="date"></label></div><label>Nomor batch<input name="batch" placeholder="Opsional"></label><button class="main-action">＋ Simpan Batch</button></form>${lots.map((x,i)=>`<div class="detail-line"><span><b>${escapeHtml(x.product)} · ${escapeHtml(x.batch||'Batch')}</b><small>${jml(x.qty)} unit · ${dateLabel(x.expiry)} · ${expiryState(x.expiry)}</small></span><button class="action-button" onclick="window.nekoDeleteLot(${i})">Hapus</button></div>`).join('')||'<p class="muted">Belum ada batch kedaluwarsa yang dicatat.</p>'}</div>`;
    }
    if(operationTab==='Satuan & Timbangan'){
      body=`<div class="stock-panel"><h3>Konversi Satuan Produk</h3><p class="muted">Tetapkan konversi sederhana, misalnya 1 dus = 24 pcs atau 1 karung = 50 kg. Satuan dasar adalah satuan yang dipakai barang itu sekarang.</p><form id="unit-form" class="themed-form"><label>Produk<select name="product">${products.map(p=>`<option>${escapeHtml(p.name)}</option>`).join('')}</select></label><div class="form-two"><label>Nama satuan besar<input name="large" placeholder="dus / karung / renceng" required></label><label>Nama satuan dasar<input name="base" placeholder="pcs / kg" required></label></div><label>Isi satuan besar dalam satuan dasar<input name="factor" type="number" min="0.001" step="0.001" value="12" required></label><button class="main-action">Simpan Konversi</button></form>${Object.entries(unitRules).map(([n,v])=>`<div class="detail-line"><span><b>${escapeHtml(n)}</b><small>1 ${escapeHtml(v.large)} = ${jml(v.factor)} ${escapeHtml(v.base)}</small></span><button class="action-button" onclick="window.nekoRemoveUnit('${encodeURIComponent(n)}')">Hapus</button></div>`).join('')||'<p class="muted">Belum ada konversi satuan.</p>'}</div>
      <div class="stock-panel"><h3>Kalkulator Timbangan</h3><p class="muted">Hitung harga jual berdasarkan berat dan harga per kg.</p><label>Harga per kg<input id="weight-price" class="searchbox" type="number" min="0" value="20000"></label><label>Berat (gram)<input id="weight-grams" class="searchbox" type="number" min="0" step="1" value="250"></label><div class="grand"><span>Total harga</span><b id="weight-total">Rp 5.000</b></div></div>`;
    }
    if(operationTab==='Harga & Promo'){
      body=`<div class="stock-panel"><h3>Harga Eceran & Grosir</h3><p class="muted">Simpan dua tingkat harga per produk retail.</p><form id="tier-form" class="themed-form"><label>Produk<select name="product">${products.map(p=>`<option>${escapeHtml(p.name)}</option>`).join('')}</select></label><div class="form-two"><label>Harga eceran<input name="retail" type="number" min="0" required></label><label>Harga grosir<input name="wholesale" type="number" min="0" required></label></div><label>Minimal jumlah grosir<input name="minQty" type="number" min="1" value="6"></label><button class="main-action">Simpan Harga Bertingkat</button></form>${Object.entries(retailPricing).map(([n,v])=>`<div class="detail-line"><span><b>${escapeHtml(n)}</b><small>Eceran ${rupiah(products.find(p=>p.name===n)?.price||0)} · Grosir ${rupiah(v.wholesale)} · ${v.minQty?'Min. '+jml(v.minQty):'Minimal belum diisi, jadi belum dipakai'}</small></span></div>`).join('')}</div>
      <div class="stock-panel"><h3>Promo Produk</h3><form id="promo-rule-form" class="themed-form" novalidate><label>Nama promo<input name="name" placeholder="Promo akhir pekan" required></label><label>Produk<select name="product">${products.map(p=>`<option>${escapeHtml(p.name)}</option>`).join('')}</select></label><div class="form-two"><label>Diskon (%)<input name="discount" type="number" min="1" max="100" step="any" required></label><label>Berlaku sampai<input name="until" type="date"></label></div><button class="main-action">＋ Tambah Promo</button></form>${promoRules.map((p,i)=>`<div class="detail-line"><span><b>${escapeHtml(p.name)} · ${escapeHtml(p.product)}</b><small>Diskon ${jml(p.discount)}% · Sampai ${dateLabel(p.until)}</small></span><button class="action-button" onclick="window.nekoDeletePromo(${i})">Hapus</button></div>`).join('')||'<p class="muted">Belum ada promo aktif.</p>'}</div>`;
    }
    if(operationTab==='Tutup Kasir & Ekspor'){
      const today=localISO(new Date()),c=closeSummary();
      body=`<div class="stock-panel"><h3>Ringkasan Tutup Kasir · ${dateLabel(today)}</h3><div class="metric-grid"><div>Penjualan<b>${rupiah(c.sum)}</b></div><div>Tunai<b>${rupiah(c.cash)}</b></div><div>QRIS<b>${rupiah(c.qris)}</b></div></div>${c.rows.map(([t,v])=>`<div class="detail-line"><span>${escapeHtml(t)}</span><b>${rupiah(v)}</b></div>`).join('')}<div class="detail-line"><span>Jumlah transaksi</span><b>${c.count}</b></div><button class="main-action" onclick="window.nekoPrintCloseReport()">Cetak Ringkasan Hari Ini</button></div><div class="stock-panel"><h3>Ekspor Data</h3><p class="muted">Unduh daftar produk, transaksi, atau stok ke format CSV untuk dibuka di Excel/Google Sheets.</p><div class="action-row"><button class="action-button" onclick="window.nekoExportCsv('products')">Ekspor Produk</button><button class="action-button" onclick="window.nekoExportCsv('sales')">Ekspor Penjualan</button></div><button class="action-button" onclick="window.nekoExportCsv('stock')">Ekspor Stok</button></div>`;
    }
    if(operationTab==='Scan Barcode Kamera'){
      body=`<div class="stock-panel"><h3>Pemindai Barcode Kamera</h3><p class="muted">Memerlukan browser yang mendukung BarcodeDetector dan izin kamera. Jika tidak tersedia, gunakan pemindai barcode USB/Bluetooth atau tab Barcode untuk input manual.</p><video id="neko-camera" playsinline style="width:100%;border-radius:14px;background:#15172b;min-height:180px" hidden></video><div class="action-row"><button class="main-action" id="camera-start">Mulai Kamera</button><button class="action-button" id="camera-stop">Matikan</button></div><label>Hasil scan / input manual<input id="camera-code" class="searchbox" placeholder="Barcode akan muncul di sini"></label><div id="camera-result" class="notice">Belum ada barcode dipindai.</div></div>`;
    }
    content.innerHTML=`<div class="periods report-tabs operation-menu-grid">${tabs.map(t=>`<button class="pill ${operationTab===t?'active':''}" onclick="operationTab='${t}';renderOperations()">${t}</button>`).join('')}</div>${body}`;
    if(operationTab==='Stok & Kedaluwarsa'){
      document.getElementById('lot-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget),p=products.find(x=>x.name===f.get('product')),qty=+f.get('qty');if(!p||qty<=0)return;const stok=p.stock,log=[...activityLog];inventoryLots.push({product:p.name,qty,expiry:f.get('expiry'),batch:f.get('batch'),created:Date.now()});tambahStok(p,qty);logActivity('Batch stok ditambahkan',`${p.name} · ${jml(qty)}`);if(!persistExtra(()=>{p.stock=stok;activityLog=log}))return;notify('Batch dicatat dan stok bertambah.');renderOperations()};
    }
    if(operationTab==='Satuan & Timbangan'){
      document.getElementById('unit-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget),p=products.find(x=>x.name===f.get('product')),sama=v=>String(v||'').trim().toLowerCase();if(p&&sama(f.get('large'))===sama(p.unit||'pcs')){notify(`${p.name} sudah dijual per ${p.unit||'pcs'}. Satuan besarnya harus lain, misalnya dus atau karung.`);return}const lama=unitRules[f.get('product')],baru={large:f.get('large'),base:f.get('base'),factor:+f.get('factor')};unitRules[f.get('product')]=baru;
        // Isinya sama, hanya namanya yang ganti: jualan lama dan jualan HP kasir yang belum sampai ikut nama baru.
        // Memori penuh: aturan satuan dikembalikan tulisExtra, sisanya oleh renameProductRefs.
        const gantiNama=p&&lama&&lama.large!==baru.large&&+lama.factor===baru.factor;
        if(gantiNama?renameProductRefs(`${p.name} (${lama.large})`,`${p.name} (${baru.large})`,()=>{}):persistExtra())renderOperations()};
      const calc=()=>{const total=(+document.getElementById('weight-price').value||0)*(+document.getElementById('weight-grams').value||0)/1000;document.getElementById('weight-total').textContent=rupiah(total)};document.getElementById('weight-price').oninput=calc;document.getElementById('weight-grams').oninput=calc;
    }
    if(operationTab==='Harga & Promo'){
      document.getElementById('tier-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget),nama=f.get('product'),p=products.find(x=>x.name===nama),harga=p?.price,grosir=retailPricing[nama];setTierPrice(nama,+f.get('retail'),{wholesale:+f.get('wholesale'),minQty:+f.get('minQty')});if(persistExtra(()=>{if(p)p.price=harga;if(grosir)retailPricing[nama]=grosir;else delete retailPricing[nama]}))renderOperations()};
      document.getElementById('promo-rule-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget),name=f.get('name').trim(),isi=e.currentTarget.elements.discount,discount=+isi.value;if(!name||!isi.value&&!isi.validationMessage.includes('tidak jelas'))return notify('Isi dulu kolomnya.');if(!(discount>=1&&discount<=100))return notify('Diskon harus dari 1 sampai 100 persen.');promoRules.unshift({name,product:f.get('product'),discount,until:f.get('until')});if(persistExtra()){renderOperations();notify('Promo disimpan.')}};
    }
    if(operationTab==='Scan Barcode Kamera'){
      const video=document.getElementById('neko-camera');let stream=null,raf=null;const stop=()=>{if(raf)cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;video.hidden=true};
      document.getElementById('camera-stop').onclick=stop;
      document.getElementById('camera-start').onclick=async()=>{if(!('BarcodeDetector'in window)){notify('Browser ini belum mendukung pemindaian barcode kamera.');return}try{const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128','code_39','qr_code']});stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});video.srcObject=stream;video.hidden=false;await video.play();const scan=async()=>{if(!stream)return;try{const codes=await detector.detect(video);if(codes.length){const code=codes[0].rawValue;document.getElementById('camera-code').value=code;const p=products.find(x=>barcodeRegistry[x.name]===code||x.sku===code);document.getElementById('camera-result').textContent=p?`${p.name} · ${rupiah(p.price)}${p.unit==='jasa'?' · Jasa':` · Stok ${jml(stokTampil(p))}`}`:`Kode ${code} belum terdaftar.`;stop();return}}catch(e){}raf=requestAnimationFrame(scan)};scan()}catch(e){notify('Kamera tidak dapat dibuka. Periksa izin kamera dan gunakan HTTPS/localhost.')}};
      document.getElementById('camera-code').oninput=e=>{const code=e.target.value.trim(),p=products.find(x=>barcodeRegistry[x.name]===code||x.sku===code);document.getElementById('camera-result').textContent=p?`${p.name} · ${rupiah(p.price)}${p.unit==='jasa'?' · Jasa':` · Stok ${jml(stokTampil(p))}`}`:'Kode belum terdaftar.'};
    }
  };
  window.nekoSetMinStock=function(i){const p=products[i];if(!p)return;const v=prompt(`Batas stok minimum untuk ${p.name}`,nekoJumlah.tampil(p.minStock??5));if(v===null)return;const n=Number(nekoJumlah.baca(v)||NaN);if(!Number.isFinite(n)||n<0)return notify('Batas stok tidak valid.');const batas=p.minStock;p.minStock=n;if(persistExtra(()=>{p.minStock=batas}))renderOperations()};
  window.nekoDeleteLot=function(i){const lot=inventoryLots[i];if(!lot)return;if(!confirm('Hapus catatan batch? Stok produk tidak diubah.'))return;inventoryLots.splice(i,1);if(persistExtra())renderOperations()};
  window.nekoRemoveUnit=function(n){delete unitRules[decodeURIComponent(n)];if(persistExtra())renderOperations()};
  window.nekoDeletePromo=function(i){promoRules.splice(i,1);if(persistExtra())renderOperations()};
  window.nekoPrintCloseReport=function(){const c=closeSummary(),today=new Date().toLocaleDateString('id-ID');const w=window.open('','_blank');if(!w)return notify('Izinkan pop-up untuk mencetak laporan.');w.document.write(`<html><head><title>Tutup Kasir NEKO POS</title><style>body{font:14px Arial;padding:24px}h2{margin-bottom:4px}hr{border:0;border-top:1px solid #aaa}p{display:flex;justify-content:space-between}</style></head><body><h2>NEKO POS · Tutup Kasir</h2><small>${today}</small><hr>${[['Total penjualan',c.sum],['Tunai',c.cash],['QRIS',c.qris],...c.rows].map(([t,v])=>`<p><span>${escapeHtml(t)}</span><b>${rupiah(v)}</b></p>`).join('')}<p><span>Total transaksi</span><b>${c.count}</b></p><script>window.print()<\/script></body></html>`);w.document.close()};
  window.nekoExportCsv=async function(type){let rows=[],name='neko-pos';if(type==='products'){name='produk';const m=lihatModal();rows=[['Nama','Kategori','Harga',...(m?['Modal']:[]),'Stok','Satuan','Barcode'],...products.map(p=>[p.name,p.category,p.price,...(m?[p.cost]:[]),p.unit==='jasa'?'':String(stokTampil(p)).replace('.',','),p.unit,barcodeRegistry[p.name]||''])]}else if(type==='sales'){name='penjualan';rows=[['ID','Tanggal','Status','Metode','Retur','Total'],...sales.map(s=>[s.id,s.date,s.status,s.payment,+s.returned||0,s.status==='Void'?0:saleGross(s)])]}else{name='stok';rows=[['Produk','Stok','Satuan','Batas Minimum'],...products.map(p=>[p.name,p.unit==='jasa'?'':String(stokTampil(p)).replace('.',','),p.unit,String(p.minStock??5).replace('.',',')])]};const csv=rows.map(r=>r.map(v=>'"'+csvAman(v).replace(/"/g,'""')+'"').join(',')).join('\r\n'),blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`neko-pos-${name}.csv`;const jadi=a.click();URL.revokeObjectURL(url);if(await jadi!==false)notify('File CSV berhasil dibuat.')};
  const oldSave=saveNekoData; // preserve the existing data layer; extra stores have dedicated keys.
  window.addEventListener('beforeunload',()=>{if(typeof stream!=='undefined'&&stream)stream.getTracks().forEach(t=>t.stop())});
})();
